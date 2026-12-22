import React from 'react';
import { motion } from 'framer-motion';

interface MetricCardProps {
  label: string;
  value: string | number;
  sublabel?: string;
  icon: React.ReactNode;
  tone?: 'default' | 'teal' | 'emerald' | 'indigo' | 'amber' | 'red';
  delay?: number;
}

const TONE_MAP = {
  default: {
    iconBg: 'var(--bg-elevated)',
    iconColor: 'var(--text-secondary)',
    iconBorder: 'var(--border-subtle)',
    valueColor: 'var(--text-primary)',
    dot: '#64748b',
  },
  teal: {
    iconBg: 'var(--accent-soft)',
    iconColor: 'var(--accent-text)',
    iconBorder: 'var(--border-accent)',
    valueColor: 'var(--accent-text)',
    dot: '#2dd4bf',
  },
  emerald: {
    iconBg: 'var(--emerald-soft)',
    iconColor: 'var(--emerald-text)',
    iconBorder: 'rgba(16, 185, 129, 0.3)',
    valueColor: 'var(--emerald-text)',
    dot: '#10b981',
  },
  indigo: {
    iconBg: 'var(--indigo-soft)',
    iconColor: 'var(--indigo-text)',
    iconBorder: 'rgba(99, 102, 241, 0.32)',
    valueColor: 'var(--indigo-text)',
    dot: '#818cf8',
  },
  amber: {
    iconBg: 'var(--amber-soft)',
    iconColor: 'var(--amber-text)',
    iconBorder: 'rgba(245, 158, 11, 0.3)',
    valueColor: 'var(--amber-text)',
    dot: '#f59e0b',
  },
  red: {
    iconBg: 'var(--rose-soft)',
    iconColor: 'var(--rose-text)',
    iconBorder: 'rgba(244, 63, 94, 0.32)',
    valueColor: 'var(--rose-text)',
    dot: '#f43f5e',
  },
};

export const MetricCard: React.FC<MetricCardProps> = ({
  label,
  value,
  sublabel,
  icon,
  tone = 'default',
  delay = 0,
}) => {
  const t = TONE_MAP[tone];
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, delay, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -2 }}
      className="cr-card cr-card-hover rounded-2xl p-4 sm:p-5 relative overflow-hidden group"
    >
      <div
        className="pointer-events-none absolute -right-6 -top-6 h-20 w-20 rounded-full opacity-0 blur-2xl transition-opacity duration-300 group-hover:opacity-35"
        style={{ backgroundColor: t.dot }}
      />
      <div className="relative z-10 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-wider cr-text-subtle">
            {label}
          </p>
          <motion.p
            key={String(value)}
            initial={{ opacity: 0.4, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight tabular-nums"
            style={{ color: t.valueColor }}
          >
            {value}
          </motion.p>
          {sublabel && (
            <p className="mt-1.5 text-xs cr-text-muted truncate">{sublabel}</p>
          )}
        </div>
        <div
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border"
          style={{
            backgroundColor: t.iconBg,
            color: t.iconColor,
            borderColor: t.iconBorder,
          }}
        >
          {icon}
        </div>
      </div>
    </motion.div>
  );
};
