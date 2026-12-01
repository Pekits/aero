import { router } from 'expo-router';
import { Lock, Sparkles } from 'lucide-react-native';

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
  const { state, actions } = useStore();
  const { t } = useI18n();
  const { toast, confirm } = useFeedback();
  return async (day: number) => {
    const p = programProgress(state);
    const st = p.status(day);
    if (st === 'plus') {
      const ok = await confirm({ title: t('program.plusTitle'), body: t('program.plusBody'), confirm: t('program.plusConfirm'), cancel: t('common.cancel') });
      if (!ok) return;
      actions.setPlus(true);
      toast(t('program.plusOn'), Sparkles);
      if (p.current !== null && day > p.current) return;
    } else if (st === 'locked') {
      toast(t('program.locked', { n: p.current ?? day }), Lock);
      return;
    }
    router.push({ pathname: '/lesson/[day]', params: { day: String(day) } });
  };
}

