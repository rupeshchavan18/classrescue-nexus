import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  cloneSessions,
  createInitialAppState,
  FACULTY_RESOURCES,
  ILLUSTRATIVE_SYC_TIMETABLE,
  ROOM_RESOURCES,
} from '../data/seed';
import { generateAnnouncementsForPlan } from '../engine/announcements';
import { parseIncidentMessage } from '../engine/parser';
import { generateRecoveryPlan } from '../engine/scheduler';
import { validateTimetable } from '../engine/validator';
import type {
  ActivityEvent,
  AppState,
  CommitSnapshot,
  DisruptionWindow,
  IncidentRecord,
  ParsedIncident,
  RecoveryPlan,
  TimetableSession,
  ValidationReport,
} from '../types/domain';

const STORAGE_KEY = 'classrescue_nexus_state_v1';

interface AppContextValue {
  state: AppState;
  validationReport: ValidationReport;
  metrics: {
    totalSessions: number;
    officialSessions: number;
    illustrativeSessions: number;
    activeIncidents: number;
    affectedClasses: number;
    recoveredClasses: number;
    pendingResolutions: number;
    integrityScore: number;
    integrityStatus: 'VERIFIED' | 'CONFLICT';
  };
  parseIncident: (message: string) => ParsedIncident;
  stageIncident: (message: string) => { parsed: ParsedIncident; plan?: RecoveryPlan };
  commitActiveRecovery: () => { ok: boolean; message: string };
  discardDraft: () => void;
  undoLastCommit: () => { ok: boolean; message: string };
  resetDemoData: () => void;
  runQuickDemo: (message: string) => { parsed: ParsedIncident; plan?: RecoveryPlan };
  updateIllustrativeSession: (
    sessionId: string,
    updates: Partial<Pick<TimetableSession, 'subject' | 'faculty' | 'room' | 'start' | 'end' | 'requiresLab'>>
  ) => { ok: boolean; message: string };
}

const AppStateContext = createContext<AppContextValue | null>(null);

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

/**
 * Loads persisted state with seamless backwards compatibility:
 * preserves existing v1 incidents/recoveries/notices/snapshots and appends
 * clearly labelled illustrative SY-C demo sessions if missing.
 */
function loadPersistedState(): AppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialAppState();
    const parsed = JSON.parse(raw) as AppState;
    if (!parsed || !Array.isArray(parsed.timetable) || parsed.timetable.length === 0) {
      return createInitialAppState();
    }

    const normalizedTimetable = cloneSessions(parsed.timetable);
    const normalizedInitial = cloneSessions(parsed.initialTimetable ?? parsed.timetable);

    const hasSyc = normalizedTimetable.some((s) => s.classGroup === 'SY-C');
    if (!hasSyc) {
      normalizedTimetable.push(...cloneSessions(ILLUSTRATIVE_SYC_TIMETABLE));
    }
    const initHasSyc = normalizedInitial.some((s) => s.classGroup === 'SY-C');
    if (!initHasSyc) {
      normalizedInitial.push(...cloneSessions(ILLUSTRATIVE_SYC_TIMETABLE));
    }

    return {
      ...parsed,
      timetable: normalizedTimetable,
      initialTimetable: normalizedInitial,
      schemaVersion: 2,
    };
  } catch {
    return createInitialAppState();
  }
}

