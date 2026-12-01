import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

import { storage } from '../lib/storage';
import { fromBase64, toBase64 } from '../security/crypto';
import { rng } from '../security/device';
import { cloudConfig } from './config';
import { createEncryptedStorage } from './encryptedStorage';

if (Platform.OS !== 'web') {
  // Hermes' URL implementation is incomplete; Supabase needs a full one.
  require('react-native-url-polyfill/auto');
}

const SESSION_KEY_NAME = 'aero.session.key.v1';

/** Key that encrypts the stored session. Native: Keystore/Keychain. Web (internal test harness only): local storage. */
async function sessionKey(): Promise<Uint8Array> {
  if (Platform.OS === 'web') {
    const existing = await storage.getItem(SESSION_KEY_NAME);
    if (existing) return fromBase64(existing);
    const k = rng(32);
    await storage.setItem(SESSION_KEY_NAME, toBase64(k));
    return k;
  }
  const opts = { keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY };
  const existing = await SecureStore.getItemAsync(SESSION_KEY_NAME, opts);
  if (existing) return fromBase64(existing);
  const k = rng(32);
  await SecureStore.setItemAsync(SESSION_KEY_NAME, toBase64(k), opts);
  return k;
}

let client: SupabaseClient | null = null;

/** The Supabase client, or null when the app was built without a cloud project. */
export function getSupabase(): SupabaseClient | null {
  if (!cloudConfig) return null;
  if (!client) {
    client = createClient(cloudConfig.url, cloudConfig.anonKey, {
      auth: {
        storage: createEncryptedStorage(storage, sessionKey, rng),
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
      },
    });
  }
  return client;
}
