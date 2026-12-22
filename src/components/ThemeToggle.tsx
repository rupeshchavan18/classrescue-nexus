import React from 'react';
import { motion } from 'framer-motion';
import { Monitor, Moon, Sun } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import type { ThemePreference } from '../types/domain';

const OPTIONS: { value: ThemePreference; label: string; icon: React.ReactNode }[] = [
  { value: 'light', label: 'Light', icon: <Sun className="w-3.5 h-3.5" /> },
  { value: 'dark', label: 'Dark', icon: <Moon className="w-3.5 h-3.5" /> },
  { value: 'system', label: 'System', icon: <Monitor className="w-3.5 h-3.5" /> },
];

export const ThemeToggle: React.FC = () => {
  const { preference, setPreference } = useTheme();

  return (
    <div
      className="cr-inset inline-flex items-center rounded-full p-0.5"
      role="radiogroup"
      aria-label="Theme preference"
    >
      {OPTIONS.map((opt) => {
        const active = preference === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={`${opt.label} theme`}
            title={`${opt.label} theme`}
            onClick={() => setPreference(opt.value)}
            className="relative flex items-center justify-center rounded-full px-2 py-1.5 text-xs font-medium transition-colors cursor-pointer"
            style={{
              color: active ? 'var(--accent-text)' : 'var(--text-muted)',
            }}
          >
            {active && (
              <motion.span
                layoutId="cr-theme-pill"
                transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                className="absolute inset-0 rounded-full border"
                style={{
                  backgroundColor: 'var(--bg-card)',
                  borderColor: 'var(--border-accent)',
                  boxShadow: 'var(--shadow-card)',
                }}
              />
            )}
            <span className="relative z-10 flex items-center gap-1">{opt.icon}</span>
          </button>
        );
      })}
    </div>
  );
};
