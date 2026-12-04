import type { AppState, Entry, TriggerKey } from '../store';

export const DAY = 86_400_000;

export const MILESTONES = [
  { days: 1, key: 'd1' },
  { days: 3, key: 'd3' },
  { days: 7, key: 'd7' },
  { days: 14, key: 'd14' },
  { days: 30, key: 'd30' },
  { days: 60, key: 'd60' },
  { days: 90, key: 'd90' },
  { days: 180, key: 'd180' },
  { days: 365, key: 'd365' },
] as const;

export function splitDuration(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return { days: Math.floor(s / 86400), hours: Math.floor((s % 86400) / 3600), minutes: Math.floor((s % 3600) / 60), seconds: s % 60 };
}

export function milestoneProgress(elapsedMs: number) {
  const days = elapsedMs / DAY;
  const idx = MILESTONES.findIndex((m) => m.days > days);
  if (idx === -1) return { next: null, prev: MILESTONES[MILESTONES.length - 1], progress: 1, leftMs: 0 };
  const next = MILESTONES[idx];
  const prevDays = idx === 0 ? 0 : MILESTONES[idx - 1].days;
  const progress = (days - prevDays) / (next.days - prevDays);
  return { next, prev: idx === 0 ? null : MILESTONES[idx - 1], progress: Math.min(1, Math.max(0, progress)), leftMs: next.days * DAY - elapsedMs };
}

export function bestStreakMs(state: AppState, now = Date.now()) {
  const current = now - state.streakStart;
  return Math.max(current, ...state.pastStreaks.map((p) => p.end - p.start));
}

export function startOfDay(ts: number) {
  const d = new Date(ts);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

export type HourBucket = 'morning' | 'afternoon' | 'evening' | 'lateNight';
export function hourBucket(ts: number): HourBucket {
  const h = new Date(ts).getHours();
  if (h >= 6 && h < 12) return 'morning';
  if (h >= 12 && h < 18) return 'afternoon';
  if (h >= 18) return 'evening';
  return 'lateNight';
}

export function computeStats(entries: Entry[]) {
  const resisted = entries.filter((e) => e.outcome === 'resisted').length;
  const relapsed = entries.length - resisted;
  const triggerCounts = new Map<TriggerKey, number>();
  const buckets: Record<HourBucket, number> = { morning: 0, afternoon: 0, evening: 0, lateNight: 0 };
  for (const e of entries) {
    for (const t of e.triggers) triggerCounts.set(t, (triggerCounts.get(t) ?? 0) + 1);
    buckets[hourBucket(e.ts)]++;
  }
  const topTriggers = [...triggerCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
  const successRate = entries.length ? Math.round((resisted / entries.length) * 100) : null;
  const topBucket = (Object.entries(buckets) as [HourBucket, number][]).sort((a, b) => b[1] - a[1])[0];
  return { resisted, relapsed, topTriggers, buckets, successRate, topBucket: topBucket[1] > 0 ? topBucket[0] : null };
}

export function lastNDays(entries: Entry[], n: number, now = Date.now()) {
  const today = startOfDay(now);
  return Array.from({ length: n }, (_, i) => {
    const day = today - (n - 1 - i) * DAY;
    const inDay = entries.filter((e) => e.ts >= day && e.ts < day + DAY);
    return { day, resisted: inDay.filter((e) => e.outcome === 'resisted').length, relapsed: inDay.filter((e) => e.outcome === 'relapsed').length };
  });
}

export function greetingKey(now = new Date()) {
  const h = now.getHours();
  if (h >= 5 && h < 12) return 'morning';
  if (h >= 12 && h < 20) return 'afternoon';
  if (h >= 20) return 'evening';
  return 'night';
}

/** Days without porn across all streaks, past and current. A relapse never takes these away. */
export function totalCalmDays(state: Pick<AppState, 'pastStreaks' | 'streakStart'>, now = Date.now()) {
  const past = state.pastStreaks.reduce((a, p) => a + Math.max(0, p.end - p.start), 0);
  return Math.floor((past + Math.max(0, now - state.streakStart)) / DAY);
}
