/**
 * Supabase project settings, read at build time from EXPO_PUBLIC_* variables (see .env.example).
 * Only public values belong here: the project URL and the "anon" key. Data access is enforced on
 * the server by Row Level Security. The service_role key must never be added to the app.
 */
const url = process.env.EXPO_PUBLIC_SUPABASE_URL?.trim() ?? '';
const anonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY?.trim() ?? '';

export const cloudConfig = /^https?:\/\/.+/.test(url) && anonKey.length > 20 ? { url, anonKey } : null;
