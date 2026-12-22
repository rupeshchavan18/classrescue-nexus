import React, { useMemo, useState } from 'react';
import { Radar, ShieldCheck } from 'lucide-react';
import { formatIntervalShort } from '../engine/time';
import type { DisruptionWindow, TimetableSession } from '../types/domain';

interface ImpactRadarProps {
  timetable: TimetableSession[];
  disruptions: DisruptionWindow[];
  activeDraft?: {
    resourceName: string;
    resourceType: 'faculty' | 'room';
    start: number;
    end: number;
    affectedSessionIds: string[];
  } | null;
}

interface RadarNode {
  id: string;
  label: string;
  sublabel: string;
  category: 'division' | 'faculty' | 'room' | 'slot';
  angle: number;
  radius: number;
  impacted: boolean;
}

/**
 * ACADEMIC IMPACT RADAR
 * Pure SVG data-driven concentric impact visualization reflecting REAL state.
 */
export const ImpactRadar: React.FC<ImpactRadarProps> = ({
  timetable,
  disruptions,
  activeDraft,
}) => {
  const [hovered, setHovered] = useState<RadarNode | null>(null);

  const stats = useMemo(() => {
    const affectedSessionIds = new Set<string>(activeDraft?.affectedSessionIds ?? []);
    if (!activeDraft) {
      for (const s of timetable) {
        if (s.status === 'modified' || s.status === 'unresolved' || s.status === 'disrupted') {
          affectedSessionIds.add(s.id);
        }
      }
    }

    const impactedSessions = timetable.filter((s) => affectedSessionIds.has(s.id));
    const divisions = Array.from(new Set(timetable.map((s) => s.classGroup))).sort();
    const impactedDivisions = new Set(impactedSessions.map((s) => s.classGroup));

    const unavailableFaculty = new Set<string>();
    const unavailableRooms = new Set<string>();
    const affectedSlots = new Set<string>();

    for (const d of disruptions) {
      if (d.resourceType === 'faculty') unavailableFaculty.add(d.resourceName);
      else unavailableRooms.add(d.resourceName);
      affectedSlots.add(formatIntervalShort(d.start, d.end));
    }
    if (activeDraft) {
      if (activeDraft.resourceType === 'faculty') unavailableFaculty.add(activeDraft.resourceName);
      else unavailableRooms.add(activeDraft.resourceName);
      affectedSlots.add(formatIntervalShort(activeDraft.start, activeDraft.end));
    }

    const nodes: RadarNode[] = [];
    // Inner ring: divisions
    divisions.forEach((div, i) => {
      nodes.push({
        id: `div-${div}`,
        label: div,
        sublabel: impactedDivisions.has(div) ? 'Division impacted' : 'No active disruption',
        category: 'division',
        angle: -90 + (360 / divisions.length) * i,
        radius: 44,
        impacted: impactedDivisions.has(div),
      });
    });

    // Middle ring: disrupted or key time slots
    const slots = [
      { label: '10-11', start: 10, end: 11 },
      { label: '11-12', start: 11, end: 12 },
      { label: '12-1', start: 12, end: 13 },
    ];
    slots.forEach((slot, i) => {
      const hit =
        disruptions.some((d) => d.start < slot.end && slot.start < d.end) ||
        Boolean(activeDraft && activeDraft.start < slot.end && slot.start < activeDraft.end);
      nodes.push({
        id: `slot-${slot.label}`,
        label: slot.label,
        sublabel: hit ? 'Time window affected' : 'Operating normally',
        category: 'slot',
        angle: -30 + i * 120,
        radius: 78,
        impacted: hit,
      });
    });

    // Outer ring: disrupted resources
    const facArr = Array.from(unavailableFaculty);
    const roomArr = Array.from(unavailableRooms);
    const combined = [
      ...facArr.map((name) => ({ name, cat: 'faculty' as const })),
      ...roomArr.map((name) => ({ name, cat: 'room' as const })),
    ];

    combined.forEach((item, i) => {
      nodes.push({
        id: `res-${item.cat}-${item.name}`,
        label: item.name,
        sublabel: item.cat === 'faculty' ? 'Faculty unavailable' : 'Room/Lab offline',
        category: item.cat,
        angle: -140 + (combined.length > 1 ? (280 / (combined.length - 1)) * i : 140),
        radius: 108,
        impacted: true,
      });
    });

    return {
      nodes,
      impactedCount: impactedSessions.length,
      impactedDivisions: Array.from(impactedDivisions),
      unavailableFaculty: facArr,
      unavailableRooms: roomArr,
      affectedSlots: Array.from(affectedSlots),
    };
  }, [timetable, disruptions, activeDraft]);

  const isQuiet = stats.impactedCount === 0 && stats.unavailableFaculty.length === 0 && stats.unavailableRooms.length === 0;

  return (
    <div className="cr-card rounded-2xl overflow-hidden flex flex-col">
      <div className="flex items-center justify-between border-b cr-divider px-5 py-3.5">
        <div className="flex items-center gap-2">
          <Radar className="w-4 h-4 text-cyan-400" />
          <h3 className="text-sm font-semibold cr-text-primary">Academic Impact Radar</h3>
        </div>
        <span
          className="rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider"
          style={{
            backgroundColor: isQuiet ? 'var(--emerald-soft)' : 'var(--amber-soft)',
            color: isQuiet ? 'var(--emerald-text)' : 'var(--amber-text)',
          }}
        >
          {isQuiet ? 'Nominal' : `${stats.impactedCount} Impacted`}
        </span>
      </div>

      <div className="p-4 sm:p-5 grid grid-cols-1 md:grid-cols-[240px_1fr] gap-5 items-center">
        {/* Interactive Concentric Radar SVG */}
        <div className="relative mx-auto w-[236px] h-[236px] shrink-0">
          <svg viewBox="0 0 260 260" className="w-full h-full overflow-visible">
            <defs>
              <radialGradient id="cr-radar-glow" cx="50%" cy="50%" r="50%">
                <stop
                  offset="0%"
                  stopColor={isQuiet ? '#2dd4bf' : '#f59e0b'}
                  stopOpacity="0.2"
                />
                <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
              </radialGradient>
            </defs>

            <circle cx="130" cy="130" r="118" fill="url(#cr-radar-glow)" />
            <circle cx="130" cy="130" r="44" fill="none" stroke="var(--border-strong)" strokeDasharray="3 4" />
            <circle cx="130" cy="130" r="78" fill="none" stroke="var(--border-subtle)" strokeDasharray="4 4" />
            <circle cx="130" cy="130" r="108" fill="none" stroke="var(--border-subtle)" />

            {/* Crosshairs */}
            <line x1="130" y1="16" x2="130" y2="244" stroke="var(--border-subtle)" strokeWidth="1" />
            <line x1="16" y1="130" x2="244" y2="130" stroke="var(--border-subtle)" strokeWidth="1" />

            {/* Sweep wedge */}
            <g className="cr-animate-sweep" style={{ transformOrigin: '130px 130px' }}>
              <path
                d="M130 130 L130 22 A108 108 0 0 1 206 54 Z"
                fill={isQuiet ? 'rgba(45,212,191,0.09)' : 'rgba(245,158,11,0.1)'}
              />
            </g>

            {/* Center hub */}
            <circle
              cx="130"
              cy="130"
              r="18"
              fill="var(--bg-card)"
              stroke={isQuiet ? '#2dd4bf' : '#f59e0b'}
              strokeWidth="2"
            />
            <text
              x="130"
              y="134"
              textAnchor="middle"
              fontSize="12"
              fontWeight="700"
              fill="var(--text-primary)"
              style={{ fontFamily: 'var(--font-mono)' }}
            >
              {stats.impactedCount}
            </text>

            {/* Interactive Nodes */}
            {stats.nodes.map((node) => {
              const rad = (node.angle * Math.PI) / 180;
              const x = 130 + Math.cos(rad) * node.radius;
              const y = 130 + Math.sin(rad) * node.radius;
              const color = node.impacted
                ? node.category === 'faculty' || node.category === 'room'
                  ? '#f43f5e'
                  : '#f59e0b'
                : node.category === 'division'
                  ? '#2dd4bf'
                  : '#6366f1';

              return (
                <g
                  key={node.id}
                  onMouseEnter={() => setHovered(node)}
                  onMouseLeave={() => setHovered(null)}
                  className="cursor-pointer"
                >
                  {node.impacted && (
                    <circle cx={x} cy={y} r="13" fill={color} fillOpacity="0.18" />
                  )}
                  <circle
                    cx={x}
                    cy={y}
                    r={hovered?.id === node.id ? 7.5 : 6}
                    fill={color}
                    stroke="var(--bg-card)"
                    strokeWidth="2"
                  />
                  <text
                    x={x}
                    y={y - 10}
                    textAnchor="middle"
                    fontSize="9"
                    fontWeight="600"
                    fill="var(--text-secondary)"
                  >
                    {node.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Structured Real-Data Readout */}
        <div className="space-y-3 text-xs">
          <div className="cr-inset rounded-xl p-3">
            <p className="text-[10px] font-semibold uppercase tracking-wider cr-text-subtle">
              {hovered ? `Inspecting ${hovered.category}` : 'Operational Summary'}
            </p>
            <p className="mt-1 text-sm font-semibold cr-text-primary flex items-center gap-1.5">
              {hovered ? (
                hovered.label
              ) : isQuiet ? (
                <>
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  All Divisions Operating Normally
                </>
              ) : (
                `${stats.impactedCount} Session(s) Within Disruption Radius`
              )}
            </p>
            <p className="mt-0.5 text-[11px] cr-text-muted">
              {hovered
                ? hovered.sublabel
                : isQuiet
                  ? 'Zero faculty outages, zero lab failures, and zero pending schedule conflicts.'
                  : 'Hover nodes on the radar to inspect impacted cohorts, windows, and offline resources.'}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="cr-inset rounded-lg p-2.5">
              <p className="text-[10px] uppercase tracking-wider cr-text-subtle font-semibold">
                Divisions
              </p>
              <p className="mt-1 font-semibold cr-text-primary">
                {stats.impactedDivisions.length > 0
                  ? stats.impactedDivisions.join(', ')
                  : 'None'}
              </p>
            </div>
            <div className="cr-inset rounded-lg p-2.5">
              <p className="text-[10px] uppercase tracking-wider cr-text-subtle font-semibold">
                Time Windows
              </p>
              <p className="mt-1 font-mono font-semibold cr-text-primary tabular-nums">
                {stats.affectedSlots.length > 0
                  ? stats.affectedSlots.join(', ')
                  : 'Clear'}
              </p>
            </div>
            <div className="cr-inset rounded-lg p-2.5">
              <p className="text-[10px] uppercase tracking-wider cr-text-subtle font-semibold">
                Faculty Out
              </p>
              <p
                className="mt-1 font-semibold"
                style={{
                  color:
                    stats.unavailableFaculty.length > 0
                      ? 'var(--rose-text)'
                      : 'var(--text-primary)',
                }}
              >
                {stats.unavailableFaculty.length > 0
                  ? stats.unavailableFaculty.join(', ')
                  : 'None'}
              </p>
            </div>
            <div className="cr-inset rounded-lg p-2.5">
              <p className="text-[10px] uppercase tracking-wider cr-text-subtle font-semibold">
                Rooms / Labs Out
              </p>
              <p
                className="mt-1 font-semibold"
                style={{
                  color:
                    stats.unavailableRooms.length > 0
                      ? 'var(--rose-text)'
                      : 'var(--text-primary)',
                }}
              >
                {stats.unavailableRooms.length > 0
                  ? stats.unavailableRooms.join(', ')
                  : 'None'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
