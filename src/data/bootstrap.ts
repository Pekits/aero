import type { Db } from './db';
import { LEGACY_STORAGE_KEY, type LegacyMigrationResult, migrateLegacy } from './legacy';
import { type Clock, createRepositories, type Repositories } from './repositories';
import { migrate } from './schema';
import type { AppState } from './types';

export type KeyValueStore = {
  getItem: (k: string) => Promise<string | null>;
  removeItem: (k: string) => Promise<void>;
};

export type BootResult = {
  repos: Repositories;
  state: AppState;
  schemaApplied: number[];
  legacy: LegacyMigrationResult;
  /** True if the legacy copy could not be removed after a verified migration (retried next start). */
  legacyCleanupPending: boolean;
};

/**
 * Prepares the local database: schema migrations, one-time import of data from older versions
 * (removing the old plaintext copy only after the import was verified), then loads the state.
 */
export async function bootDatabase(db: Db, legacyStore: KeyValueStore, clock: Clock): Promise<BootResult> {
  const schemaApplied = await migrate(db);
  const repos = createRepositories(db, clock);

  const raw = await legacyStore.getItem(LEGACY_STORAGE_KEY);
  const legacy = await migrateLegacy(db, repos, raw, clock);

  let legacyCleanupPending = false;
  if (raw && legacy.status !== 'none') {
    // Only reached once the data is safely in the database (now, or in an earlier run).
    try {
      await legacyStore.removeItem(LEGACY_STORAGE_KEY);
    } catch {
      legacyCleanupPending = true;
    }
  }

  return { repos, state: await repos.loadState(), schemaApplied, legacy, legacyCleanupPending };
}
