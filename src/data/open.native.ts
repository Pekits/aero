import * as Crypto from 'expo-crypto';
import * as SQLite from 'expo-sqlite';

import { storage } from '../lib/storage';
import { bootDatabase } from './bootstrap';
import type { Db } from './db';
import { getOrCreateDatabaseKey } from './keys';
import { jsonPersistence, type Persistence, sqlitePersistence } from './persistence';
import type { Clock } from './repositories';

const DB_PREFIX = 'aero';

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
    // A fingerprint (not part of the key itself) identifies the file.
    const fingerprint = (await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, `aero-db-file:${key}`)).slice(0, 12);
    const raw = await SQLite.openDatabaseAsync(`${DB_PREFIX}-${fingerprint}.db`);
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
