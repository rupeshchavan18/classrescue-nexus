import React from 'react';
import { motion } from 'framer-motion';

interface MetricCardProps {
  label: string;
  value: string | number;
  sublabel?: string;
  icon: React.ReactNode;
  tone?: 'default' | 'teal' | 'amber' | 'red';
  delay?: number;
}

const TONE_ICON_STYLES = {
  default: 'bg-slate-800/80 text-slate-300 border-slate-700/60',
  teal: 'bg-[#2DD4BF]/10 text-[#2DD4BF] border-[#2DD4BF]/25',
  amber: 'bg-amber-500/10 text-amber-400 border-amber-500/25',
  red: 'bg-red-500/10 text-red-400 border-red-500/25',
};

const TONE_VALUE_STYLES = {
  default: 'text-white',
  teal: 'text-[#2DD4BF]',
  amber: 'text-amber-300',
  red: 'text-red-400',
};

export const MetricCard: React.FC<MetricCardProps> = ({
  label,
  value,
  sublabel,
  icon,
  tone = 'default',
  delay = 0,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay }}
      className="panel rounded-xl p-4 sm:p-5 transition-colors hover:border-slate-600/40"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
            {label}
          </p>
          <p
            className={`mt-2 text-2xl sm:text-3xl font-semibold tracking-tight tabular-nums ${TONE_VALUE_STYLES[tone]}`}
          >
            {value}
          </p>
          {sublabel && (
            <p className="mt-1.5 text-xs text-slate-400 truncate">{sublabel}</p>
          )}
        </div>
        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${TONE_ICON_STYLES[tone]}`}
        >
          {icon}
        </div>
      </div>
    </motion.div>
  );
};
