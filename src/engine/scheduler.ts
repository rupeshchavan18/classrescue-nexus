import {
  cloneSessions,
  FACULTY_RESOURCES,
  INITIAL_TIMETABLE,
  ROOM_RESOURCES,
} from '../data/seed';
import type {
  CandidateEvaluation,
  DisruptionWindow,
  FacultyResource,
  IncidentRecord,
  RecoveryPlan,
  RecoveryProposal,
  RoomResource,
  TimeInterval,
  TimetableSession,
} from '../types/domain';
import {
  ACADEMIC_DAY_END,
  ACADEMIC_DAY_START,
  formatIntervalShort,
  intervalsOverlap,
  isCoveredByIntervals,
} from './time';
import {
  getFacultyAllowedIntervals,
  getRoomAllowedIntervals,
  isRoomLab,
  validateTimetable,
} from './validator';

export interface SchedulerOptions {
  facultyResources?: FacultyResource[];
  roomResources?: RoomResource[];
  baselineTimetable?: TimetableSession[];
}

function isDisrupted(
  resourceType: 'faculty' | 'room',
  resourceName: string,
  slot: TimeInterval,
  disruptions: DisruptionWindow[]
): DisruptionWindow | undefined {
  return disruptions.find(
    (d) =>
      d.resourceType === resourceType &&
      d.resourceName.toLowerCase() === resourceName.toLowerCase() &&
      intervalsOverlap(slot, { start: d.start, end: d.end })
  );
}

function buildTimeSlotsForDuration(duration: number): TimeInterval[] {
  const slots: TimeInterval[] = [];
  for (let start = ACADEMIC_DAY_START; start + duration <= ACADEMIC_DAY_END; start++) {
    slots.push({ start, end: start + duration });
  }
  return slots;
}

/**
 * Evaluates all deterministic candidate allocations for a single affected session
 * against the rest of the schedule, resource availability, lab compatibility, and
 * ALL active disruption windows (including previous committed incidents).
 *
 * Data Integrity Rule:
 * Official sessions (SY-A, SY-B) are strictly matched against official pool resources
 * so illustrative SY-C demo resources never skew official recovery outcomes.
 * Illustrative SY-C sessions are matched against illustrative resources (and never
 * steal official SY-A/SY-B resources).
 */
