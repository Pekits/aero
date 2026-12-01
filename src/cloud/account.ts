/**
 * Account operations on top of Supabase Auth, kept independent of React so they can be tested with
 * a fake client. Sign-in is by a one-time code sent by email: no password to forget or reuse, and
 * "recovering access" is just requesting a new code.
 *
 * The account is only used to sync ENCRYPTED data between devices. It does not unlock that data:
 * the recovery code (see security/crypto.ts) does.
 */

export type AccountError = 'invalidEmail' | 'invalidCode' | 'expiredCode' | 'rateLimited' | 'network' | 'disabled' | 'unknown';
export type Result = { ok: true } | { ok: false; error: AccountError };

type SupaError = { name?: string; message?: string; status?: number; code?: string } | null;

/** The subset of the Supabase client the account features use. */
export type AuthClient = {
  auth: {
    signInWithOtp: (c: { email: string; options?: { shouldCreateUser?: boolean } }) => Promise<{ error: SupaError }>;
    verifyOtp: (p: { email: string; token: string; type: 'email' }) => Promise<{ data?: unknown; error: SupaError }>;
    signOut: (o?: { scope?: 'global' | 'local' | 'others' }) => Promise<{ error: SupaError }>;
  };
  rpc: (fn: string) => PromiseLike<{ error: SupaError }>;
};

export const normalizeEmail = (email: string) => email.trim().toLowerCase();

export function isValidEmail(email: string) {
  const e = normalizeEmail(email);
  return e.length <= 254 && /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(e);
}

/** Supabase sends 6-digit codes by default (configurable up to 10). */
export const isValidCode = (code: string) => /^\d{6,10}$/.test(code.trim());

export function mapError(e: SupaError): AccountError {
  if (!e) return 'unknown';
  const code = e.code ?? '';
  if (e.name === 'AuthRetryableFetchError' || e.status === 0 || /network|fetch/i.test(e.message ?? '')) return 'network';
  if (e.status === 429 || code.includes('rate_limit')) return 'rateLimited';
  if (code === 'otp_expired') return 'expiredCode';
  if (code === 'email_address_invalid' || code === 'validation_failed') return 'invalidEmail';
  if (code === 'otp_disabled' || code === 'signup_disabled') return 'disabled';
  if (e.status === 401 || e.status === 403) return 'invalidCode';
  return 'unknown';
}

export function createAccountService(client: AuthClient) {
  return {
    /** Sends a sign-in code. Creates the account the first time (only the email is stored). */
    async sendCode(email: string): Promise<Result> {
      if (!isValidEmail(email)) return { ok: false, error: 'invalidEmail' };
      try {
        const { error } = await client.auth.signInWithOtp({ email: normalizeEmail(email), options: { shouldCreateUser: true } });
        return error ? { ok: false, error: mapError(error) } : { ok: true };
      } catch {
        return { ok: false, error: 'network' };
      }
    },

    async verifyCode(email: string, code: string): Promise<Result> {
      if (!isValidCode(code)) return { ok: false, error: 'invalidCode' };
      try {
        const { error } = await client.auth.verifyOtp({ email: normalizeEmail(email), token: code.trim(), type: 'email' });
        return error ? { ok: false, error: mapError(error) } : { ok: true };
      } catch {
        return { ok: false, error: 'network' };
      }
    },

    /** Signs out on this device only. Local data stays on the phone. */
    async signOut(): Promise<Result> {
      try {
        const { error } = await client.auth.signOut({ scope: 'local' });
        return error ? { ok: false, error: mapError(error) } : { ok: true };
      } catch {
        return { ok: false, error: 'network' };
      }
    },

    /**
     * Permanently deletes the account and everything stored for it in the cloud, then signs out.
     * Data on this phone is not touched (the user can delete it separately in Settings).
     */
    async deleteAccount(): Promise<Result> {
      try {
        const { error } = await client.rpc('delete_my_account');
        if (error) return { ok: false, error: mapError(error) };
      } catch {
        return { ok: false, error: 'network' };
      }
      await client.auth.signOut({ scope: 'local' }).catch(() => undefined);
      return { ok: true };
    },
  };
}

export type AccountService = ReturnType<typeof createAccountService>;
