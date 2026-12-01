/**
 * @jest-environment node
 */
import { webcrypto } from 'node:crypto';

import { createEncryptedStorage } from '../encryptedStorage';

const rng = (n: number) => webcrypto.getRandomValues(new Uint8Array(n));

function memory() {
  const data = new Map<string, string>();
  return {
    data,
    getItem: async (k: string) => data.get(k) ?? null,
    setItem: async (k: string, v: string) => void data.set(k, v),
    removeItem: async (k: string) => void data.delete(k),
  };
}

const SESSION = JSON.stringify({ access_token: 'eyJhbGciOi.secreto', refresh_token: 'refresco-secreto', user: { email: 'ana@correo.cl' } });

describe('encrypted session storage', () => {
  test('tokens are never written in plain text and are read back intact', async () => {
    const kv = memory();
    const key = rng(32);
    const s = createEncryptedStorage(kv, async () => key, rng);
    await s.setItem('sb-auth-token', SESSION);
    const stored = [...kv.data.values()].join('');
    expect(stored).not.toContain('secreto');
    expect(stored).not.toContain('ana@correo.cl');
    expect(await s.getItem('sb-auth-token')).toBe(SESSION);
  });

  test('with a different key the session is discarded (treated as signed out)', async () => {
    const kv = memory();
    await createEncryptedStorage(kv, async () => rng(32), rng).setItem('sb-auth-token', SESSION);
    const other = createEncryptedStorage(kv, async () => rng(32), rng);
    expect(await other.getItem('sb-auth-token')).toBeNull();
    expect(kv.data.size).toBe(0);
  });

  test('a value cannot be moved to another key', async () => {
    const kv = memory();
    const key = rng(32);
    const s = createEncryptedStorage(kv, async () => key, rng);
    await s.setItem('a', 'valor');
    kv.data.set('aero:enc:b', kv.data.get('aero:enc:a')!);
    expect(await s.getItem('b')).toBeNull();
  });

  test('remove deletes the stored value', async () => {
    const kv = memory();
    const key = rng(32);
    const s = createEncryptedStorage(kv, async () => key, rng);
    await s.setItem('a', 'x');
    await s.removeItem('a');
    expect(await s.getItem('a')).toBeNull();
  });
});
