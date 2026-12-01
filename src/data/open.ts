/**
 * Default (web) implementation — INTERNAL TEST HARNESS ONLY. Aero ships as a native app; on
 * native platforms Metro picks `open.native.ts` (encrypted SQLite). The web build keeps the
 * simple JSON storage so screens can be tested in a browser during development.
 */
import { storage } from '../lib/storage';
import { LEGACY_STORAGE_KEY } from './legacy';
import { jsonPersistence, type Persistence } from './persistence';
import type { Clock } from './repositories';

const uuid = () =>
  globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

export const clock: Clock = { now: () => Date.now(), newId: uuid };

export async function openPersistence(): Promise<Persistence> {
  return jsonPersistence(storage, clock, { mode: 'json', encrypted: false, fallbackReason: 'web-harness' });
}

export async function destroyLocalData(): Promise<void> {
  await storage.removeItem(LEGACY_STORAGE_KEY);
}
