import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  RefreshCw,
  ShieldCheck,
  XCircle,
} from 'lucide-react';

type BadgeVariant = 'verified' | 'modified' | 'scheduled' | 'warning' | 'critical' | 'neutral';

const STYLES: Record<BadgeVariant, string> = {
  verified: 'bg-[#2DD4BF]/12 text-[#2DD4BF] border-[#2DD4BF]/25',
  modified: 'bg-[#2DD4BF]/15 text-[#5EEAD4] border-[#2DD4BF]/35',
  scheduled: 'bg-slate-700/35 text-slate-300 border-slate-600/40',
  warning: 'bg-amber-500/12 text-amber-400 border-amber-500/25',
  critical: 'bg-red-500/12 text-red-400 border-red-500/30',
  neutral: 'bg-slate-800 text-slate-300 border-slate-700',
};

const ICONS: Record<BadgeVariant, React.ReactNode> = {
  verified: <ShieldCheck className="w-3.5 h-3.5" />,
  modified: <RefreshCw className="w-3 h-3" />,
  scheduled: <CheckCircle2 className="w-3 h-3" />,
  warning: <AlertTriangle className="w-3.5 h-3.5" />,
  critical: <XCircle className="w-3.5 h-3.5" />,
  neutral: <Clock className="w-3 h-3" />,
};

export const StatusBadge: React.FC<{
  variant: BadgeVariant;
  label: string;
  showIcon?: boolean;
  className?: string;
}> = ({ variant, label, showIcon = true, className = '' }) => {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${STYLES[variant]} ${className}`}
    >
      {showIcon && ICONS[variant]}
      {label}
    </span>
  );
};
