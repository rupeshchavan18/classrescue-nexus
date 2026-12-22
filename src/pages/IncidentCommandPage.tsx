import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Cpu,
  FlaskConical,
  Send,
  Sparkles,
  Terminal,
} from 'lucide-react';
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

  const handleAnalyze = (e: React.FormEvent) => {
    e.preventDefault();
    const res = parseIncident(input);
    setPreview(res);
    if (res.needsClarification) {
      setClarification(res.clarificationPrompt ?? 'Please provide more specific details.');
    } else {
      setClarification(null);
    }
  };

  const handleGeneratePlan = () => {
    const result = stageIncident(input);
    setPreview(result.parsed);
    if (result.parsed.needsClarification) {
      setClarification(result.parsed.clarificationPrompt ?? null);
      return;
    }
    if (result.plan) {
      navigate('/recovery');
    }
  };

  const handleDemoLoad = (msg: string) => {
    setInput(msg);
    const parsed = parseIncident(msg);
    setPreview(parsed);
    setClarification(parsed.needsClarification ? parsed.clarificationPrompt ?? null : null);
  };

  return (
    <div className="space-y-6">
      {/* Deterministic Engine Transparency Notice */}
      <div className="rounded-xl border border-slate-700/60 bg-[#111C2E]/80 px-4 py-3 flex flex-wrap items-center gap-3 text-xs text-slate-300">
        <span className="inline-flex items-center gap-1.5 rounded-md bg-[#2DD4BF]/12 px-2 py-0.5 font-semibold text-[#2DD4BF] border border-[#2DD4BF]/25">
          <Cpu className="w-3.5 h-3.5" />
          Deterministic NLP Engine
        </span>
        <span>
          Uses rule-based entity extraction and academic interval normalization (10:00 AM – 1:00 PM). Zero external LLM calls, zero hallucinations — ambiguous inputs prompt for clarification.
        </span>
      </div>

      {/* Main Natural Language Input Card */}
      <section className="panel rounded-2xl p-5 sm:p-6">
        <h2 className="text-base font-semibold text-white">Report a Timetable Disruption</h2>
        <p className="mt-1 text-xs text-slate-400">
          Enter a natural-language alert such as <em className="text-slate-200">"Patil sir is on leave after 11."</em>, <em className="text-slate-200">"Lab 2 PCs are down today."</em>, or <em className="text-slate-200">"Kulkarni sir is absent between 11 and 12."</em>
        </p>

        <form onSubmit={handleAnalyze} className="mt-4 space-y-3">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={3}
            placeholder="Describe the faculty leave, room outage, or lab malfunction..."
            className="w-full rounded-xl border border-slate-700 bg-[#0B1220] px-4 py-3 text-sm text-white placeholder-slate-500 focus:border-[#2DD4BF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]/20 resize-none"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-600 bg-slate-800/80 px-4 py-2 text-xs font-semibold text-slate-200 hover:border-[#2DD4BF]/50 hover:text-[#2DD4BF] transition-colors cursor-pointer"
            >
              <Terminal className="w-3.5 h-3.5" />
              Parse & Inspect Extraction
            </button>

            <button
              type="button"
              onClick={handleGeneratePlan}
              disabled={!input.trim()}
              className="inline-flex items-center gap-2 rounded-lg bg-[#2DD4BF] px-4 py-2 text-xs font-semibold text-[#0B1220] hover:bg-[#5EEAD4] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              Analyze & Generate Recovery Plan
            </button>
          </div>
        </form>

        {/* Quick Demo Scenario Chips */}
        <div className="mt-5 pt-4 border-t border-slate-800/80">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2.5">
            One-Click Demonstration Scenarios
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {DEMO_INCIDENTS.map((demo) => (
              <button
                key={demo.id}
                onClick={() => handleDemoLoad(demo.message)}
                className="group text-left rounded-lg border border-slate-800 bg-[#0B1220]/70 px-3.5 py-2.5 hover:border-[#2DD4BF]/40 hover:bg-[#152236] transition-all cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#2DD4BF]">{demo.label}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-[#2DD4BF] transition-colors" />
                </div>
                <p className="mt-1 text-xs text-white font-medium">"{demo.message}"</p>
                <p className="mt-0.5 text-[11px] text-slate-400">{demo.hint}</p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Clarification Banner */}
      {clarification && (
        <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 p-4 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <h3 className="text-sm font-semibold text-amber-300">More Information Needed</h3>
            <p className="mt-1 text-xs text-amber-100/90 leading-relaxed">{clarification}</p>
            <p className="mt-1.5 text-[11px] text-amber-200/70">
              ClassRescue Nexus never invents missing faculty names, room IDs, or disruption times.
            </p>
          </div>
        </div>
      )}

      {/* Extraction Result Panel */}
      {preview && (
        <section className="panel rounded-2xl overflow-hidden">
          <div className="border-b border-slate-800 px-5 py-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#2DD4BF]" />
              <h3 className="text-sm font-semibold text-white">Structured Extraction Result</h3>
            </div>
            <StatusBadge
              variant={preview.valid ? 'verified' : 'warning'}
              label={
                preview.valid
                  ? `Confidence ${Math.round(preview.trace.confidence * 100)}%`
                  : 'Clarification Required'
              }
            />
          </div>

          <div className="p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="rounded-lg bg-[#0B1220] border border-slate-800 p-3">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                Resource Type
              </p>
              <p className="mt-1 text-sm font-semibold text-white capitalize">
                {preview.resourceType ?? 'Unidentified'}
              </p>
            </div>
            <div className="rounded-lg bg-[#0B1220] border border-slate-800 p-3">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                Resource Identity
              </p>
              <p className="mt-1 text-sm font-semibold text-[#2DD4BF]">
                {preview.resourceName ?? 'Missing'}
              </p>
            </div>
            <div className="rounded-lg bg-[#0B1220] border border-slate-800 p-3">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                Disruption Window
              </p>
              <p className="mt-1 text-sm font-semibold text-white font-mono tabular-nums">
                {preview.start !== undefined && preview.end !== undefined
                  ? formatIntervalShort(preview.start, preview.end)
                  : 'Missing'}
              </p>
            </div>
            <div className="rounded-lg bg-[#0B1220] border border-slate-800 p-3">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                Category
              </p>
              <p className="mt-1 text-sm font-semibold text-slate-200">
                {preview.category.replace('_', ' ')}
              </p>
            </div>
            <div className="rounded-lg bg-[#0B1220] border border-slate-800 p-3">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                Impacted Sessions
              </p>
              <p className="mt-1 text-sm font-semibold text-amber-300 tabular-nums">
                {preview.affectedSessionIds.length}
              </p>
            </div>
          </div>

          {/* Affected Sessions Preview */}
          {preview.valid && preview.affectedSessionIds.length > 0 && (
            <div className="px-5 pb-4">
              <p className="text-xs font-semibold text-slate-300 mb-2">Matched Active Sessions</p>
              <div className="space-y-2">
                {state.timetable
                  .filter((s) => preview.affectedSessionIds.includes(s.id))
                  .map((s) => (
                    <div
                      key={s.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-500/25 bg-amber-500/[0.06] px-3.5 py-2.5 text-xs"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono font-semibold text-amber-300 tabular-nums">
                          {formatIntervalShort(s.start, s.end)}
                        </span>
                        <span className="font-semibold text-white">{s.classGroup}</span>
                        <span className="text-slate-200 flex items-center gap-1">
                          {s.subject}
                          {s.requiresLab && <FlaskConical className="w-3 h-3 text-[#2DD4BF]" />}
                        </span>
                      </div>
                      <span className="text-slate-400">
                        {s.faculty} · Room {s.room}
                      </span>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* Extraction Trace */}
          <div className="border-t border-slate-800 bg-[#0B1220]/50 px-5 py-3.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
              Deterministic Parser Trace
            </p>
            <ul className="space-y-1 text-xs text-slate-400">
              {preview.trace.notes.map((n, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#2DD4BF] shrink-0 mt-0.5" />
                  <span>{n}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* Active Disruption Windows Carried Forward */}
      {state.disruptions.length > 0 && (
        <section className="panel rounded-xl p-5">
          <h3 className="text-sm font-semibold text-white mb-3">
            Active Multi-Incident Disruption Windows ({state.disruptions.length})
          </h3>
          <div className="flex flex-wrap gap-2.5">
            {state.disruptions.map((d, idx) => (
              <div
                key={`${d.incidentId}-${idx}`}
                className="rounded-lg border border-red-500/25 bg-red-500/[0.06] px-3 py-2 text-xs"
              >
                <span className="font-semibold text-red-300">{d.resourceName}</span>
                <span className="mx-1.5 text-slate-500">·</span>
                <span className="font-mono text-slate-300 tabular-nums">
                  {formatIntervalShort(d.start, d.end)}
                </span>
                <span className="mx-1.5 text-slate-500">·</span>
                <span className="text-slate-400">{d.category.replace('_', ' ')}</span>
              </div>
            ))}
          </div>
          <p className="mt-2.5 text-[11px] text-slate-400">
            Subsequent incidents automatically respect all active disruption windows above so repairs never re-assign an unavailable faculty member or offline lab.
          </p>
        </section>
      )}
    </div>
  );
};
