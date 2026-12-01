import { router, useLocalSearchParams } from 'expo-router';
import { Heart } from 'lucide-react-native';
import React, { useState } from 'react';
import { View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { useFeedback } from '../components/feedback';
import { SheetScreen } from '../components/layout';
import { Button, Card, Chip, Field, SectionTitle, T } from '../components/ui';
import { Sunrise } from '../components/visuals';
import { useI18n } from '../i18n';
import { splitDuration } from '../lib/stats';
import { TRIGGER_ICONS } from '../lib/triggers';
import { TRIGGERS, type TriggerKey, useStore } from '../store';
import { fonts, radius, spacing } from '../theme';
import { makeStyles, useTheme } from '../theme/ThemeProvider';

export default function Relapse() {
  const styles = useStyles();
  const { colors } = useTheme();
  const params = useLocalSearchParams<{ triggers?: string; note?: string; intensity?: string }>();
  const { t } = useI18n();
  const { state, actions } = useStore();
  const { toast } = useFeedback();
  const [triggers, setTriggers] = useState<TriggerKey[]>(
    (params.triggers ?? '').split(',').filter((x): x is TriggerKey => (TRIGGERS as readonly string[]).includes(x)),
  );
  const [note, setNote] = useState(params.note ?? '');
  const [now] = useState(() => Date.now());
  const d = splitDuration(now - state.streakStart);
  const streakLabel = d.days > 0 ? t('common.days', { n: d.days }) : `${d.hours} h ${d.minutes} min`;

  const confirm = () => {
    actions.relapse({ triggers, note: note.trim(), intensity: params.intensity ? Number(params.intensity) : 3 });
    toast(t('relapse.toast'), Heart);
    router.dismissTo('/');
  };

  return (
    <SheetScreen variant="dawn" footer={<Button label={t('relapse.confirm')} kind="dawn" onPress={confirm} />}>
      <Animated.View entering={FadeInDown.duration(500)} style={{ alignItems: 'center', marginBottom: spacing.md }}>
        <Sunrise width={240} />
      </Animated.View>
      <T v="overline" style={{ color: colors.dawnDeep }}>{t('relapse.overline')}</T>
      <T v="title" style={{ marginTop: 6 }}>{t('relapse.title')}</T>
      <T style={{ marginTop: 10 }}>{t('relapse.body')}</T>

      <Card style={styles.streak}>
        <T v="overline">{t('relapse.lastStreak')}</T>
        <T style={styles.streakValue}>{streakLabel}</T>
        <T v="small" style={{ color: colors.inkSoft, lineHeight: 19 }}>{t('relapse.keeps')}</T>
      </Card>

      <View style={{ marginTop: spacing.xl }}>
        <SectionTitle title={t('relapse.whatHappened')} />
        <View style={styles.chips}>
          {TRIGGERS.map((k) => (
            <Chip
              key={k}
              tone="dawn"
              label={t(`triggers.${k}`)}
              icon={TRIGGER_ICONS[k]}
              selected={triggers.includes(k)}
              onPress={() => setTriggers(triggers.includes(k) ? triggers.filter((x) => x !== k) : [...triggers, k])}
            />
          ))}
        </View>
      </View>

      <View style={{ marginTop: spacing.xl }}>
        <SectionTitle title={t('relapse.note')} />
        <Field value={note} onChangeText={setNote} placeholder={t('relapse.notePlaceholder')} multiline />
      </View>
    </SheetScreen>
  );
}

const useStyles = makeStyles(({ colors, shadow }) => ({
  streak: { marginTop: spacing.xl, gap: 4 },
  streakValue: { fontFamily: fonts.display, fontSize: 34, lineHeight: 40, color: colors.ink, letterSpacing: -0.6, marginBottom: 4 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
}));
