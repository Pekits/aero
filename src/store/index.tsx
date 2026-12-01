import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

import { storage } from '../lib/storage';

export const TRIGGERS = ['boredom', 'stress', 'loneliness', 'tiredness', 'anxiety', 'sadness', 'socialMedia', 'night', 'alone', 'other'] as const;
export type TriggerKey = (typeof TRIGGERS)[number];
export type Outcome = 'resisted' | 'relapsed';
export type Language = 'system' | 'es' | 'en';
export type Appearance = 'system' | 'light' | 'dark';

export type Entry = {
  id: string;
  ts: number;
  intensity: number; // 1–5
  triggers: TriggerKey[];
  note: string;
  outcome: Outcome;
};

export type PastStreak = { start: number; end: number };
export type LessonProgress = { completedAt: number; reflection: string };

export type AppState = {
  version: 1;
  onboarded: boolean;
  streakStart: number;
  pastStreaks: PastStreak[];
  reasons: string[];
  entries: Entry[];
  partner: { name: string; phone: string } | null;
  shieldDone: boolean;
  reminder: { enabled: boolean; hour: number; minute: number };
  language: Language;
  appearance: Appearance;
  /** Guided program: completed lessons by day number. */
  lessons: Record<number, LessonProgress>;
  /** Unsaved reflection text for lessons not completed yet. */
  drafts: Record<number, string>;
  /** Best round reached in the Constellation game. */
  gameBest: number;
};

const STORAGE_KEY = 'aero:state:v1';

export const initialState = (): AppState => ({
  version: 1,
  onboarded: false,
  streakStart: Date.now(),
  pastStreaks: [],
  reasons: [],
  entries: [],
  partner: null,
  shieldDone: false,
  reminder: { enabled: false, hour: 21, minute: 0 },
  language: 'system',
  appearance: 'system',
  lessons: {},
  drafts: {},
  gameBest: 0,
});

const uid = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

type Actions = {
  completeOnboarding: (p: { daysAgo: number; reasons: string[] }) => void;
  addEntry: (e: Omit<Entry, 'id' | 'ts'> & { ts?: number }) => void;
  deleteEntry: (id: string) => void;
  relapse: (p: { triggers: TriggerKey[]; note: string; intensity?: number }) => void;
  setReasons: (reasons: string[]) => void;
  setPartner: (p: AppState['partner']) => void;
  setShieldDone: (v: boolean) => void;
  setReminder: (r: AppState['reminder']) => void;
  setLanguage: (l: Language) => void;
  setAppearance: (a: Appearance) => void;
  saveReflection: (day: number, text: string) => void;
  completeLesson: (day: number, reflection: string) => void;
  setGameBest: (round: number) => void;
  reset: () => void;
};

type Ctx = { state: AppState; hydrated: boolean; actions: Actions };
const StoreContext = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(initialState);
  const [hydrated, setHydrated] = useState(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    storage
      .getItem(STORAGE_KEY)
      .then((raw) => {
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<AppState>;
          setState({ ...initialState(), ...parsed });
        }
      })
      .catch(() => {})
      .finally(() => setHydrated(true));
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      storage.setItem(STORAGE_KEY, JSON.stringify(state)).catch(() => {});
    }, 250);
  }, [state, hydrated]);

  const update = useCallback((fn: (s: AppState) => AppState) => setState(fn), []);

  const actions = useMemo<Actions>(
    () => ({
      completeOnboarding: ({ daysAgo, reasons }) =>
        update((s) => ({
          ...s,
          onboarded: true,
          streakStart: Date.now() - daysAgo * 86_400_000,
          reasons: reasons.map((r) => r.trim()).filter(Boolean),
        })),
      addEntry: (e) =>
        update((s) => ({
          ...s,
          entries: [{ id: uid(), ts: e.ts ?? Date.now(), intensity: e.intensity, triggers: e.triggers, note: e.note, outcome: e.outcome }, ...s.entries],
        })),
      deleteEntry: (id) => update((s) => ({ ...s, entries: s.entries.filter((e) => e.id !== id) })),
      relapse: ({ triggers, note, intensity = 3 }) => {
        const now = Date.now();
        update((s) => ({
          ...s,
          pastStreaks: [...s.pastStreaks, { start: s.streakStart, end: now }],
          streakStart: now,
          entries: [{ id: uid(), ts: now, intensity, triggers, note, outcome: 'relapsed' }, ...s.entries],
        }));
      },
      setReasons: (reasons) => update((s) => ({ ...s, reasons })),
      setPartner: (partner) => update((s) => ({ ...s, partner })),
      setShieldDone: (shieldDone) => update((s) => ({ ...s, shieldDone })),
      setReminder: (reminder) => update((s) => ({ ...s, reminder })),
      setLanguage: (language) => update((s) => ({ ...s, language })),
      setAppearance: (appearance) => update((s) => ({ ...s, appearance })),
      saveReflection: (day, text) =>
        update((s) =>
          s.lessons[day]
            ? { ...s, lessons: { ...s.lessons, [day]: { ...s.lessons[day], reflection: text } } }
            : { ...s, drafts: { ...s.drafts, [day]: text } },
        ),
      completeLesson: (day, reflection) =>
        update((s) => {
          const drafts = { ...s.drafts };
          delete drafts[day];
          return { ...s, drafts, lessons: { ...s.lessons, [day]: { completedAt: s.lessons[day]?.completedAt ?? Date.now(), reflection } } };
        }),
      setGameBest: (round) => update((s) => (round > s.gameBest ? { ...s, gameBest: round } : s)),
      reset: () => {
        storage.removeItem(STORAGE_KEY).catch(() => {});
        setState(initialState());
      },
    }),
    [update],
  );

  const value = useMemo(() => ({ state, hydrated, actions }), [state, hydrated, actions]);
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
