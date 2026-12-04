import { router } from 'expo-router';
import { ArrowRight, Plus, Route, Trash2 } from 'lucide-react-native';
import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';

import { useFeedback } from '../../components/feedback';
import { Button, Card, Chip, Field, SectionTitle, T, Touch } from '../../components/ui';
import { clock } from '../../data/open';
import { haptic } from '../../lib/native';
import { fonts, radius, spacing } from '../../theme';
import { makeStyles, useTheme } from '../../theme/ThemeProvider';
import { useModuleI18n } from '../i18n';
import { useModuleState } from '../state';
import type { HelpModule } from '../types';
import { strings } from './strings';

export type Plan = { id: string; when: string; then: string };
const DEFAULTS: { plans: Plan[] } = { plans: [] };
export const MAX_PLANS = 12;


function usePlans() {
  return useModuleState('ifThen', DEFAULTS);
}

function IfThenScreen() {
  const { t, app } = useModuleI18n({ strings });
  const { colors } = useTheme();
  const { toast } = useFeedback();
  const s = useStyles();
  const [data, update] = usePlans();
  const [when, setWhen] = useState('');
  const [then, setThen] = useState('');
  const examples = (strings[app.lang].examples ?? []) as { when: string; then: string }[];
  const canAdd = when.trim().length > 0 && then.trim().length > 0;

  const add = () => {
    if (!canAdd) return;
    if (data.plans.length >= MAX_PLANS) {
      toast(t('max', { n: MAX_PLANS }));
      return;
    }
    haptic.success();
    update((p) => ({ ...p, plans: [...p.plans, { id: clock.newId(), when: when.trim(), then: then.trim() }] }));
    setWhen('');
    setThen('');
    toast(t('saved'));
  };

  return (
    <>
      <Card tone="sky">
        <T>{t('why')}</T>
      </Card>

      <SectionTitle title={t('yours')} />
      {data.plans.length === 0 ? (
        <T v="small" style={{ marginBottom: spacing.md }}>{t('empty')}</T>
      ) : (
        <View style={{ gap: spacing.sm, marginBottom: spacing.md }}>
          {data.plans.map((p) => (
            <Animated.View key={p.id} entering={FadeInDown.duration(300)}>
              <Card style={s.plan}>
                <View style={{ flex: 1 }}>
                  <T v="small" style={{ fontFamily: fonts.bodyBold, color: colors.dawn }}>{t('if')}</T>
                  <T v="bodyStrong">{p.when}</T>
                  <T v="small" style={{ fontFamily: fonts.bodyBold, color: colors.sage, marginTop: 8 }}>{t('then')}</T>
                  <T v="bodyStrong">{p.then}</T>
                </View>
                <Touch
                  accessibilityLabel={`${t('removed')}`}
                  onPress={() => {
                    update((d) => ({ ...d, plans: d.plans.filter((x) => x.id !== p.id) }));
                    toast(t('removed'));
                  }}
                  style={s.del}
                >
                  <Trash2 size={18} color={colors.inkFaint} />
                </Touch>
              </Card>
            </Animated.View>
          ))}
        </View>
      )}

      <Card style={{ gap: spacing.sm }}>
        <T v="small" style={{ fontFamily: fonts.bodyBold, color: colors.dawn }}>{t('if')}</T>
        <Field value={when} onChangeText={setWhen} placeholder={t('ifPlaceholder')} multiline maxLength={160} />
        <T v="small" style={{ fontFamily: fonts.bodyBold, color: colors.sage }}>{t('then')}</T>
        <Field value={then} onChangeText={setThen} placeholder={t('thenPlaceholder')} multiline maxLength={160} />
        <Button label={t('add')} icon={Plus} onPress={add} disabled={!canAdd} size="md" style={{ marginTop: spacing.xs }} />
      </Card>

      <SectionTitle title={t('ideas')} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {examples.map((e) => (
          <Chip
            key={e.when}
            label={`${t('ifShort')} ${e.when}`}
            onPress={() => {
              setWhen(e.when);
              setThen(e.then);
            }}
          />
        ))}
      </View>
    </>
  );
}

function IfThenSos() {
  const { t } = useModuleI18n({ strings });
  const [data] = usePlans();
  return (
    <Animated.View entering={FadeIn.delay(180)}>
      <T v="overline" style={dark.overline}>{t('sosTitle')}</T>
      {data.plans.length === 0 ? (
        <Touch style={dark.empty} onPress={() => router.push({ pathname: '/tool/[id]', params: { id: 'ifThen' } })}>
          <T style={dark.emptyText}>{t('sosEmpty')}</T>
        </Touch>
      ) : (
        <View style={{ gap: 10 }}>
          {data.plans.map((p) => (
            <View key={p.id} style={dark.card}>
              <T style={dark.when}>{t('ifShort')} {p.when}</T>
              <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-start' }}>
                <ArrowRight size={16} color="#A8E6CF" style={{ marginTop: 3 }} />
                <T style={dark.then}>{p.then}</T>
              </View>
            </View>
          ))}
        </View>
      )}
    </Animated.View>
  );
}

const useStyles = makeStyles(() => ({
  plan: { flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start' },
  del: { padding: 6 },
}));

const dark = StyleSheet.create({
  overline: { color: 'rgba(255,255,255,0.55)', marginTop: spacing.xl, marginBottom: spacing.sm },
  card: { padding: spacing.md, borderRadius: radius.md, backgroundColor: 'rgba(255,255,255,0.08)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.10)', gap: 6 },
  when: { fontFamily: fonts.bodyMedium, fontSize: 14, color: 'rgba(255,255,255,0.7)' },
  then: { flex: 1, fontFamily: fonts.bodySemi, fontSize: 15.5, lineHeight: 21, color: '#fff' },
  empty: { padding: spacing.md, borderRadius: radius.md, borderWidth: 1, borderStyle: 'dashed', borderColor: 'rgba(255,255,255,0.2)' },
  emptyText: { color: 'rgba(255,255,255,0.72)', fontFamily: fonts.bodyMedium, fontSize: 14.5, lineHeight: 21 },
});

export const ifThenModule: HelpModule = {
  id: 'ifThen',
  icon: Route,
  tone: 'dawn',
  strings,
  Screen: IfThenScreen,
  SosSection: IfThenSos,
};
