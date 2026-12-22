import React from 'react';
import { ArrowRight, FlaskConical } from 'lucide-react';
import { formatIntervalShort } from '../engine/time';
import type { TimetableSession } from '../types/domain';
import { StatusBadge } from './StatusBadge';

export const TimetableDiff: React.FC<{
  sessions: TimetableSession[];
  title?: string;
}> = ({ sessions, title = 'Before & After Comparison' }) => {
  const modified = sessions.filter((s) => s.status === 'modified' && s.originalValues);

  if (modified.length === 0) {
    return (
      <div className="panel rounded-xl p-5 text-sm text-slate-400">
        No sessions have been modified yet. Process and commit an incident to inspect live before-and-after changes.
      </div>
    );
  }

  return (
    <div className="panel rounded-xl overflow-hidden">
      <div className="border-b border-slate-700/40 px-5 py-3.5 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-white">{title}</h3>
        <span className="text-xs text-[#2DD4BF] font-medium">
          {modified.length} modified session{modified.length > 1 ? 's' : ''}
        </span>
      </div>
      <div className="divide-y divide-slate-800/80">
        {modified.map((s) => {
          const orig = s.originalValues!;
          const origSlot = formatIntervalShort(orig.start, orig.end);
          const newSlot = formatIntervalShort(s.start, s.end);
          const timeChanged = origSlot !== newSlot;
          const facChanged = orig.faculty !== s.faculty;
          const roomChanged = orig.room !== s.room;

          return (
            <div key={s.id} className="p-4 sm:p-5 flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="rounded-md bg-slate-800 px-2 py-0.5 text-xs font-semibold text-slate-200 border border-slate-700">
                    {s.classGroup}
                  </span>
                  <span className="text-sm font-semibold text-white flex items-center gap-1.5">
                    {s.subject}
                    {s.requiresLab && (
                      <FlaskConical className="w-3.5 h-3.5 text-[#2DD4BF]" />
                    )}
                  </span>
                </div>
                <StatusBadge variant="modified" label="Recovered" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-3 items-center">
                <div className="rounded-lg bg-[#0B1220] border border-slate-800 p-3 text-xs space-y-1">
                  <p className="uppercase tracking-wider text-slate-500 font-semibold text-[10px]">
                    Original Allocation
                  </p>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-slate-300">
                    <span className={timeChanged ? 'line-through text-red-400/90' : ''}>
                      Time: <strong className="tabular-nums">{origSlot}</strong>
                    </span>
                    <span className={facChanged ? 'line-through text-red-400/90' : ''}>
                      Faculty: <strong>{orig.faculty}</strong>
                    </span>
                    <span className={roomChanged ? 'line-through text-red-400/90' : ''}>
                      Room: <strong>{orig.room}</strong>
                    </span>
                  </div>
                </div>

                <div className="hidden md:flex items-center justify-center text-[#2DD4BF]">
                  <ArrowRight className="w-4 h-4" />
                </div>

                <div className="rounded-lg bg-[#2DD4BF]/[0.06] border border-[#2DD4BF]/25 p-3 text-xs space-y-1">
                  <p className="uppercase tracking-wider text-[#2DD4BF] font-semibold text-[10px]">
                    Updated Allocation
                  </p>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-slate-100">
                    <span className={timeChanged ? 'text-[#2DD4BF] font-semibold' : ''}>
                      Time: <strong className="tabular-nums">{newSlot}</strong>
                    </span>
                    <span className={facChanged ? 'text-[#2DD4BF] font-semibold' : ''}>
                      Faculty: <strong>{s.faculty}</strong>
                    </span>
                    <span className={roomChanged ? 'text-[#2DD4BF] font-semibold' : ''}>
                      Room: <strong>{s.room}</strong>
                    </span>
                  </div>
                </div>
              </div>

              {s.changeReason && (
                <p className="text-xs text-slate-400 leading-relaxed">
                  {s.changeReason}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
