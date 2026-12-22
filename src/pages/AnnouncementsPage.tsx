import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Copy, Megaphone, Send } from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge';
import { useAppState } from '../context/AppStateContext';

export const AnnouncementsPage: React.FC = () => {
  const { state } = useAppState();
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedAll, setCopiedAll] = useState(false);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 2200);
  };

  const handleCopyAll = async () => {
    const combined = state.announcements.map((a) => `${a.title}\n${'-'.repeat(a.title.length)}\n${a.body}`).join('\n\n====================\n\n');
    try {
      await navigator.clipboard.writeText(combined);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = combined;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopiedAll(true);
    window.setTimeout(() => setCopiedAll(false), 2200);
  };

  if (state.announcements.length === 0) {
    return (
      <div className="panel rounded-2xl p-8 sm:p-10 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#2DD4BF]/10 border border-[#2DD4BF]/25 text-[#2DD4BF]">
          <Megaphone className="w-6 h-6" />
        </div>
        <h2 className="mt-4 text-lg font-semibold text-white">No Student Notices Generated Yet</h2>
        <p className="mt-2 max-w-md mx-auto text-sm text-slate-400">
          When you commit a verified timetable recovery, ClassRescue Nexus automatically drafts concise, ready-to-broadcast notices for affected classes.
        </p>
        <div className="mt-6">
          <Link
            to="/incidents"
            className="inline-flex items-center gap-2 rounded-lg bg-[#2DD4BF] px-4 py-2.5 text-sm font-semibold text-[#0B1220] hover:bg-[#5EEAD4] transition-colors"
          >
            <Send className="w-4 h-4" /> Report an Incident
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm text-slate-400">
            {state.announcements.length} automatically drafted student notice(s) derived from committed recoveries.
          </p>
        </div>
        {state.announcements.length > 1 && (
          <button
            onClick={handleCopyAll}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-600 bg-slate-800/70 px-3.5 py-2 text-xs font-semibold text-white hover:border-[#2DD4BF]/50 hover:text-[#2DD4BF] transition-colors cursor-pointer"
          >
            {copiedAll ? <Check className="w-3.5 h-3.5 text-[#2DD4BF]" /> : <Copy className="w-3.5 h-3.5" />}
            {copiedAll ? 'Copied All Notices' : 'Copy All Notices'}
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {state.announcements.map((ann) => {
          const isCopied = copiedId === ann.id;
          return (
            <article key={ann.id} className="panel rounded-2xl overflow-hidden flex flex-col">
              <div className="border-b border-slate-800 px-5 py-4 flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-slate-800 border border-slate-700 px-2 py-0.5 text-xs font-semibold text-white">
                      {ann.classGroup}
                    </span>
                    <StatusBadge variant="modified" label="Ready to Broadcast" />
                  </div>
                  <h3 className="mt-2 text-sm font-semibold text-white truncate">
                    {ann.title}
                  </h3>
                </div>
                <button
                  onClick={() => handleCopy(ann.id, ann.body)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer shrink-0 ${
                    isCopied
                      ? 'bg-[#2DD4BF]/15 border-[#2DD4BF]/40 text-[#2DD4BF]'
                      : 'bg-slate-800/70 border-slate-700 text-slate-200 hover:border-[#2DD4BF]/50 hover:text-[#2DD4BF]'
                  }`}
                >
                  {isCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {isCopied ? 'Copied!' : 'Copy Notice'}
                </button>
              </div>

              <div className="p-5 flex-1 flex flex-col gap-4">
                {/* Key Metadata Chips */}
                <div className="flex flex-wrap gap-2 text-[11px]">
                  <span className="rounded bg-[#0B1220] border border-slate-800 px-2.5 py-1 text-slate-300">
                    Subject: <strong className="text-white">{ann.subject}</strong>
                  </span>
                  <span className="rounded bg-[#0B1220] border border-slate-800 px-2.5 py-1 text-slate-300 font-mono tabular-nums">
                    Time: <strong className="text-[#2DD4BF]">{ann.originalTime === ann.newTime ? ann.newTime : `${ann.originalTime} → ${ann.newTime}`}</strong>
                  </span>
                  <span className="rounded bg-[#0B1220] border border-slate-800 px-2.5 py-1 text-slate-300">
                    Faculty: <strong className="text-[#2DD4BF]">{ann.originalFaculty === ann.newFaculty ? ann.newFaculty : `${ann.originalFaculty} → ${ann.newFaculty}`}</strong>
                  </span>
                  <span className="rounded bg-[#0B1220] border border-slate-800 px-2.5 py-1 text-slate-300">
                    Venue: <strong className="text-[#2DD4BF]">{ann.originalRoom === ann.newRoom ? ann.newRoom : `${ann.originalRoom} → ${ann.newRoom}`}</strong>
                  </span>
                </div>

                {/* Notice Body */}
                <pre className="whitespace-pre-wrap rounded-xl bg-[#0B1220] border border-slate-800 p-4 text-xs text-slate-200 leading-relaxed font-sans flex-1">
                  {ann.body}
                </pre>

                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span>Reason: {ann.reason}</span>
                  <span>
                    {new Date(ann.createdAt).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
