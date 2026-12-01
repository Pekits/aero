import * as SecureStore from 'expo-secure-store';

import { type Attempts, defaultLockConfig, type LockConfig, noAttempts } from './policy';

/**
 * Lock settings live in Android Keystore / iOS Keychain, outside the database, because they are
 * needed before the database is opened. Only the hashed PIN is stored, never the PIN itself.
 */
const CONFIG_KEY = 'aero.lock.config.v1';
const ATTEMPTS_KEY = 'aero.lock.attempts.v1';
const opts = { keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY };

async function read<T>(key: string, fallback: T): Promise<T> {
  const raw = await SecureStore.getItemAsync(key, opts);
  if (!raw) return fallback;
  try {
    return { ...fallback, ...JSON.parse(raw) };
  } catch {
    return fallback;
  }
}

export const lockStore = {
  loadConfig: () => read<LockConfig>(CONFIG_KEY, defaultLockConfig()),
  saveConfig: (c: LockConfig) => SecureStore.setItemAsync(CONFIG_KEY, JSON.stringify(c), opts),
  loadAttempts: () => read<Attempts>(ATTEMPTS_KEY, noAttempts()),
  saveAttempts: (a: Attempts) => SecureStore.setItemAsync(ATTEMPTS_KEY, JSON.stringify(a), opts),
  clear: async () => {
    await SecureStore.deleteItemAsync(CONFIG_KEY, opts);
    await SecureStore.deleteItemAsync(ATTEMPTS_KEY, opts);
  },
};
