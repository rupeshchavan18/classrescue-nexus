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
      <div className="cr-card rounded-2xl p-5 text-sm cr-text-muted">
        No sessions have been modified yet. Stage and commit an incident to inspect live before-and-after allocation changes.
      </div>
    );
  }

  return (
    <div className="cr-card rounded-2xl overflow-hidden">
      <div className="border-b cr-divider px-5 py-3.5 flex items-center justify-between">
        <h3 className="text-sm font-semibold cr-text-primary">{title}</h3>
        <StatusBadge
          variant="modified"
          label={`${modified.length} modified session${modified.length > 1 ? 's' : ''}`}
        />
      </div>
      <div className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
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
                  <span className="cr-inset rounded-md px-2 py-0.5 text-xs font-semibold cr-text-primary">
                    {s.classGroup}
                  </span>
                  <span className="text-sm font-semibold cr-text-primary flex items-center gap-1.5">
                    {s.subject}
                    {s.requiresLab && <FlaskConical className="w-3.5 h-3.5 text-cyan-400" />}
                  </span>
                  <StatusBadge
                    variant={(s.dataSource ?? 'official') === 'illustrative' ? 'illustrative' : 'official'}
                    label={(s.dataSource ?? 'official') === 'illustrative' ? 'Illustrative' : 'Official'}
                    showIcon={false}
                  />
                </div>
                <StatusBadge variant="modified" label="Recovered" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-3 items-center">
                <div className="cr-inset rounded-xl p-3 text-xs space-y-1">
                  <p className="uppercase tracking-wider cr-text-subtle font-semibold text-[10px]">
                    Original Allocation
                  </p>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 cr-text-secondary">
                    <span
                      className={timeChanged ? 'line-through' : ''}
                      style={timeChanged ? { color: 'var(--rose-text)' } : undefined}
                    >
                      Time: <strong className="tabular-nums">{origSlot}</strong>
                    </span>
                    <span
                      className={facChanged ? 'line-through' : ''}
                      style={facChanged ? { color: 'var(--rose-text)' } : undefined}
                    >
                      Faculty: <strong>{orig.faculty}</strong>
                    </span>
                    <span
                      className={roomChanged ? 'line-through' : ''}
                      style={roomChanged ? { color: 'var(--rose-text)' } : undefined}
                    >
                      Room: <strong>{orig.room}</strong>
                    </span>
                  </div>
                </div>

                <div className="hidden md:flex items-center justify-center cr-text-accent">
                  <ArrowRight className="w-4 h-4" />
                </div>

                <div
                  className="rounded-xl p-3 text-xs space-y-1 border"
                  style={{
                    backgroundColor: 'var(--accent-soft)',
                    borderColor: 'var(--border-accent)',
                  }}
                >
                  <p className="uppercase tracking-wider cr-text-accent font-semibold text-[10px]">
                    Updated Allocation
                  </p>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 cr-text-primary">
                    <span className={timeChanged ? 'font-bold cr-text-accent' : ''}>
                      Time: <strong className="tabular-nums">{newSlot}</strong>
                    </span>
                    <span className={facChanged ? 'font-bold cr-text-accent' : ''}>
                      Faculty: <strong>{s.faculty}</strong>
                    </span>
                    <span className={roomChanged ? 'font-bold cr-text-accent' : ''}>
                      Room: <strong>{s.room}</strong>
                    </span>
                  </div>
                </div>
              </div>

              {s.changeReason && (
                <p className="text-xs cr-text-muted leading-relaxed">{s.changeReason}</p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
