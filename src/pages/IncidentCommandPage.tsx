import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Cpu,
  FlaskConical,
  Loader2,
  Send,
  Sparkles,
  Terminal,
} from 'lucide-react';
import { ImpactRadar } from '../components/ImpactRadar';
import { StatusBadge } from '../components/StatusBadge';
import { useAppState } from '../context/AppStateContext';
import { DEMO_INCIDENTS } from '../data/seed';
import { formatIntervalShort } from '../engine/time';
import type { ParsedIncident } from '../types/domain';

export const IncidentCommandPage: React.FC = () => {
  const { state, parseIncident, stageIncident } = useAppState();
  const navigate = useNavigate();

  const [input, setInput] = useState('');
  const [preview, setPreview] = useState<ParsedIncident | null>(null);
  const [clarification, setClarification] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);

  const handleAnalyze = (e: React.FormEvent) => {
    e.preventDefault();
    const res = parseIncident(input);
    setPreview(res);
    setClarification(res.needsClarification ? res.clarificationPrompt ?? 'Please specify missing details.' : null);
  };

  const handleGeneratePlan = () => {
    setProcessing(true);
    window.setTimeout(() => {
      const result = stageIncident(input);
      setPreview(result.parsed);
      setProcessing(false);
      if (result.parsed.needsClarification) {
        setClarification(result.parsed.clarificationPrompt ?? null);
        return;
      }
      if (result.plan) {
        navigate('/recovery');
      }
    }, 380);
  };

  const handleDemoLoad = (msg: string) => {
    setInput(msg);
    const parsed = parseIncident(msg);
    setPreview(parsed);
    setClarification(parsed.needsClarification ? parsed.clarificationPrompt ?? null : null);
  };

  const severity =
    !preview || !preview.valid
      ? 'low'
      : preview.affectedSessionIds.length >= 2
        ? 'critical'
        : preview.affectedSessionIds.length === 1
          ? 'high'
          : 'low';

  return (
    <div className="space-y-6">
      {/* Transparency Bar */}
      <div className="cr-card rounded-2xl px-4 py-3 flex flex-wrap items-center gap-3 text-xs cr-text-secondary">
        <span
          className="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-0.5 font-semibold"
          style={{
            backgroundColor: 'var(--indigo-soft)',
            borderColor: 'rgba(99,102,241,0.3)',
            color: 'var(--indigo-text)',
          }}
        >
          <Cpu className="w-3.5 h-3.5" />
          Deterministic NLP Parser
        </span>
        <span>
          Transparent rule-based entity extraction and interval normalization (10:00 AM – 1:00 PM). Zero external LLM calls — ambiguous inputs always request clarification.
        </span>
      </div>

      {/* Main Input + Live Radar Split */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <section className="xl:col-span-7 cr-gradient-border rounded-2xl p-5 sm:p-6">
          <h2 className="text-lg font-bold cr-text-primary">Incident Intelligence Console</h2>
          <p className="mt-1 text-xs cr-text-muted">
            Type a natural-language disruption message and inspect exact entity extraction, timeline overlap, and affected classes before running the recovery solver.
          </p>

          <form onSubmit={handleAnalyze} className="mt-4 space-y-3.5">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              rows={4}
              placeholder='e.g. "Patil sir is on leave after 11." or "Lab 2 PCs are down today."'
              className="cr-inset w-full rounded-xl px-4 py-3.5 text-sm cr-text-primary placeholder:opacity-55 focus:border-cyan-400 resize-none"
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="submit"
                className="cr-btn-secondary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold cursor-pointer"
              >
                <Terminal className="w-3.5 h-3.5" />
                Inspect Extraction
              </button>

              <button
                type="button"
                onClick={handleGeneratePlan}
                disabled={!input.trim() || processing}
                className="cr-btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs disabled:opacity-45 cursor-pointer"
              >
                {processing ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Running Solver...
                  </>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    Simulate in Digital Twin
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Example Prompts */}
          <div className="mt-5 pt-4 border-t cr-divider">
            <p className="text-[10px] font-bold uppercase tracking-wider cr-text-subtle mb-2.5">
              Quick Scenarios
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {DEMO_INCIDENTS.map((demo) => (
                <button
                  key={demo.id}
                  onClick={() => handleDemoLoad(demo.message)}
                  className="group text-left cr-inset rounded-xl px-3.5 py-2.5 hover:border-cyan-400/45 transition-all cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold cr-text-accent">{demo.label}</span>
                    <ArrowRight className="w-3.5 h-3.5 cr-text-subtle group-hover:cr-text-accent transition-colors" />
                  </div>
                  <p className="mt-1 text-xs font-medium cr-text-primary">"{demo.message}"</p>
                  <p className="mt-0.5 text-[11px] cr-text-muted">{demo.hint}</p>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Academic Impact Radar reflecting live preview OR committed state */}
        <div className="xl:col-span-5 flex flex-col gap-5">
          <ImpactRadar
            timetable={state.timetable}
            disruptions={state.disruptions}
            activeDraft={
              preview && preview.valid && preview.resourceName && preview.resourceType && preview.start !== undefined && preview.end !== undefined
                ? {
                    resourceName: preview.resourceName,
                    resourceType: preview.resourceType,
                    start: preview.start,
                    end: preview.end,
                    affectedSessionIds: preview.affectedSessionIds,
                  }
                : null
            }
          />
        </div>
      </div>

      {/* Clarification Warning */}
      {clarification && (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border p-4 flex items-start gap-3"
          style={{
            backgroundColor: 'var(--amber-soft)',
            borderColor: 'rgba(245,158,11,0.4)',
          }}
        >
          <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <h3 className="text-sm font-bold" style={{ color: 'var(--amber-text)' }}>
              Clarification Required
            </h3>
            <p className="mt-1 text-xs cr-text-primary leading-relaxed">{clarification}</p>
            <p className="mt-1 text-[11px] cr-text-muted">
              Missing details are never invented or guessed.
            </p>
          </div>
        </motion.div>
      )}

      {/* Structured Extraction Preview */}
      {preview && (
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="cr-card rounded-2xl overflow-hidden"
        >
          <div className="border-b cr-divider px-5 py-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-cyan-400" />
              <h3 className="text-sm font-semibold cr-text-primary">Extraction Breakdown</h3>
            </div>
            <div className="flex items-center gap-2">
              {preview.valid && (
                <StatusBadge
                  variant={
                    severity === 'critical'
                      ? 'critical'
                      : severity === 'high'
                        ? 'warning'
                        : 'verified'
                  }
                  label={`Severity: ${severity.toUpperCase()}`}
                  showIcon={false}
                />
              )}
              <StatusBadge
                variant={preview.valid ? 'verified' : 'warning'}
                label={
                  preview.valid
                    ? `Confidence ${Math.round(preview.trace.confidence * 100)}%`
                    : 'Incomplete'
                }
              />
            </div>
          </div>

          <div className="p-5 space-y-5">
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
              <div className="cr-inset rounded-xl p-3">
                <p className="text-[10px] font-semibold uppercase tracking-wider cr-text-subtle">Type</p>
                <p className="mt-1 text-sm font-bold cr-text-primary capitalize">
                  {preview.resourceType ?? 'Missing'}
                </p>
              </div>
              <div className="cr-inset rounded-xl p-3">
                <p className="text-[10px] font-semibold uppercase tracking-wider cr-text-subtle">Resource</p>
                <p className="mt-1 text-sm font-bold cr-text-accent">
                  {preview.resourceName ?? 'Missing'}
                </p>
              </div>
              <div className="cr-inset rounded-xl p-3">
                <p className="text-[10px] font-semibold uppercase tracking-wider cr-text-subtle">Interval</p>
                <p className="mt-1 text-sm font-bold font-mono tabular-nums cr-text-primary">
                  {preview.start !== undefined && preview.end !== undefined
                    ? formatIntervalShort(preview.start, preview.end)
                    : 'Missing'}
                </p>
              </div>
              <div className="cr-inset rounded-xl p-3">
                <p className="text-[10px] font-semibold uppercase tracking-wider cr-text-subtle">Category</p>
                <p className="mt-1 text-sm font-semibold cr-text-secondary capitalize">
                  {preview.category.replace('_', ' ')}
                </p>
              </div>
              <div className="cr-inset rounded-xl p-3">
                <p className="text-[10px] font-semibold uppercase tracking-wider cr-text-subtle">Impacted</p>
                <p className="mt-1 text-sm font-bold tabular-nums" style={{ color: 'var(--amber-text)' }}>
                  {preview.affectedSessionIds.length} session(s)
                </p>
              </div>
            </div>

            {/* Visual 10 AM – 1 PM Timeline Bar */}
            {preview.start !== undefined && preview.end !== undefined && (
              <div className="cr-inset rounded-xl p-4">
                <p className="text-[10px] font-bold uppercase tracking-wider cr-text-subtle mb-2.5">
                  Academic Day Disruption Window (10:00 AM – 1:00 PM)
                </p>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { label: '10 – 11', start: 10, end: 11 },
                    { label: '11 – 12', start: 11, end: 12 },
                    { label: '12 – 1', start: 12, end: 13 },
                  ].map((seg) => {
                    const hit = preview.start! < seg.end && seg.start < preview.end!;
                    return (
                      <div
                        key={seg.label}
                        className="rounded-lg border py-2 text-center text-xs font-mono font-bold tabular-nums transition-colors"
                        style={{
                          backgroundColor: hit ? 'var(--rose-soft)' : 'var(--bg-card)',
                          borderColor: hit ? 'rgba(244,63,94,0.45)' : 'var(--border-subtle)',
                          color: hit ? 'var(--rose-text)' : 'var(--text-muted)',
                        }}
                      >
                        {seg.label} {hit ? '· OFFLINE' : '· OK'}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Affected Classes */}
            {preview.valid && preview.affectedSessionIds.length > 0 && (
              <div>
                <p className="text-xs font-semibold cr-text-primary mb-2">
                  Affected Classes Preview
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {state.timetable
                    .filter((s) => preview.affectedSessionIds.includes(s.id))
                    .map((s) => (
                      <div
                        key={s.id}
                        className="rounded-xl border px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs"
                        style={{
                          backgroundColor: 'var(--amber-soft)',
                          borderColor: 'rgba(245,158,11,0.35)',
                        }}
                      >
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold tabular-nums" style={{ color: 'var(--amber-text)' }}>
                            {formatIntervalShort(s.start, s.end)}
                          </span>
                          <span className="font-bold cr-text-primary">{s.classGroup}</span>
                          <span className="cr-text-secondary flex items-center gap-1">
                            {s.subject}
                            {s.requiresLab && <FlaskConical className="w-3 h-3 text-cyan-400" />}
                          </span>
                        </div>
                        <span className="cr-text-muted">{s.faculty} · {s.room}</span>
                      </div>
                    ))}
                </div>
              </div>
            )}

            {/* Trace Notes */}
            <div className="border-t cr-divider pt-4">
              <p className="text-[10px] font-bold uppercase tracking-wider cr-text-subtle mb-2">
                Parser Decision Trace
              </p>
              <ul className="space-y-1.5 text-xs cr-text-muted">
                {preview.trace.notes.map((n, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-teal-400 shrink-0 mt-0.5" />
                    <span>{n}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </motion.section>
      )}
    </div>
  );
};
