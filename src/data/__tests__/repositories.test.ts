/**
 * @jest-environment node
 */
import { createRepositories } from '../repositories';
import { migrate } from '../schema';
import type { Entry } from '../types';
import { openTestDb, testClock } from './nodeDb';

async function setup() {
  const db = openTestDb();
  await migrate(db);
  const clock = testClock();
  return { db, clock, repos: createRepositories(db, clock) };
}

const entry = (id: string, ts: number, extra: Partial<Entry> = {}): Entry => ({ id, ts, intensity: 3, triggers: ['stress'], note: '', outcome: 'resisted', ...extra });

describe('journal entries', () => {
  test('are listed newest first and deletion is a soft delete', async () => {
    const { db, repos } = await setup();
    await repos.entries.add(entry('a', 100));
    await repos.entries.add(entry('b', 300, { outcome: 'relapsed', note: 'nota', triggers: ['night', 'alone'] }));
    await repos.entries.add(entry('c', 200));
    expect((await repos.entries.list()).map((e) => e.id)).toEqual(['b', 'c', 'a']);
    expect((await repos.entries.list())[0]).toEqual(entry('b', 300, { outcome: 'relapsed', note: 'nota', triggers: ['night', 'alone'] }));

    await repos.entries.remove('c');
    expect((await repos.entries.list()).map((e) => e.id)).toEqual(['b', 'a']);
    const row = await db.first<{ deleted_at: number | null }>("SELECT deleted_at FROM journal_entries WHERE id = 'c'");
    expect(row?.deleted_at).not.toBeNull(); // kept as a tombstone for sync
    db.close();
  });

  test('unknown trigger values are ignored when reading', async () => {
    const { db, repos } = await setup();
    await db.run(
      "INSERT INTO journal_entries (id, occurred_at, intensity, triggers, outcome, created_at, updated_at) VALUES ('x', 1, 2, '[\"stress\",\"hackeado\"]', 'resisted', 1, 1)",
    );
    expect((await repos.entries.list())[0].triggers).toEqual(['stress']);
    db.close();
  });
});

describe('reasons', () => {
  test('keep their ids when reordered, soft-delete removed ones and add new ones', async () => {
    const { db, repos } = await setup();
    await repos.reasons.set(['A', 'B', 'C']);
    const before = await db.all<{ id: string; text: string }>('SELECT id, text FROM reasons ORDER BY position');
    await repos.reasons.set(['C', 'A', 'D']);
    expect(await repos.reasons.list()).toEqual(['C', 'A', 'D']);
    const after = await db.all<{ id: string; text: string; deleted_at: number | null }>('SELECT id, text, deleted_at FROM reasons');
    const idOf = (rows: { id: string; text: string }[], t: string) => rows.find((r) => r.text === t)?.id;
    expect(idOf(after, 'A')).toBe(idOf(before, 'A'));
    expect(idOf(after, 'C')).toBe(idOf(before, 'C'));
    expect(after.find((r) => r.text === 'B')?.deleted_at).not.toBeNull();
    db.close();
  });
});

describe('lesson progress', () => {
  test('a draft becomes a completed lesson and completion date never moves', async () => {
    const { db, repos } = await setup();
    await repos.lessons.saveReflection(3, 'borrador');
    expect(await repos.lessons.list()).toEqual({ lessons: {}, drafts: { 3: 'borrador' } });

    await repos.lessons.complete(3, 5000, 'final');
    expect(await repos.lessons.list()).toEqual({ lessons: { 3: { completedAt: 5000, reflection: 'final' } }, drafts: {} });

    await repos.lessons.complete(3, 9999, 'editada');
    await repos.lessons.saveReflection(3, 'editada otra vez');
    expect((await repos.lessons.list()).lessons[3]).toEqual({ completedAt: 5000, reflection: 'editada otra vez' });
    db.close();
  });
});

