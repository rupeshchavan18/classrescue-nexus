import type {
  ActivityEvent,
  AppState,
  FacultyResource,
  RoomResource,
  TimetableSession,
} from '../types/domain';

/**
 * OFFICIAL SAMPLE TIMETABLE (SY-A & SY-B)
 * Strictly preserves the supplied problem statement records.
 */
export const OFFICIAL_TIMETABLE: TimetableSession[] = [
  {
    id: 'sess-sya-dsa-10',
    start: 10,
    end: 11,
    classGroup: 'SY-A',
    subject: 'DSA',
    faculty: 'Patil',
    room: '301',
    requiresLab: false,
    status: 'scheduled',
    dataSource: 'official',
  },
  {
    id: 'sess-sya-dbmslab-11',
    start: 11,
    end: 12,
    classGroup: 'SY-A',
    subject: 'DBMS Lab',
    faculty: 'Kulkarni',
    room: 'Lab 2',
    requiresLab: true,
    status: 'scheduled',
    dataSource: 'official',
  },
  {
    id: 'sess-syb-dsa-11',
    start: 11,
    end: 12,
    classGroup: 'SY-B',
    subject: 'DSA',
    faculty: 'Patil',
    room: '302',
    requiresLab: false,
    status: 'scheduled',
    dataSource: 'official',
  },
  {
    id: 'sess-syb-maths-12',
    start: 12,
    end: 13,
    classGroup: 'SY-B',
    subject: 'Maths',
    faculty: 'Joshi',
    room: '302',
    requiresLab: false,
    status: 'scheduled',
    dataSource: 'official',
  },
];

/**
 * ILLUSTRATIVE / DEMO DIVISION (SY-C)
 * The problem statement does not supply official SY-C entries.
 * These distinct illustrative sessions use separate demo faculty (Rao, Mehta)
 * and rooms (Lab 3, 304) so they participate fully in conflict validation
 * without altering or contaminating official SY-A / SY-B recovery outcomes.
 */
export const ILLUSTRATIVE_SYC_TIMETABLE: TimetableSession[] = [
  {
    id: 'sess-syc-oslab-10',
    start: 10,
    end: 11,
    classGroup: 'SY-C',
    subject: 'OS Lab',
    faculty: 'Rao',
    room: 'Lab 3',
    requiresLab: true,
    status: 'scheduled',
    dataSource: 'illustrative',
  },
  {
    id: 'sess-syc-cn-11',
    start: 11,
    end: 12,
    classGroup: 'SY-C',
    subject: 'Computer Networks',
    faculty: 'Mehta',
    room: '304',
    requiresLab: false,
    status: 'scheduled',
    dataSource: 'illustrative',
  },
  {
    id: 'sess-syc-se-12',
    start: 12,
    end: 13,
    classGroup: 'SY-C',
    subject: 'Software Eng.',
    faculty: 'Mehta',
    room: '304',
    requiresLab: false,
    status: 'scheduled',
    dataSource: 'illustrative',
  },
];

export const INITIAL_TIMETABLE: TimetableSession[] = [
  ...OFFICIAL_TIMETABLE,
  ...ILLUSTRATIVE_SYC_TIMETABLE,
];

/**
 * Faculty registry combining official problem-statement faculty
 * and clearly tagged illustrative SY-C demo faculty.
 */
export const FACULTY_RESOURCES: FacultyResource[] = [
  {
    name: 'Patil',
    aliases: ['patil', 'prof patil', 'prof. patil', 'patil sir', 'dr patil', 'mr patil'],
    freeIntervals: [],
    subjects: ['DSA'],
    dataSource: 'official',
  },
  {
    name: 'Kulkarni',
    aliases: ['kulkarni', 'prof kulkarni', 'prof. kulkarni', 'kulkarni sir', 'dr kulkarni', 'mr kulkarni'],
    freeIntervals: [{ start: 12, end: 13 }],
    subjects: ['DBMS Lab', 'DBMS'],
    dataSource: 'official',
  },
  {
    name: 'Joshi',
    aliases: ['joshi', 'prof joshi', 'prof. joshi', 'joshi sir', 'dr joshi', 'mr joshi', 'joshi mam', 'joshi madam'],
    freeIntervals: [{ start: 10, end: 12 }],
    subjects: ['Maths', 'DSA'],
    dataSource: 'official',
  },
  {
    name: 'Deshmukh',
    aliases: ['deshmukh', 'prof deshmukh', 'prof. deshmukh', 'deshmukh sir', 'dr deshmukh', 'mr deshmukh', 'deshmukh mam'],
    freeIntervals: [{ start: 11, end: 13 }],
    subjects: ['DSA', 'DBMS', 'Maths'],
    dataSource: 'official',
  },
  // Illustrative SY-C demo faculty
  {
    name: 'Rao',
    aliases: ['rao', 'prof rao', 'prof. rao', 'rao sir', 'dr rao', 'rao mam'],
    freeIntervals: [{ start: 11, end: 13 }],
    subjects: ['OS Lab', 'Computer Networks', 'Software Eng.'],
    dataSource: 'illustrative',
  },
  {
    name: 'Mehta',
    aliases: ['mehta', 'prof mehta', 'prof. mehta', 'mehta sir', 'dr mehta', 'mehta mam'],
    freeIntervals: [{ start: 10, end: 11 }],
    subjects: ['Computer Networks', 'Software Eng.', 'OS Lab'],
    dataSource: 'illustrative',
  },
];

