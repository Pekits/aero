import type { Db, SqlValue } from '../db';
import type { Clock } from '../repositories';

/**
 * Test adapter backed by Node's built-in SQLite (a real SQLite engine, not a mock).
 * Loaded with `process.getBuiltinModule` so Jest's resolver doesn't need to know `node:sqlite`.
 */
type Stmt = { run: (...p: SqlValue[]) => { changes: number | bigint }; all: (...p: SqlValue[]) => unknown[]; get: (...p: SqlValue[]) => unknown };
type NodeDatabase = { exec: (sql: string) => void; prepare: (sql: string) => Stmt; close: () => void };

export function openTestDb(): Db & { raw: NodeDatabase; close: () => void } {
  const { DatabaseSync } = (process as unknown as { getBuiltinModule: (id: string) => { DatabaseSync: new (p: string) => NodeDatabase } }).getBuiltinModule('node:sqlite');
  const raw = new DatabaseSync(':memory:');
  return {
    raw,
    close: () => raw.close(),
    exec: async (sql) => {
      raw.exec(sql);
    },
    run: async (sql, params = []) => ({ changes: Number(raw.prepare(sql).run(...params).changes) }),
    all: async <T,>(sql: string, params: SqlValue[] = []) => raw.prepare(sql).all(...params) as T[],
    first: async <T,>(sql: string, params: SqlValue[] = []) => (raw.prepare(sql).get(...params) as T | undefined) ?? null,
    transaction: async (fn) => {
      raw.exec('BEGIN');
      try {
        await fn();
        raw.exec('COMMIT');
      } catch (e) {
        raw.exec('ROLLBACK');
        throw e;
      }
    },
  };
}

/** Deterministic clock: time advances 1 ms per call, ids are sequential. */
export function testClock(start = 1_760_000_000_000): Clock & { set: (t: number) => void } {
  let t = start;
  let n = 0;
  return {
    now: () => t++,
    newId: () => `id-${++n}`,
    set: (v: number) => {
      t = v;
    },
  };
}

export function memoryStore(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem: async (k: string) => data.get(k) ?? null,
    setItem: async (k: string, v: string) => {
      data.set(k, v);
    },
    removeItem: async (k: string) => {
      data.delete(k);
    },
  };
}