function evaluateCandidatesForSession(
  target: TimetableSession,
  otherSessions: TimetableSession[],
  disruptions: DisruptionWindow[],
  facultyResources: FacultyResource[],
  roomResources: RoomResource[],
  baselineTimetable: TimetableSession[]
): CandidateEvaluation[] {
  const duration = target.end - target.start;
  const candidateSlots = buildTimeSlotsForDuration(duration);
  const requiresLab = target.requiresLab || /\blab\b/i.test(target.subject);
  const targetSource = target.dataSource ?? (target.classGroup === 'SY-C' ? 'illustrative' : 'official');

  // Keep official and illustrative resource pools cleanly isolated for allocation integrity
  const eligibleFaculty = facultyResources.filter((f) => {
    const src = f.dataSource ?? 'official';
    return src === targetSource || f.name.toLowerCase() === target.faculty.toLowerCase();
  });
  const eligibleRooms = roomResources.filter((r) => {
    const src = r.dataSource ?? 'official';
    return src === targetSource || r.name.toLowerCase() === target.room.toLowerCase();
  });

  const evaluations: CandidateEvaluation[] = [];

  for (const slot of candidateSlots) {
    const sameTime = slot.start === target.start && slot.end === target.end;

    const classClash = otherSessions.find(
      (s) =>
        s.classGroup.toLowerCase() === target.classGroup.toLowerCase() &&
        intervalsOverlap(slot, s)
    );

    for (const faculty of eligibleFaculty) {
      for (const room of eligibleRooms) {
        const rejectionReasons: string[] = [];
        const selectionNotes: string[] = [];
        const sameFaculty = faculty.name.toLowerCase() === target.faculty.toLowerCase();
        const sameRoom = room.name.toLowerCase() === target.room.toLowerCase();

        // Skip unchanged invalid original allocation
        if (sameTime && sameFaculty && sameRoom) {
          const facDis = isDisrupted('faculty', faculty.name, slot, disruptions);
          const roomDis = isDisrupted('room', room.name, slot, disruptions);
          if (facDis || roomDis) continue;
        }

        // 1. Disruption check
        const facDis = isDisrupted('faculty', faculty.name, slot, disruptions);
        if (facDis) {
          rejectionReasons.push(
            `${faculty.name} unavailable due to active disruption (${formatIntervalShort(facDis.start, facDis.end)}).`
          );
        }
        const roomDis = isDisrupted('room', room.name, slot, disruptions);
        if (roomDis) {
          rejectionReasons.push(
            `${room.name} unavailable due to active disruption (${formatIntervalShort(roomDis.start, roomDis.end)}).`
          );
        }

        // 2. Lab compatibility check
        const roomIsLab = isRoomLab(room.name, roomResources);
        if (requiresLab && !roomIsLab) {
          rejectionReasons.push(
            `${room.name} is a regular classroom — labs cannot be relocated out of a laboratory.`
          );
        }

        // 3. Declared resource availability
        const facultyAllowed = getFacultyAllowedIntervals(
          faculty.name,
          facultyResources,
          baselineTimetable
        );
        if (!isCoveredByIntervals(facultyAllowed, slot)) {
          rejectionReasons.push(
            `${faculty.name} has no free/scheduled availability during ${formatIntervalShort(slot.start, slot.end)}.`
          );
        }

        const roomAllowed = getRoomAllowedIntervals(
          room.name,
          roomResources,
          baselineTimetable
        );
        if (!isCoveredByIntervals(roomAllowed, slot)) {
          rejectionReasons.push(
            `${room.name} is not available during ${formatIntervalShort(slot.start, slot.end)}.`
          );
        }

        // 4. Class conflict
        if (classClash) {
          rejectionReasons.push(
            `${target.classGroup} already attends ${classClash.subject} during ${formatIntervalShort(slot.start, slot.end)}.`
          );
        }

        // 5. Teacher conflict
        const teacherClash = otherSessions.find(
          (s) =>
            s.faculty.toLowerCase() === faculty.name.toLowerCase() &&
            intervalsOverlap(slot, s)
        );
        if (teacherClash) {
          rejectionReasons.push(
            `${faculty.name} is already teaching ${teacherClash.classGroup} ${teacherClash.subject} during ${formatIntervalShort(slot.start, slot.end)}.`
          );
        }

        // 6. Room conflict
        const roomClash = otherSessions.find(
          (s) =>
            s.room.toLowerCase() === room.name.toLowerCase() &&
            intervalsOverlap(slot, s)
        );
        if (roomClash) {
          rejectionReasons.push(
            `${room.name} is occupied by ${roomClash.classGroup} ${roomClash.subject} during ${formatIntervalShort(slot.start, slot.end)}.`
          );
        }

        // Strategy classification
        let strategy: CandidateEvaluation['strategy'] = 'time_shift';
        if (sameTime) {
          if (sameRoom && !sameFaculty) strategy = 'same_slot_faculty';
          else if (sameFaculty && !sameRoom) strategy = 'same_slot_room';
          else strategy = 'same_slot_both';
        }

        const feasible = rejectionReasons.length === 0;
        let score = -1000;

        if (feasible) {
          score = 100;

          // Strongly prefer keeping the original time slot (least disruption for students)
          if (sameTime) {
            score += 45;
            selectionNotes.push(
              `Preserves original ${formatIntervalShort(slot.start, slot.end)} time slot.`
            );
          } else {
            score -= 10;
            selectionNotes.push(
              `Rescheduled to ${formatIntervalShort(slot.start, slot.end)} because no feasible resource exists at ${formatIntervalShort(target.start, target.end)}.`
            );
          }

          // Strongly prioritize original faculty continuity (audit fix: prevents
          // unnecessarily swapping Kulkarni -> Deshmukh during a room-only outage)
          if (sameFaculty) {
            score += 45;
            selectionNotes.push(`Preserves original assigned faculty (${faculty.name}).`);
            if (faculty.freeIntervals.length > 0) {
              const covering = faculty.freeIntervals.find(
                (fi) => fi.start <= slot.start && slot.end <= fi.end
              );
              if (covering) {
                selectionNotes.push(
                  `${faculty.name} is verified free during ${formatIntervalShort(covering.start, covering.end)}.`
                );
              }
            }
          } else {
            const facultySessions = otherSessions.filter(
              (s) => s.faculty.toLowerCase() === faculty.name.toLowerCase()
            );
            // Prefer dedicated substitute capacity (lower daily teaching load)
            const loadBonus = Math.max(0, 18 - facultySessions.length * 10);
            score += loadBonus;

            // Avoid back-to-back teaching when a fresher substitute is available
            const backToBack = facultySessions.some(
              (s) => s.end === slot.start || s.start === slot.end
            );
            if (!backToBack) {
              score += 8;
              selectionNotes.push(
                `${faculty.name} has zero back-to-back fatigue and ${facultySessions.length} other session(s).`
              );
            } else {
              selectionNotes.push(
                `${faculty.name} has an adjacent class immediately before or after this slot.`
              );
            }

            if (faculty.freeIntervals.length > 0) {
              const covering = faculty.freeIntervals.find(
                (fi) => fi.start <= slot.start && slot.end <= fi.end
              );
              if (covering) {
                selectionNotes.push(
                  `${faculty.name} is verified free during ${formatIntervalShort(covering.start, covering.end)}.`
                );
              }
            }

            if (
              faculty.subjects?.some((sub) =>
                target.subject.toLowerCase().includes(sub.toLowerCase())
              )
            ) {
              score += 3;
            }
          }

          // Prefer preserving original room
          if (sameRoom) {
            score += 20;
            selectionNotes.push(`Preserves original room (${room.name}).`);
          } else if (requiresLab && roomIsLab) {
            score += 5;
            selectionNotes.push(
              `${room.name} satisfies strict laboratory requirement for ${target.subject}.`
            );
          }

          // Avoid shifting a regular lecture into a scarce lab
          if (!requiresLab && roomIsLab) {
            score -= 30;
            selectionNotes.push(`Note: uses a lab room for a lecture session.`);
          }

          if (!sameTime) {
            selectionNotes.push(
              `${target.classGroup} has no conflicting class during ${formatIntervalShort(slot.start, slot.end)}.`
            );
          }
        }

        const isRelevantRejection =
          (sameTime && (sameRoom || sameFaculty)) ||
          (requiresLab && (roomIsLab || (sameTime && room.name === '303'))) ||
          (sameFaculty && !sameTime && roomIsLab === requiresLab);

        if (feasible || isRelevantRejection) {
          evaluations.push({
            candidateKey: `${faculty.name}|${room.name}|${slot.start}-${slot.end}`,
            faculty: faculty.name,
            room: room.name,
            start: slot.start,
            end: slot.end,
            feasible,
            score,
            rejectionReasons,
            selectionNotes,
            strategy,
          });
        }
      }
    }
  }

  evaluations.sort((a, b) => {
    if (a.feasible !== b.feasible) return a.feasible ? -1 : 1;
    if (a.score !== b.score) return b.score - a.score;
    return a.candidateKey.localeCompare(b.candidateKey);
  });

  const feasible = evaluations.filter((e) => e.feasible);
  const rejected = evaluations.filter((e) => !e.feasible).slice(0, 6);

  return [...feasible, ...rejected];
}

