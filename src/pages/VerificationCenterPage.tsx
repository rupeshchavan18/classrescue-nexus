import React from 'react';
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  FlaskConical,
  ShieldCheck,
  Users,
  XCircle,
} from 'lucide-react';
import { MetricCard } from '../components/MetricCard';
import { StatusBadge } from '../components/StatusBadge';
import { useAppState } from '../context/AppStateContext';
import { formatIntervalShort } from '../engine/time';

export const VerificationCenterPage: React.FC = () => {
  const { state, validationReport } = useAppState();
  const isVerified = validationReport.status === 'VERIFIED';

  return (
    <div className="space-y-6">
      {/* Integrity Hero Banner */}
      <section
        className={`rounded-2xl border p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
          isVerified
            ? 'bg-[#111C2E] border-[#2DD4BF]/30'
            : 'bg-[#111C2E] border-red-500/35'
        }`}
      >
        <div className="flex items-start gap-4">
          <div
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border ${
              isVerified
                ? 'bg-[#2DD4BF]/12 border-[#2DD4BF]/30 text-[#2DD4BF]'
                : 'bg-red-500/12 border-red-500/30 text-red-400'
            }`}
          >
            {isVerified ? (
              <ShieldCheck className="w-6 h-6" />
            ) : (
              <AlertTriangle className="w-6 h-6" />
            )}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg sm:text-xl font-semibold text-white">
                Independent Schedule Validation Report
              </h2>
              <StatusBadge
                variant={isVerified ? 'verified' : 'critical'}
                label={validationReport.status}
              />
            </div>
            <p className="mt-1 text-xs text-slate-400 leading-relaxed">
              Computed live from the committed timetable ({state.timetable.length} sessions) and {state.disruptions.length} active disruption window(s) — completely independent from the scheduler.
            </p>
          </div>
        </div>
        <div className="text-left sm:text-right shrink-0">
          <p className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">
            Last Audited
          </p>
          <p className="font-mono text-xs text-slate-300 mt-0.5 tabular-nums">
            {new Date(validationReport.timestamp).toLocaleTimeString()}
          </p>
        </div>
      </section>

      {/* Live Clash Metrics */}
      <section className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <MetricCard
          label="Teacher Clashes"
          value={validationReport.teacherClashCount}
          sublabel="Pairwise overlap check"
          icon={<Users className="w-4.5 h-4.5" />}
          tone={validationReport.teacherClashCount === 0 ? 'teal' : 'red'}
        />
        <MetricCard
          label="Class Clashes"
          value={validationReport.classClashCount}
          sublabel="Cohort overlap check"
          icon={<Users className="w-4.5 h-4.5" />}
          tone={validationReport.classClashCount === 0 ? 'teal' : 'red'}
        />
        <MetricCard
          label="Room Clashes"
          value={validationReport.roomClashCount}
          sublabel="Space conflict check"
          icon={<Building2 className="w-4.5 h-4.5" />}
          tone={validationReport.roomClashCount === 0 ? 'teal' : 'red'}
        />
        <MetricCard
          label="Availability Issues"
          value={validationReport.availabilityViolationCount}
          sublabel="Declared free windows"
          icon={<CheckCircle2 className="w-4.5 h-4.5" />}
          tone={validationReport.availabilityViolationCount === 0 ? 'teal' : 'red'}
        />
        <MetricCard
          label="Lab Violations"
          value={validationReport.labViolationCount}
          sublabel="Lab-only enforcement"
          icon={<FlaskConical className="w-4.5 h-4.5" />}
          tone={validationReport.labViolationCount === 0 ? 'teal' : 'red'}
        />
        <MetricCard
          label="Disruption Hits"
          value={validationReport.disruptionViolationCount}
          sublabel="Active outage isolation"
          icon={<ShieldCheck className="w-4.5 h-4.5" />}
          tone={validationReport.disruptionViolationCount === 0 ? 'teal' : 'red'}
        />
      </section>

      {/* Detailed Rule Checks */}
      <section className="panel rounded-2xl overflow-hidden">
        <div className="border-b border-slate-800 px-5 py-4">
          <h3 className="text-sm font-semibold text-white">Constraint Audit Matrix</h3>
          <p className="text-xs text-slate-400">
            Every rule executes deterministically against interval math `[start, end)`
          </p>
        </div>

        <div className="divide-y divide-slate-800/80">
          {validationReport.checks.map((chk) => (
            <div
              key={chk.id}
              className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="flex items-start gap-3">
                {chk.passed ? (
                  <CheckCircle2 className="w-5 h-5 text-[#2DD4BF] shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                )}
                <div>
                  <p className="text-sm font-semibold text-white">{chk.label}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{chk.message}</p>
                </div>
              </div>
              <StatusBadge
                variant={chk.passed ? 'verified' : 'critical'}
                label={chk.passed ? 'PASS' : 'FAIL'}
                showIcon={false}
              />
            </div>
          ))}
        </div>
      </section>

      {/* Active Conflict Details (only when conflicts exist) */}
      {validationReport.conflicts.length > 0 && (
        <section className="rounded-2xl border border-red-500/35 bg-red-500/[0.06] p-5">
          <h3 className="text-sm font-semibold text-red-300 mb-3">
            Detected Violations ({validationReport.conflicts.length})
          </h3>
          <ul className="space-y-2 text-xs text-red-200">
            {validationReport.conflicts.map((c, idx) => (
              <li key={idx} className="rounded-lg bg-[#0B1220]/70 border border-red-500/20 p-3">
                <strong className="uppercase tracking-wider text-red-400 mr-2">
                  {c.type.replace('_', ' ')}:
                </strong>
                {c.message}
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Audited Sessions Summary */}
      <section className="panel rounded-2xl overflow-hidden">
        <div className="border-b border-slate-800 px-5 py-4">
          <h3 className="text-sm font-semibold text-white">Audited Sessions ({state.timetable.length})</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 bg-[#0B1220]/60 text-[10px] uppercase tracking-wider text-slate-400">
                <th className="px-5 py-3 font-semibold">Time</th>
                <th className="px-4 py-3 font-semibold">Class</th>
                <th className="px-4 py-3 font-semibold">Subject</th>
                <th className="px-4 py-3 font-semibold">Faculty</th>
                <th className="px-4 py-3 font-semibold">Room</th>
                <th className="px-4 py-3 font-semibold">Room Rule</th>
                <th className="px-5 py-3 font-semibold text-right">Audit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {state.timetable.map((s) => {
                const hasIssue = validationReport.conflicts.some((c) => c.sessionIds.includes(s.id));
                return (
                  <tr key={s.id} className={hasIssue ? 'bg-red-500/[0.06]' : 'hover:bg-slate-800/25'}>
                    <td className="px-5 py-3 font-mono font-semibold text-slate-200 tabular-nums">
                      {formatIntervalShort(s.start, s.end)}
                    </td>
                    <td className="px-4 py-3 font-medium text-white">{s.classGroup}</td>
                    <td className="px-4 py-3 text-slate-200">{s.subject}</td>
                    <td className="px-4 py-3 text-slate-300">{s.faculty}</td>
                    <td className="px-4 py-3 text-slate-300">{s.room}</td>
                    <td className="px-4 py-3 text-slate-400">
                      {s.requiresLab ? 'Lab Required' : 'Classroom OK'}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <StatusBadge
                        variant={hasIssue ? 'critical' : 'verified'}
                        label={hasIssue ? 'Flagged' : 'Clean'}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
