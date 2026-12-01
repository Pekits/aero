/**
 * Lock policy (pure functions, tested in Node).
 */

/** Options for "lock automatically after". 0 = as soon as the app leaves the screen. */
export const LOCK_TIMEOUTS = [0, 60_000, 5 * 60_000, 15 * 60_000] as const;
export type LockTimeout = (typeof LOCK_TIMEOUTS)[number];

export const FREE_ATTEMPTS = 5;
const MAX_LOCKOUT = 15 * 60_000;

/**
 * Waiting time after `failed` consecutive wrong PINs: the first 5 are free, then 30 s, 1 min,
 * 2 min… doubling up to 15 min. The app never deletes data automatically after failures.
 */
export function lockoutFor(failed: number): number {
  if (failed < FREE_ATTEMPTS) return 0;
  return Math.min(MAX_LOCKOUT, 30_000 * 2 ** (failed - FREE_ATTEMPTS));
}

/** Whether the app must ask for the PIN when it comes back to the foreground. */
export function shouldLockOnResume(backgroundAt: number | null, now: number, timeout: number): boolean {
  if (backgroundAt === null) return false;
  // A clock that moved backwards is treated as "time elapsed" (fail closed).
  if (now < backgroundAt) return true;
  return now - backgroundAt >= timeout;
}

export type LockConfig = {
  v: 1;
  /** Hashed PIN; null = no lock. */
  pin: import('./crypto').PinRecord | null;
  biometrics: boolean;
  timeoutMs: LockTimeout;
  /** Block screenshots, screen recording and the app preview in "recent apps". */
  screenProtection: boolean;
  /** Reminder notifications without any reference to Aero's content. */
  discreetNotifications: boolean;
};

export const defaultLockConfig = (): LockConfig => ({
  v: 1,
  pin: null,
  biometrics: false,
  timeoutMs: 60_000,
  screenProtection: true,
  discreetNotifications: true,
});

export type Attempts = { failed: number; lockedUntil: number };
export const noAttempts = (): Attempts => ({ failed: 0, lockedUntil: 0 });

export function registerFailure(a: Attempts, now: number): Attempts {
  const failed = a.failed + 1;
  const wait = lockoutFor(failed);
  return { failed, lockedUntil: wait ? now + wait : 0 };
}

/** PINs that are too easy to guess: all the same digit, straight sequences or a repeated pair. */
export function isObviousPin(pin: string): boolean {
  if (/^(\d)\1+$/.test(pin)) return true;
  const digits = [...pin].map(Number);
  const step = digits[1] - digits[0];
  if ((step === 1 || step === -1) && digits.every((d, i) => i === 0 || d - digits[i - 1] === step)) return true;
  if (pin.length % 2 === 0 && /^(\d\d)\1+$/.test(pin)) return true;
  return false;
}
