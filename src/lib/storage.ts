import { Platform } from 'react-native';

/**
 * Minimal async key-value storage.
 * - Native: AsyncStorage.
 * - Web: localStorage, guarded — sandboxed frames and private windows can throw on access,
 *   in which case we fall back to memory so the app still runs (data just won't persist).
 */
type KV = {
  getItem: (k: string) => Promise<string | null>;
  setItem: (k: string, v: string) => Promise<void>;
  removeItem: (k: string) => Promise<void>;
};

const memory = new Map<string, string>();

function webStorage(): KV {
  const ls = (): Storage | null => {
    try {
      const s = globalThis.localStorage;
      const probe = '__aero_probe__';
      s.setItem(probe, '1');
      s.removeItem(probe);
      return s;
    } catch {
      return null;
    }
  };
  return {
    getItem: async (k) => {
      const s = ls();
      try {
        return s ? s.getItem(k) : memory.get(k) ?? null;
      } catch {
        return memory.get(k) ?? null;
      }
    },
    setItem: async (k, v) => {
      memory.set(k, v);
      try {
        ls()?.setItem(k, v);
      } catch {
        // ignore — memory copy is kept
      }
    },
    removeItem: async (k) => {
      memory.delete(k);
      try {
        ls()?.removeItem(k);
      } catch {
        // ignore
      }
    },
  };
}

function nativeStorage(): KV {
  // Required lazily so the web bundle never evaluates the native module.
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const AsyncStorage = require('@react-native-async-storage/async-storage').default;
  return AsyncStorage as KV;
}

export const storage: KV = Platform.OS === 'web' ? webStorage() : nativeStorage();
