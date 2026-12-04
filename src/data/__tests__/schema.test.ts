/**
 * @jest-environment node
 */
import { getSchemaVersion, migrate, MIGRATIONS, SCHEMA_VERSION } from '../schema';
import { openTestDb } from './nodeDb';

describe('schema migrations', () => {
  test('a fresh database is migrated to the latest version with all tables', async () => {
    const db = openTestDb();
    expect(await getSchemaVersion(db)).toBe(0);
    expect(await migrate(db)).toEqual([1, 2]);
    expect(await getSchemaVersion(db)).toBe(SCHEMA_VERSION);
    const tables = (await db.all<{ name: string }>("SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name")).map((t) => t.name);
    expect(tables).toEqual(['journal_entries', 'legacy_backups', 'lesson_progress', 'module_data', 'reasons', 'settings', 'streaks']);
    db.close();
  });

  test('running migrations again does nothing', async () => {
    const db = openTestDb();
    await migrate(db);
    expect(await migrate(db)).toEqual([]);
    db.close();
  });

  test('refuses to open a database from a newer app version', async () => {
    const db = openTestDb();
    await db.exec(`PRAGMA user_version = ${SCHEMA_VERSION + 1}`);
    await expect(migrate(db)).rejects.toThrow(/versión más nueva/);
    db.close();
  });

  test('constraints reject invalid data', async () => {
    const db = openTestDb();
    await migrate(db);
    await expect(
      db.run("INSERT INTO journal_entries (id, occurred_at, intensity, outcome, created_at, updated_at) VALUES ('x', 1, 9, 'resisted', 1, 1)"),
    ).rejects.toThrow();
    await expect(db.run("INSERT INTO lesson_progress (day, created_at, updated_at) VALUES (31, 1, 1)")).rejects.toThrow();
    db.close();
  });
});

describe('migration 2 (module data)', () => {
  test('upgrades a version-1 database without touching its data', async () => {
    const db = openTestDb();
    await db.exec(MIGRATIONS[0].sql);
    await db.exec('PRAGMA user_version = 1');
    await db.run("INSERT INTO reasons (id, text, position, created_at, updated_at) VALUES ('r', 'Dormir mejor', 0, 1, 1)");
    expect(await migrate(db)).toEqual([2]);
    expect(await db.first<{ text: string }>("SELECT text FROM reasons WHERE id = 'r'")).toEqual({ text: 'Dormir mejor' });
    expect(await db.all('SELECT * FROM module_data')).toEqual([]);
    db.close();
  });
});
