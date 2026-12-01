import { router } from 'expo-router';
import { Lock } from 'lucide-react-native';

import { useI18n } from '../i18n';
import { programProgress } from '../lib/program';
import { useStore } from '../store';
import type { Theme } from '../theme/ThemeProvider';
import { useFeedback } from './feedback';

export const toneColors = (t: Theme, tone: 'sky' | 'lilac' | 'sage' | 'dawn') =>
  ({
    sky: { fg: t.colors.sky, bg: t.colors.skySoft },
    lilac: { fg: t.colors.lilac, bg: t.colors.lilacSoft },
    sage: { fg: t.colors.sage, bg: t.colors.sageSoft },
    dawn: { fg: t.colors.dawn, bg: t.colors.dawnSoft },
  })[tone];

/** Opens a lesson, or explains why it can't be opened yet. */
export function useOpenLesson() {
  const { state } = useStore();
  const { t } = useI18n();
  const { toast } = useFeedback();
  return async (day: number) => {
    const p = programProgress(state);
    const st = p.status(day);
    if (st === 'locked') {
      toast(t('program.locked', { n: p.current ?? day }), Lock);
      return;
    }
    router.push({ pathname: '/lesson/[day]', params: { day: String(day) } });
  };
}

