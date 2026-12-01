/**
 * Minimal async SQL interface. The app uses an expo-sqlite (SQLCipher) adapter; the tests use
 * Node's built-in SQLite. Repositories only depend on this interface.
 */
export type SqlValue = string | number | null;

export interface Db {
  exec(sql: string): Promise<void>;
  run(sql: string, params?: SqlValue[]): Promise<{ changes: number }>;
  all<T>(sql: string, params?: SqlValue[]): Promise<T[]>;
  first<T>(sql: string, params?: SqlValue[]): Promise<T | null>;
  /** Runs `fn` inside BEGIN/COMMIT; rolls back and rethrows if it throws. Not re-entrant. */
  transaction(fn: () => Promise<void>): Promise<void>;
}
