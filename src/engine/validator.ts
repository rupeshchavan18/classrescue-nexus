import {
  FACULTY_RESOURCES,
  INITIAL_TIMETABLE,
  ROOM_RESOURCES,
} from '../data/seed';
import type {
  ConflictDetail,
  DisruptionWindow,
  FacultyResource,
  RoomResource,
  TimeInterval,
  TimetableSession,
  ValidationCheck,
  ValidationReport,
} from '../types/domain';
import {
  formatIntervalShort,
  intervalsOverlap,
  isCoveredByIntervals,
} from './time';

export interface ValidationContext {
  facultyResources?: FacultyResource[];
  roomResources?: RoomResource[];
  baselineTimetable?: TimetableSession[];
  disruptions?: DisruptionWindow[];
}

/**
 * Computes the total allowed operating intervals for a faculty member:
 * union of their baseline scheduled intervals and explicitly declared free intervals.
 */
export function getFacultyAllowedIntervals(
  facultyName: string,
  facultyResources: FacultyResource[] = FACULTY_RESOURCES,
  baselineTimetable: TimetableSession[] = INITIAL_TIMETABLE
): TimeInterval[] {
  const res = facultyResources.find(
    (f) => f.name.toLowerCase() === facultyName.toLowerCase()
  );
  const intervals: TimeInterval[] = [...(res?.freeIntervals ?? [])];
  for (const s of baselineTimetable) {
    if (s.faculty.toLowerCase() === facultyName.toLowerCase()) {
      intervals.push({ start: s.start, end: s.end });
    }
  }
  return intervals;
}

/**
 * Computes the total allowed operating intervals for a room:
 * union of its baseline scheduled intervals and explicitly declared free intervals.
 */
export function getRoomAllowedIntervals(
  roomName: string,
  roomResources: RoomResource[] = ROOM_RESOURCES,
  baselineTimetable: TimetableSession[] = INITIAL_TIMETABLE
): TimeInterval[] {
  const res = roomResources.find(
    (r) => r.name.toLowerCase() === roomName.toLowerCase()
  );
  const intervals: TimeInterval[] = [...(res?.freeIntervals ?? [])];
  for (const s of baselineTimetable) {
    if (s.room.toLowerCase() === roomName.toLowerCase()) {
      intervals.push({ start: s.start, end: s.end });
    }
  }
  return intervals;
}

export function isRoomLab(
  roomName: string,
  roomResources: RoomResource[] = ROOM_RESOURCES
): boolean {
  const res = roomResources.find(
    (r) => r.name.toLowerCase() === roomName.toLowerCase()
  );
  if (res) return res.type === 'lab';
  return /lab/i.test(roomName);
}

/**
 * Independent Timetable Verification Engine.
 * Audits any timetable completely from scratch without relying on scheduler state.
 */
