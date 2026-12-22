export type ResourceType = 'faculty' | 'room';
export type RoomType = 'classroom' | 'lab';
export type DataSource = 'official' | 'illustrative';
export type ThemePreference = 'dark' | 'light' | 'system';

export type IncidentCategory =
  | 'faculty_leave'
  | 'faculty_unavailable'
  | 'room_outage'
  | 'room_maintenance'
  | 'unknown';

export type SessionStatus = 'scheduled' | 'modified' | 'disrupted' | 'unresolved';

export interface TimeInterval {
  start: number; // 24-hour integer, e.g., 10, 11, 12, 13
  end: number;   // 24-hour integer, end > start
}

export interface TimetableSession {
  id: string;
  start: number;
  end: number;
  classGroup: string;
  subject: string;
  faculty: string;
  room: string;
  requiresLab: boolean;
  status: SessionStatus;
  dataSource?: DataSource; // Defaults to 'official' for backwards compatibility
  originalValues?: {
    start: number;
    end: number;
    faculty: string;
    room: string;
  };
  modifiedByIncidentId?: string;
  changeReason?: string;
}

export interface FacultyResource {
  name: string;
  aliases: string[];
  freeIntervals: TimeInterval[];
  departments?: string[];
  subjects?: string[];
  dataSource?: DataSource;
}

export interface RoomResource {
  name: string;
  aliases: string[];
  type: RoomType;
  freeIntervals: TimeInterval[];
  capacity?: number;
  dataSource?: DataSource;
}

export interface DisruptionWindow {
  incidentId: string;
  resourceType: ResourceType;
  resourceName: string;
  start: number;
  end: number;
  category: IncidentCategory;
  reason: string;
}

export interface ExtractionTrace {
  rawInput: string;
  normalizedInput: string;
  matchedResourcePhrase?: string;
  matchedTimePhrase?: string;
  matchedCategoryPhrase?: string;
  confidence: number;
  parserType: 'deterministic';
  notes: string[];
}

export interface ParsedIncident {
  valid: boolean;
  needsClarification: boolean;
  clarificationPrompt?: string;
  missingFields: ('resource' | 'time' | 'category')[];
  resourceType?: ResourceType;
  resourceName?: string;
  start?: number;
  end?: number;
  category: IncidentCategory;
  reasonSummary: string;
  affectedSessionIds: string[];
  trace: ExtractionTrace;
}

export interface IncidentRecord {
  id: string;
  createdAt: string;
  rawMessage: string;
  resourceType: ResourceType;
  resourceName: string;
  start: number;
  end: number;
  category: IncidentCategory;
  reasonSummary: string;
  status: 'pending' | 'recovered' | 'no_solution' | 'undone';
  affectedSessionIds: string[];
  trace: ExtractionTrace;
  committedAt?: string;
  recoverySummary?: string;
}

export interface CandidateEvaluation {
  candidateKey: string;
  faculty: string;
  room: string;
  start: number;
  end: number;
  feasible: boolean;
  score: number;
  rejectionReasons: string[];
  selectionNotes: string[];
  strategy: 'same_slot_faculty' | 'same_slot_room' | 'same_slot_both' | 'time_shift';
}

export interface RecoveryProposal {
  sessionId: string;
  original: TimetableSession;
  status: 'resolved' | 'no_solution';
  proposed?: {
    start: number;
    end: number;
    faculty: string;
    room: string;
    strategy: CandidateEvaluation['strategy'];
  };
  reason: string;
  alternatives: CandidateEvaluation[];
  failureReason?: string;
}

export interface RecoveryPlan {
  incidentId: string;
  canCommit: boolean;
  hasAnyChanges: boolean;
  affectedCount: number;
  resolvedCount: number;
  unresolvedCount: number;
  proposals: RecoveryProposal[];
  proposedTimetable: TimetableSession[];
  validationReport: ValidationReport;
  repairedPreviousIds: string[];
  summary: string;
}

export interface ValidationCheck {
  id: string;
  category:
    | 'teacher_clash'
    | 'class_clash'
    | 'room_clash'
    | 'resource_availability'
    | 'lab_requirement'
    | 'disruption_window';
  label: string;
  passed: boolean;
  severity: 'ok' | 'warning' | 'critical';
  message: string;
  explanation?: string;
  sessionIds: string[];
}

export interface ConflictDetail {
  type:
    | 'teacher_clash'
    | 'class_clash'
    | 'room_clash'
    | 'resource_availability'
    | 'lab_requirement'
    | 'disruption_window';
  message: string;
  sessionIds: string[];
  resource?: string;
  interval?: TimeInterval;
}

export interface ValidationReport {
  timestamp: string;
  teacherClashCount: number;
  classClashCount: number;
  roomClashCount: number;
  availabilityViolationCount: number;
  labViolationCount: number;
  disruptionViolationCount: number;
  totalIssues: number;
  status: 'VERIFIED' | 'CONFLICT';
  checks: ValidationCheck[];
  conflicts: ConflictDetail[];
}

export interface StudentAnnouncement {
  id: string;
  incidentId: string;
  sessionId: string;
  createdAt: string;
  classGroup: string;
  subject: string;
  originalTime: string;
  newTime: string;
  originalFaculty: string;
  newFaculty: string;
  originalRoom: string;
  newRoom: string;
  reason: string;
  title: string;
  body: string;
}

export interface CommitSnapshot {
  id: string;
  incidentId: string;
  committedAt: string;
  description: string;
  previousTimetable: TimetableSession[];
  nextTimetable: TimetableSession[];
  previousDisruptions: DisruptionWindow[];
  nextDisruptions: DisruptionWindow[];
  previousIncidents: IncidentRecord[];
  addedAnnouncements: StudentAnnouncement[];
}

export interface ActivityEvent {
  id: string;
  timestamp: string;
  type:
    | 'system_init'
    | 'incident_reported'
    | 'incident_clarification'
    | 'recovery_generated'
    | 'recovery_committed'
    | 'recovery_blocked'
    | 'recovery_undone'
    | 'announcement_generated'
    | 'demo_edited'
    | 'data_reset';
  title: string;
  description: string;
  severity: 'info' | 'success' | 'warning' | 'critical';
  incidentId?: string;
}

export interface AppState {
  timetable: TimetableSession[];
  initialTimetable: TimetableSession[];
  incidents: IncidentRecord[];
  disruptions: DisruptionWindow[];
  announcements: StudentAnnouncement[];
  snapshots: CommitSnapshot[];
  activityLog: ActivityEvent[];
  activeDraftIncident: IncidentRecord | null;
  activeRecoveryPlan: RecoveryPlan | null;
  lastUpdated: string;
  schemaVersion?: number;
}