export const AppStateProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(() => loadPersistedState());

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors gracefully
    }
  }, [state]);

  const validationReport = useMemo(() => {
    return validateTimetable(state.timetable, {
      facultyResources: FACULTY_RESOURCES,
      roomResources: ROOM_RESOURCES,
      baselineTimetable: state.initialTimetable,
      disruptions: state.disruptions,
    });
  }, [state.timetable, state.initialTimetable, state.disruptions]);

  const metrics = useMemo(() => {
    const totalSessions = state.timetable.length;
    const officialSessions = state.timetable.filter((s) => (s.dataSource ?? 'official') === 'official').length;
    const illustrativeSessions = totalSessions - officialSessions;
    const activeIncidents = state.incidents.filter((i) => i.status !== 'undone').length;
    const recoveredClasses = state.timetable.filter((s) => s.status === 'modified').length;
    const pendingResolutions =
      state.activeRecoveryPlan && state.activeRecoveryPlan.affectedCount > 0
        ? state.activeRecoveryPlan.affectedCount
        : state.incidents.filter((i) => i.status === 'pending' || i.status === 'no_solution').length;

    const affectedSet = new Set<string>();
    for (const inc of state.incidents) {
      if (inc.status === 'undone') continue;
      for (const id of inc.affectedSessionIds) affectedSet.add(id);
    }
    if (state.activeDraftIncident) {
      for (const id of state.activeDraftIncident.affectedSessionIds) affectedSet.add(id);
    }

    const totalChecks = validationReport.checks.length || 6;
    const passedChecks = validationReport.checks.filter((c) => c.passed).length;
    const integrityScore = Math.round((passedChecks / totalChecks) * 100);

    return {
      totalSessions,
      officialSessions,
      illustrativeSessions,
      activeIncidents,
      affectedClasses: affectedSet.size,
      recoveredClasses,
      pendingResolutions,
      integrityScore,
      integrityStatus: validationReport.status,
    };
  }, [state, validationReport]);

  const parseIncident = useCallback(
    (message: string) => {
      return parseIncidentMessage(message, state.timetable, FACULTY_RESOURCES, ROOM_RESOURCES);
    },
    [state.timetable]
  );

  const stageIncident = useCallback(
    (message: string): { parsed: ParsedIncident; plan?: RecoveryPlan } => {
      const parsed = parseIncidentMessage(
        message,
        state.timetable,
        FACULTY_RESOURCES,
        ROOM_RESOURCES
      );
      const now = new Date().toISOString();

      if (
        !parsed.valid ||
        !parsed.resourceType ||
        !parsed.resourceName ||
        parsed.start === undefined ||
        parsed.end === undefined
      ) {
        const clarEvent: ActivityEvent = {
          id: makeId('evt'),
          timestamp: now,
          type: 'incident_clarification',
          title: 'Clarification Requested for Incident',
          description: `"${message.trim() || '(empty)'}" — ${parsed.clarificationPrompt ?? 'Insufficient details.'}`,
          severity: 'warning',
        };
        setState((prev) => ({
          ...prev,
          activityLog: [clarEvent, ...prev.activityLog],
          lastUpdated: now,
        }));
        return { parsed };
      }

      const draftIncident: IncidentRecord = {
        id: makeId('inc'),
        createdAt: now,
        rawMessage: message.trim(),
        resourceType: parsed.resourceType,
        resourceName: parsed.resourceName,
        start: parsed.start,
        end: parsed.end,
        category: parsed.category,
        reasonSummary: parsed.reasonSummary,
        status: 'pending',
        affectedSessionIds: parsed.affectedSessionIds,
        trace: parsed.trace,
      };

      const plan = generateRecoveryPlan(draftIncident, state.timetable, state.disruptions, {
        facultyResources: FACULTY_RESOURCES,
        roomResources: ROOM_RESOURCES,
        baselineTimetable: state.initialTimetable,
      });

      const reportEvent: ActivityEvent = {
        id: makeId('evt'),
        timestamp: now,
        type: 'incident_reported',
        title: `Incident Parsed: ${draftIncident.resourceName}`,
        description: `${draftIncident.reasonSummary}. Identified ${plan.affectedCount} affected session(s).`,
        severity: plan.affectedCount > 0 ? 'warning' : 'info',
        incidentId: draftIncident.id,
      };

      const planEvent: ActivityEvent = {
        id: makeId('evt'),
        timestamp: now,
        type: plan.canCommit ? 'recovery_generated' : 'recovery_blocked',
        title: plan.canCommit
          ? `Recovery Plan Ready (${plan.resolvedCount}/${plan.affectedCount} resolved)`
          : `Recovery Blocked — NO VALID SOLUTION`,
        description: plan.summary,
        severity: plan.canCommit ? 'success' : 'critical',
        incidentId: draftIncident.id,
      };

      setState((prev) => ({
        ...prev,
        activeDraftIncident: draftIncident,
        activeRecoveryPlan: plan,
        activityLog: [planEvent, reportEvent, ...prev.activityLog],
        lastUpdated: now,
      }));

      return { parsed, plan };
    },
    [state.timetable, state.disruptions, state.initialTimetable]
  );

  const runQuickDemo = useCallback(
    (message: string) => stageIncident(message),
    [stageIncident]
  );

  const commitActiveRecovery = useCallback((): { ok: boolean; message: string } => {
    const draft = state.activeDraftIncident;
    const plan = state.activeRecoveryPlan;

    if (!draft || !plan) {
      return { ok: false, message: 'No active recovery plan to commit.' };
    }

    const newDisruption: DisruptionWindow = {
      incidentId: draft.id,
      resourceType: draft.resourceType,
      resourceName: draft.resourceName,
      start: draft.start,
      end: draft.end,
      category: draft.category,
      reason: draft.reasonSummary,
    };
    const nextDisruptions = [...state.disruptions, newDisruption];

    const finalCheck = validateTimetable(plan.proposedTimetable, {
      facultyResources: FACULTY_RESOURCES,
      roomResources: ROOM_RESOURCES,
      baselineTimetable: state.initialTimetable,
      disruptions: nextDisruptions,
    });

    const now = new Date().toISOString();

    if (!plan.canCommit || finalCheck.status !== 'VERIFIED') {
      const blockedIncident: IncidentRecord = {
        ...draft,
        status: 'no_solution',
        recoverySummary: plan.summary,
      };
      const blockedEvt: ActivityEvent = {
        id: makeId('evt'),
        timestamp: now,
        type: 'recovery_blocked',
        title: 'Atomic Commit Rejected',
        description: `Prevented invalid schedule commit for "${draft.reasonSummary}". ${finalCheck.totalIssues} violation(s) remain.`,
        severity: 'critical',
        incidentId: draft.id,
      };
      setState((prev) => ({
        ...prev,
        incidents: [blockedIncident, ...prev.incidents],
        activityLog: [blockedEvt, ...prev.activityLog],
        lastUpdated: now,
      }));
      return {
        ok: false,
        message: 'Atomic protection blocked commit because the resulting timetable violates constraints.',
      };
    }

    const committedIncident: IncidentRecord = {
      ...draft,
      status: 'recovered',
      committedAt: now,
      recoverySummary: plan.summary,
    };

    const generatedAnnouncements = generateAnnouncementsForPlan(committedIncident, plan);

    const snapshot: CommitSnapshot = {
      id: makeId('snap'),
      incidentId: draft.id,
      committedAt: now,
      description: committedIncident.reasonSummary,
      previousTimetable: cloneSessions(state.timetable),
      nextTimetable: cloneSessions(plan.proposedTimetable),
      previousDisruptions: [...state.disruptions],
      nextDisruptions,
      previousIncidents: [...state.incidents],
      addedAnnouncements: generatedAnnouncements,
    };

    const events: ActivityEvent[] = [
      {
        id: makeId('evt'),
        timestamp: now,
        type: 'recovery_committed',
        title: `Committed Recovery: ${committedIncident.resourceName}`,
        description: `${plan.summary} Independent validator confirmed 0 clashes.`,
        severity: 'success',
        incidentId: committedIncident.id,
      },
    ];

    if (generatedAnnouncements.length > 0) {
      events.unshift({
        id: makeId('evt'),
        timestamp: now,
        type: 'announcement_generated',
        title: `Generated ${generatedAnnouncements.length} Student Notice(s)`,
        description: `Notices drafted for ${generatedAnnouncements.map((a) => `${a.classGroup} ${a.subject}`).join(', ')}.`,
        severity: 'info',
        incidentId: committedIncident.id,
      });
    }

    setState((prev) => ({
      ...prev,
      timetable: cloneSessions(plan.proposedTimetable),
      disruptions: nextDisruptions,
      incidents: [committedIncident, ...prev.incidents],
      announcements: [...generatedAnnouncements, ...prev.announcements],
      snapshots: [snapshot, ...prev.snapshots],
      activityLog: [...events, ...prev.activityLog],
      activeDraftIncident: null,
      activeRecoveryPlan: null,
      lastUpdated: now,
    }));

    return {
      ok: true,
      message: `Recovery committed. ${generatedAnnouncements.length} student notice(s) generated.`,
    };
  }, [state]);

  const discardDraft = useCallback(() => {
    setState((prev) => ({
      ...prev,
      activeDraftIncident: null,
      activeRecoveryPlan: null,
      lastUpdated: new Date().toISOString(),
    }));
  }, []);

  const undoLastCommit = useCallback((): { ok: boolean; message: string } => {
    if (state.snapshots.length === 0) {
      return { ok: false, message: 'No committed recoveries available to undo.' };
    }
    const [latest, ...remainingSnapshots] = state.snapshots;
    const now = new Date().toISOString();

    const restoredTimetable = cloneSessions(latest.previousTimetable);
    const restoredDisruptions = [...latest.previousDisruptions];

    const recheck = validateTimetable(restoredTimetable, {
      facultyResources: FACULTY_RESOURCES,
      roomResources: ROOM_RESOURCES,
      baselineTimetable: state.initialTimetable,
      disruptions: restoredDisruptions,
    });

    const removedAnnIds = new Set(latest.addedAnnouncements.map((a) => a.id));
    const updatedIncidents = state.incidents.map((inc) =>
      inc.id === latest.incidentId ? { ...inc, status: 'undone' as const } : inc
    );

    const undoEvent: ActivityEvent = {
      id: makeId('evt'),
      timestamp: now,
      type: 'recovery_undone',
      title: `Reverted Recovery: ${latest.description}`,
      description: `Restored previous timetable snapshot and re-verified (${recheck.status}: ${recheck.totalIssues} issue(s)).`,
      severity: 'warning',
      incidentId: latest.incidentId,
    };

    setState((prev) => ({
      ...prev,
      timetable: restoredTimetable,
      disruptions: restoredDisruptions,
      incidents: updatedIncidents,
      announcements: prev.announcements.filter((a) => !removedAnnIds.has(a.id)),
      snapshots: remainingSnapshots,
      activityLog: [undoEvent, ...prev.activityLog],
      activeDraftIncident: null,
      activeRecoveryPlan: null,
      lastUpdated: now,
    }));

    return {
      ok: true,
      message: `Undid last recovery and re-validated timetable (${recheck.status}).`,
    };
  }, [state]);

  const updateIllustrativeSession = useCallback(
    (
      sessionId: string,
      updates: Partial<Pick<TimetableSession, 'subject' | 'faculty' | 'room' | 'start' | 'end' | 'requiresLab'>>
    ): { ok: boolean; message: string } => {
      const target = state.timetable.find((s) => s.id === sessionId);
      if (!target) return { ok: false, message: 'Session not found.' };
      if ((target.dataSource ?? 'official') !== 'illustrative') {
        return {
          ok: false,
          message: 'Official SY-A / SY-B sample records are protected from direct editing.',
        };
      }

      const candidateTimetable = state.timetable.map((s) =>
        s.id === sessionId ? { ...s, ...updates } : s
      );

      const check = validateTimetable(candidateTimetable, {
        facultyResources: FACULTY_RESOURCES,
        roomResources: ROOM_RESOURCES,
        baselineTimetable: state.initialTimetable,
        disruptions: state.disruptions,
      });

      if (check.status !== 'VERIFIED') {
        return {
          ok: false,
          message: check.conflicts[0]?.message ?? 'Update creates a scheduling conflict.',
        };
      }

      const now = new Date().toISOString();
      const evt: ActivityEvent = {
        id: makeId('evt'),
        timestamp: now,
        type: 'demo_edited',
        title: `Updated Illustrative Session: ${target.classGroup}`,
        description: `Edited ${updates.subject ?? target.subject} (${updates.faculty ?? target.faculty}, ${updates.room ?? target.room}). Passed full conflict validation.`,
        severity: 'info',
      };

      setState((prev) => ({
        ...prev,
        timetable: candidateTimetable,
        activityLog: [evt, ...prev.activityLog],
        lastUpdated: now,
      }));

      return { ok: true, message: 'Illustrative SY-C session updated and verified.' };
    },
    [state.timetable, state.initialTimetable, state.disruptions]
  );

  const resetDemoData = useCallback(() => {
    const fresh = createInitialAppState();
    const resetEvent: ActivityEvent = {
      id: makeId('evt'),
      timestamp: fresh.lastUpdated,
      type: 'data_reset',
      title: 'Demo Data Reset to Baseline',
      description: 'Cleared all incidents, recoveries, and notices. Official SY-A/SY-B and illustrative SY-C schedules restored.',
      severity: 'info',
    };
    setState({
      ...fresh,
      activityLog: [resetEvent],
    });
  }, []);

  const value = useMemo(
    () => ({
      state,
      validationReport,
      metrics,
      parseIncident,
      stageIncident,
      commitActiveRecovery,
      discardDraft,
      undoLastCommit,
      resetDemoData,
      runQuickDemo,
      updateIllustrativeSession,
    }),
    [
      state,
      validationReport,
      metrics,
      parseIncident,
      stageIncident,
      commitActiveRecovery,
      discardDraft,
      undoLastCommit,
      resetDemoData,
      runQuickDemo,
      updateIllustrativeSession,
    ]
  );

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
};

export function useAppState(): AppContextValue {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error('useAppState must be used within AppStateProvider');
  return ctx;
}
