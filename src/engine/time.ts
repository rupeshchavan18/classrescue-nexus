import type { TimeInterval } from '../types/domain';

export const ACADEMIC_DAY_START = 10;
export const ACADEMIC_DAY_END = 13;

export const STANDARD_SLOTS: TimeInterval[] = [
  { start: 10, end: 11 },
  { start: 11, end: 12 },
  { start: 12, end: 13 },
];

/** Format a 24h hour integer using concise academic 12h clock (10, 11, 12, 1). */
export function formatHourShort(hour: number): string {
  const normalized = ((hour % 24) + 24) % 24;
  if (normalized === 0) return '12';
  if (normalized > 12) return String(normalized - 12);
  return String(normalized);
}

/** Format a 24h hour integer with AM/PM suffix. */
export function formatHour12(hour: number): string {
  const normalized = ((hour % 24) + 24) % 24;
  const suffix = normalized >= 12 ? 'PM' : 'AM';
  const display = normalized === 0 ? 12 : normalized > 12 ? normalized - 12 : normalized;
  return `${display}:00 ${suffix}`;
}

/** Format an interval like 10-11, 11-12, 12-1. */
export function formatIntervalShort(start: number, end: number): string {
  return `${formatHourShort(start)}-${formatHourShort(end)}`;
}

/** Format an interval like 10:00 AM - 11:00 AM. */
export function formatIntervalLong(start: number, end: number): string {
  return `${formatHour12(start)} – ${formatHour12(end)}`;
}

/** True when two half-open intervals [a.start, a.end) and [b.start, b.end) overlap. */
export function intervalsOverlap(a: TimeInterval, b: TimeInterval): boolean {
  return a.start < b.end && b.start < a.end;
}

/** True when inner interval [inner.start, inner.end] is completely inside outer [outer.start, outer.end]. */
export function intervalContains(outer: TimeInterval, inner: TimeInterval): boolean {
  return outer.start <= inner.start && inner.end <= outer.end;
}

/** Merge contiguous or overlapping intervals into minimal sorted list. */
export function mergeIntervals(intervals: TimeInterval[]): TimeInterval[] {
  if (intervals.length === 0) return [];
  const sorted = [...intervals].sort((a, b) => a.start - b.start || a.end - b.end);
  const merged: TimeInterval[] = [{ ...sorted[0] }];
  for (let i = 1; i < sorted.length; i++) {
    const prev = merged[merged.length - 1];
    const curr = sorted[i];
    if (curr.start <= prev.end) {
      prev.end = Math.max(prev.end, curr.end);
    } else {
      merged.push({ ...curr });
    }
  }
  return merged;
}

/** True when `target` is fully covered by the union of `intervals`. */
export function isCoveredByIntervals(intervals: TimeInterval[], target: TimeInterval): boolean {
  const merged = mergeIntervals(intervals);
  return merged.some((m) => intervalContains(m, target));
}

/** Normalize an academic hour token (e.g. 1 -> 13, 10 -> 10, 11 -> 11, 12 -> 12). */
export function normalizeAcademicHour(rawHour: number, meridiem?: string): number | null {
  if (Number.isNaN(rawHour) || rawHour < 1 || rawHour > 23) return null;
  if (meridiem) {
    const m = meridiem.toLowerCase();
    if (m === 'pm' && rawHour < 12) return rawHour + 12;
    if (m === 'am' && rawHour === 12) return 0;
    return rawHour;
  }
  // Academic day runs 10 AM to 1 PM (10..13)
  if (rawHour >= 1 && rawHour <= 6) {
    return rawHour + 12;
  }
  return rawHour;
}
