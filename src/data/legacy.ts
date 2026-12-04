import type { Db } from './db';
import type { Clock, Repositories } from './repositories';
import { type AppState, type Entry, initialState, type LessonProgress, type PastStreak, SETTING_KEYS, type Settings, TRIGGERS, type TriggerKey } from './types';

/** Key used by Aero ≤ 0.4 to store everything as one JSON document. */
export const LEGACY_STORAGE_KEY = 'aero:state:v1';
const MIGRATED_MARKER = 'legacy_migrated_at';

export type LegacyReport = {
  entries: { kept: number; dropped: number };
  pastStreaks: { kept: number; dropped: number };
  reasons: number;
  lessons: number;
  drafts: number;
};

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const isStr = (v: unknown): v is string => typeof v === 'string';
const dayKeys = (o: Record<string, unknown>) =>
  Object.keys(o)
    .map(Number)
    .filter((d) => Number.isInteger(d) && d >= 1 && d <= 30);

/**
 * Validates and normalises the legacy JSON. Unknown fields are ignored, invalid records are
 * dropped (and counted in the report), missing settings take their defaults. Throws only if the
 * payload is not a JSON object at all.
 */
export function parseLegacy(raw: string, clock: Clock): { state: AppState; report: LegacyReport } {
  const data: unknown = JSON.parse(raw);
  if (!isObj(data)) throw new Error('Los datos anteriores no tienen un formato válido.');
  const base = initialState(clock.now());
  const report: LegacyReport = { entries: { kept: 0, dropped: 0 }, pastStreaks: { kept: 0, dropped: 0 }, reasons: 0, lessons: 0, drafts: 0 };

  const entries: Entry[] = [];
  const seen = new Set<string>();
  for (const e of Array.isArray(data.entries) ? data.entries : []) {
    const ok =
      isObj(e) && isNum(e.ts) && isNum(e.intensity) && e.intensity >= 1 && e.intensity <= 5 && (e.outcome === 'resisted' || e.outcome === 'relapsed');
    if (!ok) {
      report.entries.dropped++;
      continue;
    }
    let id = isStr(e.id) && e.id ? e.id : clock.newId();
    if (seen.has(id)) id = clock.newId();
    seen.add(id);
    entries.push({
      id,
      ts: e.ts as number,
      intensity: Math.round(e.intensity as number),
      triggers: (Array.isArray(e.triggers) ? e.triggers : []).filter((x): x is TriggerKey => (TRIGGERS as readonly string[]).includes(x as string)),
      note: isStr(e.note) ? e.note : '',
      outcome: e.outcome as Entry['outcome'],
    });
  }
  report.entries.kept = entries.length;

  const pastStreaks: Required<PastStreak>[] = [];
  for (const s of Array.isArray(data.pastStreaks) ? data.pastStreaks : []) {
    if (isObj(s) && isNum(s.start) && isNum(s.end) && s.start <= s.end) {
      pastStreaks.push({ id: isStr(s.id) && s.id ? s.id : clock.newId(), start: s.start, end: s.end });
    } else report.pastStreaks.dropped++;
  }
  report.pastStreaks.kept = pastStreaks.length;

  const reasons = (Array.isArray(data.reasons) ? data.reasons : []).filter(isStr).map((r) => r.trim()).filter(Boolean);
  report.reasons = reasons.length;

  const lessons: Record<number, LessonProgress> = {};
  if (isObj(data.lessons)) {
    for (const d of dayKeys(data.lessons)) {
      const l = data.lessons[d];
      if (isObj(l) && isNum(l.completedAt)) lessons[d] = { completedAt: l.completedAt, reflection: isStr(l.reflection) ? l.reflection : '' };
    }
  }
  report.lessons = Object.keys(lessons).length;

  const drafts: Record<number, string> = {};
  if (isObj(data.drafts)) {
    for (const d of dayKeys(data.drafts)) {
      const v = data.drafts[d];
      if (isStr(v) && v && !lessons[d]) drafts[d] = v;
    }
  }
  report.drafts = Object.keys(drafts).length;

  const partner = isObj(data.partner) && isStr(data.partner.name) ? { name: data.partner.name, phone: isStr(data.partner.phone) ? data.partner.phone : '' } : null;
  const reminder = isObj(data.reminder)
    ? {
        enabled: data.reminder.enabled === true,
        hour: isNum(data.reminder.hour) ? data.reminder.hour : base.reminder.hour,
        minute: isNum(data.reminder.minute) ? data.reminder.minute : base.reminder.minute,
      }
    : base.reminder;

  const state: AppState = {
    ...base,
    onboarded: data.onboarded === true,
    streakStart: isNum(data.streakStart) ? data.streakStart : base.streakStart,
    pastStreaks,
    reasons,
    entries: entries.sort((a, b) => b.ts - a.ts),
    partner,
    shieldDone: data.shieldDone === true,
    reminder,
    language: data.language === 'es' || data.language === 'en' ? data.language : 'system',
    appearance: data.appearance === 'light' || data.appearance === 'dark' ? data.appearance : 'system',
    lessons,
    drafts,
    gameBest: isNum(data.gameBest) ? data.gameBest : 0,
    // Only present in the JSON fallback written by this version; ≤ 0.4 never had it.
    modules: isObj(data.modules) ? data.modules : {},
  };
  return { state, report };
}

