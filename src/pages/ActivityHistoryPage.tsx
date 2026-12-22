import React from 'react';
import {
  Activity,
  Clock,
  History,
  Undo2,
} from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge';
import { useAppState } from '../context/AppStateContext';
import { formatIntervalShort } from '../engine/time';

export const ActivityHistoryPage: React.FC = () => {
  const { state, undoLastCommit } = useAppState();

  return (
    <div className="space-y-6">
      {/* Committed Snapshots & Incident Ledger */}
      <section className="panel rounded-2xl overflow-hidden">
        <div className="border-b border-slate-800 px-5 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-[#2DD4BF]" />
            <h2 className="text-sm font-semibold text-white">
              Incident Recovery Ledger ({state.incidents.length})
            </h2>
          </div>
          {state.snapshots.length > 0 && (
            <button
              onClick={undoLastCommit}
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-300 hover:bg-amber-500/20 transition-colors cursor-pointer"
            >
              <Undo2 className="w-3.5 h-3.5" /> Undo Latest Recovery
            </button>
          )}
        </div>

        {state.incidents.length === 0 ? (
          <div className="p-6 text-sm text-slate-400">
            No incidents have been committed yet. Once you run and commit incidents, their snapshots and rollback history appear here.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 bg-[#0B1220]/60 text-[10px] uppercase tracking-wider text-slate-400">
                  <th className="px-5 py-3 font-semibold">Timestamp</th>
                  <th className="px-4 py-3 font-semibold">Resource</th>
                  <th className="px-4 py-3 font-semibold">Window</th>
                  <th className="px-4 py-3 font-semibold">Original Message</th>
                  <th className="px-4 py-3 font-semibold">Summary</th>
                  <th className="px-5 py-3 font-semibold text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {state.incidents.map((inc) => (
                  <tr key={inc.id} className="hover:bg-slate-800/25">
                    <td className="px-5 py-3.5 font-mono text-slate-400 whitespace-nowrap tabular-nums">
                      {new Date(inc.createdAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit',
                      })}
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-white whitespace-nowrap">
                      {inc.resourceName}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-slate-300 whitespace-nowrap tabular-nums">
                      {formatIntervalShort(inc.start, inc.end)}
                    </td>
                    <td className="px-4 py-3.5 text-slate-300 italic">"{inc.rawMessage}"</td>
                    <td className="px-4 py-3.5 text-slate-400 max-w-xs">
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

      {/* Full Chronological Activity Timeline */}
      <section className="panel rounded-2xl overflow-hidden">
        <div className="border-b border-slate-800 px-5 py-4 flex items-center gap-2">
          <Activity className="w-4 h-4 text-[#2DD4BF]" />
          <h3 className="text-sm font-semibold text-white">
            Chronological Operations Timeline ({state.activityLog.length})
          </h3>
        </div>
        <div className="p-5 sm:p-6 space-y-5">
          {state.activityLog.map((evt, idx) => (
            <div key={evt.id} className="relative flex gap-4">
              {idx < state.activityLog.length - 1 && (
                <span className="absolute left-[7px] top-5 bottom-[-20px] w-px bg-slate-800" />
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
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-white">{evt.title}</p>
                  <span className="inline-flex items-center gap-1 text-[11px] font-mono text-slate-500 tabular-nums">
                    <Clock className="w-3 h-3" />
                    {new Date(evt.timestamp).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                      second: '2-digit',
                    })}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-400 leading-relaxed">{evt.description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
