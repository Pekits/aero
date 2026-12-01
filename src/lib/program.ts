import { Eye, Lightbulb, type LucideIcon, ShieldCheck, Sprout } from 'lucide-react-native';

import { useI18n } from '../i18n';
import { programEn } from '../program/en';
import { programEs } from '../program/es';
import type { LessonText, ModuleKey, ProgramText } from '../program/types';
import type { AppState } from '../store';
import { startOfDay } from './stats';

export const TOTAL_DAYS = 30;
export const FREE_DAYS = 7;

export const MODULES: { key: ModuleKey; from: number; to: number; icon: LucideIcon; tone: 'sky' | 'lilac' | 'sage' | 'dawn' }[] = [
  { key: 'understand', from: 1, to: 7, icon: Lightbulb, tone: 'sky' },
  { key: 'observe', from: 8, to: 14, icon: Eye, tone: 'lilac' },
  { key: 'protect', from: 15, to: 21, icon: ShieldCheck, tone: 'sage' },
  { key: 'build', from: 22, to: 30, icon: Sprout, tone: 'dawn' },
];

export const moduleOf = (day: number) => MODULES.find((m) => day >= m.from && day <= m.to) ?? MODULES[0];

/** Reading time from word count, rounded to whole minutes (3–6). */
export function minutesFor(l: LessonText) {
  const words = [...l.body, l.key, ...(l.practice ?? []), l.prompt].join(' ').split(/\s+/).length;
  return Math.min(6, Math.max(3, Math.round(words / 70)));
}

export type LessonStatus = 'done' | 'current' | 'locked' | 'plus';

export function programProgress(state: Pick<AppState, 'lessons' | 'plus'>, now = Date.now()) {
  const completed = Object.keys(state.lessons).length;
  let current: number | null = null;
  for (let d = 1; d <= TOTAL_DAYS; d++) {
    if (!state.lessons[d]) {
      current = d;
      break;
    }
  }
  const today = startOfDay(now);
  const doneToday = Object.values(state.lessons).some((l) => l.completedAt >= today);
  const status = (day: number): LessonStatus => {
    if (state.lessons[day]) return 'done';
    if (day > FREE_DAYS && !state.plus) return 'plus';
    if (current !== null && day <= current) return 'current';
    return 'locked';
  };
  return { completed, current, doneToday, finished: current === null, status };
}

export function useProgram(): ProgramText {
  const { lang } = useI18n();
  return lang === 'en' ? programEn : programEs;
}
