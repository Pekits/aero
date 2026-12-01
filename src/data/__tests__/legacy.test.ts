/**
 * @jest-environment node
 */
import { bootDatabase } from '../bootstrap';
import type { Db } from '../db';
import { LEGACY_STORAGE_KEY, parseLegacy } from '../legacy';
import { memoryStore, openTestDb, testClock } from './nodeDb';

/** A payload with the exact shape written by Aero 0.4 (plus a stray field from 0.3 builds). */
const LEGACY = {
  version: 1,
  onboarded: true,
  streakStart: 1_759_000_000_000,
  pastStreaks: [{ start: 1_750_000_000_000, end: 1_755_000_000_000 }],
  reasons: ['Estar presente con mi pareja', '  Dormir mejor  ', ''],
  entries: [
    { id: 'e1', ts: 1_759_500_000_000, intensity: 4, triggers: ['stress', 'night'], note: 'salí a caminar', outcome: 'resisted' },
    { id: 'e2', ts: 1_759_400_000_000, intensity: 2, triggers: ['boredom'], note: '', outcome: 'relapsed' },
    { id: 'e3', ts: 'ayer', intensity: 2, triggers: [], note: '', outcome: 'resisted' }, // invalid → dropped
  ],
  partner: { name: 'Dani', phone: '600000000' },
  shieldDone: true,
  reminder: { enabled: true, hour: 21, minute: 30 },
  language: 'es',
  appearance: 'dark',
  plus: true,
  lessons: { 1: { completedAt: 1_759_100_000_000, reflection: 'empezar' }, 2: { completedAt: 1_759_200_000_000, reflection: '' } },
  drafts: { 3: 'a medias' },
  gameBest: 5,
};

describe('parseLegacy', () => {
  test('keeps valid data, drops invalid records and reports what happened', () => {
    const { state, report } = parseLegacy(JSON.stringify(LEGACY), testClock());
    expect(report).toEqual({ entries: { kept: 2, dropped: 1 }, pastStreaks: { kept: 1, dropped: 0 }, reasons: 2, lessons: 2, drafts: 1 });
    expect(state.reasons).toEqual(['Estar presente con mi pareja', 'Dormir mejor']);
    expect(state.entries.map((e) => e.id)).toEqual(['e1', 'e2']);
    expect(state.appearance).toBe('dark');
    expect('plus' in state).toBe(false);
  });

  test('rejects something that is not a JSON object', () => {
    expect(() => parseLegacy('[1,2]', testClock())).toThrow();
    expect(() => parseLegacy('no es json', testClock())).toThrow();
  });
});

describe('migration of existing data', () => {
  test('imports everything, keeps a backup inside the database and removes the old copy only after verifying', async () => {
    const db = openTestDb();
    const store = memoryStore({ [LEGACY_STORAGE_KEY]: JSON.stringify(LEGACY) });
    const boot = await bootDatabase(db, store, testClock());

    expect(boot.legacy).toEqual({ status: 'migrated', report: expect.objectContaining({ entries: { kept: 2, dropped: 1 } }) });
    const s = boot.state;
    expect(s.onboarded).toBe(true);
    expect(s.streakStart).toBe(LEGACY.streakStart);
    expect(s.entries.map((e) => [e.id, e.intensity, e.outcome, e.note, e.triggers])).toEqual([
      ['e1', 4, 'resisted', 'salí a caminar', ['stress', 'night']],
      ['e2', 2, 'relapsed', '', ['boredom']],
    ]);
    expect(s.pastStreaks.map((p) => [p.start, p.end])).toEqual([[LEGACY.pastStreaks[0].start, LEGACY.pastStreaks[0].end]]);
    expect(s.reasons).toEqual(['Estar presente con mi pareja', 'Dormir mejor']);
    expect(s.partner).toEqual(LEGACY.partner);
    expect(s.reminder).toEqual(LEGACY.reminder);
    expect(s.lessons).toEqual({ 1: LEGACY.lessons[1], 2: LEGACY.lessons[2] });
    expect(s.drafts).toEqual({ 3: 'a medias' });
    expect(s.gameBest).toBe(5);

    const backup = await db.first<{ payload: string }>('SELECT payload FROM legacy_backups');
    expect(JSON.parse(backup!.payload)).toEqual(LEGACY);
    expect(store.data.has(LEGACY_STORAGE_KEY)).toBe(false);
    db.close();
  });

  test('is never repeated: a second start does not duplicate data', async () => {
    const db = openTestDb();
    const raw = JSON.stringify(LEGACY);
    await bootDatabase(db, memoryStore({ [LEGACY_STORAGE_KEY]: raw }), testClock());
    // Simulate the old copy still being there (e.g. its removal failed last time).
    const again = await bootDatabase(db, memoryStore({ [LEGACY_STORAGE_KEY]: raw }), testClock());
    expect(again.legacy.status).toBe('already');
    expect(again.state.entries).toHaveLength(2);
    expect((await db.first<{ n: number }>('SELECT count(*) AS n FROM legacy_backups'))?.n).toBe(1);
    db.close();
  });

  test('if the import fails halfway, nothing is written and the old data is kept', async () => {
    const real = openTestDb();
    let inserts = 0;
    const flaky: Db = {
      ...real,
      run: async (sql, params) => {
        if (sql.includes('INSERT INTO journal_entries') && ++inserts === 2) throw new Error('fallo simulado del disco');
        return real.run(sql, params);
      },
    };
    const store = memoryStore({ [LEGACY_STORAGE_KEY]: JSON.stringify(LEGACY) });
    await expect(bootDatabase(flaky, store, testClock())).rejects.toThrow('fallo simulado del disco');

    expect(store.data.has(LEGACY_STORAGE_KEY)).toBe(true);
    for (const table of ['settings', 'journal_entries', 'streaks', 'reasons', 'lesson_progress', 'legacy_backups']) {
      expect((await real.first<{ n: number }>(`SELECT count(*) AS n FROM ${table}`))?.n).toBe(0);
    }
    // A later start with a healthy database completes the migration.
    const boot = await bootDatabase(real, store, testClock());
    expect(boot.legacy.status).toBe('migrated');
    expect(boot.state.entries).toHaveLength(2);
    real.close();
  });

  test('a new install with no previous data starts empty', async () => {
    const db = openTestDb();
    const boot = await bootDatabase(db, memoryStore(), testClock());
    expect(boot.legacy).toEqual({ status: 'none' });
    expect(boot.state.onboarded).toBe(false);
    expect(boot.state.entries).toEqual([]);
    db.close();
  });
});
