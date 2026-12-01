import * as Crypto from 'expo-crypto';
import * as SQLite from 'expo-sqlite';

import { storage } from '../lib/storage';
import { LEGACY_STORAGE_KEY } from './legacy';
import { bootDatabase } from './bootstrap';
import type { Db } from './db';
import { databaseFileName, destroyDatabaseKey, getOrCreateDatabaseKey } from './keys';
import { jsonPersistence, type Persistence, sqlitePersistence } from './persistence';
import type { Clock } from './repositories';

export const clock: Clock = { now: () => Date.now(), newId: () => Crypto.randomUUID() };

function wrap(db: SQLite.SQLiteDatabase): Db {
  return {
    exec: (sql) => db.execAsync(sql),
    run: async (sql, params = []) => ({ changes: (await db.runAsync(sql, params)).changes }),
    all: (sql, params = []) => db.getAllAsync(sql, params),
    first: (sql, params = []) => db.getFirstAsync(sql, params),
    transaction: (fn) => db.withTransactionAsync(fn),
  };
}

/**
 * Opens the encrypted local database (SQLCipher, key from the secure store), applies migrations
 * and imports data from older versions. If anything fails, the app keeps working on the previous
 * JSON storage and nothing is deleted, so no data is lost.
 */
export async function openPersistence(): Promise<Persistence> {
  try {
    const { key } = await getOrCreateDatabaseKey();
    // The file name depends on the key: if a key were ever lost, a new key opens a new file and the
    // old one is left untouched (never deleted automatically).
    const raw = await SQLite.openDatabaseAsync(await databaseFileName(key));
    // `PRAGMA key` must be the first statement on the connection.
    await raw.execAsync(`PRAGMA key = "x'${key}'"`);
    const cipher = await raw.getFirstAsync<{ cipher_version?: string }>('PRAGMA cipher_version');
    await raw.getFirstAsync('SELECT count(*) AS n FROM sqlite_master'); // fails here if the key is wrong
    await raw.execAsync('PRAGMA foreign_keys = ON; PRAGMA journal_mode = WAL; PRAGMA secure_delete = ON;');

    const db = wrap(raw);
    const boot = await bootDatabase(db, storage, clock);
    return sqlitePersistence(boot.repos, boot.state, { mode: 'sqlite', encrypted: !!cipher?.cipher_version, legacy: boot.legacy });
  } catch (e) {
    return jsonPersistence(storage, clock, {
      mode: 'json',
      encrypted: false,
      fallbackReason: e instanceof Error ? e.message : String(e),
    });
  }
}

/**
 * Permanently deletes all local data ("I forgot my PIN" without biometrics, or a full reset):
 * destroys the database key first, so the data is unreadable even if deleting the file fails,
 * then removes the file and any pre-0.5 copy.
 */
export async function destroyLocalData(): Promise<void> {
  const { key } = await getOrCreateDatabaseKey();
  const file = await databaseFileName(key);
  await destroyDatabaseKey();
  await SQLite.deleteDatabaseAsync(file).catch(() => {});
  await storage.removeItem(LEGACY_STORAGE_KEY).catch(() => {});
}
