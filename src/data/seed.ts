import type {
  ActivityEvent,
  AppState,
  FacultyResource,
  RoomResource,
  TimetableSession,
} from '../types/domain';

export const INITIAL_TIMETABLE: TimetableSession[] = [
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
  },
];

/**
 * Available resource registry built directly from the specification:
 * - Joshi: free 10-12 (also assigned 12-1 SY-B Maths)
 * - Deshmukh: free 11-1 (11-13)
 * - Kulkarni: free 12-1 (also assigned 11-12 SY-A DBMS Lab)
 * - Patil: assigned 10-12 (no extra free slot listed)
 */
export const FACULTY_RESOURCES: FacultyResource[] = [
  {
    name: 'Patil',
    aliases: ['patil', 'prof patil', 'prof. patil', 'patil sir', 'dr patil', 'mr patil'],
    freeIntervals: [],
    subjects: ['DSA'],
  },
  {
    name: 'Kulkarni',
    aliases: ['kulkarni', 'prof kulkarni', 'prof. kulkarni', 'kulkarni sir', 'dr kulkarni', 'mr kulkarni'],
    freeIntervals: [{ start: 12, end: 13 }],
    subjects: ['DBMS Lab', 'DBMS'],
  },
  {
    name: 'Joshi',
    aliases: ['joshi', 'prof joshi', 'prof. joshi', 'joshi sir', 'dr joshi', 'mr joshi', 'joshi mam', 'joshi madam'],
    freeIntervals: [{ start: 10, end: 12 }],
    subjects: ['Maths', 'DSA'],
  },
  {
    name: 'Deshmukh',
    aliases: ['deshmukh', 'prof deshmukh', 'prof. deshmukh', 'deshmukh sir', 'dr deshmukh', 'mr deshmukh', 'deshmukh mam'],
    freeIntervals: [{ start: 11, end: 13 }],
    subjects: ['DSA', 'DBMS', 'Maths'],
  },
];

/**
 * Room registry built directly from the specification:
 * - Room 303: classroom, free 10-1 (10-13)
 * - Lab 1: lab, free 12-1 (12-13)
 * - 301, 302: classrooms (used in initial timetable)
 * - Lab 2: lab (used in initial timetable)
 */
export const ROOM_RESOURCES: RoomResource[] = [
  {
    name: '301',
    aliases: ['301', 'room 301', 'rm 301', 'cr 301', 'class 301'],
    type: 'classroom',
    freeIntervals: [],
    capacity: 60,
  },
  {
    name: '302',
    aliases: ['302', 'room 302', 'rm 302', 'cr 302', 'class 302'],
    type: 'classroom',
    freeIntervals: [],
    capacity: 60,
  },
  {
    name: '303',
    aliases: ['303', 'room 303', 'rm 303', 'cr 303', 'class 303'],
    type: 'classroom',
    freeIntervals: [{ start: 10, end: 13 }],
    capacity: 60,
  },
  {
    name: 'Lab 1',
    aliases: ['lab 1', 'lab1', 'laboratory 1', 'computer lab 1'],
    type: 'lab',
    freeIntervals: [{ start: 12, end: 13 }],
    capacity: 30,
  },
  {
    name: 'Lab 2',
    aliases: ['lab 2', 'lab2', 'laboratory 2', 'computer lab 2'],
    type: 'lab',
    freeIntervals: [],
    capacity: 30,
  },
];

export const DEMO_INCIDENTS = [
  {
    id: 'demo-1',
    label: 'Demo 1: Patil on leave',
    message: 'Patil sir is on leave after 11.',
    hint: 'Reassigns SY-B DSA (11-12) from Patil to Deshmukh in Room 302',
  },
  {
    id: 'demo-2',
    label: 'Demo 2: Lab 2 outage',
    message: 'Lab 2 PCs are down today.',
    hint: 'Relocates SY-A DBMS Lab to Lab 1 during 12-1 (Kulkarni & Lab 1 free, SY-A clear)',
  },
  {
    id: 'demo-3',
    label: 'Cascade: Lab 1 outage',
    message: 'Lab 1 computers are down today.',
    hint: 'After Demo 2 (Lab 2 down), triggers NO VALID SOLUTION to verify atomic commit protection',
  },
  {
    id: 'demo-4',
    label: 'Room 303 blocked',
    message: 'Room 303 is unavailable from 12.',
    hint: 'Marks Room 303 offline for 12-1 and verifies no active session is affected',
  },
];

export function cloneSessions(sessions: TimetableSession[]): TimetableSession[] {
  return sessions.map((s) => ({
    ...s,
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
      'Loaded baseline timetable (4 sessions, 4 faculty members, 5 rooms/labs). All teacher, class, room, and lab constraints verified.',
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
  };
}
