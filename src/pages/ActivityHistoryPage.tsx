import React, { useState } from 'react';
import {
  Activity,
  ArrowRight,
  Clock,
  GitBranch,
  History,
  Undo2,
} from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge';
import { useAppState } from '../context/AppStateContext';
import { formatIntervalShort } from '../engine/time';

export const ActivityHistoryPage: React.FC = () => {
  const { state, undoLastCommit } = useAppState();
  const [selectedSnapshotId, setSelectedSnapshotId] = useState<string | null>(
    state.snapshots[0]?.id ?? null
  );

  const selectedSnapshot =
    state.snapshots.find((s) => s.id === selectedSnapshotId) ?? state.snapshots[0] ?? null;

  return (
    <div className="space-y-6">
      {/* RECOVERY TIME MACHINE — Snapshot Version Comparator */}
      {state.snapshots.length > 0 && selectedSnapshot && (
        <section className="cr-gradient-border rounded-2xl overflow-hidden">
          <div className="border-b cr-divider px-5 py-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <GitBranch className="w-4 h-4 text-cyan-400" />
              <div>
                <h2 className="text-sm font-bold cr-text-primary">Recovery Time Machine</h2>
                <p className="text-[11px] cr-text-muted">
                  Inspect before-and-after snapshots across every committed recovery version.
                </p>
              </div>
            </div>
            <button
              onClick={undoLastCommit}
              className="cr-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold cursor-pointer"
              style={{ color: 'var(--amber-text)', borderColor: 'rgba(245,158,11,0.35)' }}
            >
              <Undo2 className="w-3.5 h-3.5" /> Undo Latest Recovery
            </button>
          </div>

          <div className="p-5 space-y-4">
            {/* Version Selector Pills */}
            <div className="flex flex-wrap gap-2">
              {state.snapshots.map((snap, idx) => {
                const active = snap.id === selectedSnapshot.id;
                const version = state.snapshots.length - idx;
                return (
                  <button
                    key={snap.id}
                    onClick={() => setSelectedSnapshotId(snap.id)}
                    className="rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer"
                    style={{
                      backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-inset)',
                      borderColor: active ? 'var(--border-accent)' : 'var(--border-subtle)',
                      color: active ? 'var(--accent-text)' : 'var(--text-secondary)',
                    }}
                  >
                    v{version} · {snap.description.slice(0, 32)}
                    {snap.description.length > 32 ? '…' : ''}
                  </button>
                );
              })}
            </div>

            {/* Side-by-side Snapshot Diff */}
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto_1fr] gap-4 items-start">
              <div className="cr-inset rounded-xl p-4 space-y-2">
                <p className="text-[10px] font-bold uppercase tracking-wider cr-text-subtle">
                  Before Commit
                </p>
                {selectedSnapshot.previousTimetable.map((s) => {
                  const after = selectedSnapshot.nextTimetable.find((n) => n.id === s.id);
                  const changed =
                    after &&
                    (after.start !== s.start ||
                      after.end !== s.end ||
                      after.faculty !== s.faculty ||
                      after.room !== s.room);
                  return (
                    <div
                      key={`prev-${s.id}`}
                      className="rounded-lg border px-3 py-2 text-xs flex items-center justify-between gap-2"
                      style={{
                        backgroundColor: changed ? 'var(--rose-soft)' : 'var(--bg-card)',
                        borderColor: changed ? 'rgba(244,63,94,0.35)' : 'var(--border-subtle)',
                      }}
                    >
                      <span className="cr-text-primary font-semibold">
                        <span className="font-mono mr-2 tabular-nums">{formatIntervalShort(s.start, s.end)}</span>
                        {s.classGroup} {s.subject}
                      </span>
                      <span className="cr-text-muted">{s.faculty} · {s.room}</span>
                    </div>
                  );
                })}
              </div>

              <div className="hidden lg:flex items-center justify-center pt-16 cr-text-accent">
                <ArrowRight className="w-5 h-5" />
              </div>

              <div className="cr-inset rounded-xl p-4 space-y-2">
                <p className="text-[10px] font-bold uppercase tracking-wider cr-text-accent">
                  After Commit
                </p>
                {selectedSnapshot.nextTimetable.map((s) => {
                  const before = selectedSnapshot.previousTimetable.find((p) => p.id === s.id);
                  const changed =
                    before &&
                    (before.start !== s.start ||
                      before.end !== s.end ||
                      before.faculty !== s.faculty ||
                      before.room !== s.room);
                  return (
                    <div
                      key={`next-${s.id}`}
                      className="rounded-lg border px-3 py-2 text-xs flex items-center justify-between gap-2"
                      style={{
                        backgroundColor: changed ? 'var(--accent-soft)' : 'var(--bg-card)',
                        borderColor: changed ? 'var(--border-accent)' : 'var(--border-subtle)',
                      }}
                    >
                      <span className="cr-text-primary font-semibold">
                        <span className="font-mono mr-2 tabular-nums">{formatIntervalShort(s.start, s.end)}</span>
                        {s.classGroup} {s.subject}
                      </span>
                      <span style={{ color: changed ? 'var(--accent-text)' : 'var(--text-muted)' }}>
                        <strong>{s.faculty}</strong> · <strong>{s.room}</strong>
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Incident Recovery Ledger */}
      <section className="cr-card rounded-2xl overflow-hidden">
        <div className="border-b cr-divider px-5 py-4 flex items-center gap-2">
          <History className="w-4 h-4 text-cyan-400" />
          <h3 className="text-sm font-bold cr-text-primary">
            Incident Ledger ({state.incidents.length})
          </h3>
        </div>

        {state.incidents.length === 0 ? (
          <div className="p-6 text-sm cr-text-muted">
            No incidents have been committed yet. Once you run and commit recoveries, snapshots and rollback versions appear here in the Time Machine.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr
                  className="border-b cr-divider text-[10px] uppercase tracking-wider cr-text-subtle"
                  style={{ backgroundColor: 'var(--bg-inset)' }}
                >
                  <th className="px-5 py-3 font-semibold">Time</th>
                  <th className="px-4 py-3 font-semibold">Resource</th>
                  <th className="px-4 py-3 font-semibold">Window</th>
                  <th className="px-4 py-3 font-semibold">Original Message</th>
                  <th className="px-4 py-3 font-semibold">Outcome</th>
                  <th className="px-5 py-3 font-semibold text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                {state.incidents.map((inc) => (
                  <tr key={inc.id}>
                    <td className="px-5 py-3.5 font-mono cr-text-subtle whitespace-nowrap tabular-nums">
                      {new Date(inc.createdAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit',
                      })}
                    </td>
                    <td className="px-4 py-3.5 font-bold cr-text-primary whitespace-nowrap">
                      {inc.resourceName}
                    </td>
                    <td className="px-4 py-3.5 font-mono cr-text-secondary whitespace-nowrap tabular-nums">
                      {formatIntervalShort(inc.start, inc.end)}
                    </td>
                    <td className="px-4 py-3.5 cr-text-secondary italic">"{inc.rawMessage}"</td>
                    <td className="px-4 py-3.5 cr-text-muted max-w-xs">
                      {inc.recoverySummary ?? inc.reasonSummary}
                    </td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <StatusBadge
                        variant={
                          inc.status === 'recovered'
                            ? 'verified'
                            : inc.status === 'no_solution'
                              ? 'critical'
                              : inc.status === 'undone'
                                ? 'neutral'
                                : 'warning'
                        }
                        label={inc.status.replace('_', ' ')}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Chronological Activity Log */}
      <section className="cr-card rounded-2xl overflow-hidden">
        <div className="border-b cr-divider px-5 py-4 flex items-center gap-2">
          <Activity className="w-4 h-4 text-indigo-400" />
          <h3 className="text-sm font-bold cr-text-primary">
            Chronological Operations Timeline ({state.activityLog.length})
          </h3>
        </div>
        <div className="p-5 sm:p-6 space-y-5">
          {state.activityLog.map((evt, idx) => {
            const dotColor =
              evt.severity === 'success'
                ? '#10b981'
                : evt.severity === 'warning'
                  ? '#f59e0b'
                  : evt.severity === 'critical'
                    ? '#f43f5e'
                    : '#6366f1';
            return (
              <div key={evt.id} className="relative flex gap-4">
                {idx < state.activityLog.length - 1 && (
                  <span
                    className="absolute left-[6px] top-5 bottom-[-20px] w-px"
                    style={{ backgroundColor: 'var(--border-subtle)' }}
                  />
                )}
                <span
                  className="mt-1 h-3.5 w-3.5 shrink-0 rounded-full"
                  style={{
                    backgroundColor: dotColor,
                    boxShadow: `0 0 0 3px ${dotColor}22`,
                  }}
                />
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-semibold cr-text-primary">{evt.title}</p>
                    <span className="inline-flex items-center gap-1 text-[11px] font-mono cr-text-subtle tabular-nums">
                      <Clock className="w-3 h-3" />
                      {new Date(evt.timestamp).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit',
                      })}
                    </span>
                  </div>
                  <p className="mt-1 text-xs cr-text-muted leading-relaxed">{evt.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