function buildHumanReason(
  original: TimetableSession,
  best: CandidateEvaluation,
  incident: IncidentRecord
): string {
  const origWindow = formatIntervalShort(original.start, original.end);
  const newWindow = formatIntervalShort(best.start, best.end);
  const parts: string[] = [];

  if (best.strategy === 'same_slot_faculty') {
    parts.push(
      `Replaced ${original.faculty} with ${best.faculty} for ${original.classGroup} ${original.subject} (${origWindow}) while preserving room ${best.room}.`
    );
  } else if (best.strategy === 'same_slot_room') {
    parts.push(
      `Relocated ${original.classGroup} ${original.subject} (${origWindow}) from ${original.room} to ${best.room}, keeping faculty ${best.faculty}.`
    );
  } else if (best.strategy === 'time_shift') {
    const facNote =
      best.faculty === original.faculty
        ? `preserving original faculty ${best.faculty}`
        : `with substitute faculty ${best.faculty}`;
    parts.push(
      `Shifted ${original.classGroup} ${original.subject} from ${origWindow} (${original.room}) to ${newWindow} (${best.room}), ${facNote}.`
    );
    if (original.requiresLab) {
      parts.push(
        `No certified lab was free during ${origWindow}; ${best.room} and ${best.faculty} are both verified free during ${newWindow}, and ${original.classGroup} has no class clash.`
      );
    }
  } else {
    parts.push(
      `Reassigned ${original.classGroup} ${original.subject} to ${best.faculty} in ${best.room} (${newWindow}).`
    );
  }

  const keyNote = best.selectionNotes.find((n) => n.includes('verified free'));
  if (keyNote && !parts.some((p) => p.includes('verified free'))) parts.push(keyNote);

  const loadNote = best.selectionNotes.find((n) => n.includes('zero back-to-back'));
  if (loadNote && best.strategy === 'same_slot_faculty') parts.push(loadNote);

  parts.push(`Resolves: ${incident.reasonSummary}.`);
  return parts.join(' ');
}

/**
 * Generates a complete, atomically validated recovery plan for an incident
 * on top of the current timetable and ALL active disruption windows.
 */
