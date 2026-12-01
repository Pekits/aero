import { router } from 'expo-router';
import { Check, RotateCcw } from 'lucide-react-native';
import React, { useState } from 'react';
import { View } from 'react-native';

import { useFeedback } from '../components/feedback';
import { SheetScreen } from '../components/layout';
import { Button, Chip, Field, SectionTitle, T, Touch } from '../components/ui';
import { useI18n } from '../i18n';
import { haptic } from '../lib/native';
import { TRIGGER_ICONS } from '../lib/triggers';
import { type Outcome, TRIGGERS, type TriggerKey, useStore } from '../store';
import { fonts, radius, spacing } from '../theme';
import { makeStyles, useTheme } from '../theme/ThemeProvider';

const INTENSITY_COLORS = ['#9CC7B5', '#B8C77A', '#E5B45A', '#EB9063', '#DD6B6B'];

export default function UrgeLog() {
  const styles = useStyles();
  const { colors } = useTheme();
  const { t, tl } = useI18n();
  const { actions } = useStore();
  const { toast } = useFeedback();
  const [intensity, setIntensity] = useState(3);
  const [triggers, setTriggers] = useState<TriggerKey[]>([]);
  const [note, setNote] = useState('');
  const [outcome, setOutcome] = useState<Outcome>('resisted');
  const labels = tl('urge.intensityLabels');

  const save = () => {
    if (outcome === 'relapsed') {
      router.replace({ pathname: '/relapse', params: { triggers: triggers.join(','), note, intensity: String(intensity) } });
      return;
    }
    haptic.success();
    actions.addEntry({ intensity, triggers, note: note.trim(), outcome });
    toast(t('urge.saved'));
    router.back();
  };

  return (
    <SheetScreen footer={<Button label={t('common.save')} onPress={save} />}>
      <T v="title">{t('urge.title')}</T>
      <T style={{ marginTop: 4, marginBottom: spacing.xl }}>{t('urge.subtitle')}</T>

      <SectionTitle title={t('urge.intensity')} />
      <View style={styles.intensityRow}>
        {[1, 2, 3, 4, 5].map((n) => {
          const on = n === intensity;
          return (
            <Touch
              key={n}
              onPress={() => {
                haptic.select();
                setIntensity(n);
              }}
              style={[styles.level, on && { borderColor: INTENSITY_COLORS[n - 1], backgroundColor: colors.surface }]}
              accessibilityRole="radio"
              accessibilityState={{ selected: on }}
              accessibilityLabel={labels[n - 1]}
            >
              <View style={styles.bars}>
                {[1, 2, 3, 4, 5].map((b) => (
                  <View key={b} style={[styles.bar, { height: 6 + b * 4 }, b <= n && { backgroundColor: INTENSITY_COLORS[n - 1] }]} />
                ))}
              </View>
              <T style={[styles.levelNum, on && { color: colors.ink }]}>{n}</T>
            </Touch>
          );
        })}
      </View>
      <T v="small" style={{ textAlign: 'center', marginTop: 8, color: colors.inkSoft }}>{labels[intensity - 1]}</T>

      <View style={{ marginTop: spacing.xl }}>
        <SectionTitle title={t('urge.triggers')} />
        <View style={styles.chips}>
          {TRIGGERS.map((k) => (
            <Chip
              key={k}
              label={t(`triggers.${k}`)}
              icon={TRIGGER_ICONS[k]}
              selected={triggers.includes(k)}
              onPress={() => setTriggers(triggers.includes(k) ? triggers.filter((x) => x !== k) : [...triggers, k])}
            />
          ))}
        </View>
      </View>

      <View style={{ marginTop: spacing.xl }}>
        <SectionTitle title={t('urge.outcome')} />
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <OutcomeCard label={t('urge.resisted')} on={outcome === 'resisted'} onPress={() => setOutcome('resisted')} tone="sage" />
          <OutcomeCard label={t('urge.relapsed')} on={outcome === 'relapsed'} onPress={() => setOutcome('relapsed')} tone="dawn" />
        </View>
      </View>

      <View style={{ marginTop: spacing.xl }}>
        <SectionTitle title={t('urge.note')} />
        <Field value={note} onChangeText={setNote} placeholder={t('urge.notePlaceholder')} multiline />
      </View>
    </SheetScreen>
  );
}

function OutcomeCard({ label, on, onPress, tone }: { label: string; on: boolean; onPress: () => void; tone: 'sage' | 'dawn' }) {
  const styles = useStyles();
  const { colors } = useTheme();
  const c = tone === 'sage' ? colors.sage : colors.dawn;
  const bg = tone === 'sage' ? colors.sageSoft : colors.dawnSoft;
  const Icon = tone === 'sage' ? Check : RotateCcw;
  return (
    <Touch onPress={onPress} style={[styles.outcome, on && { borderColor: c, backgroundColor: bg }]} accessibilityRole="radio" accessibilityState={{ selected: on }}>
      <View style={[styles.outcomeIcon, { backgroundColor: on ? c : colors.bgDeep }]}>
        <Icon size={16} color={on ? '#fff' : colors.inkFaint} strokeWidth={2.4} />
      </View>
      <T style={[styles.outcomeLabel, on && { color: colors.ink }]}>{label}</T>
    </Touch>
  );
}

const useStyles = makeStyles(({ colors, shadow }) => ({
  intensityRow: { flexDirection: 'row', gap: 8 },
  level: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.hairline,
    backgroundColor: colors.surfaceSoft,
    gap: 8,
  },
  bars: { flexDirection: 'row', alignItems: 'flex-end', gap: 2, height: 26 },
  bar: { width: 4, borderRadius: 2, backgroundColor: colors.inkGhost, opacity: 0.6 },
  levelNum: { fontFamily: fonts.bodyBold, fontSize: 14, color: colors.inkFaint },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  outcome: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 14,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.hairline,
    backgroundColor: colors.surfaceSoft,
  },
  outcomeIcon: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  outcomeLabel: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.inkSoft },
}));