describe('settings and state', () => {
  test('settings round-trip as JSON and missing ones use defaults', async () => {
    const { db, repos } = await setup();
    await repos.settings.set('partner', { name: 'Dani', phone: '+56 9 1234 5678' });
    await repos.settings.set('reminder', { enabled: true, hour: 22, minute: 15 });
    const s = await repos.loadState();
    expect(s.partner).toEqual({ name: 'Dani', phone: '+56 9 1234 5678' });
    expect(s.reminder).toEqual({ enabled: true, hour: 22, minute: 15 });
    expect(s.appearance).toBe('system');
    expect(s.onboarded).toBe(false);
    db.close();
  });

  test('a batch of changes is atomic: if one fails, none is saved', async () => {
    const { db, repos } = await setup();
    await expect(
      repos.applyAll([
        { t: 'setting', key: 'streakStart', value: 42 },
        { t: 'entry.add', entry: entry('ok', 1) },
        { t: 'entry.add', entry: entry('bad', 2, { intensity: 9 }) },
      ]),
    ).rejects.toThrow();
    const s = await repos.loadState();
    expect(s.entries).toEqual([]);
    expect(s.streakStart).not.toBe(42);
    db.close();
  });

  test('a relapse batch moves the streak to history and logs the entry', async () => {
    const { db, repos } = await setup();
    await repos.applyAll([{ t: 'setting', key: 'streakStart', value: 1000 }]);
    await repos.applyAll([
      { t: 'streak.add', streak: { id: 's1', start: 1000, end: 9000 } },
      { t: 'setting', key: 'streakStart', value: 9000 },
      { t: 'entry.add', entry: entry('r1', 9000, { outcome: 'relapsed' }) },
    ]);
    const s = await repos.loadState();
    expect(s.streakStart).toBe(9000);
    expect(s.pastStreaks).toEqual([{ id: 's1', start: 1000, end: 9000 }]);
    expect(s.entries.map((e) => e.outcome)).toEqual(['relapsed']);
    db.close();
  });

  test('wipe deletes all user data', async () => {
    const { db, repos } = await setup();
    await repos.applyAll([
      { t: 'setting', key: 'onboarded', value: true },
      { t: 'entry.add', entry: entry('a', 1) },
      { t: 'reasons.set', reasons: ['A'] },
      { t: 'lesson.complete', day: 1, completedAt: 1, reflection: 'x' },
    ]);
    await repos.applyAll([{ t: 'reset' }]);
    for (const table of ['settings', 'journal_entries', 'streaks', 'reasons', 'lesson_progress', 'legacy_backups']) {
      expect((await db.first<{ n: number }>(`SELECT count(*) AS n FROM ${table}`))?.n).toBe(0);
    }
    db.close();
  });
});

describe('module data', () => {
  test('is stored per module as JSON, overwritten on save and loaded into the state', async () => {
    const { db, repos } = await setup();
    await repos.modules.set('ifThen', { plans: [{ id: '1', when: 'Noche', then: 'Leer' }] });
    await repos.modules.set('checkin', { days: {} });
    await repos.modules.set('ifThen', { plans: [] });
    expect(await repos.modules.getAll()).toEqual({ ifThen: { plans: [] }, checkin: { days: {} } });
    expect((await repos.loadState()).modules).toEqual({ ifThen: { plans: [] }, checkin: { days: {} } });
    db.close();
  });

  test('a corrupt value is ignored and the wipe removes module data', async () => {
    const { db, repos } = await setup();
    await db.run("INSERT INTO module_data (module, value, created_at, updated_at) VALUES ('x', '{roto', 1, 1)");
    await repos.applyAll([{ t: 'module.set', module: 'ok', value: [1, 2] }]);
    expect(await repos.modules.getAll()).toEqual({ ok: [1, 2] });
    await repos.wipe();
    expect(await db.all('SELECT * FROM module_data')).toEqual([]);
    db.close();
  });
});