/** Lists differences between what should have been stored and what was read back. */
export function diffStates(expected: AppState, actual: AppState): string[] {
  const problems: string[] = [];
  const ids = (es: Entry[]) => es.map((e) => `${e.id}|${e.ts}|${e.intensity}|${e.outcome}|${e.note}|${e.triggers.join(',')}`).sort().join('\n');
  if (ids(expected.entries) !== ids(actual.entries)) problems.push(`entries: ${expected.entries.length} esperados, ${actual.entries.length} leídos`);
  const streaks = (s: PastStreak[]) => s.map((x) => `${x.start}-${x.end}`).sort().join(',');
  if (streaks(expected.pastStreaks) !== streaks(actual.pastStreaks)) problems.push('pastStreaks');
  if (JSON.stringify(expected.reasons) !== JSON.stringify(actual.reasons)) problems.push('reasons');
  if (JSON.stringify(expected.lessons) !== JSON.stringify(actual.lessons)) problems.push('lessons');
  if (JSON.stringify(expected.drafts) !== JSON.stringify(actual.drafts)) problems.push('drafts');
  if (JSON.stringify(expected.modules) !== JSON.stringify(actual.modules)) problems.push('modules');
  for (const k of SETTING_KEYS) {
    if (JSON.stringify(expected[k]) !== JSON.stringify(actual[k])) problems.push(`setting:${k}`);
  }
  return problems;
}

export type LegacyMigrationResult =
  | { status: 'none' }
  | { status: 'already'; migratedAt: string }
  | { status: 'migrated'; report: LegacyReport };

/**
 * Imports the legacy JSON into the database in a single transaction:
 *   1. validate, 2. store a backup copy of the raw payload, 3. insert everything,
 *   4. read it back and verify. Any problem rolls everything back and throws, so the caller
 *   keeps the legacy data untouched. Idempotent: a completed migration is never repeated.
 */
export async function migrateLegacy(db: Db, repos: Repositories, raw: string | null, clock: Clock): Promise<LegacyMigrationResult> {
  const migratedAt = await repos.settings.getMarker(MIGRATED_MARKER);
  if (migratedAt) return { status: 'already', migratedAt };
  if (!raw) return { status: 'none' };

  const { state, report } = parseLegacy(raw, clock);

  await db.transaction(async () => {
    await db.run('INSERT INTO legacy_backups (id, source, payload, created_at) VALUES (?, ?, ?, ?)', [clock.newId(), `storage:${LEGACY_STORAGE_KEY}`, raw, clock.now()]);
    for (const key of SETTING_KEYS) await repos.settings.set(key, state[key] as Settings[typeof key]);
    for (const e of state.entries) await repos.entries.add(e);
    for (const s of state.pastStreaks) await repos.streaks.add(s as Required<PastStreak>);
    await repos.reasons.set(state.reasons);
    for (const [day, l] of Object.entries(state.lessons)) await repos.lessons.complete(Number(day), l.completedAt, l.reflection);
    for (const [day, text] of Object.entries(state.drafts)) await repos.lessons.saveReflection(Number(day), text);
    for (const [id, value] of Object.entries(state.modules)) await repos.modules.set(id, value);

    const problems = diffStates(state, await repos.loadState());
    if (problems.length) throw new Error(`La verificación de la migración falló: ${problems.join('; ')}`);
    await repos.settings.setMarker(MIGRATED_MARKER, new Date(clock.now()).toISOString());
  });
  return { status: 'migrated', report };
}
