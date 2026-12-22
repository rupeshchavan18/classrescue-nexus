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
  FlaskConical,
  Play,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react';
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
    if (res.plan) {
      navigate('/recovery');
    } else {
      navigate('/incidents');
    }
  };

  const recentEvents = state.activityLog.slice(0, 6);

  return (
    <div className="space-y-6">
      {/* Executive Command Header */}
      <motion.section
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="panel grid-pattern rounded-2xl p-6 sm:p-7 relative overflow-hidden"
      >
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#2DD4BF]/30 bg-[#2DD4BF]/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#2DD4BF]">
              <Zap className="w-3.5 h-3.5" />
              Live Operations Command Center
            </div>
            <h2 className="mt-3 text-2xl sm:text-3xl font-semibold tracking-tight text-white">
              Intelligent Academic Operations & Timetable Recovery
            </h2>
            <p className="mt-2 text-sm text-slate-300 leading-relaxed">
              Parse natural-language disruptions deterministically, rank valid faculty and laboratory replacements, independently verify every constraint, and publish student notices with full multi-incident rollback.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5 shrink-0">
            <button
              onClick={() => handleDemoClick(DEMO_INCIDENTS[0].message)}
              className="inline-flex items-center gap-2 rounded-lg bg-[#2DD4BF] px-4 py-2.5 text-sm font-semibold text-[#0B1220] hover:bg-[#5EEAD4] transition-colors cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              Run Demo 1: Patil Leave
            </button>
            <button
              onClick={() => handleDemoClick(DEMO_INCIDENTS[1].message)}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-600 bg-slate-800/70 px-4 py-2.5 text-sm font-medium text-white hover:border-[#2DD4BF]/50 hover:text-[#2DD4BF] transition-colors cursor-pointer"
            >
              <FlaskConical className="w-4 h-4" />
              Demo 2: Lab 2 Outage
            </button>
          </div>
        </div>
      </motion.section>

      {/* Live Metrics Grid */}
      <section className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <MetricCard
          label="Total Sessions"
          value={metrics.totalSessions}
          sublabel="10:00 AM – 1:00 PM"
          icon={<CalendarClock className="w-4.5 h-4.5" />}
          delay={0.02}
        />
        <MetricCard
          label="Active Incidents"
          value={metrics.activeIncidents}
          sublabel={state.disruptions.length > 0 ? `${state.disruptions.length} disruption window(s)` : 'Baseline stable'}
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
          sublabel="Modified & committed"
          icon={<RefreshCw className="w-4.5 h-4.5" />}
          tone="teal"
          delay={0.11}
        />
        <MetricCard
          label="Pending"
          value={metrics.pendingResolutions}
          sublabel={state.activeRecoveryPlan ? 'Draft awaiting commit' : 'Queue clear'}
          icon={<Sparkles className="w-4.5 h-4.5" />}
          tone={metrics.pendingResolutions > 0 ? 'amber' : 'default'}
          delay={0.14}
        />
        <MetricCard
          label="Integrity"
          value={`${metrics.integrityScore}%`}
          sublabel={
            metrics.integrityStatus === 'VERIFIED'
              ? '0 clashes detected'
              : `${validationReport.totalIssues} violation(s)`
          }
          icon={<ShieldCheck className="w-4.5 h-4.5" />}
          tone={metrics.integrityStatus === 'VERIFIED' ? 'teal' : 'red'}
          delay={0.17}
        />
      </section>

      {/* Main Content Split: Timetable Overview + Activity Timeline */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Timetable Snapshot */}
        <div className="xl:col-span-2 panel rounded-xl overflow-hidden flex flex-col">
          <div className="flex items-center justify-between border-b border-slate-800/80 px-5 py-4">
            <div>
              <h3 className="text-sm font-semibold text-white">Live Timetable Snapshot</h3>
              <p className="text-xs text-slate-400">
                Current committed schedule across SY-A and SY-B
              </p>
            </div>
            <Link
              to="/timetable"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#2DD4BF] hover:text-[#5EEAD4]"
            >
              Full view <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-800/80 bg-[#0B1220]/50 text-[11px] uppercase tracking-wider text-slate-400">
                  <th className="px-5 py-3 font-medium">Time</th>
                  <th className="px-4 py-3 font-medium">Class</th>
                  <th className="px-4 py-3 font-medium">Subject</th>
                  <th className="px-4 py-3 font-medium">Faculty</th>
                  <th className="px-4 py-3 font-medium">Room</th>
                  <th className="px-5 py-3 font-medium text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {state.timetable.map((s) => {
                  const isMod = s.status === 'modified';
                  return (
                    <tr
                      key={s.id}
                      className={`transition-colors ${
                        isMod ? 'bg-[#2DD4BF]/[0.05] hover:bg-[#2DD4BF]/[0.08]' : 'hover:bg-slate-800/30'
                      }`}
                    >
                      <td className="px-5 py-3.5 font-mono text-xs font-semibold tabular-nums text-slate-200">
                        {formatIntervalShort(s.start, s.end)}
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="rounded bg-slate-800 px-2 py-0.5 text-xs font-medium text-slate-200 border border-slate-700/70">
                          {s.classGroup}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 font-medium text-white">
                        <span className="inline-flex items-center gap-1.5">
                          {s.subject}
                          {s.requiresLab && (
                            <span className="rounded bg-[#2DD4BF]/10 px-1.5 py-0.5 text-[10px] font-semibold text-[#2DD4BF] border border-[#2DD4BF]/20">
                              LAB
                            </span>
                          )}
                        </span>
                      </td>
                      <td className={`px-4 py-3.5 ${isMod && s.originalValues?.faculty !== s.faculty ? 'text-[#2DD4BF] font-semibold' : 'text-slate-300'}`}>
                        {s.faculty}
                      </td>
                      <td className={`px-4 py-3.5 ${isMod && s.originalValues?.room !== s.room ? 'text-[#2DD4BF] font-semibold' : 'text-slate-300'}`}>
                        {s.room}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        {isMod ? (
                          <StatusBadge variant="modified" label="Recovered" />
                        ) : (
                          <StatusBadge variant="scheduled" label="Scheduled" />
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Available Resource Strip */}
          <div className="border-t border-slate-800/80 bg-[#0B1220]/40 px-5 py-3.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
              Declared Substitute Pool
            </p>
            <div className="flex flex-wrap gap-2">
              {FACULTY_RESOURCES.filter((f) => f.freeIntervals.length > 0).map((f) => (
                <span
                  key={f.name}
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-700/70 bg-[#111C2E] px-2.5 py-1 text-xs text-slate-300"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-[#2DD4BF]" />
                  <span className="font-medium text-white">{f.name}</span>
                  <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                    {f.freeIntervals.map((fi) => formatIntervalShort(fi.start, fi.end)).join(', ')}
                  </span>
                </span>
              ))}
              {ROOM_RESOURCES.filter((r) => r.freeIntervals.length > 0).map((r) => (
                <span
                  key={r.name}
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-700/70 bg-[#111C2E] px-2.5 py-1 text-xs text-slate-300"
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${r.type === 'lab' ? 'bg-amber-400' : 'bg-sky-400'}`} />
                  <span className="font-medium text-white">{r.name === '303' ? 'Room 303' : r.name}</span>
                  <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                    {r.freeIntervals.map((fi) => formatIntervalShort(fi.start, fi.end)).join(', ')}
                  </span>
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Incident Activity Timeline */}
        <div className="panel rounded-xl flex flex-col">
          <div className="flex items-center justify-between border-b border-slate-800/80 px-5 py-4">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-[#2DD4BF]" />
              <h3 className="text-sm font-semibold text-white">Incident Activity Timeline</h3>
            </div>
            <Link
              to="/history"
              className="text-xs font-medium text-[#2DD4BF] hover:text-[#5EEAD4]"
            >
              All ({state.activityLog.length})
            </Link>
          </div>
          <div className="p-5 flex-1 space-y-4">
            {recentEvents.map((evt, idx) => (
              <div key={evt.id} className="relative flex gap-3">
                {idx < recentEvents.length - 1 && (
                  <span className="absolute left-[7px] top-5 bottom-[-16px] w-px bg-slate-800" />
                )}
                <span
                  className={`mt-1 h-3.5 w-3.5 shrink-0 rounded-full border-2 ${
                    evt.severity === 'success'
                      ? 'bg-[#2DD4BF] border-[#2DD4BF]/30'
                      : evt.severity === 'warning'
                        ? 'bg-amber-400 border-amber-400/30'
                        : evt.severity === 'critical'
                          ? 'bg-red-500 border-red-500/30'
                          : 'bg-slate-500 border-slate-700'
                  }`}
                />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-slate-100 leading-snug">
                    {evt.title}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-400 leading-relaxed line-clamp-2">
                    {evt.description}
                  </p>
                  <p className="mt-1 inline-flex items-center gap-1 text-[10px] text-slate-500">
                    <Clock className="w-2.5 h-2.5" />
                    {new Date(evt.timestamp).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                      second: '2-digit',
                    })}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Verification Quick Bar */}
      <section className="panel rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3.5">
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
              validationReport.status === 'VERIFIED'
                ? 'bg-[#2DD4BF]/12 border-[#2DD4BF]/30 text-[#2DD4BF]'
                : 'bg-red-500/12 border-red-500/30 text-red-400'
            }`}
          >
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-semibold text-white">
              Independent Validator Status:{' '}
              <span className={validationReport.status === 'VERIFIED' ? 'text-[#2DD4BF]' : 'text-red-400'}>
                {validationReport.status}
              </span>
            </p>
            <p className="text-xs text-slate-400 mt-0.5">
              Teacher clashes: <strong className="text-slate-200">{validationReport.teacherClashCount}</strong> ·
              Class clashes: <strong className="text-slate-200">{validationReport.classClashCount}</strong> ·
              Room clashes: <strong className="text-slate-200">{validationReport.roomClashCount}</strong> ·
              Lab violations: <strong className="text-slate-200">{validationReport.labViolationCount}</strong>
            </p>
          </div>
        </div>
        <Link
          to="/verification"
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/60 px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-[#2DD4BF]/40 hover:text-[#2DD4BF] transition-colors shrink-0"
        >
          Inspect Full Report <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </section>
    </div>
  );
};
