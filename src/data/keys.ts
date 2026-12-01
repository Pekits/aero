import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';

const DB_KEY_NAME = 'aero.db.key.v1';

const toHex = (bytes: Uint8Array) => Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');

/**
 * Returns the 256-bit key that encrypts the local database, creating it on first run.
 * Stored in Android Keystore / iOS Keychain, bound to this device ("THIS_DEVICE_ONLY"),
 * so it is never included in system backups or transferred to another phone.
 * The PIN/biometric lock (Sprint 2) gates access to the app; it is not this key.
 */
export async function getOrCreateDatabaseKey(): Promise<{ key: string; created: boolean }> {
  const opts = { keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY };
  const existing = await SecureStore.getItemAsync(DB_KEY_NAME, opts);
  if (existing && /^[0-9a-f]{64}$/.test(existing)) return { key: existing, created: false };
  const key = toHex(await Crypto.getRandomBytesAsync(32));
  await SecureStore.setItemAsync(DB_KEY_NAME, key, opts);
  return { key, created: true };
}

/**
 * Destroys the database key. Without it the encrypted database can never be read again
 * ("crypto-shredding"), even if the file were recovered.
 */
export async function destroyDatabaseKey(): Promise<void> {
  await SecureStore.deleteItemAsync(DB_KEY_NAME, { keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY });
}

/** Name of the database file for a key (a fingerprint of the key, never part of the key itself). */
export async function databaseFileName(key: string): Promise<string> {
  const fingerprint = (await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, `aero-db-file:${key}`)).slice(0, 12);
  return `aero-${fingerprint}.db`;
}
