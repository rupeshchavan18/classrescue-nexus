import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  AlertOctagon,
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  Megaphone,
  Menu,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Undo2,
  X,
} from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { IntroSplash } from './IntroSplash';
import { Logo } from './Logo';
import { ThemeToggle } from './ThemeToggle';

const NAV_ITEMS = [
  { to: '/', label: 'Overview', icon: LayoutDashboard, exact: true },
  { to: '/timetable', label: 'Live Timetable', icon: CalendarClock },
  { to: '/incidents', label: 'Incident Command', icon: AlertOctagon },
  { to: '/recovery', label: 'Recovery Center', icon: Sparkles },
  { to: '/verification', label: 'Verification Center', icon: ShieldCheck },
  { to: '/announcements', label: 'Student Announcements', icon: Megaphone },
  { to: '/history', label: 'Activity History', icon: Activity },
];

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [toast, setToast] = useState<{ text: string; tone: 'teal' | 'amber' } | null>(null);
  const { state, metrics, resetDemoData, undoLastCommit } = useAppState();
  const location = useLocation();

  const currentNav =
    NAV_ITEMS.find((n) => (n.exact ? location.pathname === n.to : location.pathname.startsWith(n.to))) ??
    NAV_ITEMS[0];

  const showToast = (text: string, tone: 'teal' | 'amber' = 'teal') => {
    setToast({ text, tone });
    window.setTimeout(() => setToast(null), 3200);
  };

  const handleReset = () => {
    const confirmed = window.confirm(
      'Reset ClassRescue Nexus back to the baseline schedule (official SY-A/SY-B + illustrative SY-C)? All incidents, recoveries, and notices will be cleared.'
    );
    if (!confirmed) return;
    resetDemoData();
    showToast('Demo data reset to baseline schedule.', 'teal');
  };

  const handleUndo = () => {
    const res = undoLastCommit();
    showToast(res.message, res.ok ? 'teal' : 'amber');
  };

  const sidebarContent = (isMobile = false) => (
    <div className="flex h-full flex-col">
      {/* Brand Header */}
      <div
        className={`flex h-16 items-center border-b cr-divider px-4 ${
          collapsed && !isMobile ? 'justify-center' : 'justify-between'
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <Logo size={32} className="shrink-0 shadow-sm" />
          {(!collapsed || isMobile) && (
            <div className="min-w-0">
              <p className="truncate text-sm font-bold tracking-tight cr-text-primary">
                ClassRescue{' '}
                <span className="bg-gradient-to-r from-teal-400 to-indigo-400 bg-clip-text text-transparent">
                  Nexus
                </span>
              </p>
              <p className="truncate text-[10px] font-semibold uppercase tracking-[0.14em] cr-text-subtle">
                Ops Intelligence 2.0
              </p>
            </div>
          )}
        </div>
        {isMobile ? (
          <button
            onClick={() => setMobileOpen(false)}
            className="rounded-lg p-1.5 cr-text-muted hover:cr-text-primary cursor-pointer"
            aria-label="Close navigation"
          >
            <X className="w-5 h-5" />
          </button>
        ) : (
          <button
            onClick={() => setCollapsed((v) => !v)}
            className="hidden lg:flex h-7 w-7 items-center justify-center rounded-lg cr-text-muted hover:cr-text-primary transition-colors cursor-pointer"
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        )}
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Main navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = item.exact
            ? location.pathname === item.to
            : location.pathname.startsWith(item.to);

          const activeIncCount = state.incidents.filter((i) => i.status !== 'undone').length;
          const badge =
            item.to === '/recovery' && state.activeRecoveryPlan
              ? String(state.activeRecoveryPlan.affectedCount)
              : item.to === '/announcements' && state.announcements.length > 0
                ? String(state.announcements.length)
                : item.to === '/incidents' && activeIncCount > 0
                  ? String(activeIncCount)
                  : null;

          const badgeAlert =
            item.to === '/recovery' &&
            state.activeRecoveryPlan &&
            !state.activeRecoveryPlan.canCommit;

          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.exact}
              onClick={() => setMobileOpen(false)}
              title={collapsed && !isMobile ? item.label : undefined}
              className={`relative group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                collapsed && !isMobile ? 'justify-center px-2' : ''
              }`}
              style={{
                color: isActive ? 'var(--accent-text)' : 'var(--text-muted)',
              }}
            >
              {isActive && (
                <motion.span
                  layoutId={isMobile ? 'cr-nav-active-mobile' : 'cr-nav-active'}
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  className="absolute inset-0 rounded-xl border"
                  style={{
                    background:
                      'linear-gradient(135deg, var(--accent-soft), var(--indigo-soft))',
                    borderColor: 'var(--border-accent)',
                  }}
                />
              )}
              <Icon className="relative z-10 w-[18px] h-[18px] shrink-0 transition-transform group-hover:scale-105" />
              {(!collapsed || isMobile) && (
                <>
                  <span className="relative z-10 truncate flex-1">{item.label}</span>
                  {badge && (
                    <span
                      className="relative z-10 rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums"
                      style={{
                        backgroundColor: badgeAlert ? 'var(--rose-soft)' : 'var(--accent-soft)',
                        color: badgeAlert ? 'var(--rose-text)' : 'var(--accent-text)',
                      }}
                    >
                      {badge}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Footer Integrity Card */}
      <div className="border-t cr-divider p-3">
        {(!collapsed || isMobile) && (
          <div className="cr-inset rounded-xl px-3 py-2.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="cr-text-muted font-medium">Schedule Integrity</span>
              <span
                className="font-bold"
                style={{
                  color:
                    metrics.integrityStatus === 'VERIFIED'
                      ? 'var(--emerald-text)'
                      : 'var(--rose-text)',
                }}
              >
                {metrics.integrityStatus}
              </span>
            </div>
            <div className="mt-2 h-1.5 w-full rounded-full overflow-hidden" style={{ backgroundColor: 'var(--border-subtle)' }}>
              <motion.div
                initial={false}
                animate={{ width: `${metrics.integrityScore}%` }}
                transition={{ duration: 0.4 }}
                className="h-full rounded-full"
                style={{
                  background:
                    metrics.integrityStatus === 'VERIFIED'
                      ? 'linear-gradient(90deg, #2dd4bf, #10b981)'
                      : 'linear-gradient(90deg, #f43f5e, #fb7185)',
                }}
              />
            </div>
            <p className="mt-1.5 text-[10px] cr-text-subtle">
              Deterministic Solver · {metrics.totalSessions} sessions live
            </p>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen overflow-x-hidden">
      <IntroSplash />

      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 border-r cr-divider backdrop-blur-xl sticky top-0 h-screen transition-all duration-200 ${
          collapsed ? 'w-[74px]' : 'w-[258px]'
        }`}
        style={{ backgroundColor: 'var(--bg-sidebar)' }}
      >
        {sidebarContent(false)}
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/55 backdrop-blur-xs"
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              initial={{ x: -270 }}
              animate={{ x: 0 }}
              exit={{ x: -270 }}
              transition={{ type: 'spring', stiffness: 380, damping: 36 }}
              className="relative z-10 flex w-[268px] max-w-[85vw] flex-col border-r cr-divider shadow-2xl"
              style={{ backgroundColor: 'var(--bg-card)' }}
            >
              {sidebarContent(true)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Navigation Bar */}
        <header
          className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b cr-divider backdrop-blur-xl px-4 sm:px-6"
          style={{ backgroundColor: 'var(--bg-topbar)' }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden rounded-lg p-2 cr-text-muted hover:cr-text-primary cursor-pointer"
              aria-label="Open navigation"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate text-base sm:text-lg font-bold tracking-tight cr-text-primary">
                {currentNav.label}
              </h1>
              <p className="hidden md:block truncate text-xs cr-text-subtle">
                Academic Window: 10:00 AM – 1:00 PM · SY-A / SY-B Official · SY-C Illustrative
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <ThemeToggle />

            {state.snapshots.length > 0 && (
              <button
                onClick={handleUndo}
                className="cr-btn-secondary inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium cursor-pointer"
                title="Undo last committed recovery and revalidate"
              >
                <Undo2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Undo</span>
              </button>
            )}

            <button
              onClick={handleReset}
              className="cr-btn-secondary inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium cursor-pointer"
              title="Reset Demo Data"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Reset</span>
            </button>
          </div>
        </header>

        {/* Active Draft Banner */}
        {state.activeRecoveryPlan && location.pathname !== '/recovery' && (
          <div
            className="border-b px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs font-medium"
            style={{
              backgroundColor: state.activeRecoveryPlan.canCommit
                ? 'var(--accent-soft)'
                : 'var(--rose-soft)',
              borderColor: state.activeRecoveryPlan.canCommit
                ? 'var(--border-accent)'
                : 'rgba(244,63,94,0.35)',
              color: state.activeRecoveryPlan.canCommit
                ? 'var(--accent-text)'
                : 'var(--rose-text)',
            }}
          >
            <span>
              {state.activeRecoveryPlan.canCommit
                ? `Digital Twin ready: ${state.activeRecoveryPlan.summary}`
                : state.activeRecoveryPlan.summary}
            </span>
            <NavLink
              to="/recovery"
              className="underline underline-offset-2 font-bold whitespace-nowrap"
            >
              Simulate & Review →
            </NavLink>
          </div>
        )}

        {/* Toast Notification */}
        <AnimatePresence>
          {toast && (
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.96 }}
              className="fixed bottom-5 right-5 z-50 cr-elevated rounded-xl px-4 py-2.5 text-xs font-semibold"
              style={{
                borderColor: toast.tone === 'teal' ? 'var(--border-accent)' : 'rgba(245,158,11,0.4)',
                color: toast.tone === 'teal' ? 'var(--accent-text)' : 'var(--amber-text)',
              }}
            >
              {toast.text}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Route Transition Canvas */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1480px] w-full mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
};
