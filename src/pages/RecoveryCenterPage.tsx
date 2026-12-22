import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertOctagon,
  ArrowRight,
  CheckCircle2,
  FlaskConical,
  GitCompare,
  Play,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trash2,
  XCircle,
} from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge';
import { useAppState } from '../context/AppStateContext';
import { DEMO_INCIDENTS } from '../data/seed';
import { formatIntervalShort } from '../engine/time';

export const RecoveryCenterPage: React.FC = () => {
  const { state, commitActiveRecovery, discardDraft, runQuickDemo } = useAppState();
  const navigate = useNavigate();
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [twinTab, setTwinTab] = useState<'side_by_side' | 'diff_only'>('side_by_side');

  const draft = state.activeDraftIncident;
  const plan = state.activeRecoveryPlan;

  const handleCommit = () => {
    const res = commitActiveRecovery();
    setFeedback({ ok: res.ok, text: res.message });
    if (res.ok) {
      window.setTimeout(() => navigate('/announcements'), 850);
    }
  };

  if (!draft || !plan) {
    return (
      <div className="space-y-6">
        {feedback && (
          <div
            className="rounded-xl border px-4 py-3 text-sm flex items-center gap-2.5"
            style={{
              backgroundColor: feedback.ok ? 'var(--emerald-soft)' : 'var(--rose-soft)',
              borderColor: feedback.ok ? 'rgba(16,185,129,0.35)' : 'rgba(244,63,94,0.35)',
              color: feedback.ok ? 'var(--emerald-text)' : 'var(--rose-text)',
            }}
          >
            {feedback.ok ? <CheckCircle2 className="w-4 h-4" /> : <ShieldAlert className="w-4 h-4" />}
            {feedback.text}
          </div>
        )}

        <div className="cr-card rounded-3xl p-8 sm:p-12 text-center">
          <div
            className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border"
            style={{
              background: 'linear-gradient(135deg, var(--accent-soft), var(--indigo-soft))',
              borderColor: 'var(--border-accent)',
              color: 'var(--accent-text)',
            }}
          >
            <GitCompare className="w-7 h-7" />
          </div>
          <h2 className="mt-4 text-xl font-bold cr-text-primary">
            Recovery Digital Twin Idle
          </h2>
          <p className="mt-2 max-w-md mx-auto text-sm cr-text-muted">
            Stage a disruption from Incident Command or launch a demo scenario below to run a full what-if simulation before committing any timetable change.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to="/incidents"
              className="cr-btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm"
            >
              Open Incident Command
            </Link>
            <button
              onClick={() => runQuickDemo(DEMO_INCIDENTS[0].message)}
              className="cr-btn-secondary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold cursor-pointer"
            >
              <Play className="w-4 h-4" /> Simulate Demo 1
            </button>
          </div>
        </div>
      </div>
    );
  }

  const changedIds = new Set(plan.proposals.map((p) => p.sessionId));

  return (
    <div className="space-y-6">
      {feedback && (
        <div
          className="rounded-xl border px-4 py-3 text-sm flex items-center gap-2.5"
          style={{
            backgroundColor: feedback.ok ? 'var(--emerald-soft)' : 'var(--rose-soft)',
            borderColor: feedback.ok ? 'rgba(16,185,129,0.35)' : 'rgba(244,63,94,0.35)',
            color: feedback.ok ? 'var(--emerald-text)' : 'var(--rose-text)',
          }}
        >
          {feedback.ok ? <CheckCircle2 className="w-4 h-4" /> : <ShieldAlert className="w-4 h-4" />}
          {feedback.text}
        </div>
      )}

      {/* Simulation Header & Commit Gate */}
      <section
        className="cr-gradient-border rounded-2xl p-5 sm:p-6"
        style={
          !plan.canCommit
            ? { borderColor: 'rgba(244,63,94,0.45)' }
            : undefined
        }
      >
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge
                variant={plan.canCommit ? 'verified' : 'critical'}
                label={plan.canCommit ? 'Simulation Verified · Safe to Commit' : 'NO VALID SOLUTION'}
              />
              <span className="cr-inset rounded-full px-2.5 py-0.5 text-[11px] font-mono font-semibold cr-text-secondary tabular-nums">
                Window {formatIntervalShort(draft.start, draft.end)}
              </span>
              <StatusBadge variant="illustrative" label="Digital Twin Preview (Uncommitted)" showIcon={false} />
              {plan.repairedPreviousIds.length > 0 && (
                <StatusBadge variant="warning" label="Multi-Incident Repair" />
              )}
            </div>
            <h2 className="text-lg sm:text-xl font-bold cr-text-primary">{draft.reasonSummary}</h2>
            <p className="text-xs cr-text-muted">
              Alert: <span className="cr-text-secondary italic">"{draft.rawMessage}"</span> — Committed timetable remains untouched until you confirm below.
            </p>
            <p className="text-sm cr-text-secondary pt-0.5">{plan.summary}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              onClick={discardDraft}
              className="cr-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2.5 text-xs font-semibold cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" /> Discard Simulation
            </button>
            <button
              onClick={handleCommit}
              disabled={!plan.canCommit}
              className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition-all ${
                plan.canCommit ? 'cr-btn-primary cursor-pointer' : 'cursor-not-allowed border opacity-85'
              }`}
              style={
                !plan.canCommit
                  ? {
                      backgroundColor: 'var(--rose-soft)',
                      color: 'var(--rose-text)',
                      borderColor: 'rgba(244,63,94,0.4)',
                    }
                  : undefined
              }
            >
              {plan.canCommit ? (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  Confirm & Commit Recovery
                </>
              ) : (
                <>
                  <AlertOctagon className="w-4 h-4" />
                  Commit Blocked (Unsafe)
                </>
              )}
            </button>
          </div>
        </div>
      </section>

      {/* UNIQUE USP: RECOVERY DIGITAL TWIN (What-If Simulator) */}
      <section className="cr-card rounded-2xl overflow-hidden">
        <div className="border-b cr-divider px-5 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <GitCompare className="w-4 h-4 text-cyan-400" />
            <div>
              <h3 className="text-sm font-bold cr-text-primary">
                What-If Recovery Digital Twin
              </h3>
              <p className="text-[11px] cr-text-muted">
                Inspect every changed and unaffected session side by side before committing.
              </p>
            </div>
          </div>

          <div className="cr-inset inline-flex items-center rounded-lg p-0.5">
            <button
              onClick={() => setTwinTab('side_by_side')}
              className="rounded-md px-3 py-1 text-xs font-semibold cursor-pointer"
              style={{
                backgroundColor: twinTab === 'side_by_side' ? 'var(--accent-soft)' : 'transparent',
                color: twinTab === 'side_by_side' ? 'var(--accent-text)' : 'var(--text-muted)',
              }}
            >
              Full Schedule Comparison
            </button>
            <button
              onClick={() => setTwinTab('diff_only')}
              className="rounded-md px-3 py-1 text-xs font-semibold cursor-pointer"
              style={{
                backgroundColor: twinTab === 'diff_only' ? 'var(--accent-soft)' : 'transparent',
                color: twinTab === 'diff_only' ? 'var(--accent-text)' : 'var(--text-muted)',
              }}
            >
              Changed Only ({plan.affectedCount})
            </button>
          </div>
        </div>

        <div className="p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Original Timetable Column */}
          <div className="cr-inset rounded-xl p-4 space-y-2.5">
            <div className="flex items-center justify-between pb-2 border-b cr-divider">
              <p className="text-xs font-bold uppercase tracking-wider cr-text-subtle">
                Current Committed Schedule
              </p>
              <span className="text-[11px] cr-text-muted">{state.timetable.length} sessions</span>
            </div>
            {[...state.timetable]
              .filter((s) => twinTab === 'side_by_side' || changedIds.has(s.id))
              .sort((a, b) => a.start - b.start || a.classGroup.localeCompare(b.classGroup))
              .map((s) => {
                const hit = changedIds.has(s.id);
                return (
                  <div
                    key={`orig-${s.id}`}
                    className="rounded-xl border p-3 text-xs flex items-center justify-between gap-2"
                    style={{
                      backgroundColor: hit ? 'var(--rose-soft)' : 'var(--bg-card)',
                      borderColor: hit ? 'rgba(244,63,94,0.35)' : 'var(--border-subtle)',
                    }}
                  >
                    <div>
                      <p className="font-bold cr-text-primary flex items-center gap-1.5">
                        <span className="font-mono tabular-nums">{formatIntervalShort(s.start, s.end)}</span>
                        <span>{s.classGroup}</span>
                        <span>{s.subject}</span>
                        {s.requiresLab && <FlaskConical className="w-3 h-3 text-cyan-400" />}
                      </p>
                      <p className="mt-0.5 cr-text-muted">
                        {s.faculty} · Room {s.room}
                      </p>
                    </div>
                    <StatusBadge
                      variant={hit ? 'critical' : 'neutral'}
                      label={hit ? 'Impacted' : 'Unchanged'}
                      showIcon={false}
                    />
                  </div>
                );
              })}
          </div>

          {/* Proposed Simulated Timetable Column */}
          <div className="cr-inset rounded-xl p-4 space-y-2.5">
            <div className="flex items-center justify-between pb-2 border-b cr-divider">
              <p className="text-xs font-bold uppercase tracking-wider cr-text-accent">
                Simulated Proposed Schedule
              </p>
              <StatusBadge
                variant={plan.validationReport.status === 'VERIFIED' ? 'verified' : 'critical'}
                label={plan.validationReport.status}
              />
            </div>
            {[...plan.proposedTimetable]
              .filter((s) => twinTab === 'side_by_side' || changedIds.has(s.id))
              .sort((a, b) => a.start - b.start || a.classGroup.localeCompare(b.classGroup))
              .map((s) => {
                const hit = changedIds.has(s.id);
                const unresolved = s.status === 'unresolved';
                return (
                  <div
                    key={`prop-${s.id}`}
                    className="rounded-xl border p-3 text-xs flex items-center justify-between gap-2"
                    style={{
                      backgroundColor: unresolved
                        ? 'var(--rose-soft)'
                        : hit
                          ? 'var(--accent-soft)'
                          : 'var(--bg-card)',
                      borderColor: unresolved
                        ? 'rgba(244,63,94,0.4)'
                        : hit
                          ? 'var(--border-accent)'
                          : 'var(--border-subtle)',
                    }}
                  >
                    <div>
                      <p className="font-bold cr-text-primary flex items-center gap-1.5">
                        <span className="font-mono tabular-nums">{formatIntervalShort(s.start, s.end)}</span>
                        <span>{s.classGroup}</span>
                        <span>{s.subject}</span>
                        {s.requiresLab && <FlaskConical className="w-3 h-3 text-cyan-400" />}
                      </p>
                      <p className="mt-0.5" style={{ color: hit && !unresolved ? 'var(--accent-text)' : 'var(--text-muted)' }}>
                        <strong>{s.faculty}</strong> · Room <strong>{s.room}</strong>
                      </p>
                    </div>
                    <StatusBadge
                      variant={unresolved ? 'critical' : hit ? 'modified' : 'neutral'}
                      label={unresolved ? 'No Solution' : hit ? 'Simulated Fix' : 'Preserved'}
                      showIcon={false}
                    />
                  </div>
                );
              })}
          </div>
        </div>
      </section>

      {/* Detailed Proposals & Candidate Rankings */}
      <div className="space-y-5">
        {plan.proposals.map((prop) => {
          const isResolved = prop.status === 'resolved' && prop.proposed;
          const origSlot = formatIntervalShort(prop.original.start, prop.original.end);
          const newSlot = prop.proposed
            ? formatIntervalShort(prop.proposed.start, prop.proposed.end)
            : origSlot;

          return (
            <section key={prop.sessionId} className="cr-card rounded-2xl overflow-hidden">
              <div className="border-b cr-divider px-5 py-4 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="cr-inset rounded-md px-2.5 py-0.5 text-xs font-bold cr-text-primary">
                    {prop.original.classGroup}
                  </span>
                  <h3 className="text-sm font-bold cr-text-primary flex items-center gap-1.5">
                    {prop.original.subject}
                    {prop.original.requiresLab && <FlaskConical className="w-3.5 h-3.5 text-cyan-400" />}
                  </h3>
                </div>
                <StatusBadge
                  variant={isResolved ? 'modified' : 'critical'}
                  label={isResolved ? 'Valid Replacement Found' : 'NO VALID SOLUTION'}
                />
              </div>

              <div className="p-5 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-4 items-center">
                  <div className="cr-inset rounded-xl p-4 space-y-1 text-xs">
                    <p className="text-[10px] font-bold uppercase tracking-wider cr-text-subtle">Original</p>
                    <p className="text-sm font-bold font-mono tabular-nums cr-text-primary">{origSlot}</p>
                    <p className="cr-text-secondary">
                      Faculty: <strong>{prop.original.faculty}</strong> · Room: <strong>{prop.original.room}</strong>
                    </p>
                  </div>
                  <div className="hidden md:flex justify-center cr-text-accent">
                    <ArrowRight className="w-5 h-5" />
                  </div>
                  {isResolved && prop.proposed ? (
                    <div
                      className="rounded-xl border p-4 space-y-1 text-xs"
                      style={{ backgroundColor: 'var(--accent-soft)', borderColor: 'var(--border-accent)' }}
                    >
                      <p className="text-[10px] font-bold uppercase tracking-wider cr-text-accent">Proposed</p>
                      <p className="text-sm font-bold font-mono tabular-nums cr-text-primary">{newSlot}</p>
                      <p className="cr-text-primary">
                        Faculty: <strong className="cr-text-accent">{prop.proposed.faculty}</strong> · Room:{' '}
                        <strong className="cr-text-accent">{prop.proposed.room}</strong>
                      </p>
                    </div>
                  ) : (
                    <div
                      className="rounded-xl border p-4 space-y-1 text-xs"
                      style={{ backgroundColor: 'var(--rose-soft)', borderColor: 'rgba(244,63,94,0.35)' }}
                    >
                      <p className="text-[10px] font-bold uppercase tracking-wider" style={{ color: 'var(--rose-text)' }}>
                        No Valid Solution
                      </p>
                      <p className="cr-text-primary leading-relaxed">{prop.failureReason}</p>
                    </div>
                  )}
                </div>

                <div className="cr-inset rounded-xl p-4">
                  <p className="text-[10px] font-bold uppercase tracking-wider cr-text-subtle mb-1 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-cyan-400" /> Selection Rationale
                  </p>
                  <p className="text-xs cr-text-secondary leading-relaxed">{prop.reason}</p>
                </div>

                <div className="overflow-x-auto rounded-xl border cr-divider">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr
                        className="border-b cr-divider text-[10px] uppercase tracking-wider cr-text-subtle"
                        style={{ backgroundColor: 'var(--bg-inset)' }}
                      >
                        <th className="px-3.5 py-2.5 font-semibold">Candidate</th>
                        <th className="px-3 py-2.5 font-semibold">Slot</th>
                        <th className="px-3 py-2.5 font-semibold">Status</th>
                        <th className="px-3 py-2.5 font-semibold text-right">Score</th>
                        <th className="px-3.5 py-2.5 font-semibold">Evaluation Notes</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                      {prop.alternatives.map((alt, idx) => (
                        <tr
                          key={alt.candidateKey}
                          style={idx === 0 && alt.feasible ? { backgroundColor: 'var(--accent-soft)' } : undefined}
                        >
                          <td className="px-3.5 py-2.5 font-semibold cr-text-primary whitespace-nowrap">
                            {alt.faculty} · {alt.room}
                            {idx === 0 && alt.feasible && (
                              <span
                                className="ml-2 rounded px-1.5 py-0.5 text-[10px] font-bold"
                                style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-text)' }}
                              >
                                Selected
                              </span>
                            )}
                          </td>
                          <td className="px-3 py-2.5 font-mono tabular-nums cr-text-secondary whitespace-nowrap">
                            {formatIntervalShort(alt.start, alt.end)}
                          </td>
                          <td className="px-3 py-2.5 whitespace-nowrap">
                            {alt.feasible ? (
                              <span className="inline-flex items-center gap-1 font-semibold" style={{ color: 'var(--emerald-text)' }}>
                                <CheckCircle2 className="w-3.5 h-3.5" /> Feasible
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 font-semibold" style={{ color: 'var(--rose-text)' }}>
                                <XCircle className="w-3.5 h-3.5" /> Rejected
                              </span>
                            )}
                          </td>
                          <td className="px-3 py-2.5 text-right font-mono tabular-nums cr-text-secondary">
                            {alt.feasible ? alt.score : '—'}
                          </td>
                          <td className="px-3.5 py-2.5 cr-text-muted leading-relaxed">
                            {alt.feasible
                              ? alt.selectionNotes.join(' ')
                              : alt.rejectionReasons.join(' ')}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
};
