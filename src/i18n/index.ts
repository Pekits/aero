import { getLocales } from 'expo-localization';

import type { Language } from '@/lib/types';
import { en } from './en';
import { es, type Dictionary } from './es';

export type Locale = 'es' | 'en';
export type { Dictionary };

const dictionaries: Record<Locale, Dictionary> = { es, en };

export function resolveLocale(language: Language): Locale {
  if (language !== 'system') return language;
  const code = getLocales()[0]?.languageCode;
  // Spanish by default: it is the app's primary audience.
  return code === 'en' ? 'en' : 'es';
}

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}

/** Replaces `{{key}}` placeholders. */
export function fmt(template: string, params: Record<string, string | number> = {}): string {
  return template.replace(/\{\{(\w+)\}\}/g, (_, key: string) => String(params[key] ?? ''));
}

export function plural(forms: { one: string; other: string }, n: number): string {
  return fmt(n === 1 ? forms.one : forms.other, { n });
}
