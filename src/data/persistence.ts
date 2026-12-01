import type { KeyValueStore } from './bootstrap';
import type { LegacyMigrationResult } from './legacy';
import { LEGACY_STORAGE_KEY, parseLegacy } from './legacy';
import type { Clock, Repositories } from './repositories';
import type { AppState, Op } from './types';

export type StorageInfo = {
  /** `sqlite`: encrypted local database. `json`: single JSON document (internal web harness or fallback). */
  mode: 'sqlite' | 'json';
  /** Whether data at rest is encrypted (SQLCipher active). */
  encrypted: boolean;
  legacy?: LegacyMigrationResult;
  /** Why the app is running on the JSON fallback, if it is. */
  fallbackReason?: string;
};

export interface Persistence {
  info: StorageInfo;
  load(): Promise<AppState | null>;
  commit(next: AppState, ops: Op[]): Promise<void>;
}

export function sqlitePersistence(repos: Repositories, initial: AppState, info: StorageInfo): Persistence {
  let loaded: AppState | null = initial;
  return {
    info,
    async load() {
      const s = loaded ?? (await repos.loadState());
      loaded = null;
      return s;
    },
    async commit(_next, ops) {
      if (ops.length === 0) return;
      await repos.applyAll(ops);
    },
  };
}

/** Single-JSON persistence (pre-0.5 format). Used by the internal web harness and as a safety fallback. */
export function jsonPersistence(store: KeyValueStore & { setItem: (k: string, v: string) => Promise<void> }, clock: Clock, info: StorageInfo): Persistence {
  return {
    info,
    async load() {
      const raw = await store.getItem(LEGACY_STORAGE_KEY);
      if (!raw) return null;
      try {
        return parseLegacy(raw, clock).state;
      } catch {
        return null;
      }
    },
    async commit(next, ops) {
      if (ops.some((o) => o.t === 'reset')) await store.removeItem(LEGACY_STORAGE_KEY);
      else await store.setItem(LEGACY_STORAGE_KEY, JSON.stringify(next));
    },
  };
}
