import { FACULTY_RESOURCES, ROOM_RESOURCES } from '../data/seed';
import type {
  FacultyResource,
  IncidentCategory,
  ParsedIncident,
  ResourceType,
  RoomResource,
  TimetableSession,
} from '../types/domain';
import {
  ACADEMIC_DAY_END,
  ACADEMIC_DAY_START,
  formatIntervalShort,
  intervalsOverlap,
  normalizeAcademicHour,
} from './time';

interface ResourceMatch {
  type: ResourceType;
  name: string;
  matchedPhrase: string;
}

interface TimeMatch {
  start: number;
  end: number;
  matchedPhrase: string;
  notes: string[];
}

function findResource(
  lower: string,
  facultyResources: FacultyResource[],
  roomResources: RoomResource[]
): ResourceMatch | null {
  const candidates: Array<{ type: ResourceType; name: string; alias: string }> = [];
  for (const f of facultyResources) {
    for (const alias of f.aliases) {
      candidates.push({ type: 'faculty', name: f.name, alias: alias.toLowerCase() });
    }
  }
  for (const r of roomResources) {
    for (const alias of r.aliases) {
      candidates.push({ type: 'room', name: r.name, alias: alias.toLowerCase() });
    }
  }
  // Prefer longest alias match so "lab 2" beats "2" and "room 303" beats "303"
  candidates.sort((a, b) => b.alias.length - a.alias.length);

  for (const c of candidates) {
    const escaped = c.alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`\\b${escaped}\\b`, 'i');
    const match = lower.match(regex);
    if (match) {
      return {
        type: c.type,
        name: c.name,
        matchedPhrase: match[0],
      };
    }
  }
  return null;
}

function parseTimeWindow(lower: string): TimeMatch | null {
  const notes: string[] = [];

  // Full-day phrases
  const fullDayRegex = /\b(today|all day|full day|entire day|whole day|the whole day)\b/i;
  const fullDayMatch = lower.match(fullDayRegex);

  // Range: "between 11 and 12", "from 11 to 12", "11-12", "11 AM to 1 PM", "12-1"
  const betweenMatch = lower.match(
    /\b(?:between|from)\s+(\d{1,2})(?::00)?\s*(am|pm)?\s*(?:and|to|till|until|-|–)\s*(\d{1,2})(?::00)?\s*(am|pm)?\b/i
  );
  if (betweenMatch) {
    const start = normalizeAcademicHour(Number(betweenMatch[1]), betweenMatch[2]);
    const end = normalizeAcademicHour(Number(betweenMatch[3]), betweenMatch[4]);
    if (start !== null && end !== null && end > start) {
      const clampedStart = Math.max(ACADEMIC_DAY_START, start);
      const clampedEnd = Math.min(ACADEMIC_DAY_END, end);
      if (clampedEnd > clampedStart) {
        notes.push(`Normalized range "${betweenMatch[0]}" → [${clampedStart}, ${clampedEnd}).`);
        return {
          start: clampedStart,
          end: clampedEnd,
          matchedPhrase: betweenMatch[0],
          notes,
        };
      }
    }
  }

  // Bare range like "11-12", "10 to 11", "12-1", "11 am - 1 pm"
  const bareRangeMatch = lower.match(
    /\b(\d{1,2})(?::00)?\s*(am|pm)?\s*(?:-|–|to|till|until)\s*(\d{1,2})(?::00)?\s*(am|pm)?\b/i
  );
  if (bareRangeMatch) {
    const start = normalizeAcademicHour(Number(bareRangeMatch[1]), bareRangeMatch[2]);
    const end = normalizeAcademicHour(Number(bareRangeMatch[3]), bareRangeMatch[4]);
    if (start !== null && end !== null && end > start) {
      const clampedStart = Math.max(ACADEMIC_DAY_START, start);
      const clampedEnd = Math.min(ACADEMIC_DAY_END, end);
      if (clampedEnd > clampedStart) {
        notes.push(`Normalized range "${bareRangeMatch[0]}" → [${clampedStart}, ${clampedEnd}).`);
        return {
          start: clampedStart,
          end: clampedEnd,
          matchedPhrase: bareRangeMatch[0],
          notes,
        };
      }
    }
  }

  // "after 11", "post 11 AM", "from 12", "starting 11", "onwards from 11", "since 11"
  const afterMatch = lower.match(
    /\b(?:after|post|from|starting|starting at|onwards from|since)\s+(\d{1,2})(?::00)?\s*(am|pm)?\b/i
  );
  if (afterMatch) {
    const start = normalizeAcademicHour(Number(afterMatch[1]), afterMatch[2]);
    if (start !== null && start >= ACADEMIC_DAY_START && start < ACADEMIC_DAY_END) {
      notes.push(`Interpreted "${afterMatch[0]}" as open-ended until academic day close (${ACADEMIC_DAY_END}:00).`);
      return {
        start,
        end: ACADEMIC_DAY_END,
        matchedPhrase: afterMatch[0],
        notes,
      };
    }
  }

  // "before 12", "till 12", "until 12", "up to 12"
  const beforeMatch = lower.match(
    /\b(?:before|till|until|up to|upto)\s+(\d{1,2})(?::00)?\s*(am|pm)?\b/i
  );
  if (beforeMatch) {
    const end = normalizeAcademicHour(Number(beforeMatch[1]), beforeMatch[2]);
    if (end !== null && end > ACADEMIC_DAY_START && end <= ACADEMIC_DAY_END) {
      notes.push(`Interpreted "${beforeMatch[0]}" as academic day start (${ACADEMIC_DAY_START}:00) until ${end}:00.`);
      return {
        start: ACADEMIC_DAY_START,
        end,
        matchedPhrase: beforeMatch[0],
        notes,
      };
    }
  }

  // Single hour slot "at 11", "at 11 AM", "for 12 PM"
  const atMatch = lower.match(/\b(?:at|for|during)\s+(\d{1,2})(?::00)?\s*(am|pm)?\b/i);
  if (atMatch) {
    const start = normalizeAcademicHour(Number(atMatch[1]), atMatch[2]);
    if (start !== null && start >= ACADEMIC_DAY_START && start < ACADEMIC_DAY_END) {
      const end = start + 1;
      notes.push(`Interpreted single slot "${atMatch[0]}" as 1-hour period [${start}, ${end}).`);
      return {
        start,
        end,
        matchedPhrase: atMatch[0],
        notes,
      };
    }
  }

  // Full day fallback (must be explicitly stated in message)
  if (fullDayMatch) {
    notes.push(`Interpreted "${fullDayMatch[0]}" as full academic schedule [${ACADEMIC_DAY_START}, ${ACADEMIC_DAY_END}).`);
    return {
      start: ACADEMIC_DAY_START,
      end: ACADEMIC_DAY_END,
      matchedPhrase: fullDayMatch[0],
      notes,
    };
  }

  return null;
}

