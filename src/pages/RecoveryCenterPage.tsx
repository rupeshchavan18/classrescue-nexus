import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertOctagon,
  ArrowRight,
  CheckCircle2,
  FlaskConical,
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

  const draft = state.activeDraftIncident;
  const plan = state.activeRecoveryPlan;

  const handleCommit = () => {
    const res = commitActiveRecovery();
    setFeedback({ ok: res.ok, text: res.message });
    if (res.ok) {
      window.setTimeout(() => navigate('/announcements'), 900);
    }
  };

  if (!draft || !plan) {
    return (
      <div className="space-y-6">
        {feedback && (
          <div
            className={`rounded-xl border px-4 py-3 text-sm flex items-center gap-2.5 ${
              feedback.ok
                ? 'bg-[#2DD4BF]/10 border-[#2DD4BF]/30 text-[#5EEAD4]'
                : 'bg-red-500/10 border-red-500/30 text-red-300'
            }`}
          >
            {feedback.ok ? <CheckCircle2 className="w-4 h-4" /> : <ShieldAlert className="w-4 h-4" />}
            {feedback.text}
          </div>
        )}

        <div className="panel rounded-2xl p-8 sm:p-10 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#2DD4BF]/10 border border-[#2DD4BF]/25 text-[#2DD4BF]">
            <Sparkles className="w-6 h-6" />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-white">No Pending Recovery Plan</h2>
          <p className="mt-2 max-w-md mx-auto text-sm text-slate-400">
            Report a disruption in Incident Command or launch one of the sample incidents below to inspect ranked replacement proposals and constraint verification.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to="/incidents"
              className="inline-flex items-center gap-2 rounded-lg bg-[#2DD4BF] px-4 py-2.5 text-sm font-semibold text-[#0B1220] hover:bg-[#5EEAD4] transition-colors"
            >
              Open Incident Command
            </Link>
            <button
              onClick={() => runQuickDemo(DEMO_INCIDENTS[0].message)}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-600 bg-slate-800/70 px-4 py-2.5 text-sm font-medium text-white hover:border-[#2DD4BF]/50 hover:text-[#2DD4BF] transition-colors cursor-pointer"
            >
              <Play className="w-4 h-4" /> Stage Demo 1
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {feedback && (
        <div
          className={`rounded-xl border px-4 py-3 text-sm flex items-center gap-2.5 ${
            feedback.ok
              ? 'bg-[#2DD4BF]/10 border-[#2DD4BF]/30 text-[#5EEAD4]'
              : 'bg-red-500/10 border-red-500/30 text-red-300'
          }`}
        >
          {feedback.ok ? <CheckCircle2 className="w-4 h-4" /> : <ShieldAlert className="w-4 h-4" />}
          {feedback.text}
        </div>
      )}

      {/* Incident Header & Action Bar */}
      <section
        className={`rounded-2xl border p-5 sm:p-6 ${
          plan.canCommit
            ? 'bg-[#111C2E] border-[#2DD4BF]/30'
            : 'bg-[#111C2E] border-red-500/35'
        }`}
      >
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge
                variant={plan.canCommit ? 'verified' : 'critical'}
                label={plan.canCommit ? 'Validated & Ready to Commit' : 'NO VALID SOLUTION'}
              />
              <span className="text-xs font-mono text-slate-400 tabular-nums">
                Window: {formatIntervalShort(draft.start, draft.end)}
              </span>
              {plan.repairedPreviousIds.length > 0 && (
                <StatusBadge variant="warning" label="Multi-Incident Repair" />
              )}
            </div>
            <h2 className="text-lg sm:text-xl font-semibold text-white">
              {draft.reasonSummary}
            </h2>
            <p className="text-xs text-slate-400">
              Source alert: <span className="text-slate-200 italic">"{draft.rawMessage}"</span>
            </p>
            <p className="text-sm text-slate-300 pt-1">{plan.summary}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              onClick={discardDraft}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/60 px-3.5 py-2.5 text-xs font-medium text-slate-300 hover:border-red-500/40 hover:text-red-300 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" /> Discard
            </button>
            <button
              onClick={handleCommit}
              disabled={!plan.canCommit}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors ${
                plan.canCommit
                  ? 'bg-[#2DD4BF] text-[#0B1220] hover:bg-[#5EEAD4] cursor-pointer'
                  : 'bg-red-500/20 text-red-300 border border-red-500/30 cursor-not-allowed'
              }`}
            >
              {plan.canCommit ? (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  Commit Verified Recovery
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

      {/* No Affected Sessions State */}
      {plan.proposals.length === 0 && (
        <div className="panel rounded-xl p-6 flex items-start gap-3">
          <CheckCircle2 className="w-5 h-5 text-[#2DD4BF] shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-white">Zero Sessions Directly Impacted</p>
            <p className="text-xs text-slate-400 mt-1">
              You may still commit this disruption window so future incidents know {draft.resourceName} is unavailable during {formatIntervalShort(draft.start, draft.end)}.
            </p>
          </div>
        </div>
      )}

      {/* Individual Proposals */}
      <div className="space-y-5">
        {plan.proposals.map((prop) => {
          const isResolved = prop.status === 'resolved' && prop.proposed;
          const origSlot = formatIntervalShort(prop.original.start, prop.original.end);
          const newSlot = prop.proposed
            ? formatIntervalShort(prop.proposed.start, prop.proposed.end)
            : origSlot;

          return (
            <section
              key={prop.sessionId}
              className={`panel rounded-2xl overflow-hidden border ${
                isResolved ? 'border-slate-700/60' : 'border-red-500/35'
              }`}
            >
              <div className="border-b border-slate-800 px-5 py-4 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="rounded-md bg-slate-800 px-2.5 py-0.5 text-xs font-semibold text-white border border-slate-700">
                    {prop.original.classGroup}
                  </span>
                  <h3 className="text-sm font-semibold text-white flex items-center gap-1.5">
                    {prop.original.subject}
                    {prop.original.requiresLab && (
                      <FlaskConical className="w-3.5 h-3.5 text-[#2DD4BF]" />
                    )}
                  </h3>
                </div>
                <StatusBadge
                  variant={isResolved ? 'modified' : 'critical'}
                  label={isResolved ? 'Valid Replacement Found' : 'NO VALID SOLUTION'}
                />
              </div>

              <div className="p-5 space-y-5">
                {/* Original vs Proposed */}
                <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-4 items-center">
                  <div className="rounded-xl bg-[#0B1220] border border-slate-800 p-4 space-y-1.5">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                      Original Allocation
                    </p>
                    <p className="text-sm font-semibold text-slate-200 font-mono tabular-nums">
                      Time: {origSlot}
                    </p>
                    <p className="text-xs text-slate-300">
                      Faculty: <strong className="text-white">{prop.original.faculty}</strong>
                    </p>
                    <p className="text-xs text-slate-300">
                      Room: <strong className="text-white">{prop.original.room}</strong>
                    </p>
                  </div>

                  <div className="hidden md:flex justify-center text-[#2DD4BF]">
                    <ArrowRight className="w-5 h-5" />
                  </div>

                  {isResolved && prop.proposed ? (
                    <div className="rounded-xl bg-[#2DD4BF]/[0.07] border border-[#2DD4BF]/30 p-4 space-y-1.5">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-[#2DD4BF]">
                        Proposed Replacement
                      </p>
                      <p className="text-sm font-semibold text-white font-mono tabular-nums">
                        Time: <span className={newSlot !== origSlot ? 'text-[#2DD4BF]' : ''}>{newSlot}</span>
                      </p>
                      <p className="text-xs text-slate-200">
                        Faculty:{' '}
                        <strong className={prop.proposed.faculty !== prop.original.faculty ? 'text-[#2DD4BF]' : 'text-white'}>
                          {prop.proposed.faculty}
                        </strong>
                      </p>
                      <p className="text-xs text-slate-200">
                        Room:{' '}
                        <strong className={prop.proposed.room !== prop.original.room ? 'text-[#2DD4BF]' : 'text-white'}>
                          {prop.proposed.room}
                        </strong>
                      </p>
                    </div>
                  ) : (
                    <div className="rounded-xl bg-red-500/[0.07] border border-red-500/30 p-4 space-y-1.5">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-red-400">
                        No Valid Solution
                      </p>
                      <p className="text-xs text-red-200 leading-relaxed">
                        {prop.failureReason}
                      </p>
                    </div>
                  )}
                </div>

                {/* Explanation */}
                <div className="rounded-xl border border-slate-800 bg-[#0B1220]/70 p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                    Selection Rationale
                  </p>
                  <p className="text-xs text-slate-200 leading-relaxed">{prop.reason}</p>
                </div>

                {/* Alternatives Evaluated */}
                <div>
                  <p className="text-xs font-semibold text-slate-300 mb-2.5">
                    Alternatives Evaluated ({prop.alternatives.length})
                  </p>
                  <div className="overflow-x-auto rounded-xl border border-slate-800">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="bg-[#0B1220] border-b border-slate-800 text-[10px] uppercase tracking-wider text-slate-400">
                          <th className="px-3.5 py-2.5 font-semibold">Candidate</th>
                          <th className="px-3 py-2.5 font-semibold">Slot</th>
                          <th className="px-3 py-2.5 font-semibold">Status</th>
                          <th className="px-3 py-2.5 font-semibold text-right">Score</th>
                          <th className="px-3.5 py-2.5 font-semibold">Notes / Rejection Reason</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/70">
                        {prop.alternatives.map((alt, idx) => (
                          <tr
                            key={alt.candidateKey}
                            className={
                              idx === 0 && alt.feasible
                                ? 'bg-[#2DD4BF]/[0.06]'
                                : alt.feasible
                                  ? 'hover:bg-slate-800/25'
                                  : 'opacity-80'
                            }
                          >
                            <td className="px-3.5 py-2.5 font-medium text-white whitespace-nowrap">
                              {alt.faculty} · {alt.room}
                              {idx === 0 && alt.feasible && (
                                <span className="ml-2 rounded bg-[#2DD4BF]/20 px-1.5 py-0.5 text-[10px] font-semibold text-[#2DD4BF]">
                                  Selected
                                </span>
                              )}
                            </td>
                            <td className="px-3 py-2.5 font-mono tabular-nums text-slate-300 whitespace-nowrap">
                              {formatIntervalShort(alt.start, alt.end)}
                            </td>
                            <td className="px-3 py-2.5 whitespace-nowrap">
                              {alt.feasible ? (
                                <span className="inline-flex items-center gap-1 text-[#2DD4BF] font-medium">
                                  <CheckCircle2 className="w-3.5 h-3.5" /> Feasible
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-red-400 font-medium">
                                  <XCircle className="w-3.5 h-3.5" /> Rejected
                                </span>
                              )}
                            </td>
                            <td className="px-3 py-2.5 text-right font-mono tabular-nums text-slate-300">
                              {alt.feasible ? alt.score : '—'}
                            </td>
                            <td className="px-3.5 py-2.5 text-slate-400 leading-relaxed">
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
              </div>
            </section>
          );
        })}
      </div>

      {/* Proposed Full-Schedule Verification Preview */}
      <section className="panel rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h3 className="text-sm font-semibold text-white flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#2DD4BF]" />
            Pre-Commit Independent Verification Report
          </h3>
          <StatusBadge
            variant={plan.validationReport.status === 'VERIFIED' ? 'verified' : 'critical'}
            label={`${plan.validationReport.status} (${plan.validationReport.totalIssues} issues)`}
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {plan.validationReport.checks.map((chk) => (
            <div
              key={chk.id}
              className={`rounded-xl border p-3.5 ${
                chk.passed
                  ? 'bg-[#0B1220] border-slate-800'
                  : 'bg-red-500/[0.06] border-red-500/30'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-200">{chk.label}</span>
                {chk.passed ? (
                  <CheckCircle2 className="w-4 h-4 text-[#2DD4BF] shrink-0" />
                ) : (
                  <XCircle className="w-4 h-4 text-red-400 shrink-0" />
                )}
              </div>
              <p className="mt-1.5 text-[11px] text-slate-400 leading-relaxed">{chk.message}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
