import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  ChevronDown,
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
  const [expandedId, setExpandedId] = useState<string | null>(validationReport.checks[0]?.id ?? null);
  const isVerified = validationReport.status === 'VERIFIED';

  return (
    <div className="space-y-6">
      {/* Proof of Recovery Certificate Banner */}
      <section className="cr-gradient-border rounded-3xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="flex items-start gap-4">
          <div
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border"
            style={{
              backgroundColor: isVerified ? 'var(--emerald-soft)' : 'var(--rose-soft)',
              borderColor: isVerified ? 'rgba(16,185,129,0.4)' : 'rgba(244,63,94,0.4)',
              color: isVerified ? 'var(--emerald-text)' : 'var(--rose-text)',
            }}
          >
            {isVerified ? <ShieldCheck className="w-7 h-7" /> : <AlertTriangle className="w-7 h-7" />}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-[0.14em] cr-text-accent">
                Proof of Recovery Audit
              </span>
              <StatusBadge
                variant={isVerified ? 'verified' : 'critical'}
                label={isVerified ? 'VERIFIED' : 'FAILED'}
              />
            </div>
            <h2 className="mt-1.5 text-xl sm:text-2xl font-bold cr-text-primary">
              {isVerified
                ? 'All Scheduling Constraints Independently Verified'
                : `${validationReport.totalIssues} Constraint Violation(s) Detected`}
            </h2>
            <p className="mt-1 text-xs cr-text-muted leading-relaxed">
              Computed independently from the scheduler across {state.timetable.length} live sessions (SY-A, SY-B official + SY-C illustrative) and {state.disruptions.length} cumulative disruption window(s).
            </p>
          </div>
        </div>
        <div className="cr-inset rounded-xl px-4 py-3 text-left md:text-right shrink-0">
          <p className="text-[10px] uppercase tracking-wider cr-text-subtle font-semibold">
            Last Verified At
          </p>
          <p className="font-mono text-sm font-bold cr-text-primary tabular-nums mt-0.5">
            {new Date(validationReport.timestamp).toLocaleTimeString()}
          </p>
        </div>
      </section>

      {/* Clash Metrics */}
      <section className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <MetricCard
          label="Teacher Clashes"
          value={validationReport.teacherClashCount}
          sublabel="Pairwise faculty check"
          icon={<Users className="w-4.5 h-4.5" />}
          tone={validationReport.teacherClashCount === 0 ? 'emerald' : 'red'}
        />
        <MetricCard
          label="Class Clashes"
          value={validationReport.classClashCount}
          sublabel="SY-A / SY-B / SY-C"
          icon={<Users className="w-4.5 h-4.5" />}
          tone={validationReport.classClashCount === 0 ? 'emerald' : 'red'}
        />
        <MetricCard
          label="Room Clashes"
          value={validationReport.roomClashCount}
          sublabel="Exclusive occupancy"
          icon={<Building2 className="w-4.5 h-4.5" />}
          tone={validationReport.roomClashCount === 0 ? 'emerald' : 'red'}
        />
        <MetricCard
          label="Availability"
          value={validationReport.availabilityViolationCount}
          sublabel="Free-window proof"
          icon={<CheckCircle2 className="w-4.5 h-4.5" />}
          tone={validationReport.availabilityViolationCount === 0 ? 'emerald' : 'red'}
        />
        <MetricCard
          label="Lab Compliance"
          value={validationReport.labViolationCount}
          sublabel="Labs stay in labs"
          icon={<FlaskConical className="w-4.5 h-4.5" />}
          tone={validationReport.labViolationCount === 0 ? 'emerald' : 'red'}
        />
        <MetricCard
          label="Disruption Hits"
          value={validationReport.disruptionViolationCount}
          sublabel="Outage isolation"
          icon={<ShieldCheck className="w-4.5 h-4.5" />}
          tone={validationReport.disruptionViolationCount === 0 ? 'emerald' : 'red'}
        />
      </section>

      {/* Expandable Proof Checklist */}
      <section className="cr-card rounded-2xl overflow-hidden">
        <div className="border-b cr-divider px-5 py-4">
          <h3 className="text-sm font-bold cr-text-primary">Inspectable Validation Checks</h3>
          <p className="text-xs cr-text-muted">
            Click any rule to inspect its mathematical verification explanation.
          </p>
        </div>

        <div className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
          {validationReport.checks.map((chk) => {
            const isOpen = expandedId === chk.id;
            return (
              <div key={chk.id}>
                <button
                  type="button"
                  onClick={() => setExpandedId(isOpen ? null : chk.id)}
                  className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left cursor-pointer hover:opacity-90 transition-opacity"
                >
                  <div className="flex items-start gap-3">
                    {chk.passed ? (
                      <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" style={{ color: 'var(--emerald-text)' }} />
                    ) : (
                      <XCircle className="w-5 h-5 shrink-0 mt-0.5" style={{ color: 'var(--rose-text)' }} />
                    )}
                    <div>
                      <p className="text-sm font-semibold cr-text-primary">{chk.label}</p>
                      <p className="text-xs cr-text-muted mt-0.5">{chk.message}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <StatusBadge
                      variant={chk.passed ? 'verified' : 'critical'}
                      label={chk.passed ? 'VERIFIED' : 'FAILED'}
                      showIcon={false}
                    />
                    <ChevronDown
                      className={`w-4 h-4 cr-text-subtle transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </div>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="px-5 pb-4 pl-13 text-xs cr-text-secondary space-y-1.5">
                        <div className="cr-inset rounded-xl p-3.5 leading-relaxed">
                          <strong className="cr-text-primary">Verification Method: </strong>
                          {chk.explanation ?? chk.message}
                        </div>
                        {chk.sessionIds.length > 0 && (
                          <p className="text-[11px]" style={{ color: 'var(--rose-text)' }}>
                            Flagged session IDs: {chk.sessionIds.join(', ')}
                          </p>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </section>

      {/* Active Conflict Details */}
      {validationReport.conflicts.length > 0 && (
        <section
          className="rounded-2xl border p-5"
          style={{
            backgroundColor: 'var(--rose-soft)',
            borderColor: 'rgba(244,63,94,0.38)',
          }}
        >
          <h3 className="text-sm font-bold mb-3" style={{ color: 'var(--rose-text)' }}>
            Active Violations ({validationReport.conflicts.length})
          </h3>
          <ul className="space-y-2 text-xs cr-text-primary">
            {validationReport.conflicts.map((c, idx) => (
              <li key={idx} className="cr-card rounded-xl p-3">
                <strong className="uppercase tracking-wider mr-2" style={{ color: 'var(--rose-text)' }}>
                  {c.type.replace('_', ' ')}:
                </strong>
                {c.message}
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Audited Sessions Ledger */}
      <section className="cr-card rounded-2xl overflow-hidden">
        <div className="border-b cr-divider px-5 py-4">
          <h3 className="text-sm font-bold cr-text-primary">
            Audited Sessions ({state.timetable.length})
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr
                className="border-b cr-divider text-[10px] uppercase tracking-wider cr-text-subtle"
                style={{ backgroundColor: 'var(--bg-inset)' }}
              >
                <th className="px-5 py-3 font-semibold">Time</th>
                <th className="px-4 py-3 font-semibold">Division</th>
                <th className="px-4 py-3 font-semibold">Subject</th>
                <th className="px-4 py-3 font-semibold">Faculty</th>
                <th className="px-4 py-3 font-semibold">Venue</th>
                <th className="px-4 py-3 font-semibold">Source</th>
                <th className="px-5 py-3 font-semibold text-right">Audit</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
              {state.timetable.map((s) => {
                const hasIssue = validationReport.conflicts.some((c) => c.sessionIds.includes(s.id));
                const isIllust = (s.dataSource ?? 'official') === 'illustrative';
                return (
                  <tr
                    key={s.id}
                    style={hasIssue ? { backgroundColor: 'var(--rose-soft)' } : undefined}
                  >
                    <td className="px-5 py-3 font-mono font-bold tabular-nums cr-text-primary">
                      {formatIntervalShort(s.start, s.end)}
                    </td>
                    <td className="px-4 py-3 font-semibold cr-text-primary">{s.classGroup}</td>
                    <td className="px-4 py-3 cr-text-secondary">{s.subject}</td>
                    <td className="px-4 py-3 cr-text-secondary">{s.faculty}</td>
                    <td className="px-4 py-3 cr-text-secondary">{s.room}</td>
                    <td className="px-4 py-3">
                      <StatusBadge
                        variant={isIllust ? 'illustrative' : 'official'}
                        label={isIllust ? 'Illustrative' : 'Official'}
                        showIcon={false}
                      />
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