/**
 * Room registry combining official problem-statement rooms
 * and clearly tagged illustrative SY-C demo spaces.
 */
export const ROOM_RESOURCES: RoomResource[] = [
  {
    name: '301',
    aliases: ['301', 'room 301', 'rm 301', 'cr 301', 'class 301'],
    type: 'classroom',
    freeIntervals: [],
    capacity: 60,
    dataSource: 'official',
  },
  {
    name: '302',
    aliases: ['302', 'room 302', 'rm 302', 'cr 302', 'class 302'],
    type: 'classroom',
    freeIntervals: [],
    capacity: 60,
    dataSource: 'official',
  },
  {
    name: '303',
    aliases: ['303', 'room 303', 'rm 303', 'cr 303', 'class 303'],
    type: 'classroom',
    freeIntervals: [{ start: 10, end: 13 }],
    capacity: 60,
    dataSource: 'official',
  },
  {
    name: 'Lab 1',
    aliases: ['lab 1', 'lab1', 'laboratory 1', 'computer lab 1'],
    type: 'lab',
    freeIntervals: [{ start: 12, end: 13 }],
    capacity: 30,
    dataSource: 'official',
  },
  {
    name: 'Lab 2',
    aliases: ['lab 2', 'lab2', 'laboratory 2', 'computer lab 2'],
    type: 'lab',
    freeIntervals: [],
    capacity: 30,
    dataSource: 'official',
  },
  // Illustrative SY-C demo rooms
  {
    name: '304',
    aliases: ['304', 'room 304', 'rm 304', 'cr 304', 'class 304'],
    type: 'classroom',
    freeIntervals: [{ start: 10, end: 13 }],
    capacity: 60,
    dataSource: 'illustrative',
  },
  {
    name: 'Lab 3',
    aliases: ['lab 3', 'lab3', 'laboratory 3', 'computer lab 3'],
    type: 'lab',
    freeIntervals: [{ start: 10, end: 11 }],
    capacity: 30,
    dataSource: 'illustrative',
  },
];

export const DEMO_INCIDENTS = [
  {
    id: 'demo-1',
    label: 'Demo 1: Patil on leave',
    message: 'Patil sir is on leave after 11.',
    hint: 'Reassigns SY-B DSA (11-12) from Patil to Deshmukh in Room 302',
    tag: 'Official',
  },
  {
    id: 'demo-2',
    label: 'Demo 2: Lab 2 outage',
    message: 'Lab 2 PCs are down today.',
    hint: 'Preserves Kulkarni & relocates SY-A DBMS Lab to Lab 1 during 12-1',
    tag: 'Official',
  },
  {
    id: 'demo-3',
    label: 'Cascade: Lab 1 outage',
    message: 'Lab 1 computers are down today.',
    hint: 'After Demo 2 (Lab 2 down), triggers NO VALID SOLUTION to verify atomic commit protection',
    tag: 'Stress Test',
  },
  {
    id: 'demo-4',
    label: 'SY-C Demo: Mehta leave',
    message: 'Mehta is absent after 12.',
    hint: 'Illustrative SY-C incident: reassigns SY-C Software Eng. (12-1) to Rao in 304',
    tag: 'Illustrative SY-C',
  },
];

export function cloneSessions(sessions: TimetableSession[]): TimetableSession[] {
  return sessions.map((s) => ({
    ...s,
    dataSource: s.dataSource ?? (s.classGroup === 'SY-C' ? 'illustrative' : 'official'),
    originalValues: s.originalValues ? { ...s.originalValues } : undefined,
  }));
}

export function createInitialAppState(): AppState {
  const now = new Date().toISOString();
  const initialActivity: ActivityEvent = {
    id: 'evt-init',
    timestamp: now,
    type: 'system_init',
    title: 'Academic Operations Schedule Initialized',
    description:
      'Loaded 4 official sessions (SY-A, SY-B) + 3 clearly labelled illustrative demo sessions (SY-C). All faculty, class, room, and lab constraints verified.',
    severity: 'info',
  };

  return {
    timetable: cloneSessions(INITIAL_TIMETABLE),
    initialTimetable: cloneSessions(INITIAL_TIMETABLE),
    incidents: [],
    disruptions: [],
    announcements: [],
    snapshots: [],
    activityLog: [initialActivity],
    activeDraftIncident: null,
    activeRecoveryPlan: null,
    lastUpdated: now,
    schemaVersion: 2,
  };
}
