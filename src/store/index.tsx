import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

import { clock, openPersistence } from '../data/open';
import type { Persistence, StorageInfo } from '../data/persistence';
import { type AppState, type Appearance, type Entry, initialState, type Language, type Op, type TriggerKey } from '../data/types';

export { TRIGGERS } from '../data/types';
export type { Appearance, AppState, Entry, Language, LessonProgress, Outcome, PastStreak, TriggerKey } from '../data/types';
export { initialState } from '../data/types';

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
  /** Replaces a help module's private data. `update` receives the current value (or undefined). */
  setModuleData: (module: string, update: (prev: unknown) => unknown) => void;
  reset: () => void;
};

type Ctx = {
  state: AppState;
  hydrated: boolean;
  actions: Actions;
  /** Where and how data is stored (encrypted SQLite or JSON fallback). */
  storage: StorageInfo | null;
  /** Last error while saving, if any (data stays in memory and the next save retries). */
  saveError: string | null;
};
const StoreContext = createContext<Ctx | null>(null);

type Change = { next: AppState; ops: Op[] } | null;

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(() => initialState());
  const [hydrated, setHydrated] = useState(false);
  const [storageInfo, setStorageInfo] = useState<StorageInfo | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const stateRef = useRef(state);
  const persistence = useRef<Persistence | null>(null);
  const queue = useRef<Promise<void>>(Promise.resolve());

  useEffect(() => {
    let alive = true;
    openPersistence()
      .then(async (p) => {
        persistence.current = p;
        const loaded = await p.load();
        if (!alive) return;
        if (loaded) {
          stateRef.current = loaded;
          setState(loaded);
        }
        setStorageInfo(p.info);
      })
      .catch((e) => setSaveError(e instanceof Error ? e.message : String(e)))
      .finally(() => alive && setHydrated(true));
    return () => {
      alive = false;
    };
  }, []);

  /** Applies a change in memory immediately and persists it in order, one change at a time. */
  const dispatch = useCallback((fn: (s: AppState) => Change) => {
    const change = fn(stateRef.current);
    if (!change) return;
    stateRef.current = change.next;
    setState(change.next);
    const p = persistence.current;
    if (!p || change.ops.length === 0) return;
    queue.current = queue.current
      .then(() => p.commit(change.next, change.ops))
      .then(() => setSaveError(null))
      .catch((e) => setSaveError(e instanceof Error ? e.message : String(e)));
  }, []);

  const actions = useMemo<Actions>(() => {
    return {
      completeOnboarding: ({ daysAgo, reasons }) =>
        dispatch((s) => {
          const streakStart = clock.now() - daysAgo * 86_400_000;
          const clean = reasons.map((r) => r.trim()).filter(Boolean);
          return {
            next: { ...s, onboarded: true, streakStart, reasons: clean },
            ops: [
              { t: 'setting', key: 'streakStart', value: streakStart },
              { t: 'reasons.set', reasons: clean },
              { t: 'setting', key: 'onboarded', value: true },
            ],
          };
        }),
      addEntry: (e) =>
        dispatch((s) => {
          const entry: Entry = { id: clock.newId(), ts: e.ts ?? clock.now(), intensity: e.intensity, triggers: e.triggers, note: e.note, outcome: e.outcome };
          return { next: { ...s, entries: [entry, ...s.entries] }, ops: [{ t: 'entry.add', entry }] };
        }),
      deleteEntry: (id) => dispatch((s) => ({ next: { ...s, entries: s.entries.filter((e) => e.id !== id) }, ops: [{ t: 'entry.delete', id }] })),
      relapse: ({ triggers, note, intensity = 3 }) =>
        dispatch((s) => {
          const now = clock.now();
          const streak = { id: clock.newId(), start: s.streakStart, end: now };
          const entry: Entry = { id: clock.newId(), ts: now, intensity, triggers, note, outcome: 'relapsed' };
          return {
            next: { ...s, pastStreaks: [...s.pastStreaks, streak], streakStart: now, entries: [entry, ...s.entries] },
            ops: [
              { t: 'streak.add', streak },
              { t: 'setting', key: 'streakStart', value: now },
              { t: 'entry.add', entry },
            ],
          };
        }),
      setReasons: (reasons) => dispatch((s) => ({ next: { ...s, reasons }, ops: [{ t: 'reasons.set', reasons }] })),
      setPartner: (partner) => dispatch((s) => ({ next: { ...s, partner }, ops: [{ t: 'setting', key: 'partner', value: partner }] })),
      setShieldDone: (shieldDone) => dispatch((s) => ({ next: { ...s, shieldDone }, ops: [{ t: 'setting', key: 'shieldDone', value: shieldDone }] })),
      setReminder: (reminder) => dispatch((s) => ({ next: { ...s, reminder }, ops: [{ t: 'setting', key: 'reminder', value: reminder }] })),
      setLanguage: (language) => dispatch((s) => ({ next: { ...s, language }, ops: [{ t: 'setting', key: 'language', value: language }] })),
      setAppearance: (appearance) => dispatch((s) => ({ next: { ...s, appearance }, ops: [{ t: 'setting', key: 'appearance', value: appearance }] })),
      saveReflection: (day, text) =>
        dispatch((s) => {
          const next = s.lessons[day]
            ? { ...s, lessons: { ...s.lessons, [day]: { ...s.lessons[day], reflection: text } } }
            : { ...s, drafts: { ...s.drafts, [day]: text } };
          return { next, ops: [{ t: 'lesson.reflection', day, text }] };
        }),
      completeLesson: (day, reflection) =>
        dispatch((s) => {
          const completedAt = s.lessons[day]?.completedAt ?? clock.now();
          const drafts = { ...s.drafts };
          delete drafts[day];
          return {
            next: { ...s, drafts, lessons: { ...s.lessons, [day]: { completedAt, reflection } } },
            ops: [{ t: 'lesson.complete', day, completedAt, reflection }],
          };
        }),
      setGameBest: (round) =>
        dispatch((s) => (round > s.gameBest ? { next: { ...s, gameBest: round }, ops: [{ t: 'setting', key: 'gameBest', value: round }] } : null)),
      setModuleData: (module, update) =>
        dispatch((s) => {
          const value = update(s.modules[module]);
          return { next: { ...s, modules: { ...s.modules, [module]: value } }, ops: [{ t: 'module.set', module, value }] };
        }),
      reset: () => dispatch(() => ({ next: initialState(clock.now()), ops: [{ t: 'reset' }] })),
    };
  }, [dispatch]);

  const value = useMemo(() => ({ state, hydrated, actions, storage: storageInfo, saveError }), [state, hydrated, actions, storageInfo, saveError]);
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

/** Like `useStore`, but returns null outside the provider (e.g. on the lock screen). */
export function useOptionalStore() {
  return useContext(StoreContext);
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
