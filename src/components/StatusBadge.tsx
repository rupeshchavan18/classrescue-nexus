import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  XCircle,
} from 'lucide-react';

export type BadgeVariant =
  | 'verified'
  | 'modified'
  | 'scheduled'
  | 'warning'
  | 'critical'
  | 'illustrative'
  | 'official'
  | 'neutral';

const VARIANT_VARS: Record<
  BadgeVariant,
  { bg: string; fg: string; border: string }
> = {
  verified: {
    bg: 'var(--emerald-soft)',
    fg: 'var(--emerald-text)',
    border: 'rgba(16, 185, 129, 0.3)',
  },
  modified: {
    bg: 'var(--accent-soft)',
    fg: 'var(--accent-text)',
    border: 'var(--border-accent)',
  },
  scheduled: {
    bg: 'var(--bg-elevated)',
    fg: 'var(--text-secondary)',
    border: 'var(--border-subtle)',
  },
  warning: {
    bg: 'var(--amber-soft)',
    fg: 'var(--amber-text)',
    border: 'rgba(245, 158, 11, 0.3)',
  },
  critical: {
    bg: 'var(--rose-soft)',
    fg: 'var(--rose-text)',
    border: 'rgba(244, 63, 94, 0.32)',
  },
  illustrative: {
    bg: 'var(--indigo-soft)',
    fg: 'var(--indigo-text)',
    border: 'rgba(99, 102, 241, 0.32)',
  },
  official: {
    bg: 'var(--accent-soft)',
    fg: 'var(--accent-text)',
    border: 'rgba(45, 212, 191, 0.28)',
  },
  neutral: {
    bg: 'var(--bg-elevated)',
    fg: 'var(--text-muted)',
    border: 'var(--border-subtle)',
  },
};

const ICONS: Record<BadgeVariant, React.ReactNode> = {
  verified: <ShieldCheck className="w-3.5 h-3.5" />,
  modified: <RefreshCw className="w-3 h-3" />,
  scheduled: <CheckCircle2 className="w-3 h-3" />,
  warning: <AlertTriangle className="w-3.5 h-3.5" />,
  critical: <XCircle className="w-3.5 h-3.5" />,
  illustrative: <Sparkles className="w-3 h-3" />,
  official: <ShieldCheck className="w-3 h-3" />,
  neutral: <Clock className="w-3 h-3" />,
};

export const StatusBadge: React.FC<{
  variant: BadgeVariant;
  label: string;
  showIcon?: boolean;
  className?: string;
}> = ({ variant, label, showIcon = true, className = '' }) => {
  const s = VARIANT_VARS[variant];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap ${className}`}
      style={{
        backgroundColor: s.bg,
        color: s.fg,
        borderColor: s.border,
      }}
    >
      {showIcon && ICONS[variant]}
      {label}
    </span>
  );
};
