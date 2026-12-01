/**
 * Web implementation — INTERNAL TEST HARNESS ONLY (native uses `lockStore.native.ts`, backed by
 * Android Keystore / iOS Keychain). Lets the lock screens be exercised in a browser.
 */
import { storage } from '../lib/storage';
import { type Attempts, defaultLockConfig, type LockConfig, noAttempts } from './policy';

const CONFIG_KEY = 'aero:lock:config:v1';
const ATTEMPTS_KEY = 'aero:lock:attempts:v1';

async function read<T>(key: string, fallback: T): Promise<T> {
  const raw = await storage.getItem(key);
  if (!raw) return fallback;
  try {
    return { ...fallback, ...JSON.parse(raw) };
  } catch {
    return fallback;
  }
}

export const lockStore = {
  loadConfig: () => read<LockConfig>(CONFIG_KEY, defaultLockConfig()),
  saveConfig: (c: LockConfig) => storage.setItem(CONFIG_KEY, JSON.stringify(c)),
  loadAttempts: () => read<Attempts>(ATTEMPTS_KEY, noAttempts()),
  saveAttempts: (a: Attempts) => storage.setItem(ATTEMPTS_KEY, JSON.stringify(a)),
  clear: async () => {
    await storage.removeItem(CONFIG_KEY);
    await storage.removeItem(ATTEMPTS_KEY);
  },
};
