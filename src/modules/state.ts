import { useCallback, useMemo } from 'react';

import { useStore } from '../store';

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

/**
 * Private, persisted state of a module (encrypted SQLite in the app). The stored value is merged
 * over `defaults`, so a module can add fields in a later version without a migration.
 * Keep it small: it is saved as one JSON document on every change.
 */
export function useModuleState<T extends Record<string, unknown>>(id: string, defaults: T) {
  const { state, actions } = useStore();
  const raw = state.modules[id];
  const value = useMemo<T>(() => (isObj(raw) ? { ...defaults, ...(raw as Partial<T>) } : defaults), [raw, defaults]);
  const update = useCallback(
    (fn: (prev: T) => T) => actions.setModuleData(id, (prev) => fn(isObj(prev) ? { ...defaults, ...(prev as Partial<T>) } : defaults)),
    [actions, id, defaults],
  );
  return [value, update] as const;
}
