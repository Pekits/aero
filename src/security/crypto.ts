/**
 * Aero's cryptographic core. Pure functions (no Expo/React imports) so they are tested in Node.
 *
 * Primitives (audited @noble libraries, pinned versions):
 *  - scrypt: PIN hashing and key derivation from the recovery code.
 *  - XChaCha20-Poly1305: authenticated encryption (192-bit random nonces, safe to generate at random).
 *
 * Randomness is injected (`Rng`) so the app uses the OS CSPRNG (expo-crypto) and tests use Node's.
 */
import { xchacha20poly1305 } from '@noble/ciphers/chacha.js';
import { scryptAsync } from '@noble/hashes/scrypt.js';

export type Rng = (byteCount: number) => Uint8Array;

const te = new TextEncoder();
const td = new TextDecoder();

/* ---------- encoding ---------- */

const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

export function toBase64(bytes: Uint8Array): string {
  let out = '';
  for (let i = 0; i < bytes.length; i += 3) {
    const n = (bytes[i] << 16) | ((bytes[i + 1] ?? 0) << 8) | (bytes[i + 2] ?? 0);
    out += B64[(n >> 18) & 63] + B64[(n >> 12) & 63];
    out += i + 1 < bytes.length ? B64[(n >> 6) & 63] : '=';
    out += i + 2 < bytes.length ? B64[n & 63] : '=';
  }
  return out;
}

export function fromBase64(s: string): Uint8Array {
  const clean = s.replace(/=+$/, '');
  if (/[^A-Za-z0-9+/]/.test(clean)) throw new Error('base64 inválido');
  const out = new Uint8Array(Math.floor((clean.length * 3) / 4));
  let buf = 0;
  let bits = 0;
  let j = 0;
  for (const ch of clean) {
    buf = (buf << 6) | B64.indexOf(ch);
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      out[j++] = (buf >> bits) & 0xff;
    }
  }
  return out.subarray(0, j);
}

/** Compares two byte arrays in time independent of where they differ. */
export function constantTimeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

/* ---------- PIN ---------- */

/**
 * PIN hashing parameters. A 4–6 digit PIN has little entropy, so the real protection is that
 * the hash lives in Android Keystore / iOS Keychain and that attempts are throttled; scrypt adds a
 * memory-hard cost (8 MiB) in case the stored hash were ever extracted.
 */
export const PIN_KDF = { N: 2 ** 13, r: 8, p: 1, dkLen: 32 } as const;

export type PinRecord = { v: 1; salt: string; hash: string; length: number };

export function isValidPin(pin: string) {
  return /^\d{4,6}$/.test(pin);
}

export async function hashPin(pin: string, rng: Rng): Promise<PinRecord> {
  if (!isValidPin(pin)) throw new Error('El PIN debe tener entre 4 y 6 dígitos.');
  const salt = rng(16);
  const hash = await scryptAsync(te.encode(pin), salt, PIN_KDF);
  return { v: 1, salt: toBase64(salt), hash: toBase64(hash), length: pin.length };
}

export async function verifyPin(pin: string, record: PinRecord): Promise<boolean> {
  if (!isValidPin(pin)) return false;
  const hash = await scryptAsync(te.encode(pin), fromBase64(record.salt), PIN_KDF);
  return constantTimeEqual(hash, fromBase64(record.hash));
}

/* ---------- recovery code ---------- */

/** Base32 without look-alike letters (no I, L, O, U). 30 characters = 150 bits of entropy. */
const RECOVERY_ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
export const RECOVERY_LENGTH = 30;

export function generateRecoveryCode(rng: Rng): string {
  const bytes = rng(RECOVERY_LENGTH);
  // 256 is a multiple of 32, so `byte % 32` is uniform.
  const chars = Array.from(bytes, (b) => RECOVERY_ALPHABET[b % 32]).join('');
  return chars.match(/.{5}/g)!.join('-');
}

