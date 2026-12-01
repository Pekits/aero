import type { AppData, Trigger, UrgeEntry } from './types';

export const DAY_MS = 24 * 60 * 60 * 1000;

/** Milestones in days, in ascending order. Keys match `milestones.d<N>` in the dictionaries. */
export const MILESTONE_DAYS = [1, 3, 7, 14, 30, 60, 90, 180, 365] as const;
export type MilestoneDays = (typeof MILESTONE_DAYS)[number];

export interface Duration {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

export function splitDuration(ms: number): Duration {
  const safe = Math.max(0, Math.floor(ms / 1000));
  return {
    days: Math.floor(safe / 86400),
    hours: Math.floor((safe % 86400) / 3600),
    minutes: Math.floor((safe % 3600) / 60),
    seconds: safe % 60,
  };
}

export function currentStreakMs(data: Pick<AppData, 'streakStart'>, now: number): number {
  return Math.max(0, now - Date.parse(data.streakStart));
}

export function bestStreakMs(data: Pick<AppData, 'streakStart' | 'bestStreakMs'>, now: number): number {
  return Math.max(data.bestStreakMs, currentStreakMs(data, now));
}

/**
 * The next milestone still ahead of the current streak, and how far along the
 * way from the previous milestone the streak is (0–1). `null` once every
 * milestone is passed.
 */
export function nextMilestone(
  streakMs: number,
): { days: MilestoneDays; progress: number } | null {
  let previousMs = 0;
  for (const days of MILESTONE_DAYS) {
    const targetMs = days * DAY_MS;
    if (streakMs < targetMs) {
      return { days, progress: (streakMs - previousMs) / (targetMs - previousMs) };
    }
    previousMs = targetMs;
  }
  return null;
}

/** Milestones reached by the best streak ever, so achievements are not lost after a relapse. */
export function unlockedMilestones(bestMs: number): MilestoneDays[] {
  return MILESTONE_DAYS.filter((days) => bestMs >= days * DAY_MS);
}

export function triggerCounts(data: Pick<AppData, 'urges' | 'relapses'>): [Trigger, number][] {
  const counts = new Map<Trigger, number>();
  // A relapse logged from the journal is also stored as a Relapse with the same
  // triggers; count those only once via the urge entry.
  const items: { triggers: Trigger[] }[] = [
    ...data.urges,
    ...data.relapses.filter((r) => !data.urges.some((u) => u.id === r.id)),
  ];
  for (const item of items) {
    for (const t of item.triggers) counts.set(t, (counts.get(t) ?? 0) + 1);
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1]);
}

export type HourBucket = 'morning' | 'afternoon' | 'evening' | 'lateNight';

export function hourBucket(date: Date): HourBucket {
  const h = date.getHours();
  if (h < 6) return 'lateNight';
  if (h < 12) return 'morning';
  if (h < 18) return 'afternoon';
  return 'evening';
}

export function hourBucketCounts(urges: UrgeEntry[]): Record<HourBucket, number> {
  const counts: Record<HourBucket, number> = { morning: 0, afternoon: 0, evening: 0, lateNight: 0 };
  for (const u of urges) counts[hourBucket(new Date(u.date))]++;
  return counts;
}

export function resistedCount(urges: UrgeEntry[]): number {
  return urges.filter((u) => u.outcome === 'resisted').length;
}

/** Share of logged urges that were overcome, 0–1, or null with nothing logged. */
export function successRate(urges: UrgeEntry[]): number | null {
  if (urges.length === 0) return null;
  return resistedCount(urges) / urges.length;
}

export function isSameLocalDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
  );
}
