import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CalendarClock,
  CheckCircle2,
  Edit3,
  FlaskConical,
  Info,
  Layers,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge';
import { TimetableDiff } from '../components/TimetableDiff';
import { useAppState } from '../context/AppStateContext';
import { FACULTY_RESOURCES, ROOM_RESOURCES } from '../data/seed';
import { formatIntervalLong, formatIntervalShort, STANDARD_SLOTS } from '../engine/time';
import type { TimetableSession } from '../types/domain';

export const LiveTimetablePage: React.FC = () => {
  const { state, updateIllustrativeSession } = useAppState();
  const [divisionFilter, setDivisionFilter] = useState<'ALL' | 'SY-A' | 'SY-B' | 'SY-C'>('ALL');
  const [facultyFilter, setFacultyFilter] = useState<string>('ALL');
  const [roomFilter, setRoomFilter] = useState<string>('ALL');
  const [sourceFilter, setSourceFilter] = useState<'ALL' | 'official' | 'illustrative'>('ALL');
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [selected, setSelected] = useState<TimetableSession | null>(null);

  // Edit state for illustrative SY-C sessions only
  const [editing, setEditing] = useState(false);
  const [editSubject, setEditSubject] = useState('');
  const [editFaculty, setEditFaculty] = useState('');
  const [editRoom, setEditRoom] = useState('');
  const [editMessage, setEditMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const faculties = useMemo(
    () => Array.from(new Set(state.timetable.map((s) => s.faculty))).sort(),
    [state.timetable]
  );
  const rooms = useMemo(
    () => Array.from(new Set(state.timetable.map((s) => s.room))).sort(),
    [state.timetable]
  );

  const filteredSessions = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...state.timetable]
      .filter((s) => {
        if (divisionFilter !== 'ALL' && s.classGroup !== divisionFilter) return false;
        if (facultyFilter !== 'ALL' && s.faculty !== facultyFilter) return false;
        if (roomFilter !== 'ALL' && s.room !== roomFilter) return false;
        const src = s.dataSource ?? 'official';
        if (sourceFilter !== 'ALL' && src !== sourceFilter) return false;
        if (q) {
          const hay = `${s.subject} ${s.faculty} ${s.room} ${s.classGroup}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => a.start - b.start || a.classGroup.localeCompare(b.classGroup));
  }, [state.timetable, divisionFilter, facultyFilter, roomFilter, sourceFilter, search]);

  const activeDivisions = (['SY-A', 'SY-B', 'SY-C'] as const).filter(
    (d) => divisionFilter === 'ALL' || divisionFilter === d
  );

  const openInspector = (session: TimetableSession) => {
    setSelected(session);
    setEditing(false);
    setEditSubject(session.subject);
    setEditFaculty(session.faculty);
    setEditRoom(session.room);
    setEditMessage(null);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    const res = updateIllustrativeSession(selected.id, {
      subject: editSubject.trim() || selected.subject,
      faculty: editFaculty,
      room: editRoom,
    });
    setEditMessage({ ok: res.ok, text: res.message });
    if (res.ok) {
      setSelected({
        ...selected,
        subject: editSubject.trim() || selected.subject,
        faculty: editFaculty,
        room: editRoom,
      });
      setEditing(false);
    }
  };

  const pendingSessionIds = new Set(state.activeDraftIncident?.affectedSessionIds ?? []);

  return (
    <div className="space-y-6">
      {/* Data Source Integrity Legend */}
      <div className="cr-card rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-2.5">
          <Info className="w-4 h-4 text-indigo-400 shrink-0" />
          <span className="cr-text-secondary">
            <strong className="cr-text-primary">SY-A & SY-B</strong> are official supplied records (protected).{' '}
            <strong className="cr-text-primary">SY-C</strong> contains clearly labelled illustrative demo data with distinct faculty/rooms, fully audited by the conflict engine.
          </span>
        </div>
        <div className="flex items-center gap-2">
          <StatusBadge variant="official" label="Official" />
          <StatusBadge variant="illustrative" label="Illustrative SY-C" />
        </div>
      </div>

      {/* Filter & View Bar */}
      <section className="cr-card rounded-2xl p-4 space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Search */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 cr-text-subtle absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search subject, faculty, room, or division..."
              className="cr-inset w-full rounded-xl pl-9 pr-3 py-2 text-xs cr-text-primary placeholder:opacity-60 focus:border-cyan-400"
            />
          </div>

          {/* View Mode Toggle */}
          <div className="cr-inset inline-flex items-center rounded-xl p-1 self-start">
            <button
              onClick={() => setViewMode('grid')}
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer"
              style={{
                backgroundColor: viewMode === 'grid' ? 'var(--accent-soft)' : 'transparent',
                color: viewMode === 'grid' ? 'var(--accent-text)' : 'var(--text-muted)',
              }}
            >
              <Layers className="w-3.5 h-3.5" /> Timeline Grid
            </button>
            <button
              onClick={() => setViewMode('table')}
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer"
              style={{
                backgroundColor: viewMode === 'table' ? 'var(--accent-soft)' : 'transparent',
                color: viewMode === 'table' ? 'var(--accent-text)' : 'var(--text-muted)',
              }}
            >
              <CalendarClock className="w-3.5 h-3.5" /> Table View
            </button>
          </div>
        </div>

        {/* Multi-filter Pills */}
        <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t cr-divider">
          <div className="cr-inset inline-flex items-center rounded-lg p-0.5">
            {(['ALL', 'SY-A', 'SY-B', 'SY-C'] as const).map((div) => (
              <button
                key={div}
                onClick={() => setDivisionFilter(div)}
                className="rounded-md px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer"
                style={{
                  backgroundColor: divisionFilter === div ? 'var(--accent-soft)' : 'transparent',
                  color: divisionFilter === div ? 'var(--accent-text)' : 'var(--text-muted)',
                }}
              >
                {div === 'ALL' ? 'All Divisions' : div}
              </button>
            ))}
          </div>

          <select
            aria-label="Filter by faculty"
            value={facultyFilter}
            onChange={(e) => setFacultyFilter(e.target.value)}
            className="cr-inset rounded-lg px-2.5 py-1.5 text-xs font-medium cr-text-primary cursor-pointer"
          >
            <option value="ALL">All Faculty</option>
            {faculties.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by room"
            value={roomFilter}
            onChange={(e) => setRoomFilter(e.target.value)}
            className="cr-inset rounded-lg px-2.5 py-1.5 text-xs font-medium cr-text-primary cursor-pointer"
          >
            <option value="ALL">All Rooms</option>
            {rooms.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by data source"
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value as 'ALL' | 'official' | 'illustrative')}
            className="cr-inset rounded-lg px-2.5 py-1.5 text-xs font-medium cr-text-primary cursor-pointer"
          >
            <option value="ALL">All Sources</option>
            <option value="official">Official Only</option>
            <option value="illustrative">Illustrative (SY-C)</option>
          </select>

          {(divisionFilter !== 'ALL' ||
            facultyFilter !== 'ALL' ||
            roomFilter !== 'ALL' ||
            sourceFilter !== 'ALL' ||
            search) && (
            <button
              onClick={() => {
                setDivisionFilter('ALL');
                setFacultyFilter('ALL');
                setRoomFilter('ALL');
                setSourceFilter('ALL');
                setSearch('');
              }}
              className="text-xs font-semibold cr-text-accent hover:underline cursor-pointer ml-auto"
            >
              Clear filters
            </button>
          )}
        </div>
      </section>

      {/* Main Grid / Table */}
      {viewMode === 'grid' ? (
        <section className="cr-card rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[680px]">
              <thead>
                <tr
                  className="border-b cr-divider text-[11px] uppercase tracking-wider cr-text-subtle"
                  style={{ backgroundColor: 'var(--bg-inset)' }}
                >
                  <th className="px-5 py-3.5 w-32 font-semibold">Period</th>
                  {activeDivisions.map((grp) => (
                    <th key={grp} className="px-4 py-3.5 font-semibold">
                      <span className="inline-flex items-center gap-2">
                        {grp}
                        {grp === 'SY-C' && (
                          <StatusBadge variant="illustrative" label="Illustrative" showIcon={false} />
                        )}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                {STANDARD_SLOTS.map((slot) => (
                  <tr key={slot.start}>
                    <td
                      className="px-5 py-5 align-top border-r cr-divider"
                      style={{ backgroundColor: 'var(--bg-inset)' }}
                    >
                      <p className="font-mono text-sm font-bold cr-text-primary tabular-nums">
                        {formatIntervalShort(slot.start, slot.end)}
                      </p>
                      <p className="text-[11px] cr-text-subtle mt-0.5">
                        {formatIntervalLong(slot.start, slot.end)}
                      </p>
                    </td>
                    {activeDivisions.map((grp) => {
                      const cell = filteredSessions.find(
                        (s) => s.classGroup === grp && s.start === slot.start && s.end === slot.end
                      );
                      if (!cell) {
                        return (
                          <td key={grp} className="p-3.5 align-top">
                            <div
                              className="rounded-xl border border-dashed p-4 text-xs cr-text-subtle text-center"
                              style={{ borderColor: 'var(--border-subtle)' }}
                            >
                              Free slot
                            </div>
                          </td>
                        );
                      }

                      const isMod = cell.status === 'modified';
                      const isPending = pendingSessionIds.has(cell.id);
                      const isIllust = (cell.dataSource ?? 'official') === 'illustrative';

                      return (
                        <td key={grp} className="p-3.5 align-top">
                          <motion.button
                            type="button"
                            whileHover={{ y: -2 }}
                            onClick={() => openInspector(cell)}
                            className="w-full text-left rounded-xl border p-4 transition-all cursor-pointer relative overflow-hidden"
                            style={{
                              backgroundColor: isPending
                                ? 'var(--amber-soft)'
                                : isMod
                                  ? 'var(--accent-soft)'
                                  : isIllust
                                    ? 'var(--indigo-soft)'
                                    : 'var(--bg-inset)',
                              borderColor: isPending
                                ? 'rgba(245,158,11,0.45)'
                                : isMod
                                  ? 'var(--border-accent)'
                                  : isIllust
                                    ? 'rgba(99,102,241,0.32)'
                                    : 'var(--border-subtle)',
                            }}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <p className="text-sm font-bold cr-text-primary flex items-center gap-1.5">
                                {cell.subject}
                                {cell.requiresLab && (
                                  <FlaskConical className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                                )}
                              </p>
                              <StatusBadge
                                variant={
                                  isPending
                                    ? 'warning'
                                    : isMod
                                      ? 'modified'
                                      : isIllust
                                        ? 'illustrative'
                                        : 'scheduled'
                                }
                                label={
                                  isPending
                                    ? 'Pending'
                                    : isMod
                                      ? 'Recovered'
                                      : isIllust
                                        ? 'Demo'
                                        : 'Active'
                                }
                                showIcon={false}
                              />
                            </div>
                            <div className="mt-2.5 flex flex-wrap gap-x-3 gap-y-1 text-xs cr-text-secondary">
                              <span>
                                Faculty: <strong className="cr-text-primary">{cell.faculty}</strong>
                              </span>
                              <span>
                                Room: <strong className="cr-text-primary">{cell.room}</strong>
                              </span>
                            </div>
                            {isMod && cell.originalValues && (
                              <p className="mt-2 text-[10px] cr-text-accent font-medium">
                                Was: {formatIntervalShort(cell.originalValues.start, cell.originalValues.end)} ·{' '}
                                {cell.originalValues.faculty} · {cell.originalValues.room}
                              </p>
                            )}
                          </motion.button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : (
        <section className="cr-card rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr
                  className="border-b cr-divider text-[11px] uppercase tracking-wider cr-text-subtle"
                  style={{ backgroundColor: 'var(--bg-inset)' }}
                >
                  <th className="px-5 py-3.5 font-semibold">Time</th>
                  <th className="px-4 py-3.5 font-semibold">Division</th>
                  <th className="px-4 py-3.5 font-semibold">Subject</th>
                  <th className="px-4 py-3.5 font-semibold">Faculty</th>
                  <th className="px-4 py-3.5 font-semibold">Room / Lab</th>
                  <th className="px-4 py-3.5 font-semibold">Source</th>
                  <th className="px-5 py-3.5 font-semibold text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                {filteredSessions.map((s) => {
                  const isMod = s.status === 'modified' && s.originalValues;
                  const isPending = pendingSessionIds.has(s.id);
                  const isIllust = (s.dataSource ?? 'official') === 'illustrative';
                  return (
                    <tr
                      key={s.id}
                      onClick={() => openInspector(s)}
                      className="cursor-pointer transition-colors hover:opacity-90"
                      style={
                        isPending
                          ? { backgroundColor: 'var(--amber-soft)' }
                          : isMod
                            ? { backgroundColor: 'var(--accent-soft)' }
                            : undefined
                      }
                    >
                      <td className="px-5 py-3.5 font-mono text-xs font-bold tabular-nums cr-text-primary">
                        {formatIntervalShort(s.start, s.end)}
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="cr-inset rounded-md px-2 py-0.5 text-xs font-semibold cr-text-primary">
                          {s.classGroup}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 font-semibold cr-text-primary">
                        <span className="inline-flex items-center gap-1.5">
                          {s.subject}
                          {s.requiresLab && <FlaskConical className="w-3.5 h-3.5 text-cyan-400" />}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-xs cr-text-secondary">
                        <span className={isMod && s.originalValues?.faculty !== s.faculty ? 'font-bold cr-text-accent' : ''}>
                          {s.faculty}
                        </span>
                        {isMod && s.originalValues?.faculty !== s.faculty && (
                          <span className="block text-[10px] line-through cr-text-subtle">
                            {s.originalValues!.faculty}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-xs cr-text-secondary">
                        <span className={isMod && s.originalValues?.room !== s.room ? 'font-bold cr-text-accent' : ''}>
                          {s.room}
                        </span>
                        {isMod && s.originalValues?.room !== s.room && (
                          <span className="block text-[10px] line-through cr-text-subtle">
                            {s.originalValues!.room}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge
                          variant={isIllust ? 'illustrative' : 'official'}
                          label={isIllust ? 'Illustrative' : 'Official'}
                          showIcon={false}
                        />
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <StatusBadge
                          variant={isPending ? 'warning' : isMod ? 'modified' : 'scheduled'}
                          label={isPending ? 'Pending' : isMod ? 'Recovered' : 'On Schedule'}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {filteredSessions.length === 0 && (
            <div className="p-8 text-center text-sm cr-text-muted">
              No sessions match the current filters.
            </div>
          )}
        </section>
      )}

      {/* Diff Section */}
      <TimetableDiff sessions={state.timetable} />

      {/* Slide-Over Session Inspector Drawer */}
      <AnimatePresence>
        {selected && (
          <div className="fixed inset-0 z-50 flex justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelected(null)}
              className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 34 }}
              className="relative z-10 w-full max-w-md border-l cr-divider p-6 flex flex-col gap-5 overflow-y-auto shadow-2xl"
              style={{ backgroundColor: 'var(--bg-card)' }}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="cr-inset rounded-md px-2 py-0.5 text-xs font-bold cr-text-primary">
                      {selected.classGroup}
                    </span>
                    <StatusBadge
                      variant={(selected.dataSource ?? 'official') === 'illustrative' ? 'illustrative' : 'official'}
                      label={(selected.dataSource ?? 'official') === 'illustrative' ? 'Illustrative Demo' : 'Official Record'}
                    />
                  </div>
                  <h3 className="mt-2 text-xl font-bold cr-text-primary">{selected.subject}</h3>
                  <p className="text-xs cr-text-muted mt-0.5">
                    {formatIntervalLong(selected.start, selected.end)}
                  </p>
                </div>
                <button
                  onClick={() => setSelected(null)}
                  className="rounded-lg p-1.5 cr-text-muted hover:cr-text-primary cursor-pointer"
                  aria-label="Close session details"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {editMessage && (
                <div
                  className="rounded-xl border px-3.5 py-2.5 text-xs font-medium"
                  style={{
                    backgroundColor: editMessage.ok ? 'var(--emerald-soft)' : 'var(--rose-soft)',
                    borderColor: editMessage.ok ? 'rgba(16,185,129,0.35)' : 'rgba(244,63,94,0.35)',
                    color: editMessage.ok ? 'var(--emerald-text)' : 'var(--rose-text)',
                  }}
                >
                  {editMessage.text}
                </div>
              )}

              {!editing ? (
                <>
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="cr-inset rounded-xl p-3">
                      <p className="text-[10px] uppercase tracking-wider cr-text-subtle font-semibold">Faculty</p>
                      <p className="mt-1 text-sm font-bold cr-text-primary">{selected.faculty}</p>
                    </div>
                    <div className="cr-inset rounded-xl p-3">
                      <p className="text-[10px] uppercase tracking-wider cr-text-subtle font-semibold">Room / Lab</p>
                      <p className="mt-1 text-sm font-bold cr-text-primary">{selected.room}</p>
                    </div>
                    <div className="cr-inset rounded-xl p-3">
                      <p className="text-[10px] uppercase tracking-wider cr-text-subtle font-semibold">Requirement</p>
                      <p className="mt-1 font-semibold cr-text-primary">
                        {selected.requiresLab ? 'Certified Lab Only' : 'Classroom Compatible'}
                      </p>
                    </div>
                    <div className="cr-inset rounded-xl p-3">
                      <p className="text-[10px] uppercase tracking-wider cr-text-subtle font-semibold">Status</p>
                      <p className="mt-1 font-semibold capitalize cr-text-accent">{selected.status}</p>
                    </div>
                  </div>

                  {selected.originalValues && (
                    <div
                      className="rounded-xl border p-4 text-xs space-y-1.5"
                      style={{
                        backgroundColor: 'var(--accent-soft)',
                        borderColor: 'var(--border-accent)',
                      }}
                    >
                      <p className="text-[10px] font-bold uppercase tracking-wider cr-text-accent flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5" /> Original Before Recovery
                      </p>
                      <p className="cr-text-primary">
                        Time: <strong>{formatIntervalShort(selected.originalValues.start, selected.originalValues.end)}</strong> · Faculty:{' '}
                        <strong>{selected.originalValues.faculty}</strong> · Room:{' '}
                        <strong>{selected.originalValues.room}</strong>
                      </p>
                      {selected.changeReason && (
                        <p className="cr-text-muted pt-1 leading-relaxed">{selected.changeReason}</p>
                      )}
                    </div>
                  )}

                  {(selected.dataSource ?? 'official') === 'illustrative' ? (
                    <button
                      onClick={() => setEditing(true)}
                      className="cr-btn-secondary inline-flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-semibold cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      Edit Illustrative Demo Session
                    </button>
                  ) : (
                    <div className="cr-inset rounded-xl p-3 text-[11px] cr-text-muted flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
                      Official SY-A / SY-B sample records are protected from manual edits. Use Incident Command to trigger verified recoveries.
                    </div>
                  )}
                </>
              ) : (
                <form onSubmit={handleSaveEdit} className="space-y-4">
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider cr-text-subtle mb-1">
                      Subject
                    </label>
                    <input
                      value={editSubject}
                      onChange={(e) => setEditSubject(e.target.value)}
                      className="cr-inset w-full rounded-xl px-3 py-2 text-sm cr-text-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider cr-text-subtle mb-1">
                      Faculty (Illustrative Pool)
                    </label>
                    <select
                      value={editFaculty}
                      onChange={(e) => setEditFaculty(e.target.value)}
                      className="cr-inset w-full rounded-xl px-3 py-2 text-sm cr-text-primary"
                    >
                      {FACULTY_RESOURCES.filter((f) => f.dataSource === 'illustrative').map((f) => (
                        <option key={f.name} value={f.name}>
                          {f.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider cr-text-subtle mb-1">
                      Room / Lab (Illustrative Pool)
                    </label>
                    <select
                      value={editRoom}
                      onChange={(e) => setEditRoom(e.target.value)}
                      className="cr-inset w-full rounded-xl px-3 py-2 text-sm cr-text-primary"
                    >
                      {ROOM_RESOURCES.filter((r) => r.dataSource === 'illustrative').map((r) => (
                        <option key={r.name} value={r.name}>
                          {r.name} ({r.type})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      className="cr-btn-primary flex-1 rounded-xl py-2.5 text-xs cursor-pointer"
                    >
                      Validate & Save
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditing(false)}
                      className="cr-btn-secondary rounded-xl px-4 py-2.5 text-xs cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
