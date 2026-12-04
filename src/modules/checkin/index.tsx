import { router } from 'expo-router';
import { ArrowRight, CalendarCheck, Check } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { View } from 'react-native';

import { useFeedback } from '../../components/feedback';
import { Button, Card, IconBadge, SectionTitle, Segmented, T, Touch } from '../../components/ui';
import { clock } from '../../data/open';
import { haptic } from '../../lib/native';
import { fonts, radius, spacing } from '../../theme';
import { makeStyles, useTheme } from '../../theme/ThemeProvider';
import { useModuleI18n } from '../i18n';
import { useModuleState } from '../state';
import type { HelpModule } from '../types';
import { strings } from './strings';
import { type CheckIn, type CheckInData, hintFor, lastDays, saveCheckIn, type Scale, summary, todayCheckIn } from './logic';

const DEFAULTS: CheckInData = { days: {} };
const SCALES = ['mood', 'stress', 'urge'] as const;


const useCheckIns = () => useModuleState('checkin', DEFAULTS);

function ScalePicker({ value, onChange, labels, label }: { value: Scale; onChange: (v: Scale) => void; labels: string[]; label: string }) {
  const s = useStyles();
  const { colors } = useTheme();
  return (
    <View style={{ marginBottom: spacing.lg }}>
      <T v="bodyStrong">{label}</T>
      <View style={s.scale}>
        {([1, 2, 3, 4, 5] as Scale[]).map((n) => {
          const on = n === value;
          return (
            <Touch
              key={n}
              onPress={() => {
                haptic.select();
                onChange(n);
              }}
              style={[s.dot, on && { backgroundColor: colors.sky, borderColor: colors.sky }]}
              accessibilityRole="radio"
              accessibilityState={{ selected: on }}
              accessibilityLabel={`${label} ${n}`}
            >
              <T style={[s.dotText, on && { color: colors.onAccent }]}>{n}</T>
            </Touch>
          );
        })}
      </View>
      <View style={s.scaleEnds}>
        <T v="small">{labels[0]}</T>
        <T v="small">{labels[1]}</T>
      </View>
    </View>
  );
}

function WeekBars({ data }: { data: CheckInData }) {
  const s = useStyles();
  const { colors } = useTheme();
  const days = lastDays(data, 7);
  return (
    <View style={s.bars}>
      {days.map((d) => (
        <View key={d.key} style={s.barCol}>
          <View style={s.barTrack}>
            {d.checkIn ? <View style={[s.bar, { height: `${d.checkIn.mood * 20}%`, backgroundColor: d.checkIn.used ? colors.dawn : colors.sage }]} /> : null}
          </View>
          <T v="small" style={{ fontSize: 11 }}>{d.key.slice(8)}</T>
        </View>
      ))}
    </View>
  );
}

function CheckInScreen() {
  const { t, tl } = useModuleI18n({ strings });
  const { toast } = useFeedback();
  const [data, update] = useCheckIns();
  const today = todayCheckIn(data);
  const [form, setForm] = useState<Omit<CheckIn, 'ts'>>(() => today ?? { mood: 3, stress: 3, urge: 2, used: false });
  const [savedHint, setSavedHint] = useState<string | null>(today ? hintFor(today) : null);
  const week = useMemo(() => summary(data), [data]);

  const save = () => {
    const c: CheckIn = { ...form, ts: clock.now() };
    haptic.success();
    update((d) => saveCheckIn(d, c));
    setSavedHint(hintFor(c));
    toast(t('saved'));
  };

  return (
    <>
      <Card tone="sky" style={{ marginBottom: spacing.lg }}>
        <T>{t('why')}</T>
      </Card>
      <Card>
        <T v="h3" style={{ marginBottom: spacing.md }}>{t('question')}</T>
        {SCALES.map((k) => (
          <ScalePicker key={k} label={t(k)} labels={tl(`lowHigh.${k}`)} value={form[k]} onChange={(v) => setForm({ ...form, [k]: v })} />
        ))}
        <T v="bodyStrong" style={{ marginBottom: spacing.sm }}>{t('used')}</T>
        <Segmented
          value={form.used ? 'yes' : 'no'}
          onChange={(k) => setForm({ ...form, used: k === 'yes' })}
          options={[
            { key: 'no', label: t('usedNo') },
            { key: 'yes', label: t('usedYes') },
          ]}
        />
        {form.used ? <T v="small" style={{ marginTop: spacing.sm }}>{t('usedNote')}</T> : null}
        <Button label={today ? t('update') : t('save')} icon={Check} onPress={save} style={{ marginTop: spacing.lg }} />
      </Card>

      {savedHint ? (
        <Card tone="soft" style={{ marginTop: spacing.md, gap: spacing.sm }}>
          <T v="bodyStrong">{t(savedHint)}</T>
          {savedHint === 'hintUrge' || savedHint === 'hintStress' ? (
            <Button label={t('openSos')} kind="dawn" size="md" onPress={() => router.push('/sos')} />
          ) : null}
        </Card>
      ) : null}

      <SectionTitle title={t('week')} />
      <Card>
        <WeekBars data={data} />
        {week ? <T v="small" style={{ marginTop: spacing.sm }}>{t('avg', { mood: week.mood, stress: week.stress, urge: week.urge })}</T> : null}
      </Card>
    </>
  );
}

function CheckInHomeCard() {
  const { t } = useModuleI18n({ strings });
  const { colors, shadow } = useTheme();
  const s = useStyles();
  const [data] = useCheckIns();
  const done = !!todayCheckIn(data);
  return (
    <Touch
      scale={0.98}
      style={[s.home, shadow(1)]}
      onPress={() => router.push({ pathname: '/tool/[id]', params: { id: 'checkin' } })}
      accessibilityRole="button"
    >
      <IconBadge icon={done ? Check : CalendarCheck} color={done ? colors.sage : colors.lilac} bg={done ? colors.sageSoft : colors.lilacSoft} size={44} />
      <View style={{ flex: 1 }}>
        <T v="h3">{done ? t('cardDone') : t('cardTitle')}</T>
        {done ? <WeekBars data={data} /> : <T v="small" style={{ marginTop: 2 }}>{t('cardBody')}</T>}
      </View>
      <ArrowRight size={20} color={colors.inkFaint} />
    </Touch>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  scale: { flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing.sm },
  dot: { width: 48, height: 48, borderRadius: 24, borderWidth: 1.5, borderColor: colors.hairlineStrong, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface },
  dotText: { fontFamily: fonts.bodyBold, fontSize: 16, color: colors.inkSoft },
  scaleEnds: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 },
  bars: { flexDirection: 'row', gap: 6, marginTop: spacing.xs },
  barCol: { flex: 1, alignItems: 'center', gap: 4 },
  barTrack: { width: '100%', height: 40, borderRadius: 6, backgroundColor: colors.bgDeep, justifyContent: 'flex-end', overflow: 'hidden' },
  bar: { width: '100%', borderRadius: 6 },
  home: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.hairline,
    marginBottom: spacing.xl,
  },
}));

export const checkinModule: HelpModule = {
  id: 'checkin',
  icon: CalendarCheck,
  tone: 'lilac',
  strings,
  Screen: CheckInScreen,
  HomeCard: CheckInHomeCard,
};
