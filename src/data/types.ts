/**
 * Domain types shared by the data layer and the UI. Kept free of React/Expo imports so the
 * data layer can be tested in plain Node.
 */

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

export type PastStreak = { id?: string; start: number; end: number };
export type LessonProgress = { completedAt: number; reflection: string };
export type Partner = { name: string; phone: string } | null;
export type Reminder = { enabled: boolean; hour: number; minute: number };

/** The in-memory model the screens work with. Persisted by a `Persistence` backend. */
export type AppState = {
  version: 1;
  onboarded: boolean;
  streakStart: number;
  pastStreaks: PastStreak[];
  reasons: string[];
  entries: Entry[];
  partner: Partner;
  shieldDone: boolean;
  reminder: Reminder;
  language: Language;
  appearance: Appearance;
  /** Guided program: completed lessons by day number. */
  lessons: Record<number, LessonProgress>;
  /** Reflection text for lessons not completed yet. */
  drafts: Record<number, string>;
  /** Best round reached in the Constellation game. */
  gameBest: number;
  /**
   * Private data of each help module (`src/modules`), keyed by module id. Each module owns the
   * shape of its value; the data layer stores it as JSON and never interprets it.
   */
  modules: Record<string, unknown>;
};

export const initialState = (now = Date.now()): AppState => ({
  version: 1,
  onboarded: false,
  streakStart: now,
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
  modules: {},
});

/** Settings stored as key/value pairs. */
export type Settings = {
  onboarded: boolean;
  streakStart: number;
  partner: Partner;
  shieldDone: boolean;
  reminder: Reminder;
  language: Language;
  appearance: Appearance;
  gameBest: number;
};
export type SettingKey = keyof Settings;
export const SETTING_KEYS: SettingKey[] = ['onboarded', 'streakStart', 'partner', 'shieldDone', 'reminder', 'language', 'appearance', 'gameBest'];

/**
 * A change to persist. The store computes the new in-memory state and the list of changes;
 * the backend applies the changes (SQLite: granular writes in one transaction).
 */
export type Op =
  | { t: 'setting'; key: SettingKey; value: Settings[SettingKey] }
  | { t: 'entry.add'; entry: Entry }
  | { t: 'entry.delete'; id: string }
  | { t: 'streak.add'; streak: Required<PastStreak> }
  | { t: 'reasons.set'; reasons: string[] }
  | { t: 'lesson.reflection'; day: number; text: string }
  | { t: 'lesson.complete'; day: number; completedAt: number; reflection: string }
  | { t: 'module.set'; module: string; value: unknown }
  | { t: 'reset' };
