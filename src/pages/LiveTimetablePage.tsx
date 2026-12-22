import React, { useMemo, useState } from 'react';
import { CalendarClock, FlaskConical, Filter, Layers } from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge';
import { TimetableDiff } from '../components/TimetableDiff';
import { useAppState } from '../context/AppStateContext';
import { formatIntervalLong, formatIntervalShort, STANDARD_SLOTS } from '../engine/time';

export const LiveTimetablePage: React.FC = () => {
  const { state } = useAppState();
  const [classFilter, setClassFilter] = useState<'ALL' | 'SY-A' | 'SY-B'>('ALL');
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');

  const filteredSessions = useMemo(() => {
    const base =
      classFilter === 'ALL'
        ? state.timetable
        : state.timetable.filter((s) => s.classGroup === classFilter);
    return [...base].sort((a, b) => a.start - b.start || a.classGroup.localeCompare(b.classGroup));
  }, [state.timetable, classFilter]);

  const modifiedCount = state.timetable.filter((s) => s.status === 'modified').length;

  return (
    <div className="space-y-6">
      {/* Header Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-sm text-slate-400">
            Real-time committed schedule reflecting all verified incident recoveries.
            {modifiedCount > 0 && (
              <span className="ml-1.5 text-[#2DD4BF] font-medium">
                {modifiedCount} session(s) updated.
              </span>
            )}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center rounded-lg border border-slate-700/80 bg-[#111C2E] p-1">
            <Filter className="w-3.5 h-3.5 text-slate-500 ml-2 mr-1" />
            {(['ALL', 'SY-A', 'SY-B'] as const).map((grp) => (
              <button
                key={grp}
                onClick={() => setClassFilter(grp)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  classFilter === grp
                    ? 'bg-[#2DD4BF]/15 text-[#2DD4BF]'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {grp === 'ALL' ? 'All Classes' : grp}
              </button>
            ))}
          </div>

          <div className="inline-flex items-center rounded-lg border border-slate-700/80 bg-[#111C2E] p-1">
            <button
              onClick={() => setViewMode('table')}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                viewMode === 'table'
                  ? 'bg-[#2DD4BF]/15 text-[#2DD4BF]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <CalendarClock className="w-3.5 h-3.5" /> Table
            </button>
            <button
              onClick={() => setViewMode('grid')}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-[#2DD4BF]/15 text-[#2DD4BF]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Layers className="w-3.5 h-3.5" /> Matrix
            </button>
          </div>
        </div>
      </div>

      {/* Table View */}
      {viewMode === 'table' ? (
        <div className="panel rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-800 bg-[#0B1220]/70 text-[11px] uppercase tracking-wider text-slate-400">
                  <th className="px-5 py-3.5 font-semibold">Time</th>
                  <th className="px-4 py-3.5 font-semibold">Class</th>
                  <th className="px-4 py-3.5 font-semibold">Subject</th>
                  <th className="px-4 py-3.5 font-semibold">Faculty</th>
                  <th className="px-4 py-3.5 font-semibold">Room / Lab</th>
                  <th className="px-5 py-3.5 font-semibold text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {filteredSessions.map((s) => {
                  const isMod = s.status === 'modified' && s.originalValues;
                  const origSlot = isMod
                    ? formatIntervalShort(s.originalValues!.start, s.originalValues!.end)
                    : null;
                  const currSlot = formatIntervalShort(s.start, s.end);
                  const timeChanged = isMod && origSlot !== currSlot;
                  const facChanged = isMod && s.originalValues!.faculty !== s.faculty;
                  const roomChanged = isMod && s.originalValues!.room !== s.room;

                  return (
                    <tr
                      key={s.id}
                      className={`transition-colors ${
                        isMod
                          ? 'bg-[#2DD4BF]/[0.05] hover:bg-[#2DD4BF]/[0.08]'
                          : 'hover:bg-slate-800/25'
                      }`}
                    >
                      <td className="px-5 py-4">
                        <div className="font-mono text-xs font-semibold tabular-nums text-white flex items-center gap-2">
                          <span className={timeChanged ? 'text-[#2DD4BF]' : ''}>{currSlot}</span>
                          {timeChanged && (
                            <span className="text-[10px] text-slate-500 line-through">
                              {origSlot}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          {formatIntervalLong(s.start, s.end)}
                        </p>
                      </td>
                      <td className="px-4 py-4">
                        <span className="rounded-md bg-slate-800 border border-slate-700 px-2.5 py-1 text-xs font-semibold text-slate-200">
                          {s.classGroup}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-2 font-medium text-white">
                          {s.subject}
                          {s.requiresLab && (
                            <span className="inline-flex items-center gap-1 rounded bg-[#2DD4BF]/10 border border-[#2DD4BF]/25 px-1.5 py-0.5 text-[10px] font-semibold text-[#2DD4BF]">
                              <FlaskConical className="w-2.5 h-2.5" /> Lab
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <div className={facChanged ? 'text-[#2DD4BF] font-semibold' : 'text-slate-200'}>
                          {s.faculty}
                        </div>
                        {facChanged && (
                          <p className="text-[11px] text-slate-500 line-through">
                            {s.originalValues!.faculty}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-4">
                        <div className={roomChanged ? 'text-[#2DD4BF] font-semibold' : 'text-slate-200'}>
                          {s.room}
                        </div>
                        {roomChanged && (
                          <p className="text-[11px] text-slate-500 line-through">
                            {s.originalValues!.room}
                          </p>
                        )}
                      </td>
                      <td className="px-5 py-4 text-right">
                        {isMod ? (
                          <StatusBadge variant="modified" label="Recovered" />
                        ) : (
                          <StatusBadge variant="scheduled" label="On Schedule" />
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Slot Matrix View */
        <div className="panel rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 bg-[#0B1220]/70 text-[11px] uppercase tracking-wider text-slate-400">
                  <th className="px-5 py-3.5 w-32 font-semibold">Period</th>
                  {(['SY-A', 'SY-B'] as const)
                    .filter((g) => classFilter === 'ALL' || classFilter === g)
                    .map((grp) => (
                      <th key={grp} className="px-4 py-3.5 font-semibold">
                        {grp} Cohort
                      </th>
                    ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {STANDARD_SLOTS.map((slot) => (
                  <tr key={slot.start}>
                    <td className="px-5 py-5 align-top bg-[#0B1220]/30 border-r border-slate-800/60">
                      <p className="font-mono text-sm font-semibold text-white tabular-nums">
                        {formatIntervalShort(slot.start, slot.end)}
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        {formatIntervalLong(slot.start, slot.end)}
                      </p>
                    </td>
                    {(['SY-A', 'SY-B'] as const)
                      .filter((g) => classFilter === 'ALL' || classFilter === g)
                      .map((grp) => {
                        const cell = state.timetable.find(
                          (s) => s.classGroup === grp && s.start === slot.start && s.end === slot.end
                        );
                        return (
                          <td key={grp} className="p-4 align-top">
                            {cell ? (
                              <div
                                className={`rounded-xl border p-4 transition-colors ${
                                  cell.status === 'modified'
                                    ? 'bg-[#2DD4BF]/[0.07] border-[#2DD4BF]/35'
                                    : 'bg-[#0B1220]/70 border-slate-800'
                                }`}
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <p className="text-sm font-semibold text-white flex items-center gap-1.5">
                                    {cell.subject}
                                    {cell.requiresLab && (
                                      <FlaskConical className="w-3.5 h-3.5 text-[#2DD4BF]" />
                                    )}
                                  </p>
                                  <StatusBadge
                                    variant={cell.status === 'modified' ? 'modified' : 'scheduled'}
                                    label={cell.status === 'modified' ? 'Updated' : 'Active'}
                                  />
                                </div>
                                <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-300">
                                  <span>
                                    Faculty: <strong className="text-white">{cell.faculty}</strong>
                                  </span>
                                  <span>
                                    Room: <strong className="text-white">{cell.room}</strong>
                                  </span>
                                </div>
                              </div>
                            ) : (
                              <div className="rounded-xl border border-dashed border-slate-800 p-4 text-xs text-slate-500">
                                Free period — available for safe rescheduling
                              </div>
                            )}
                          </td>
                        );
                      })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Before / After Comparison */}
      <TimetableDiff sessions={state.timetable} />
    </div>
  );
};