function detectCategory(
  lower: string,
  resourceType?: ResourceType
): { category: IncidentCategory; matchedPhrase?: string; reasonLabel: string } {
  if (/\b(on leave|leave|absent|sick|medical|emergency|unwell|out of town|not coming)\b/i.test(lower)) {
    const m = lower.match(/\b(on leave|leave|absent|sick|medical|emergency|unwell|out of town|not coming)\b/i);
    return {
      category: resourceType === 'room' ? 'room_outage' : 'faculty_leave',
      matchedPhrase: m?.[0],
      reasonLabel: resourceType === 'room' ? 'Room outage' : 'Faculty leave / absence',
    };
  }
  if (/\b(down|broken|pc|pcs|computer|computers|power|outage|projector|ac|network|internet|offline|fault|not working|issue|damaged|crash|crashed)\b/i.test(lower)) {
    const m = lower.match(/\b(down|broken|pc|pcs|computer|computers|power|outage|projector|ac|network|internet|offline|fault|not working|issue|damaged|crash|crashed)\b/i);
    return {
      category: resourceType === 'faculty' ? 'faculty_unavailable' : 'room_outage',
      matchedPhrase: m?.[0],
      reasonLabel: resourceType === 'faculty' ? 'Faculty unavailable' : 'Equipment / room outage',
    };
  }
  if (/\b(maintenance|repair|renovation|reserved|blocked|inspection|cleaning|locked|closed)\b/i.test(lower)) {
    const m = lower.match(/\b(maintenance|repair|renovation|reserved|blocked|inspection|cleaning|locked|closed)\b/i);
    return {
      category: resourceType === 'faculty' ? 'faculty_unavailable' : 'room_maintenance',
      matchedPhrase: m?.[0],
      reasonLabel: resourceType === 'faculty' ? 'Faculty unavailable' : 'Room maintenance / reserved',
    };
  }
  if (/\b(unavailable|not available|won't be available|wont be available|cannot attend|can't attend|busy|free|cancelled|canceled|away)\b/i.test(lower)) {
    const m = lower.match(/\b(unavailable|not available|won't be available|wont be available|cannot attend|can't attend|busy|free|cancelled|canceled|away)\b/i);
    return {
      category: resourceType === 'room' ? 'room_outage' : 'faculty_unavailable',
      matchedPhrase: m?.[0],
      reasonLabel: resourceType === 'room' ? 'Room unavailable' : 'Faculty unavailable',
    };
  }
  return {
    category: 'unknown',
    reasonLabel: 'Unspecified disruption',
  };
}

/**
 * Deterministic Natural-Language Incident Parser.
 * Never invents missing resources or time windows — requests clarification when ambiguous.
 */
