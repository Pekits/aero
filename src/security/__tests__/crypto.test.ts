/**
 * @jest-environment node
 */
import { webcrypto } from 'node:crypto';

import {
  constantTimeEqual,
  createRecoveryKit,
  decryptText,
  encryptText,
  fromBase64,
  generateRecoveryCode,
  hashPin,
  normalizeRecoveryCode,
  toBase64,
  unwrapKey,
  verifyPin,
  wrapKey,
} from '../crypto';

const rng = (n: number) => webcrypto.getRandomValues(new Uint8Array(n));

describe('base64', () => {
  test('round-trips every length and matches the standard encoding', () => {
    for (let n = 0; n < 40; n++) {
      const bytes = rng(n);
      const b64 = toBase64(bytes);
      expect(b64).toBe(Buffer.from(bytes).toString('base64'));
      expect(Array.from(fromBase64(b64))).toEqual(Array.from(bytes));
    }
  });
  test('rejects invalid characters', () => {
    expect(() => fromBase64('ab$d')).toThrow();
  });
});

describe('PIN', () => {
  test('the stored record does not contain the PIN and verifies only the right one', async () => {
    const rec = await hashPin('482915', rng);
    expect(JSON.stringify(rec)).not.toContain('482915');
    expect(rec.length).toBe(6);
    expect(await verifyPin('482915', rec)).toBe(true);
    expect(await verifyPin('482914', rec)).toBe(false);
    expect(await verifyPin('48291', rec)).toBe(false);
  });

  test('the same PIN produces different hashes (random salt)', async () => {
    const a = await hashPin('1234', rng);
    const b = await hashPin('1234', rng);
    expect(a.salt).not.toBe(b.salt);
    expect(a.hash).not.toBe(b.hash);
  });

  test('only 4–6 digits are accepted', async () => {
    await expect(hashPin('123', rng)).rejects.toThrow();
    await expect(hashPin('1234567', rng)).rejects.toThrow();
    await expect(hashPin('12a4', rng)).rejects.toThrow();
  });

  test('constant-time comparison', () => {
    expect(constantTimeEqual(new Uint8Array([1, 2, 3]), new Uint8Array([1, 2, 3]))).toBe(true);
    expect(constantTimeEqual(new Uint8Array([1, 2, 3]), new Uint8Array([1, 2, 4]))).toBe(false);
    expect(constantTimeEqual(new Uint8Array([1, 2]), new Uint8Array([1, 2, 3]))).toBe(false);
  });
});

describe('recovery code', () => {
  test('has 6 groups of 5 unambiguous characters and is different every time', () => {
    const a = generateRecoveryCode(rng);
    expect(a).toMatch(/^[0-9A-HJKMNP-TV-Z]{5}(-[0-9A-HJKMNP-TV-Z]{5}){5}$/);
    expect(generateRecoveryCode(rng)).not.toBe(a);
  });

  test('is accepted as a person would type it', () => {
    const code = 'AB0CD-1EFGH-23JKM-NPQRS-TVWXY-Z4567';
    expect(normalizeRecoveryCode('ab0cd 1efgh 23jkm npqrs tvwxy z4567')).toBe(code);
    expect(normalizeRecoveryCode('ABOCD-IEFGH-23JKM-NPQRS-TVWXY-Z4567')).toBe(code); // O→0, I→1
    expect(normalizeRecoveryCode('AB0CD-1EFGH')).toBeNull();
    expect(normalizeRecoveryCode('AB0CD-1EFGH-23JKM-NPQRS-TVWXY-Z456U')).toBeNull();
  });
});

describe('authenticated encryption', () => {
  const key = rng(32);

  test('round-trips text, including accents and emoji', () => {
    const text = 'Hoy salí a caminar y se pasó 🌊';
    expect(decryptText(encryptText(text, key, 'journal_entries:e1', rng), key, 'journal_entries:e1')).toBe(text);
  });

  test('the ciphertext does not reveal the text and nonces never repeat', () => {
    const a = encryptText('mi diario', key, 'x', rng);
    const b = encryptText('mi diario', key, 'x', rng);
    expect(a).not.toBe(b);
    expect(a).not.toContain('diario');
  });

  test('fails with the wrong key, a different record id or modified data', () => {
    const env = encryptText('secreto', key, 'journal_entries:e1', rng);
    expect(() => decryptText(env, rng(32), 'journal_entries:e1')).toThrow();
    expect(() => decryptText(env, key, 'journal_entries:e2')).toThrow();
    const parts = env.split('.');
    const ct = fromBase64(parts[2]);
    ct[0] ^= 1;
    expect(() => decryptText([parts[0], parts[1], toBase64(ct)].join('.'), key, 'journal_entries:e1')).toThrow();
  });
});

describe('key recovery', () => {
  test('the data key is recovered with the recovery code, typed in any format', async () => {
    const kit = await createRecoveryKit(rng);
    expect(JSON.stringify(kit.wrapped)).not.toContain(toBase64(kit.dataKey));
    const typed = kit.recoveryCode.toLowerCase().replace(/-/g, ' ');
    expect(Array.from(await unwrapKey(kit.wrapped, typed))).toEqual(Array.from(kit.dataKey));
  });

  test('a wrong code cannot recover the key', async () => {
    const dataKey = rng(32);
    const wrapped = await wrapKey(dataKey, generateRecoveryCode(rng), rng);
    await expect(unwrapKey(wrapped, generateRecoveryCode(rng))).rejects.toThrow('no es correcto');
    await expect(unwrapKey(wrapped, 'no-es-un-codigo')).rejects.toThrow();
  });
});