/** Accepts the code as typed by a person: any case, spaces or dashes, O→0 and I/L→1. Returns null if invalid. */
export function normalizeRecoveryCode(input: string): string | null {
  const s = input
    .toUpperCase()
    .replace(/[\s-]/g, '')
    .replace(/O/g, '0')
    .replace(/[IL]/g, '1');
  if (s.length !== RECOVERY_LENGTH || [...s].some((c) => !RECOVERY_ALPHABET.includes(c))) return null;
  return s.match(/.{5}/g)!.join('-');
}

/**
 * Key derived from the recovery code. The code already has 150 bits of entropy, so scrypt here
 * guards against weak implementations rather than brute force; 16 MiB keeps it fast on phones.
 */
export const RECOVERY_KDF = { N: 2 ** 14, r: 8, p: 1, dkLen: 32 } as const;

export async function deriveRecoveryKey(code: string, salt: Uint8Array): Promise<Uint8Array> {
  const normalized = normalizeRecoveryCode(code);
  if (!normalized) throw new Error('Código de recuperación inválido.');
  return scryptAsync(te.encode(normalized), salt, RECOVERY_KDF);
}

/* ---------- authenticated encryption ---------- */

const NONCE_BYTES = 24;
const ENVELOPE_PREFIX = 'v1';

/**
 * Encrypts text. `aad` (e.g. "journal_entries:<id>") is authenticated but not encrypted: decrypting
 * with a different `aad` fails, so a ciphertext cannot be moved to another record.
 * Format: "v1.<nonce b64>.<ciphertext+tag b64>".
 */
export function encryptText(plaintext: string, key: Uint8Array, aad: string, rng: Rng): string {
  if (key.length !== 32) throw new Error('La clave debe tener 32 bytes.');
  const nonce = rng(NONCE_BYTES);
  const ct = xchacha20poly1305(key, nonce, te.encode(aad)).encrypt(te.encode(plaintext));
  return `${ENVELOPE_PREFIX}.${toBase64(nonce)}.${toBase64(ct)}`;
}

/** Decrypts text produced by `encryptText`. Throws if the key, the `aad` or the data are wrong. */
export function decryptText(envelope: string, key: Uint8Array, aad: string): string {
  const [v, nonce, ct] = envelope.split('.');
  if (v !== ENVELOPE_PREFIX || !nonce || !ct) throw new Error('Formato cifrado no reconocido.');
  const pt = xchacha20poly1305(key, fromBase64(nonce), te.encode(aad)).decrypt(fromBase64(ct));
  return td.decode(pt);
}

/* ---------- key wrapping (recovery) ---------- */

export type WrappedKey = { v: 1; kdf: 'scrypt'; N: number; r: number; p: number; salt: string; data: string };

/**
 * Protects a 32-byte data key with the recovery code. The result can be stored anywhere (e.g. on the
 * sync server): without the code it reveals nothing.
 */
export async function wrapKey(dataKey: Uint8Array, recoveryCode: string, rng: Rng): Promise<WrappedKey> {
  const salt = rng(16);
  const kek = await deriveRecoveryKey(recoveryCode, salt);
  const data = encryptText(toBase64(dataKey), kek, 'aero:wrapped-key:v1', rng);
  return { v: 1, kdf: 'scrypt', N: RECOVERY_KDF.N, r: RECOVERY_KDF.r, p: RECOVERY_KDF.p, salt: toBase64(salt), data };
}

export async function unwrapKey(wrapped: WrappedKey, recoveryCode: string): Promise<Uint8Array> {
  const kek = await deriveRecoveryKey(recoveryCode, fromBase64(wrapped.salt));
  try {
    return fromBase64(decryptText(wrapped.data, kek, 'aero:wrapped-key:v1'));
  } catch {
    throw new Error('El código de recuperación no es correcto.');
  }
}

/** Creates everything needed for end-to-end encrypted sync: a random data key and its recovery code. */
export async function createRecoveryKit(rng: Rng) {
  const dataKey = rng(32);
  const recoveryCode = generateRecoveryCode(rng);
  const wrapped = await wrapKey(dataKey, recoveryCode, rng);
  return { dataKey, recoveryCode, wrapped };
}
