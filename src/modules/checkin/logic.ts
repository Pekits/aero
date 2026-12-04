/** Pure logic of the daily check-in, kept free of React so it can be unit-tested. */

export type Scale = 1 | 2 | 3 | 4 | 5;
export type CheckIn = { ts: number; mood: Scale; stress: Scale; urge: Scale; used: boolean };
export type CheckInData = { days: Record<string, CheckIn> };

/** How many days of check-ins are kept (older ones are dropped on save). */
export const KEEP_DAYS = 400;

/** Local calendar day, e.g. `2026-12-04`. */
export function dayKey(ts: number) {
  const d = new Date(ts);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function saveCheckIn(data: CheckInData, c: CheckIn): CheckInData {
  const days = { ...data.days, [dayKey(c.ts)]: c };
  const keys = Object.keys(days).sort();
  for (const k of keys.slice(0, Math.max(0, keys.length - KEEP_DAYS))) delete days[k];
  return { ...data, days };
}

export function todayCheckIn(data: CheckInData, now = Date.now()) {
  return data.days[dayKey(now)] ?? null;
}

/** The last `n` calendar days (oldest first), with the check-in of each day or null. */
export function lastDays(data: CheckInData, n: number, now = Date.now()) {
  const out: { key: string; checkIn: CheckIn | null }[] = [];
  const base = new Date(now);
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() - i, 12);
    const key = dayKey(d.getTime());
    out.push({ key, checkIn: data.days[key] ?? null });
  }
  return out;
}

/** Averages over the check-ins of the last `n` days; null when there are none. */
export function summary(data: CheckInData, n = 7, now = Date.now()) {
  const list = lastDays(data, n, now)
    .map((d) => d.checkIn)
    .filter((c): c is CheckIn => c !== null);
  if (list.length === 0) return null;
  const avg = (k: 'mood' | 'stress' | 'urge') => Math.round((list.reduce((a, c) => a + c[k], 0) / list.length) * 10) / 10;
  return { count: list.length, mood: avg('mood'), stress: avg('stress'), urge: avg('urge'), usedDays: list.filter((c) => c.used).length };
}

/**
 * A gentle, rule-based hint from today's answers. Returns a key of the module strings or null.
 * High stress or a strong urge points to the tools that help most in that state.
 */
export function hintFor(c: CheckIn): 'hintUrge' | 'hintStress' | 'hintLow' | 'hintGood' {
  if (c.urge >= 4) return 'hintUrge';
  if (c.stress >= 4) return 'hintStress';
  if (c.mood <= 2) return 'hintLow';
  return 'hintGood';
}