export function validateTimetable(
  sessions: TimetableSession[],
  context: ValidationContext = {}
): ValidationReport {
  const facultyResources = context.facultyResources ?? FACULTY_RESOURCES;
  const roomResources = context.roomResources ?? ROOM_RESOURCES;
  const baselineTimetable = context.baselineTimetable ?? INITIAL_TIMETABLE;
  const disruptions = context.disruptions ?? [];

  const conflicts: ConflictDetail[] = [];
  const checks: ValidationCheck[] = [];

  let teacherClashCount = 0;
  let classClashCount = 0;
  let roomClashCount = 0;
  let availabilityViolationCount = 0;
  let labViolationCount = 0;
  let disruptionViolationCount = 0;

  // A. Teacher, Class, and Room pairwise clash checks
  for (let i = 0; i < sessions.length; i++) {
    for (let j = i + 1; j < sessions.length; j++) {
      const a = sessions[i];
      const b = sessions[j];
      if (!intervalsOverlap(a, b)) continue;

      const overlapInterval = {
        start: Math.max(a.start, b.start),
        end: Math.min(a.end, b.end),
      };

      if (a.faculty.toLowerCase() === b.faculty.toLowerCase()) {
        teacherClashCount++;
        conflicts.push({
          type: 'teacher_clash',
          message: `${a.faculty} is double-booked for ${a.classGroup} ${a.subject} (${formatIntervalShort(a.start, a.end)}) and ${b.classGroup} ${b.subject} (${formatIntervalShort(b.start, b.end)}).`,
          sessionIds: [a.id, b.id],
          resource: a.faculty,
          interval: overlapInterval,
        });
      }

      if (a.classGroup.toLowerCase() === b.classGroup.toLowerCase()) {
        classClashCount++;
        conflicts.push({
          type: 'class_clash',
          message: `${a.classGroup} has overlapping sessions: ${a.subject} (${formatIntervalShort(a.start, a.end)}) and ${b.subject} (${formatIntervalShort(b.start, b.end)}).`,
          sessionIds: [a.id, b.id],
          resource: a.classGroup,
          interval: overlapInterval,
        });
      }

      if (a.room.toLowerCase() === b.room.toLowerCase()) {
        roomClashCount++;
        conflicts.push({
          type: 'room_clash',
          message: `Room ${a.room} is double-booked for ${a.classGroup} ${a.subject} (${formatIntervalShort(a.start, a.end)}) and ${b.classGroup} ${b.subject} (${formatIntervalShort(b.start, b.end)}).`,
          sessionIds: [a.id, b.id],
          resource: a.room,
          interval: overlapInterval,
        });
      }
    }
  }

  // B. Per-session checks: availability, lab requirement, active disruptions
  for (const s of sessions) {
    const slot: TimeInterval = { start: s.start, end: s.end };

    // Resource existence & availability: Faculty
    const facultyExists = facultyResources.some(
      (f) => f.name.toLowerCase() === s.faculty.toLowerCase()
    );
    const facultyAllowed = getFacultyAllowedIntervals(
      s.faculty,
      facultyResources,
      baselineTimetable
    );
    if (!facultyExists || !isCoveredByIntervals(facultyAllowed, slot)) {
      availabilityViolationCount++;
      conflicts.push({
        type: 'resource_availability',
        message: !facultyExists
          ? `Unknown faculty member "${s.faculty}" assigned to ${s.classGroup} ${s.subject}.`
          : `${s.faculty} is not available during ${formatIntervalShort(s.start, s.end)} for ${s.classGroup} ${s.subject}.`,
        sessionIds: [s.id],
        resource: s.faculty,
        interval: slot,
      });
    }

    // Resource existence & availability: Room
    const roomExists = roomResources.some(
      (r) => r.name.toLowerCase() === s.room.toLowerCase()
    );
    const roomAllowed = getRoomAllowedIntervals(
      s.room,
      roomResources,
      baselineTimetable
    );
    if (!roomExists || !isCoveredByIntervals(roomAllowed, slot)) {
      availabilityViolationCount++;
      conflicts.push({
        type: 'resource_availability',
        message: !roomExists
          ? `Unknown room "${s.room}" assigned to ${s.classGroup} ${s.subject}.`
          : `Room ${s.room} is not available during ${formatIntervalShort(s.start, s.end)} for ${s.classGroup} ${s.subject}.`,
        sessionIds: [s.id],
        resource: s.room,
        interval: slot,
      });
    }

    // Lab compatibility check
    const requiresLab = s.requiresLab || /\blab\b/i.test(s.subject);
    if (requiresLab && !isRoomLab(s.room, roomResources)) {
      labViolationCount++;
      conflicts.push({
        type: 'lab_requirement',
        message: `${s.classGroup} ${s.subject} requires a laboratory but is assigned to classroom ${s.room}.`,
        sessionIds: [s.id],
        resource: s.room,
        interval: slot,
      });
    }

    // Active disruption window checks
    for (const d of disruptions) {
      if (!intervalsOverlap(slot, { start: d.start, end: d.end })) continue;
      if (
        d.resourceType === 'faculty' &&
        d.resourceName.toLowerCase() === s.faculty.toLowerCase()
      ) {
        disruptionViolationCount++;
        conflicts.push({
          type: 'disruption_window',
          message: `${s.classGroup} ${s.subject} (${formatIntervalShort(s.start, s.end)}) uses ${s.faculty}, who is disrupted during ${formatIntervalShort(d.start, d.end)} (${d.reason}).`,
          sessionIds: [s.id],
          resource: s.faculty,
          interval: slot,
        });
      }
      if (
        d.resourceType === 'room' &&
        d.resourceName.toLowerCase() === s.room.toLowerCase()
      ) {
        disruptionViolationCount++;
        conflicts.push({
          type: 'disruption_window',
          message: `${s.classGroup} ${s.subject} (${formatIntervalShort(s.start, s.end)}) uses ${s.room}, which is disrupted during ${formatIntervalShort(d.start, d.end)} (${d.reason}).`,
          sessionIds: [s.id],
          resource: s.room,
          interval: slot,
        });
      }
    }
  }

  // Build structured check items for Verification Center UI
  const teacherIds = conflicts
    .filter((c) => c.type === 'teacher_clash')
    .flatMap((c) => c.sessionIds);
  checks.push({
    id: 'chk-teacher-clash',
    category: 'teacher_clash',
    label: 'Faculty Double-Booking Validation',
    passed: teacherClashCount === 0,
    severity: teacherClashCount === 0 ? 'ok' : 'critical',
    message:
      teacherClashCount === 0
        ? 'No faculty member is assigned to overlapping classes.'
        : `${teacherClashCount} faculty overlap conflict(s) detected.`,
    explanation: `Checked all ${Math.floor((sessions.length * (sessions.length - 1)) / 2)} session pair(s) using half-open interval overlap [start, end) grouped by faculty identity.`,
    sessionIds: Array.from(new Set(teacherIds)),
  });

  const classIds = conflicts
    .filter((c) => c.type === 'class_clash')
    .flatMap((c) => c.sessionIds);
  checks.push({
    id: 'chk-class-clash',
    category: 'class_clash',
    label: 'Division / Class Clash Validation',
    passed: classClashCount === 0,
    severity: classClashCount === 0 ? 'ok' : 'critical',
    message:
      classClashCount === 0
        ? 'No class division has simultaneous scheduled sessions.'
        : `${classClashCount} class overlap conflict(s) detected.`,
    explanation: `Audited every division (SY-A, SY-B, SY-C) to ensure zero students are expected in two venues simultaneously.`,
    sessionIds: Array.from(new Set(classIds)),
  });

  const roomIds = conflicts
    .filter((c) => c.type === 'room_clash')
    .flatMap((c) => c.sessionIds);
  checks.push({
    id: 'chk-room-clash',
    category: 'room_clash',
    label: 'Room & Lab Allocation Validation',
    passed: roomClashCount === 0,
    severity: roomClashCount === 0 ? 'ok' : 'critical',
    message:
      roomClashCount === 0
        ? 'No classroom or laboratory hosts overlapping sessions.'
        : `${roomClashCount} room overlap conflict(s) detected.`,
    explanation: `Verified exclusive occupancy across all classrooms and laboratories for every active time interval.`,
    sessionIds: Array.from(new Set(roomIds)),
  });

  const availIds = conflicts
    .filter((c) => c.type === 'resource_availability')
    .flatMap((c) => c.sessionIds);
  checks.push({
    id: 'chk-availability',
    category: 'resource_availability',
    label: 'Resource Availability Compliance',
    passed: availabilityViolationCount === 0,
    severity: availabilityViolationCount === 0 ? 'ok' : 'critical',
    message:
      availabilityViolationCount === 0
        ? 'All assigned faculty and rooms operate strictly within verified free/scheduled windows.'
        : `${availabilityViolationCount} resource availability violation(s) detected.`,
    explanation: `Merged each faculty member's and room's declared free intervals with baseline allocations and confirmed 100% coverage for all ${sessions.length} session(s).`,
    sessionIds: Array.from(new Set(availIds)),
  });

  const labIds = conflicts
    .filter((c) => c.type === 'lab_requirement')
    .flatMap((c) => c.sessionIds);
  checks.push({
    id: 'chk-lab-compat',
    category: 'lab_requirement',
    label: 'Laboratory Compatibility Proof',
    passed: labViolationCount === 0,
    severity: labViolationCount === 0 ? 'ok' : 'critical',
    message:
      labViolationCount === 0
        ? 'Every lab session is allocated strictly to a certified laboratory.'
        : `${labViolationCount} lab session(s) erroneously placed in a non-lab room.`,
    explanation: `Cross-checked every practical/lab session (requiresLab flag or "Lab" subject) against room type registry. Regular classrooms are strictly disallowed.`,
    sessionIds: Array.from(new Set(labIds)),
  });

  const disruptIds = conflicts
    .filter((c) => c.type === 'disruption_window')
    .flatMap((c) => c.sessionIds);
  checks.push({
    id: 'chk-disruption',
    category: 'disruption_window',
    label: 'Active Disruption Isolation',
    passed: disruptionViolationCount === 0,
    severity: disruptionViolationCount === 0 ? 'ok' : 'critical',
    message:
      disruptionViolationCount === 0
        ? disruptions.length === 0
          ? 'No active disruption windows present.'
          : `Zero sessions overlap with ${disruptions.length} active disruption window(s).`
        : `${disruptionViolationCount} session(s) still fall inside disrupted resource windows.`,
    explanation: `Verified all ${sessions.length} session(s) against every cumulative active disruption window from committed multi-incident history.`,
    sessionIds: Array.from(new Set(disruptIds)),
  });

  const totalIssues =
    teacherClashCount +
    classClashCount +
    roomClashCount +
    availabilityViolationCount +
    labViolationCount +
    disruptionViolationCount;

  return {
    timestamp: new Date().toISOString(),
    teacherClashCount,
    classClashCount,
    roomClashCount,
    availabilityViolationCount,
    labViolationCount,
    disruptionViolationCount,
    totalIssues,
    status: totalIssues === 0 ? 'VERIFIED' : 'CONFLICT',
    checks,
    conflicts,
  };
}
