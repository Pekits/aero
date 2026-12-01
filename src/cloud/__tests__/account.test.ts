/**
 * @jest-environment node
 *
 * Contract tests with a fake Supabase client: they check what Aero sends and how it interprets
 * answers. They don't replace a test against the real project (see docs/sprints/sprint-3.md).
 */
import { type AuthClient, createAccountService, isValidCode, isValidEmail, mapError } from '../account';

function fakeClient(overrides: Partial<{ otp: unknown; verify: unknown; rpc: unknown; throwOn: string }> = {}) {
  const calls: { fn: string; args: unknown }[] = [];
  const res = (key: 'otp' | 'verify' | 'rpc') => ({ error: (overrides[key] as never) ?? null });
  const client: AuthClient = {
    auth: {
      signInWithOtp: async (c) => {
        calls.push({ fn: 'signInWithOtp', args: c });
        if (overrides.throwOn === 'otp') throw new TypeError('Network request failed');
        return res('otp');
      },
      verifyOtp: async (p) => (calls.push({ fn: 'verifyOtp', args: p }), res('verify')),
      signOut: async (o) => (calls.push({ fn: 'signOut', args: o }), { error: null }),
    },
    rpc: async (fn) => (calls.push({ fn: `rpc:${fn}`, args: null }), res('rpc')),
  };
  return { client, calls };
}

describe('validation', () => {
  test('emails', () => {
    expect(isValidEmail(' Nombre@Correo.cl ')).toBe(true);
    for (const e of ['', 'sin-arroba', 'a@b', 'a@.cl', 'a b@c.cl']) expect([e, isValidEmail(e)]).toEqual([e, false]);
  });
  test('codes', () => {
    expect(isValidCode('123456')).toBe(true);
    expect(isValidCode('12345')).toBe(false);
    expect(isValidCode('12a456')).toBe(false);
  });
});

describe('error mapping', () => {
  test('maps Supabase errors to messages the app can show', () => {
    expect(mapError({ name: 'AuthRetryableFetchError', status: 0 })).toBe('network');
    expect(mapError({ status: 429, code: 'over_email_send_rate_limit' })).toBe('rateLimited');
    expect(mapError({ status: 403, code: 'otp_expired' })).toBe('expiredCode');
    expect(mapError({ status: 400, code: 'email_address_invalid' })).toBe('invalidEmail');
    expect(mapError({ status: 401 })).toBe('invalidCode');
    expect(mapError({ status: 500, code: 'unexpected_failure' })).toBe('unknown');
  });
});

describe('account service', () => {
  test('sends the code to the normalised email and allows creating the account', async () => {
    const { client, calls } = fakeClient();
    expect(await createAccountService(client).sendCode('  Ana@Correo.CL ')).toEqual({ ok: true });
    expect(calls).toEqual([{ fn: 'signInWithOtp', args: { email: 'ana@correo.cl', options: { shouldCreateUser: true } } }]);
  });

  test('an invalid email never reaches the server', async () => {
    const { client, calls } = fakeClient();
    expect(await createAccountService(client).sendCode('no-es-correo')).toEqual({ ok: false, error: 'invalidEmail' });
    expect(calls).toEqual([]);
  });

  test('verifies the code as an email OTP', async () => {
    const { client, calls } = fakeClient();
    expect(await createAccountService(client).verifyCode('ana@correo.cl', ' 482915 ')).toEqual({ ok: true });
    expect(calls[0]).toEqual({ fn: 'verifyOtp', args: { email: 'ana@correo.cl', token: '482915', type: 'email' } });
  });

  test('reports a wrong or expired code', async () => {
    expect(await createAccountService(fakeClient({ verify: { status: 403, code: 'otp_expired' } }).client).verifyCode('a@b.cl', '111111')).toEqual({
      ok: false,
      error: 'expiredCode',
    });
  });

  test('a network failure is reported, not thrown', async () => {
    expect(await createAccountService(fakeClient({ throwOn: 'otp' }).client).sendCode('a@b.cl')).toEqual({ ok: false, error: 'network' });
  });

  test('signing out only affects this device', async () => {
    const { client, calls } = fakeClient();
    await createAccountService(client).signOut();
    expect(calls).toEqual([{ fn: 'signOut', args: { scope: 'local' } }]);
  });

  test('deleting the account calls the server function and then signs out', async () => {
    const { client, calls } = fakeClient();
    expect(await createAccountService(client).deleteAccount()).toEqual({ ok: true });
    expect(calls.map((c) => c.fn)).toEqual(['rpc:delete_my_account', 'signOut']);
  });

  test('if deleting fails, the user stays signed in and sees the error', async () => {
    const { client, calls } = fakeClient({ rpc: { status: 500 } });
    expect(await createAccountService(client).deleteAccount()).toEqual({ ok: false, error: 'unknown' });
    expect(calls.map((c) => c.fn)).toEqual(['rpc:delete_my_account']);
  });
});
