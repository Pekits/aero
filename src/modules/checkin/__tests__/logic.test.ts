/**
 * @jest-environment node
 */
import { type CheckIn, type CheckInData, dayKey, hintFor, KEEP_DAYS, lastDays, saveCheckIn, summary, todayCheckIn } from '../logic';

const at = (y: number, m: number, d: number, h = 10) => new Date(y, m - 1, d, h).getTime();
const ci = (ts: number, extra: Partial<CheckIn> = {}): CheckIn => ({ ts, mood: 3, stress: 3, urge: 2, used: false, ...extra });
const empty: CheckInData = { days: {} };

describe('daily check-in', () => {
  test('one check-in per calendar day; saving again the same day replaces it', () => {
    let d = saveCheckIn(empty, ci(at(2026, 12, 4, 8), { mood: 2 }));
    d = saveCheckIn(d, ci(at(2026, 12, 4, 22), { mood: 4 }));
    expect(Object.keys(d.days)).toEqual(['2026-12-04']);
    expect(todayCheckIn(d, at(2026, 12, 4, 23))?.mood).toBe(4);
    expect(todayCheckIn(d, at(2026, 12, 5))).toBeNull();
  });

  test('keeps only the most recent days', () => {
    let d = empty;
    for (let i = 0; i < KEEP_DAYS + 5; i++) d = saveCheckIn(d, ci(at(2025, 1, 1) + i * 86_400_000));
    const keys = Object.keys(d.days).sort();
    expect(keys).toHaveLength(KEEP_DAYS);
    expect(keys[0]).toBe(dayKey(at(2025, 1, 1) + 5 * 86_400_000));
  });

  test('last days and the weekly summary skip days without a check-in', () => {
    let d = saveCheckIn(empty, ci(at(2026, 12, 1), { mood: 2, stress: 4, urge: 5, used: true }));
    d = saveCheckIn(d, ci(at(2026, 12, 3), { mood: 4, stress: 2, urge: 1 }));
    const days = lastDays(d, 7, at(2026, 12, 4));
    expect(days.map((x) => x.key)).toEqual(['2026-11-28', '2026-11-29', '2026-11-30', '2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04']);
    expect(days.filter((x) => x.checkIn).length).toBe(2);
    expect(summary(d, 7, at(2026, 12, 4))).toEqual({ count: 2, mood: 3, stress: 3, urge: 3, usedDays: 1 });
    expect(summary(empty)).toBeNull();
  });

  test('hint prioritises a strong urge, then stress, then low mood', () => {
    expect(hintFor(ci(0, { urge: 4, stress: 5 }))).toBe('hintUrge');
    expect(hintFor(ci(0, { stress: 4 }))).toBe('hintStress');
    expect(hintFor(ci(0, { mood: 1 }))).toBe('hintLow');
    expect(hintFor(ci(0))).toBe('hintGood');
  });
});
