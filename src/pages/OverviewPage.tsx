import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Activity,
  AlertOctagon,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Clock,
  Cpu,
  FlaskConical,
  Megaphone,
  Play,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react';
import { ImpactRadar } from '../components/ImpactRadar';
import { MetricCard } from '../components/MetricCard';
import { StatusBadge } from '../components/StatusBadge';
import { useAppState } from '../context/AppStateContext';
import { DEMO_INCIDENTS, FACULTY_RESOURCES, ROOM_RESOURCES } from '../data/seed';
import { formatIntervalShort } from '../engine/time';

export const OverviewPage: React.FC = () => {
  const { state, metrics, validationReport, runQuickDemo } = useAppState();
  const navigate = useNavigate();

  const handleDemoClick = (message: string) => {
    const res = runQuickDemo(message);
    if (res.plan) navigate('/recovery');
    else navigate('/incidents');
  };

  const recentEvents = state.activityLog.slice(0, 6);
  const draft = state.activeDraftIncident;
  const isHealthy = metrics.integrityStatus === 'VERIFIED' && state.disruptions.length === 0;

  return (
    <div className="space-y-6">
      {/* Ambient Hero with Academic Operating Status */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.32 }}
        className="cr-gradient-border cr-grid-bg rounded-3xl p-6 sm:p-8 relative overflow-hidden"
      >
        {/* Ambient blurred orbs */}
        <div
          className="pointer-events-none absolute -top-24 -left-16 h-64 w-64 rounded-full blur-3xl opacity-30 cr-animate-float"
          style={{ background: 'radial-gradient(circle, #22d3ee, transparent 70%)' }}
        />
        <div
          className="pointer-events-none absolute -bottom-24 -right-12 h-72 w-72 rounded-full blur-3xl opacity-25 cr-animate-float"
          style={{
            background: 'radial-gradient(circle, #6366f1, transparent 70%)',
            animationDelay: '-5s',
          }}
        />

        <div className="relative z-10 flex flex-col xl:flex-row xl:items-center xl:justify-between gap-6">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-wider"
                style={{
                  backgroundColor: isHealthy ? 'var(--emerald-soft)' : 'var(--amber-soft)',
                  borderColor: isHealthy ? 'rgba(16,185,129,0.35)' : 'rgba(245,158,11,0.35)',
                  color: isHealthy ? 'var(--emerald-text)' : 'var(--amber-text)',
                }}
              >
                <span
                  className="h-1.5 w-1.5 rounded-full animate-pulse"
                  style={{
                    backgroundColor: isHealthy ? 'var(--emerald)' : 'var(--amber)',
                  }}
                />
                {isHealthy ? 'Academic Ops Nominal' : `${metrics.activeIncidents} Active Disruption(s)`}
              </span>
              <span
                className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold"
                style={{
                  backgroundColor: 'var(--indigo-soft)',
                  borderColor: 'rgba(99,102,241,0.3)',
                  color: 'var(--indigo-text)',
                }}
              >
                <Cpu className="w-3 h-3" /> Deterministic Solver v2.0
              </span>
            </div>

            <h2 className="mt-4 text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight cr-text-primary leading-tight">
              Academic Operations{' '}
              <span className="bg-gradient-to-r from-teal-400 via-cyan-400 to-indigo-400 bg-clip-text text-transparent">
                Intelligence
              </span>
            </h2>
            <p className="mt-2.5 text-sm sm:text-[15px] cr-text-muted leading-relaxed">
              Detect disruptions from plain English, simulate recovery in the Digital Twin, verify zero teacher/class/room/lab clashes, and broadcast clear student notices with full rollback protection.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5 shrink-0">
            <button
              onClick={() => handleDemoClick(DEMO_INCIDENTS[0].message)}
              className="cr-btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              Demo 1: Patil Leave
            </button>
            <button
              onClick={() => handleDemoClick(DEMO_INCIDENTS[1].message)}
              className="cr-btn-secondary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold cursor-pointer"
            >
              <FlaskConical className="w-4 h-4" />
              Demo 2: Lab 2 Outage
            </button>
          </div>
        </div>
      </motion.section>

      {/* Bento KPI Grid (All Derived Live from State) */}
      <section className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <MetricCard
          label="Total Sessions"
          value={metrics.totalSessions}
          sublabel={`${metrics.officialSessions} official · ${metrics.illustrativeSessions} SY-C demo`}
          icon={<CalendarClock className="w-4.5 h-4.5" />}
          tone="indigo"
          delay={0.02}
        />
        <MetricCard
          label="Active Disruptions"
          value={metrics.activeIncidents}
          sublabel={
            state.disruptions.length > 0
              ? `${state.disruptions.length} window(s) enforced`
              : 'All resources online'
          }
          icon={<AlertOctagon className="w-4.5 h-4.5" />}
          tone={metrics.activeIncidents > 0 ? 'amber' : 'default'}
          delay={0.05}
        />
        <MetricCard
          label="Affected Classes"
          value={metrics.affectedClasses}
          sublabel="Cumulative impacted"
          icon={<Zap className="w-4.5 h-4.5" />}
          tone={metrics.affectedClasses > 0 ? 'amber' : 'default'}
          delay={0.08}
        />
        <MetricCard
          label="Recovered"
          value={metrics.recoveredClasses}
          sublabel="Committed & verified"
          icon={<RefreshCw className="w-4.5 h-4.5" />}
          tone="teal"
          delay={0.11}
        />
        <MetricCard
          label="Pending"
          value={metrics.pendingResolutions}
          sublabel={state.activeRecoveryPlan ? 'Awaiting confirmation' : 'Queue clear'}
          icon={<Sparkles className="w-4.5 h-4.5" />}
          tone={metrics.pendingResolutions > 0 ? 'amber' : 'default'}
          delay={0.14}
        />
        <MetricCard
          label="Schedule Integrity"
          value={`${metrics.integrityScore}%`}
          sublabel={
            metrics.integrityStatus === 'VERIFIED'
              ? '0 clashes · VERIFIED'
              : `${validationReport.totalIssues} violation(s)`
          }
          icon={<ShieldCheck className="w-4.5 h-4.5" />}
          tone={metrics.integrityStatus === 'VERIFIED' ? 'emerald' : 'red'}
          delay={0.17}
        />
      </section>

      {/* Bento Middle Row: Impact Radar + Incident Intelligence Panel */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-7">
          <ImpactRadar
            timetable={state.timetable}
            disruptions={state.disruptions}
            activeDraft={
              draft
                ? {
                    resourceName: draft.resourceName,
                    resourceType: draft.resourceType,
                    start: draft.start,
                    end: draft.end,
                    affectedSessionIds: draft.affectedSessionIds,
                  }
                : null
            }
          />
        </div>

        {/* Incident Intelligence Quick Actions */}
        <div className="xl:col-span-5 cr-card rounded-2xl p-5 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-indigo-400" />
                <h3 className="text-sm font-semibold cr-text-primary">Incident Intelligence</h3>
              </div>
              <Link to="/incidents" className="text-xs font-semibold cr-text-accent hover:underline">
                Open Console →
              </Link>
            </div>
            <p className="mt-1.5 text-xs cr-text-muted">
              Launch a one-click scenario into the What-If Recovery Digital Twin to inspect live scheduling proofs.
            </p>

            <div className="mt-4 space-y-2.5">
              {DEMO_INCIDENTS.slice(0, 3).map((d) => (
                <button
                  key={d.id}
                  onClick={() => handleDemoClick(d.message)}
                  className="w-full text-left cr-inset rounded-xl px-3.5 py-2.5 hover:border-cyan-400/40 transition-colors cursor-pointer group"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold cr-text-primary group-hover:cr-text-accent transition-colors">
                      {d.label}
                    </span>
                    <StatusBadge
                      variant={d.tag === 'Official' ? 'official' : 'warning'}
                      label={d.tag}
                      showIcon={false}
                    />
                  </div>
                  <p className="mt-0.5 text-[11px] cr-text-muted truncate">"{d.message}"</p>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-3 border-t cr-divider">
            <Link
              to="/timetable"
              className="cr-btn-secondary rounded-xl py-2 px-2 text-center text-[11px] font-semibold flex flex-col items-center gap-1"
            >
              <CalendarClock className="w-3.5 h-3.5" />
              Timetable
            </Link>
            <Link
              to="/verification"
              className="cr-btn-secondary rounded-xl py-2 px-2 text-center text-[11px] font-semibold flex flex-col items-center gap-1"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Proof
            </Link>
            <Link
              to="/announcements"
              className="cr-btn-secondary rounded-xl py-2 px-2 text-center text-[11px] font-semibold flex flex-col items-center gap-1"
            >
              <Megaphone className="w-3.5 h-3.5" />
              Notices ({state.announcements.length})
            </Link>
          </div>
        </div>
      </div>

      {/* Bottom Row: Interactive Timetable Preview + Activity Timeline */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Timetable Preview */}
        <div className="xl:col-span-2 cr-card rounded-2xl overflow-hidden flex flex-col">
          <div className="flex items-center justify-between border-b cr-divider px-5 py-4">
            <div>
              <h3 className="text-sm font-semibold cr-text-primary">Interactive Timetable Preview</h3>
              <p className="text-xs cr-text-muted">
                SY-A & SY-B (Official) + SY-C (Illustrative Demo)
              </p>
            </div>
            <Link
              to="/timetable"
              className="inline-flex items-center gap-1 text-xs font-semibold cr-text-accent hover:underline"
            >
              Open Grid <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left text-sm">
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
                  <th className="px-5 py-3 font-semibold text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                {[...state.timetable]
                  .sort((a, b) => a.start - b.start || a.classGroup.localeCompare(b.classGroup))
                  .map((s) => {
                    const isMod = s.status === 'modified';
                    const isIllust = (s.dataSource ?? 'official') === 'illustrative';
                    return (
                      <tr
                        key={s.id}
                        className="transition-colors"
                        style={isMod ? { backgroundColor: 'var(--accent-soft)' } : undefined}
                      >
                        <td className="px-5 py-3 font-mono text-xs font-semibold tabular-nums cr-text-primary">
                          {formatIntervalShort(s.start, s.end)}
                        </td>
                        <td className="px-4 py-3">
                          <span className="inline-flex items-center gap-1.5">
                            <span className="cr-inset rounded-md px-2 py-0.5 text-xs font-semibold cr-text-primary">
                              {s.classGroup}
                            </span>
                            {isIllust && (
                              <span
                                className="rounded px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider"
                                style={{
                                  backgroundColor: 'var(--indigo-soft)',
                                  color: 'var(--indigo-text)',
                                }}
                              >
                                Demo
                              </span>
                            )}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-medium cr-text-primary">
                          <span className="inline-flex items-center gap-1.5">
                            {s.subject}
                            {s.requiresLab && (
                              <FlaskConical className="w-3.5 h-3.5 text-cyan-400" />
                            )}
                          </span>
                        </td>
                        <td
                          className={`px-4 py-3 text-xs ${
                            isMod && s.originalValues?.faculty !== s.faculty
                              ? 'font-bold cr-text-accent'
                              : 'cr-text-secondary'
                          }`}
                        >
                          {s.faculty}
                        </td>
                        <td
                          className={`px-4 py-3 text-xs ${
                            isMod && s.originalValues?.room !== s.room
                              ? 'font-bold cr-text-accent'
                              : 'cr-text-secondary'
                          }`}
                        >
                          {s.room}
                        </td>
                        <td className="px-5 py-3 text-right">
                          <StatusBadge
                            variant={isMod ? 'modified' : 'scheduled'}
                            label={isMod ? 'Recovered' : 'Scheduled'}
                          />
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>

          {/* Official Resource Pool Strip */}
          <div className="border-t cr-divider px-5 py-3.5" style={{ backgroundColor: 'var(--bg-inset)' }}>
            <p className="text-[10px] font-semibold uppercase tracking-wider cr-text-subtle mb-2">
              Official Declared Substitute Pool
            </p>
            <div className="flex flex-wrap gap-2">
              {FACULTY_RESOURCES.filter(
                (f) => f.freeIntervals.length > 0 && (f.dataSource ?? 'official') === 'official'
              ).map((f) => (
                <span
                  key={f.name}
                  className="cr-card inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-teal-400" />
                  <span className="font-semibold cr-text-primary">{f.name}</span>
                  <span className="font-mono text-[11px] cr-text-muted tabular-nums">
                    {f.freeIntervals.map((fi) => formatIntervalShort(fi.start, fi.end)).join(', ')}
                  </span>
                </span>
              ))}
              {ROOM_RESOURCES.filter(
                (r) => r.freeIntervals.length > 0 && (r.dataSource ?? 'official') === 'official'
              ).map((r) => (
                <span
                  key={r.name}
                  className="cr-card inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs"
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      r.type === 'lab' ? 'bg-amber-400' : 'bg-indigo-400'
                    }`}
                  />
                  <span className="font-semibold cr-text-primary">
                    {r.name === '303' ? 'Room 303' : r.name}
                  </span>
                  <span className="font-mono text-[11px] cr-text-muted tabular-nums">
                    {r.freeIntervals.map((fi) => formatIntervalShort(fi.start, fi.end)).join(', ')}
                  </span>
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Recovery Activity Timeline */}
        <div className="cr-card rounded-2xl flex flex-col overflow-hidden">
          <div className="flex items-center justify-between border-b cr-divider px-5 py-4">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-cyan-400" />
              <h3 className="text-sm font-semibold cr-text-primary">Recovery Timeline</h3>
            </div>
            <Link to="/history" className="text-xs font-semibold cr-text-accent hover:underline">
              Time Machine →
            </Link>
          </div>
          <div className="p-5 flex-1 space-y-4">
            {recentEvents.map((evt, idx) => {
              const dotColor =
                evt.severity === 'success'
                  ? '#10b981'
                  : evt.severity === 'warning'
                    ? '#f59e0b'
                    : evt.severity === 'critical'
                      ? '#f43f5e'
                      : '#6366f1';
              return (
                <div key={evt.id} className="relative flex gap-3">
                  {idx < recentEvents.length - 1 && (
                    <span
                      className="absolute left-[6px] top-5 bottom-[-16px] w-px"
                      style={{ backgroundColor: 'var(--border-subtle)' }}
                    />
                  )}
                  <span
                    className="mt-1 h-3.5 w-3.5 shrink-0 rounded-full ring-4"
                    style={{
                      backgroundColor: dotColor,
                      boxShadow: `0 0 0 3px ${dotColor}22`,
                    }}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold cr-text-primary leading-snug">
                      {evt.title}
                    </p>
                    <p className="mt-0.5 text-xs cr-text-muted leading-relaxed line-clamp-2">
                      {evt.description}
                    </p>
                    <p className="mt-1 inline-flex items-center gap-1 text-[10px] font-mono cr-text-subtle">
                      <Clock className="w-2.5 h-2.5" />
                      {new Date(evt.timestamp).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit',
                      })}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Live Validator Footer Strip */}
      <section className="cr-card rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3.5">
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border"
            style={{
              backgroundColor:
                validationReport.status === 'VERIFIED' ? 'var(--emerald-soft)' : 'var(--rose-soft)',
              borderColor:
                validationReport.status === 'VERIFIED'
                  ? 'rgba(16,185,129,0.35)'
                  : 'rgba(244,63,94,0.35)',
              color:
                validationReport.status === 'VERIFIED' ? 'var(--emerald-text)' : 'var(--rose-text)',
            }}
          >
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-semibold cr-text-primary">
              Proof of Recovery:{' '}
              <span
                style={{
                  color:
                    validationReport.status === 'VERIFIED'
                      ? 'var(--emerald-text)'
                      : 'var(--rose-text)',
                }}
              >
                {validationReport.status}
              </span>
            </p>
            <p className="text-xs cr-text-muted mt-0.5 tabular-nums">
              Teacher: <strong>{validationReport.teacherClashCount}</strong> · Class:{' '}
              <strong>{validationReport.classClashCount}</strong> · Room:{' '}
              <strong>{validationReport.roomClashCount}</strong> · Lab:{' '}
              <strong>{validationReport.labViolationCount}</strong> · Availability:{' '}
              <strong>{validationReport.availabilityViolationCount}</strong>
            </p>
          </div>
        </div>
        <Link
          to="/verification"
          className="cr-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold shrink-0"
        >
          Inspect Proof <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </section>
    </div>
  );
};
