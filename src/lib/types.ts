export const TRIGGERS = [
  'boredom',
  'stress',
  'loneliness',
  'tiredness',
  'anxiety',
  'sadness',
  'socialMedia',
  'night',
  'alone',
  'other',
] as const;

export type Trigger = (typeof TRIGGERS)[number];

export type Outcome = 'resisted' | 'relapsed';

/** A logged urge, whether it was overcome or ended in a relapse. */
export interface UrgeEntry {
  id: string;
  /** ISO timestamp. */
  date: string;
  intensity: 1 | 2 | 3 | 4 | 5;
  triggers: Trigger[];
  note: string;
  outcome: Outcome;
}

/** A streak reset. */
export interface Relapse {
  id: string;
  date: string;
  /** Length of the streak that ended, in milliseconds. */
  streakMs: number;
  triggers: Trigger[];
  note: string;
}

export type Language = 'system' | 'es' | 'en';
export type DnsProvider = 'cloudflare' | 'cleanbrowsing';

export interface AppData {
  version: 1;
  onboarded: boolean;
  /** ISO timestamp of the start of the current streak. */
  streakStart: string;
  bestStreakMs: number;
  relapses: Relapse[];
  urges: UrgeEntry[];
  reasons: string[];
  partner: { name: string; phone: string };
  blocker: { configured: boolean; provider: DnsProvider; configuredAt: string | null };
  settings: {
    language: Language;
    reminder: { enabled: boolean; hour: number; minute: number };
  };
}

export function createInitialData(now = new Date()): AppData {
  return {
    version: 1,
    onboarded: false,
    streakStart: now.toISOString(),
    bestStreakMs: 0,
    relapses: [],
    urges: [],
    reasons: [],
    partner: { name: '', phone: '' },
    blocker: { configured: false, provider: 'cloudflare', configuredAt: null },
    settings: {
      language: 'system',
      reminder: { enabled: false, hour: 21, minute: 0 },
    },
  };
}
