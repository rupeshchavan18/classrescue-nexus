import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Logo } from './Logo';

const INTRO_SESSION_KEY = 'classrescue_intro_seen_v2';

export const IntroSplash: React.FC = () => {
  const [visible, setVisible] = useState(() => {
    try {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return false;
      }
      return !window.sessionStorage.getItem(INTRO_SESSION_KEY);
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (!visible) return;
    try {
      window.sessionStorage.setItem(INTRO_SESSION_KEY, '1');
    } catch {
      // ignore
    }
    const timer = window.setTimeout(() => setVisible(false), 1150);
    return () => window.clearTimeout(timer);
  }, [visible]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.02 }}
          transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden"
          style={{ backgroundColor: 'var(--bg-canvas)' }}
          aria-label="Loading ClassRescue Nexus"
        >
          {/* Subtle animated ambient backdrop */}
          <div className="cr-grid-bg pointer-events-none absolute inset-0 opacity-60" />
          <div
            className="pointer-events-none absolute h-[420px] w-[420px] rounded-full blur-3xl opacity-30 cr-animate-float"
            style={{
              background:
                'radial-gradient(circle, rgba(34,211,238,0.55) 0%, rgba(99,102,241,0.3) 50%, transparent 72%)',
            }}
          />

          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex flex-col items-center text-center px-6"
          >
            <motion.div
              initial={{ rotate: -6 }}
              animate={{ rotate: 0 }}
              transition={{ duration: 0.55, ease: 'easeOut' }}
              className="mb-5 drop-shadow-[0_0_28px_rgba(34,211,238,0.4)]"
            >
              <Logo size={64} />
            </motion.div>

            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight cr-text-primary">
              ClassRescue{' '}
              <span className="bg-gradient-to-r from-teal-400 via-cyan-400 to-indigo-400 bg-clip-text text-transparent">
                Nexus
              </span>
            </h1>

            <p className="mt-2 text-sm cr-text-muted">
              Restoring order to academic operations.
            </p>

            {/* Sleek progress hairline */}
            <div className="mt-6 h-[2px] w-48 overflow-hidden rounded-full bg-slate-500/20">
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: '0%' }}
                transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
                className="h-full w-full rounded-full bg-gradient-to-r from-teal-400 via-cyan-400 to-indigo-500"
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
