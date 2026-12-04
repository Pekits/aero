import { useCallback, useMemo } from 'react';

import { interpolate, lookup, type Params, useI18n } from '../i18n';
import type { HelpModule } from './types';

/** `t()` / `tl()` over a module's own strings, in the app's current language. */
export function useModuleI18n(mod: Pick<HelpModule, 'strings'>) {
  const app = useI18n();
  const dict = mod.strings[app.lang];
  const t = useCallback(
    (key: string, params?: Params): string => {
      const v = lookup(dict, key);
      if (typeof v === 'string') return interpolate(v, params);
      if (v && typeof v === 'object' && 'other' in (v as object)) {
        const forms = v as { one: string; other: string };
        return interpolate(Number(params?.n ?? 0) === 1 ? forms.one : forms.other, params);
      }
      return key;
    },
    [dict],
  );
  const tl = useCallback((key: string): string[] => {
    const v = lookup(dict, key);
    return Array.isArray(v) ? (v as string[]) : [];
  }, [dict]);
  return useMemo(() => ({ t, tl, app }), [t, tl, app]);
}