export function parseIncidentMessage(
  rawInput: string,
  currentTimetable: TimetableSession[],
  facultyResources: FacultyResource[] = FACULTY_RESOURCES,
  roomResources: RoomResource[] = ROOM_RESOURCES
): ParsedIncident {
  const trimmed = rawInput.trim();
  const normalized = trimmed.replace(/\s+/g, ' ').toLowerCase();

  if (!trimmed) {
    return {
      valid: false,
      needsClarification: true,
      clarificationPrompt:
        'Please describe the incident with the affected faculty member or room and the time window (e.g., "Patil sir is on leave after 11." or "Lab 2 PCs are down today.").',
      missingFields: ['resource', 'time', 'category'],
      category: 'unknown',
      reasonSummary: 'Empty incident description',
      affectedSessionIds: [],
      trace: {
        rawInput,
        normalizedInput: normalized,
        confidence: 0,
        parserType: 'deterministic',
        notes: ['Input was empty.'],
      },
    };
  }

  const resourceMatch = findResource(normalized, facultyResources, roomResources);
  const timeMatch = parseTimeWindow(normalized);
  const categoryMatch = detectCategory(normalized, resourceMatch?.type);

  const missingFields: ('resource' | 'time' | 'category')[] = [];
  if (!resourceMatch) missingFields.push('resource');
  if (!timeMatch) missingFields.push('time');

  const notes: string[] = [...(timeMatch?.notes ?? [])];
  if (resourceMatch) {
    notes.push(`Matched ${resourceMatch.type} "${resourceMatch.name}" from phrase "${resourceMatch.matchedPhrase}".`);
  } else {
    notes.push('Could not match a known faculty member (Patil, Kulkarni, Joshi, Deshmukh) or room (301, 302, 303, Lab 1, Lab 2).');
  }
  if (!timeMatch) {
    notes.push('Could not identify a disruption time window within 10:00 AM – 1:00 PM.');
  }
  if (categoryMatch.matchedPhrase) {
    notes.push(`Classified category as "${categoryMatch.category}" from "${categoryMatch.matchedPhrase}".`);
  } else {
    notes.push('No explicit outage/leave keyword detected; inferred disruption intent requires caution.');
  }

  // If resource or time is missing, never invent values — ask for clarification
  if (missingFields.length > 0) {
    const questions: string[] = [];
    if (!resourceMatch) {
      questions.push(
        'Which faculty member or room is affected (e.g., Patil, Kulkarni, Joshi, Deshmukh, Room 301–303, Lab 1, or Lab 2)?'
      );
    }
    if (!timeMatch) {
      questions.push(
        'What is the disruption time window (e.g., "after 11", "between 11 and 12", "from 12", or "today")?'
      );
    }

    const confidence =
      (resourceMatch ? 0.45 : 0) +
      (timeMatch ? 0.4 : 0) +
      (categoryMatch.matchedPhrase ? 0.15 : 0);

    return {
      valid: false,
      needsClarification: true,
      clarificationPrompt: `Clarification required: ${questions.join(' ')}`,
      missingFields,
      resourceType: resourceMatch?.type,
      resourceName: resourceMatch?.name,
      start: timeMatch?.start,
      end: timeMatch?.end,
      category: categoryMatch.category,
      reasonSummary: categoryMatch.reasonLabel,
      affectedSessionIds: [],
      trace: {
        rawInput: trimmed,
        normalizedInput: normalized,
        matchedResourcePhrase: resourceMatch?.matchedPhrase,
        matchedTimePhrase: timeMatch?.matchedPhrase,
        matchedCategoryPhrase: categoryMatch.matchedPhrase,
        confidence: Number(confidence.toFixed(2)),
        parserType: 'deterministic',
        notes,
      },
    };
  }

  // Find affected timetable sessions
  const affected = currentTimetable.filter((session) => {
    const overlaps = intervalsOverlap(
      { start: session.start, end: session.end },
      { start: timeMatch!.start, end: timeMatch!.end }
    );
    if (!overlaps) return false;
    if (resourceMatch!.type === 'faculty') {
      return session.faculty.toLowerCase() === resourceMatch!.name.toLowerCase();
    }
    return session.room.toLowerCase() === resourceMatch!.name.toLowerCase();
  });

  notes.push(
    `Scanned ${currentTimetable.length} active session(s); found ${affected.length} directly impacted session(s).`
  );

  const confidence = Math.min(
    0.99,
    (resourceMatch ? 0.48 : 0) +
      (timeMatch ? 0.37 : 0) +
      (categoryMatch.matchedPhrase ? 0.13 : 0.05)
  );

  const windowLabel = formatIntervalShort(timeMatch!.start, timeMatch!.end);
  const reasonSummary =
    categoryMatch.matchedPhrase
      ? `${resourceMatch!.name} — ${categoryMatch.reasonLabel} (${windowLabel})`
      : `${resourceMatch!.name} unavailable (${windowLabel})`;

  return {
    valid: true,
    needsClarification: false,
    missingFields: [],
    resourceType: resourceMatch!.type,
    resourceName: resourceMatch!.name,
    start: timeMatch!.start,
    end: timeMatch!.end,
    category: categoryMatch.category,
    reasonSummary,
    affectedSessionIds: affected.map((s) => s.id),
    trace: {
      rawInput: trimmed,
      normalizedInput: normalized,
      matchedResourcePhrase: resourceMatch!.matchedPhrase,
      matchedTimePhrase: timeMatch!.matchedPhrase,
      matchedCategoryPhrase: categoryMatch.matchedPhrase,
      confidence: Number(confidence.toFixed(2)),
      parserType: 'deterministic',
      notes,
    },
  };
}
