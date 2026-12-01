import { decryptText, encryptText, type Rng } from '../security/crypto';

export type KV = {
  getItem: (k: string) => Promise<string | null>;
  setItem: (k: string, v: string) => Promise<void>;
  removeItem: (k: string) => Promise<void>;
};

const PREFIX = 'aero:enc:';

/**
 * Storage adapter for the Supabase session: values (access/refresh tokens) are encrypted with a
 * key kept in Android Keystore / iOS Keychain before being written to regular app storage.
 * Each value is bound to its storage key, so encrypted values can't be swapped between keys.
 * A value that can't be decrypted (e.g. the key was lost) is treated as "no session".
 */
export function createEncryptedStorage(kv: KV, getKey: () => Promise<Uint8Array>, rng: Rng): KV {
  return {
    async getItem(key) {
      const raw = await kv.getItem(PREFIX + key);
      if (!raw) return null;
      try {
        return decryptText(raw, await getKey(), `session:${key}`);
      } catch {
        await kv.removeItem(PREFIX + key).catch(() => {});
        return null;
      }
    },
    async setItem(key, value) {
      await kv.setItem(PREFIX + key, encryptText(value, await getKey(), `session:${key}`, rng));
    },
    async removeItem(key) {
      await kv.removeItem(PREFIX + key);
    },
  };
}
