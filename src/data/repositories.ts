import type { Db } from './db';
import {
  type AppState,
  type Entry,
  initialState,
  type LessonProgress,
  type Op,
  type PastStreak,
  SETTING_KEYS,
  type SettingKey,
  type Settings,
  TRIGGERS,
  type TriggerKey,
} from './types';

export type Clock = { now: () => number; newId: () => string };

type EntryRow = { id: string; occurred_at: number; intensity: number; triggers: string; note: string; outcome: 'resisted' | 'relapsed' };
type StreakRow = { id: string; started_at: number; ended_at: number };
type ReasonRow = { id: string; text: string; position: number };
type LessonRow = { day: number; completed_at: number | null; reflection: string };

const parseTriggers = (json: string): TriggerKey[] => {
  try {
    const v = JSON.parse(json);
    return Array.isArray(v) ? v.filter((x): x is TriggerKey => (TRIGGERS as readonly string[]).includes(x)) : [];
  } catch {
    return [];
  }
};

export function createRepositories(db: Db, clock: Clock) {
  const settings = {
    async getAll(): Promise<Partial<Settings>> {
      const rows = await db.all<{ key: string; value: string }>('SELECT key, value FROM settings');
      const out: Partial<Record<SettingKey, unknown>> = {};
      for (const r of rows) {
        if (!(SETTING_KEYS as string[]).includes(r.key)) continue;
        try {
          out[r.key as SettingKey] = JSON.parse(r.value);
        } catch {
          // Ignore a corrupt value; the default is used instead.
        }
      }
      return out as Partial<Settings>;
    },
    async set<K extends SettingKey>(key: K, value: Settings[K]) {
      await db.run(
        `INSERT INTO settings (key, value, updated_at) VALUES (?, ?, ?)
         ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`,
        [key, JSON.stringify(value), clock.now()],
      );
    },
    /** Internal markers (e.g. migration state) that are not part of the user's settings. */
    async getMarker(key: string): Promise<string | null> {
      const row = await db.first<{ value: string }>('SELECT value FROM settings WHERE key = ?', [`_${key}`]);
      return row ? (JSON.parse(row.value) as string) : null;
    },
    async setMarker(key: string, value: string) {
      await db.run(
        `INSERT INTO settings (key, value, updated_at) VALUES (?, ?, ?)
         ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`,
        [`_${key}`, JSON.stringify(value), clock.now()],
      );
    },
  };

  const entries = {
    async list(): Promise<Entry[]> {
      const rows = await db.all<EntryRow>(
        'SELECT id, occurred_at, intensity, triggers, note, outcome FROM journal_entries WHERE deleted_at IS NULL ORDER BY occurred_at DESC',
      );
      return rows.map((r) => ({ id: r.id, ts: r.occurred_at, intensity: r.intensity, triggers: parseTriggers(r.triggers), note: r.note, outcome: r.outcome }));
    },
    async add(e: Entry) {
      const now = clock.now();
      await db.run(
        `INSERT INTO journal_entries (id, occurred_at, intensity, triggers, note, outcome, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [e.id, e.ts, e.intensity, JSON.stringify(e.triggers), e.note, e.outcome, now, now],
      );
    },
    async remove(id: string) {
      const now = clock.now();
      await db.run('UPDATE journal_entries SET deleted_at = ?, updated_at = ? WHERE id = ? AND deleted_at IS NULL', [now, now, id]);
    },
  };

  const streaks = {
    async list(): Promise<Required<PastStreak>[]> {
      const rows = await db.all<StreakRow>('SELECT id, started_at, ended_at FROM streaks WHERE deleted_at IS NULL ORDER BY started_at ASC');
      return rows.map((r) => ({ id: r.id, start: r.started_at, end: r.ended_at }));
    },
    async add(s: Required<PastStreak>) {
      const now = clock.now();
      await db.run('INSERT INTO streaks (id, started_at, ended_at, created_at, updated_at) VALUES (?, ?, ?, ?, ?)', [s.id, s.start, s.end, now, now]);
    },
  };

  const reasons = {
    async list(): Promise<string[]> {
      const rows = await db.all<ReasonRow>('SELECT id, text, position FROM reasons WHERE deleted_at IS NULL ORDER BY position ASC');
      return rows.map((r) => r.text);
    },
    /**
     * Makes the active list equal to `texts`, keeping the rows that still exist (so their ids
     * survive for sync), soft-deleting removed ones and inserting new ones.
     */
    async set(texts: string[]) {
      const now = clock.now();
      const active = await db.all<ReasonRow>('SELECT id, text, position FROM reasons WHERE deleted_at IS NULL ORDER BY position ASC');
      const unused = [...active];
      for (let i = 0; i < texts.length; i++) {
        const idx = unused.findIndex((r) => r.text === texts[i]);
        if (idx >= 0) {
          const row = unused.splice(idx, 1)[0];
          if (row.position !== i) await db.run('UPDATE reasons SET position = ?, updated_at = ? WHERE id = ?', [i, now, row.id]);
        } else {
          await db.run('INSERT INTO reasons (id, text, position, created_at, updated_at) VALUES (?, ?, ?, ?, ?)', [clock.newId(), texts[i], i, now, now]);
        }
      }
      for (const r of unused) await db.run('UPDATE reasons SET deleted_at = ?, updated_at = ? WHERE id = ?', [now, now, r.id]);
    },
  };

  const lessons = {
    async list(): Promise<{ lessons: Record<number, LessonProgress>; drafts: Record<number, string> }> {
      const rows = await db.all<LessonRow>('SELECT day, completed_at, reflection FROM lesson_progress WHERE deleted_at IS NULL ORDER BY day');
      const out = { lessons: {} as Record<number, LessonProgress>, drafts: {} as Record<number, string> };
      for (const r of rows) {
        if (r.completed_at !== null) out.lessons[r.day] = { completedAt: r.completed_at, reflection: r.reflection };
        else if (r.reflection) out.drafts[r.day] = r.reflection;
      }
      return out;
    },
    async saveReflection(day: number, text: string) {
      const now = clock.now();
      await db.run(
        `INSERT INTO lesson_progress (day, completed_at, reflection, created_at, updated_at) VALUES (?, NULL, ?, ?, ?)
         ON CONFLICT(day) DO UPDATE SET reflection = excluded.reflection, updated_at = excluded.updated_at, deleted_at = NULL`,
        [day, text, now, now],
      );
    },
    async complete(day: number, completedAt: number, reflection: string) {
      const now = clock.now();
      await db.run(
        `INSERT INTO lesson_progress (day, completed_at, reflection, created_at, updated_at) VALUES (?, ?, ?, ?, ?)
         ON CONFLICT(day) DO UPDATE SET
           completed_at = COALESCE(lesson_progress.completed_at, excluded.completed_at),
           reflection = excluded.reflection, updated_at = excluded.updated_at, deleted_at = NULL`,
        [day, completedAt, reflection, now, now],
      );
    },
  };

  const modules = {
    async getAll(): Promise<Record<string, unknown>> {
      const rows = await db.all<{ module: string; value: string }>('SELECT module, value FROM module_data WHERE deleted_at IS NULL');
      const out: Record<string, unknown> = {};
      for (const r of rows) {
        try {
          out[r.module] = JSON.parse(r.value);
        } catch {
          // A corrupt value is ignored; the module falls back to its defaults.
        }
      }
      return out;
    },
    async set(module: string, value: unknown) {
      const now = clock.now();
      await db.run(
        `INSERT INTO module_data (module, value, created_at, updated_at) VALUES (?, ?, ?, ?)
         ON CONFLICT(module) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at, deleted_at = NULL`,
        [module, JSON.stringify(value ?? null), now, now],
      );
    },
  };

  /** Reads everything the UI needs. Missing settings fall back to defaults. */
  async function loadState(): Promise<AppState> {
    const base = initialState(clock.now());
    const [s, e, st, r, l, md] = await Promise.all([
      settings.getAll(),
      entries.list(),
      streaks.list(),
      reasons.list(),
      lessons.list(),
      modules.getAll(),
    ]);
    return {
      ...base,
      ...s,
      reminder: { ...base.reminder, ...(s.reminder ?? {}) },
      entries: e,
      pastStreaks: st,
      reasons: r,
      lessons: l.lessons,
      drafts: l.drafts,
      modules: md,
    };
  }

  /** Permanently deletes all user data on this device (Settings › Delete all data). */
  async function wipe() {
    await db.transaction(async () => {
      for (const table of ['settings', 'journal_entries', 'streaks', 'reasons', 'lesson_progress', 'module_data', 'legacy_backups']) {
        await db.run(`DELETE FROM ${table}`);
      }
    });
  }

  async function apply(op: Op) {
    switch (op.t) {
      case 'setting':
        return settings.set(op.key, op.value as never);
      case 'entry.add':
        return entries.add(op.entry);
      case 'entry.delete':
        return entries.remove(op.id);
      case 'streak.add':
        return streaks.add(op.streak);
      case 'reasons.set':
        return reasons.set(op.reasons);
      case 'lesson.reflection':
        return lessons.saveReflection(op.day, op.text);
      case 'lesson.complete':
        return lessons.complete(op.day, op.completedAt, op.reflection);
      case 'module.set':
        return modules.set(op.module, op.value);
      case 'reset':
        return wipe();
    }
  }

  /** Applies a batch of changes atomically. */
  async function applyAll(ops: Op[]) {
    if (ops.length === 1 && ops[0].t === 'reset') return wipe();
    await db.transaction(async () => {
      for (const op of ops) {
        if (op.t === 'reset') throw new Error('reset must be applied on its own');
        await apply(op);
      }
    });
  }

  return { settings, entries, streaks, reasons, lessons, modules, loadState, applyAll, wipe };
}

export type Repositories = ReturnType<typeof createRepositories>;
