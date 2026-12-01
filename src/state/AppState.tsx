import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { fmt, getDictionary, plural, resolveLocale, type Dictionary, type Locale } from '@/i18n';
import { newId } from '@/lib/id';
import { DAY_MS, currentStreakMs } from '@/lib/stats';
import { createInitialData, type AppData, type Trigger, type UrgeEntry } from '@/lib/types';

const STORAGE_KEY = 'aero:data:v1';

type NewUrge = Omit<UrgeEntry, 'id' | 'date'>;

interface AppStateValue {
  data: AppData;
  locale: Locale;
  d: Dictionary;
  fmt: typeof fmt;
  plural: typeof plural;
  completeOnboarding(daysAgo: number, reasons: string[]): void;
  logUrge(urge: NewUrge): void;
  deleteUrge(id: string): void;
  relapse(triggers: Trigger[], note: string): void;
  update(patch: (data: AppData) => AppData): void;
  resetAll(): void;
}

const AppStateContext = createContext<AppStateValue | null>(null);

/** Fills in fields added after the data was first saved. */
function migrate(raw: unknown): AppData {
  const base = createInitialData();
  if (!raw || typeof raw !== 'object') return base;
  const saved = raw as Partial<AppData>;
  return {
    ...base,
    ...saved,
    partner: { ...base.partner, ...saved.partner },
    blocker: { ...base.blocker, ...saved.blocker },
    settings: {
      ...base.settings,
      ...saved.settings,
      reminder: { ...base.settings.reminder, ...saved.settings?.reminder },
    },
  };
}

/** Ends the current streak now, keeping the best streak and a record of the relapse. */
function withRelapse(data: AppData, id: string, triggers: Trigger[], note: string): AppData {
  const now = Date.now();
  const streakMs = currentStreakMs(data, now);
  return {
    ...data,
    streakStart: new Date(now).toISOString(),
    bestStreakMs: Math.max(data.bestStreakMs, streakMs),
    relapses: [{ id, date: new Date(now).toISOString(), streakMs, triggers, note }, ...data.relapses],
  };
}

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData | null>(null);
  const loaded = useRef(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((json) => setData(migrate(json ? JSON.parse(json) : null)))
      .catch(() => setData(createInitialData()))
      .finally(() => {
        loaded.current = true;
      });
  }, []);

  useEffect(() => {
    if (!loaded.current || !data) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data)).catch(() => {});
  }, [data]);

  const update = useCallback((patch: (data: AppData) => AppData) => {
    setData((prev) => (prev ? patch(prev) : prev));
  }, []);

  const value = useMemo<AppStateValue | null>(() => {
    if (!data) return null;
    const locale = resolveLocale(data.settings.language);
    return {
      data,
      locale,
      d: getDictionary(locale),
      fmt,
      plural,
      update,
      completeOnboarding(daysAgo, reasons) {
        update((prev) => ({
          ...prev,
          onboarded: true,
          streakStart: new Date(Date.now() - daysAgo * DAY_MS).toISOString(),
          reasons: reasons.map((r) => r.trim()).filter(Boolean),
        }));
      },
      logUrge(urge) {
        const entry: UrgeEntry = { ...urge, id: newId(), date: new Date().toISOString() };
        update((prev) => {
          const next = { ...prev, urges: [entry, ...prev.urges] };
          return entry.outcome === 'relapsed' ? withRelapse(next, entry.id, entry.triggers, entry.note) : next;
        });
      },
      deleteUrge(id) {
        update((prev) => ({ ...prev, urges: prev.urges.filter((u) => u.id !== id) }));
      },
      relapse(triggers, note) {
        update((prev) => withRelapse(prev, newId(), triggers, note));
      },
      resetAll() {
        setData({ ...createInitialData() });
      },
    };
  }, [data, update]);

  // Keep the native splash screen look until saved data is loaded.
  if (!value) return null;
  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useApp(): AppStateValue {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error('useApp must be used inside AppStateProvider');
  return ctx;
}

/** Re-renders every `intervalMs` and returns the current time. */
export function useNow(intervalMs = 1000): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
}
