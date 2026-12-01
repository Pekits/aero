/**
 * @jest-environment node
 */
import { isObviousPin, lockoutFor, noAttempts, registerFailure, shouldLockOnResume } from '../policy';

describe('wrong PIN throttling', () => {
  test('5 free attempts, then 30 s doubling up to 15 min', () => {
    expect([1, 2, 3, 4].map(lockoutFor)).toEqual([0, 0, 0, 0]);
    expect(lockoutFor(5)).toBe(30_000);
    expect(lockoutFor(6)).toBe(60_000);
    expect(lockoutFor(7)).toBe(120_000);
    expect(lockoutFor(20)).toBe(15 * 60_000);
  });

  test('registering failures accumulates and sets the waiting time', () => {
    let a = noAttempts();
    for (let i = 0; i < 4; i++) a = registerFailure(a, 1000);
    expect(a).toEqual({ failed: 4, lockedUntil: 0 });
    a = registerFailure(a, 1000);
    expect(a).toEqual({ failed: 5, lockedUntil: 31_000 });
  });
});

describe('auto-lock', () => {
  test('locks after the configured time in the background', () => {
    expect(shouldLockOnResume(null, 10_000, 60_000)).toBe(false);
    expect(shouldLockOnResume(0, 59_999, 60_000)).toBe(false);
    expect(shouldLockOnResume(0, 60_000, 60_000)).toBe(true);
    expect(shouldLockOnResume(5_000, 5_000, 0)).toBe(true); // "al salir"
  });
  test('a clock that went backwards locks (fail closed)', () => {
    expect(shouldLockOnResume(10_000, 5_000, 60_000)).toBe(true);
  });
});

describe('easy-to-guess PINs', () => {
  test('are detected', () => {
    for (const p of ['0000', '111111', '1234', '123456', '4321', '987654', '1212', '121212']) expect([p, isObviousPin(p)]).toEqual([p, true]);
  });
  test('reasonable PINs are accepted', () => {
    for (const p of ['4829', '730514', '1357', '2468', '90210']) expect([p, isObviousPin(p)]).toEqual([p, false]);
  });
});
