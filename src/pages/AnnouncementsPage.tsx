import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Copy, Eye, Megaphone, Send } from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge';
import { useAppState } from '../context/AppStateContext';

export const AnnouncementsPage: React.FC = () => {
  const { state } = useAppState();
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedAll, setCopiedAll] = useState(false);
  const [previewId, setPreviewId] = useState<string | null>(null);

  const copyText = async (text: string) => {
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
  };

  const handleCopy = async (id: string, text: string) => {
    await copyText(text);
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 2200);
  };

  const handleCopyAll = async () => {
    const combined = state.announcements
      .map((a) => `${a.title}\n${'-'.repeat(a.title.length)}\n${a.body}`)
      .join('\n\n====================\n\n');
    await copyText(combined);
    setCopiedAll(true);
    window.setTimeout(() => setCopiedAll(false), 2200);
  };

  if (state.announcements.length === 0) {
    return (
      <div className="cr-card rounded-3xl p-8 sm:p-12 text-center">
        <div
          className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border"
          style={{
            background: 'linear-gradient(135deg, var(--accent-soft), var(--indigo-soft))',
            borderColor: 'var(--border-accent)',
            color: 'var(--accent-text)',
          }}
        >
          <Megaphone className="w-7 h-7" />
        </div>
        <h2 className="mt-4 text-xl font-bold cr-text-primary">No Student Notices Yet</h2>
        <p className="mt-2 max-w-md mx-auto text-sm cr-text-muted">
          Committing a verified recovery automatically drafts concise, student-friendly announcements ready to copy and broadcast.
        </p>
        <div className="mt-6">
          <Link
            to="/incidents"
            className="cr-btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm"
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
        <p className="text-sm cr-text-muted">
          {state.announcements.length} ready-to-broadcast student notice(s) from committed recoveries.
        </p>
        <button
          onClick={handleCopyAll}
          className="cr-btn-secondary inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer"
        >
          {copiedAll ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          {copiedAll ? 'Copied All Notices!' : 'Copy All Notices'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {state.announcements.map((ann) => {
          const isCopied = copiedId === ann.id;
          const isCompact = previewId === ann.id;
          return (
            <article key={ann.id} className="cr-card rounded-2xl overflow-hidden flex flex-col">
              <div className="border-b cr-divider px-5 py-4 flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="cr-inset rounded-md px-2 py-0.5 text-xs font-bold cr-text-primary">
                      {ann.classGroup}
                    </span>
                    <StatusBadge variant="modified" label="Ready to Broadcast" />
                  </div>
                  <h3 className="mt-2 text-sm font-bold cr-text-primary truncate">
                    {ann.title}
                  </h3>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={() => setPreviewId(isCompact ? null : ann.id)}
                    className="cr-btn-secondary inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium cursor-pointer"
                    title="Toggle student message preview"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    {isCompact ? 'Text' : 'Preview'}
                  </button>
                  <button
                    onClick={() => handleCopy(ann.id, ann.body)}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      isCopied ? '' : 'cr-btn-secondary'
                    }`}
                    style={
                      isCopied
                        ? {
                            backgroundColor: 'var(--emerald-soft)',
                            borderColor: 'rgba(16,185,129,0.4)',
                            color: 'var(--emerald-text)',
                          }
                        : undefined
                    }
                  >
                    {isCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {isCopied ? 'Copied!' : 'Copy'}
                  </button>
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col gap-4">
                <div className="flex flex-wrap gap-2 text-[11px]">
                  <span className="cr-inset rounded-lg px-2.5 py-1 cr-text-secondary">
                    Subject: <strong className="cr-text-primary">{ann.subject}</strong>
                  </span>
                  <span className="cr-inset rounded-lg px-2.5 py-1 font-mono tabular-nums cr-text-secondary">
                    Time:{' '}
                    <strong className="cr-text-accent">
                      {ann.originalTime === ann.newTime
                        ? ann.newTime
                        : `${ann.originalTime} → ${ann.newTime}`}
                    </strong>
                  </span>
                  <span className="cr-inset rounded-lg px-2.5 py-1 cr-text-secondary">
                    Faculty:{' '}
                    <strong className="cr-text-accent">
                      {ann.originalFaculty === ann.newFaculty
                        ? ann.newFaculty
                        : `${ann.originalFaculty} → ${ann.newFaculty}`}
                    </strong>
                  </span>
                  <span className="cr-inset rounded-lg px-2.5 py-1 cr-text-secondary">
                    Venue:{' '}
                    <strong className="cr-text-accent">
                      {ann.originalRoom === ann.newRoom
                        ? ann.newRoom
                        : `${ann.originalRoom} → ${ann.newRoom}`}
                    </strong>
                  </span>
                </div>

                {isCompact ? (
                  /* Simulated Student Mobile Notice Preview */
                  <div
                    className="rounded-2xl border p-4 space-y-2 shadow-sm"
                    style={{
                      background: 'linear-gradient(135deg, var(--accent-soft), var(--indigo-soft))',
                      borderColor: 'var(--border-accent)',
                    }}
                  >
                    <p className="text-[10px] font-bold uppercase tracking-wider cr-text-accent">
                      Student Portal Broadcast Preview
                    </p>
                    <p className="text-sm font-bold cr-text-primary">{ann.subject} Update ({ann.classGroup})</p>
                    <p className="text-xs cr-text-secondary leading-relaxed">
                      Your <strong>{ann.subject}</strong> session originally at{' '}
                      <strong>{ann.originalTime}</strong> will now run at{' '}
                      <strong className="cr-text-accent">{ann.newTime}</strong> in{' '}
                      <strong className="cr-text-accent">{ann.newRoom}</strong> with{' '}
                      <strong className="cr-text-accent">{ann.newFaculty}</strong>.
                    </p>
                    <p className="text-[11px] cr-text-muted">Reason: {ann.reason}</p>
                  </div>
                ) : (
                  <pre className="cr-inset whitespace-pre-wrap rounded-xl p-4 text-xs cr-text-secondary leading-relaxed font-sans flex-1">
                    {ann.body}
                  </pre>
                )}

                <div className="flex items-center justify-between text-[11px] cr-text-subtle">
                  <span>Reason: {ann.reason}</span>
                  <span className="font-mono tabular-nums">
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
