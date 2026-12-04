import type { Db } from './db';

/**
 * Versioned schema. `PRAGMA user_version` stores the applied version; each migration runs once,
 * in order, inside a transaction. Never edit a released migration — add a new one.
 *
 * Every user record carries `id`, `created_at`, `updated_at` and `deleted_at` (soft delete) so
 * the optional cloud sync (Sprint 4) can merge changes without losing data.
 */
export const MIGRATIONS: { version: number; sql: string }[] = [
  {
    version: 1,
    sql: `
      CREATE TABLE settings (
        key TEXT PRIMARY KEY NOT NULL,
        value TEXT NOT NULL,
        updated_at INTEGER NOT NULL
      );

      CREATE TABLE journal_entries (
        id TEXT PRIMARY KEY NOT NULL,
        occurred_at INTEGER NOT NULL,
        intensity INTEGER NOT NULL CHECK (intensity BETWEEN 1 AND 5),
        triggers TEXT NOT NULL DEFAULT '[]',
        note TEXT NOT NULL DEFAULT '',
        outcome TEXT NOT NULL CHECK (outcome IN ('resisted', 'relapsed')),
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL,
        deleted_at INTEGER
      );
      CREATE INDEX idx_journal_entries_occurred ON journal_entries (occurred_at);

      CREATE TABLE streaks (
        id TEXT PRIMARY KEY NOT NULL,
        started_at INTEGER NOT NULL,
        ended_at INTEGER NOT NULL,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL,
        deleted_at INTEGER
      );

      CREATE TABLE reasons (
        id TEXT PRIMARY KEY NOT NULL,
        text TEXT NOT NULL,
        position INTEGER NOT NULL,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL,
        deleted_at INTEGER
      );

      CREATE TABLE lesson_progress (
        day INTEGER PRIMARY KEY NOT NULL CHECK (day BETWEEN 1 AND 30),
        completed_at INTEGER,
        reflection TEXT NOT NULL DEFAULT '',
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL,
        deleted_at INTEGER
      );

      -- Copy of data imported from older app versions, kept inside the encrypted database.
      CREATE TABLE legacy_backups (
        id TEXT PRIMARY KEY NOT NULL,
        source TEXT NOT NULL,
        payload TEXT NOT NULL,
        created_at INTEGER NOT NULL
      );
    `,
  },
  {
    // Help modules (src/modules): one JSON document per module, so new tools can be added
    // without a schema change each time.
    version: 2,
    sql: `
      CREATE TABLE module_data (
        module TEXT PRIMARY KEY NOT NULL,
        value TEXT NOT NULL,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL,
        deleted_at INTEGER
      );
    `,
  },
];

export const SCHEMA_VERSION = MIGRATIONS[MIGRATIONS.length - 1].version;

export async function getSchemaVersion(db: Db) {
  const row = await db.first<{ user_version: number }>('PRAGMA user_version');
  return row?.user_version ?? 0;
}

/** Applies pending migrations. Returns the versions that were applied. */
export async function migrate(db: Db): Promise<number[]> {
  const current = await getSchemaVersion(db);
  if (current > SCHEMA_VERSION) {
    throw new Error(`La base de datos es de una versión más nueva de Aero (${current} > ${SCHEMA_VERSION}).`);
  }
  const applied: number[] = [];
  for (const m of MIGRATIONS) {
    if (m.version <= current) continue;
    await db.transaction(async () => {
      await db.exec(m.sql);
      await db.exec(`PRAGMA user_version = ${m.version}`);
    });
    applied.push(m.version);
  }
  return applied;
}
