import { getLocales } from 'expo-localization';
import { useCallback, useMemo } from 'react';

import { useOptionalStore } from '../store';
import { en } from './en';
import { es, type Dict } from './es';

export type Lang = 'es' | 'en';
const dicts: Record<Lang, Dict> = { es, en };

function systemLang(): Lang {
  try {
    const code = getLocales()[0]?.languageCode ?? 'es';
    return code === 'en' ? 'en' : 'es';
  } catch {
    return 'es';
  }
}

export type Params = Record<string, string | number>;

export function lookup(dict: object, key: string): unknown {
  return key.split('.').reduce<unknown>((o, k) => (o && typeof o === 'object' ? (o as Record<string, unknown>)[k] : undefined), dict);
}

export function interpolate(s: string, params?: Params) {
  if (!params) return s;
  return s.replace(/\{\{(\w+)\}\}/g, (_, k) => (params[k] !== undefined ? String(params[k]) : ''));
}

export function useI18n() {
  const store = useOptionalStore();
  const language = store?.state.language ?? 'system';
  const lang: Lang = language === 'system' ? systemLang() : language;
  const dict = dicts[lang];

  const t = useCallback(
    (key: string, params?: Params): string => {
      const v = lookup(dict, key);
      if (typeof v === 'string') return interpolate(v, params);
      if (v && typeof v === 'object' && 'other' in (v as object)) {
        const n = Number(params?.n ?? 0);
        const forms = v as { one: string; other: string };
        return interpolate(n === 1 ? forms.one : forms.other, params);
      }
      return key;
    },
    [dict],
  );

  /** Arrays (lists of steps, quotes…) */
  const tl = useCallback((key: string): string[] => {
    const v = lookup(dict, key);
    return Array.isArray(v) ? (v as string[]) : [];
  }, [dict]);

  const locale = lang === 'es' ? 'es-ES' : 'en-US';
  return useMemo(() => ({ t, tl, lang, locale, dict }), [t, tl, lang, locale, dict]);
}