export function generateRecoveryPlan(
  incident: IncidentRecord,
  currentTimetable: TimetableSession[],
  existingDisruptions: DisruptionWindow[],
  options: SchedulerOptions = {}
): RecoveryPlan {
  const facultyResources = options.facultyResources ?? FACULTY_RESOURCES;
  const roomResources = options.roomResources ?? ROOM_RESOURCES;
  const baselineTimetable = options.baselineTimetable ?? INITIAL_TIMETABLE;

  const newDisruption: DisruptionWindow = {
    incidentId: incident.id,
    resourceType: incident.resourceType,
    resourceName: incident.resourceName,
    start: incident.start,
    end: incident.end,
    category: incident.category,
    reason: incident.reasonSummary,
  };

  const allDisruptions: DisruptionWindow[] = [...existingDisruptions, newDisruption];
  const workingTimetable = cloneSessions(currentTimetable);

  const affectedSessions = workingTimetable.filter((s) => {
    const slot = { start: s.start, end: s.end };
    return Boolean(
      isDisrupted('faculty', s.faculty, slot, [newDisruption]) ||
        isDisrupted('room', s.room, slot, [newDisruption])
    );
  });

  const repairedPreviousIds: string[] = Array.from(
    new Set(
      affectedSessions
        .filter((s) => s.modifiedByIncidentId && s.modifiedByIncidentId !== incident.id)
        .map((s) => s.modifiedByIncidentId as string)
    )
  );

  const proposals: RecoveryProposal[] = [];

  for (const target of affectedSessions) {
    const otherSessions = workingTimetable.filter((s) => s.id !== target.id);
    const alternatives = evaluateCandidatesForSession(
      target,
      otherSessions,
      allDisruptions,
      facultyResources,
      roomResources,
      baselineTimetable
    );

    const best = alternatives.find((a) => a.feasible);

    if (!best) {
      const idx = workingTimetable.findIndex((s) => s.id === target.id);
      if (idx !== -1) {
        workingTimetable[idx] = {
          ...workingTimetable[idx],
          status: 'unresolved',
        };
      }

      const reasonDetails = alternatives
        .slice(0, 3)
        .flatMap((a) => a.rejectionReasons)
        .slice(0, 3)
        .join(' ');

      proposals.push({
        sessionId: target.id,
        original: { ...target },
        status: 'no_solution',
        reason: `NO VALID SOLUTION found for ${target.classGroup} ${target.subject} (${formatIntervalShort(target.start, target.end)}).`,
        failureReason:
          reasonDetails ||
          'No available faculty, room, or time slot satisfies all hard constraints without creating a clash or violating lab requirements.',
        alternatives,
      });
      continue;
    }

    const reason = buildHumanReason(target, best, incident);

    const idx = workingTimetable.findIndex((s) => s.id === target.id);
    if (idx !== -1) {
      const preservedOriginal = target.originalValues ?? {
        start: target.start,
        end: target.end,
        faculty: target.faculty,
        room: target.room,
      };
      workingTimetable[idx] = {
        ...workingTimetable[idx],
        start: best.start,
        end: best.end,
        faculty: best.faculty,
        room: best.room,
        status: 'modified',
        originalValues: preservedOriginal,
        modifiedByIncidentId: incident.id,
        changeReason: reason,
      };
    }

    proposals.push({
      sessionId: target.id,
      original: { ...target },
      status: 'resolved',
      proposed: {
        start: best.start,
        end: best.end,
        faculty: best.faculty,
        room: best.room,
        strategy: best.strategy,
      },
      reason,
      alternatives,
    });
  }

  // Independent full-timetable validation BEFORE allowing commit
  const validationReport = validateTimetable(workingTimetable, {
    facultyResources,
    roomResources,
    baselineTimetable,
    disruptions: allDisruptions,
  });

  const resolvedCount = proposals.filter((p) => p.status === 'resolved').length;
  const unresolvedCount = proposals.filter((p) => p.status === 'no_solution').length;
  const canCommit = unresolvedCount === 0 && validationReport.status === 'VERIFIED';

  let summary: string;
  if (affectedSessions.length === 0) {
    summary = `No scheduled sessions are impacted by "${incident.reasonSummary}". Timetable remains fully verified.`;
  } else if (canCommit) {
    summary = `Resolved ${resolvedCount}/${affectedSessions.length} impacted session(s) with zero constraint violations.${repairedPreviousIds.length > 0 ? ' Earlier committed changes repaired seamlessly.' : ''}`;
  } else {
    summary = `NO VALID SOLUTION: ${unresolvedCount} of ${affectedSessions.length} impacted session(s) cannot be safely scheduled. Atomic commit blocked.`;
  }

  return {
    incidentId: incident.id,
    canCommit,
    hasAnyChanges: resolvedCount > 0,
    affectedCount: affectedSessions.length,
    resolvedCount,
    unresolvedCount,
    proposals,
    proposedTimetable: workingTimetable,
    validationReport,
    repairedPreviousIds,
    summary,
  };
}
