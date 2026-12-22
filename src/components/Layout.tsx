import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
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
      'Reset ClassRescue Nexus back to the original baseline timetable? All incidents, recoveries, and notices will be cleared.'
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
        className={`flex h-16 items-center border-b border-slate-800/80 px-4 ${
          collapsed && !isMobile ? 'justify-center' : 'justify-between'
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#2DD4BF]/15 border border-[#2DD4BF]/35 text-[#2DD4BF]">
            <ShieldCheck className="w-4.5 h-4.5" />
          </div>
          {(!collapsed || isMobile) && (
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold tracking-tight text-white">
                ClassRescue <span className="text-[#2DD4BF]">Nexus</span>
              </p>
              <p className="truncate text-[10px] uppercase tracking-widest text-slate-400">
                Ops Command
              </p>
            </div>
          )}
        </div>
        {isMobile ? (
          <button
            onClick={() => setMobileOpen(false)}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
            aria-label="Close navigation"
          >
            <X className="w-5 h-5" />
          </button>
        ) : (
          <button
            onClick={() => setCollapsed((v) => !v)}
            className="hidden lg:flex h-7 w-7 items-center justify-center rounded-md text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        )}
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const badge =
            item.to === '/recovery' && state.activeRecoveryPlan
              ? state.activeRecoveryPlan.affectedCount > 0
                ? String(state.activeRecoveryPlan.affectedCount)
                : '0'
              : item.to === '/announcements' && state.announcements.length > 0
                ? String(state.announcements.length)
                : item.to === '/incidents' && state.incidents.filter((i) => i.status !== 'undone').length > 0
                  ? String(state.incidents.filter((i) => i.status !== 'undone').length)
                  : null;

          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.exact}
              onClick={() => setMobileOpen(false)}
              title={collapsed && !isMobile ? item.label : undefined}
              className={({ isActive }) =>
                `group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-[#2DD4BF]/12 text-[#2DD4BF] border border-[#2DD4BF]/20'
                    : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-100 border border-transparent'
                } ${collapsed && !isMobile ? 'justify-center px-2' : ''}`
              }
            >
              <Icon className="w-4.5 h-4.5 shrink-0" />
              {(!collapsed || isMobile) && (
                <>
                  <span className="truncate flex-1">{item.label}</span>
                  {badge && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold tabular-nums ${
                        item.to === '/recovery' && state.activeRecoveryPlan && !state.activeRecoveryPlan.canCommit
                          ? 'bg-red-500/20 text-red-400'
                          : 'bg-[#2DD4BF]/15 text-[#2DD4BF]'
                      }`}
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

      {/* Footer Status */}
      <div className="border-t border-slate-800/80 p-3 space-y-2">
        {(!collapsed || isMobile) && (
          <div className="rounded-lg bg-[#0B1220] border border-slate-800 px-3 py-2.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-slate-400">Schedule Integrity</span>
              <span
                className={`font-semibold ${
                  metrics.integrityStatus === 'VERIFIED' ? 'text-[#2DD4BF]' : 'text-red-400'
                }`}
              >
                {metrics.integrityStatus}
              </span>
            </div>
            <div className="mt-2 h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  metrics.integrityStatus === 'VERIFIED' ? 'bg-[#2DD4BF]' : 'bg-red-500'
                }`}
                style={{ width: `${metrics.integrityScore}%` }}
              />
            </div>
            <p className="mt-1.5 text-[10px] text-slate-500">
              Deterministic engine · LocalStorage synced
            </p>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#0B1220] text-slate-100">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 border-r border-slate-800/80 bg-[#0E1728]/95 backdrop-blur sticky top-0 h-screen transition-all duration-200 ${
          collapsed ? 'w-[72px]' : 'w-[252px]'
        }`}
      >
        {sidebarContent(false)}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 flex w-[264px] max-w-[85vw] flex-col bg-[#0E1728] border-r border-slate-800 shadow-2xl">
            {sidebarContent(true)}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Command Bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-800/80 bg-[#0B1220]/85 backdrop-blur-md px-4 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
              aria-label="Open navigation"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate text-base sm:text-lg font-semibold text-white">
                {currentNav.label}
              </h1>
              <p className="hidden sm:block truncate text-xs text-slate-400">
                Academic Window: 10:00 AM – 1:00 PM · Deterministic Constraint Solver
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {state.snapshots.length > 0 && (
              <button
                onClick={handleUndo}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/60 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:border-amber-500/40 hover:text-amber-300 transition-colors cursor-pointer"
                title="Undo last committed recovery and revalidate"
              >
                <Undo2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Undo Last</span>
              </button>
            )}
            <button
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/60 px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:border-red-500/40 hover:text-red-300 transition-colors cursor-pointer"
              title="Reset Demo Data"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Reset Demo</span>
            </button>
          </div>
        </header>

        {/* Inline Toast Notification */}
        {toast && (
          <div className="fixed bottom-5 right-5 z-50 rounded-lg border px-4 py-2.5 text-xs font-medium shadow-xl backdrop-blur-md bg-[#111C2E]/95 border-[#2DD4BF]/35 text-[#2DD4BF]">
            {toast.text}
          </div>
        )}

        {/* Active Draft Recovery Banner */}
        {state.activeRecoveryPlan && location.pathname !== '/recovery' && (
          <div
            className={`border-b px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs ${
              state.activeRecoveryPlan.canCommit
                ? 'bg-[#2DD4BF]/10 border-[#2DD4BF]/25 text-[#5EEAD4]'
                : 'bg-red-500/10 border-red-500/30 text-red-300'
            }`}
          >
            <span className="font-medium">
              {state.activeRecoveryPlan.canCommit
                ? `Draft recovery ready: ${state.activeRecoveryPlan.summary}`
                : state.activeRecoveryPlan.summary}
            </span>
            <NavLink
              to="/recovery"
              className="underline underline-offset-2 font-semibold hover:text-white whitespace-nowrap"
            >
              Open Recovery Center →
            </NavLink>
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};
