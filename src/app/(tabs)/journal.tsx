import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { BookOpen, Plus, Trash2 } from 'lucide-react-native';
import React, { useMemo } from 'react';
import { View } from 'react-native';
import Animated, { FadeInDown, LinearTransition } from 'react-native-reanimated';

import { useFeedback } from '../../components/feedback';
import { Screen } from '../../components/layout';
import { Card, IconBadge, T, Touch } from '../../components/ui';
import { useI18n } from '../../i18n';
import { DAY, startOfDay } from '../../lib/stats';
import { TRIGGER_ICONS } from '../../lib/triggers';
import { type Entry, useStore } from '../../store';
import { fonts, radius, spacing } from '../../theme';
import { makeStyles, useTheme } from '../../theme/ThemeProvider';

export default function Journal() {
  const { state, actions } = useStore();
  const { t, locale } = useI18n();
  const { confirm } = useFeedback();
  const { gradients, shadow } = useTheme();
  const s = useStyles();

  const groups = useMemo(() => {
    const map = new Map<number, Entry[]>();
    for (const e of state.entries) {
      const k = startOfDay(e.ts);
      map.set(k, [...(map.get(k) ?? []), e]);
    }
    return [...map.entries()].sort((a, b) => b[0] - a[0]);
  }, [state.entries]);

  const resisted = state.entries.filter((e) => e.outcome === 'resisted').length;
  const today = startOfDay(Date.now());

  const dayLabel = (d: number) =>
    d === today ? t('common.today') : d === today - DAY ? t('common.yesterday') : new Date(d).toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long' });

  const remove = async (id: string) => {
    const ok = await confirm({ title: t('journal.deleteTitle'), body: t('journal.deleteBody'), confirm: t('common.delete'), cancel: t('common.cancel'), destructive: true });
    if (ok) actions.deleteEntry(id);
  };

  return (
    <View style={{ flex: 1 }}>
      <Screen title={t('journal.title')} subtitle={state.entries.length ? t('journal.summary', { resisted, relapsed: state.entries.length - resisted }) : t('journal.subtitle')}>
        {groups.length === 0 ? (
          <Animated.View entering={FadeInDown.duration(450)}>
            <Card style={s.empty}>
              <IconBadge icon={BookOpen} size={60} />
              <T v="h2" style={{ marginTop: spacing.md }}>{t('journal.empty')}</T>
              <T style={{ textAlign: 'center', marginTop: 6 }}>{t('journal.emptyBody')}</T>
            </Card>
          </Animated.View>
        ) : (
          groups.map(([day, entries], gi) => (
            <Animated.View key={day} entering={FadeInDown.delay(gi * 60).duration(400)} layout={LinearTransition} style={{ marginBottom: spacing.lg }}>
              <T v="overline" style={{ marginBottom: spacing.sm }}>{dayLabel(day)}</T>
              <View style={{ gap: 10 }}>
                {entries.map((e) => (
                  <Animated.View key={e.id} layout={LinearTransition}>
                    <EntryCard entry={e} onDelete={() => remove(e.id)} />
                  </Animated.View>
                ))}
              </View>
            </Animated.View>
          ))
        )}
      </Screen>
      <Touch onPress={() => router.push('/urge')} style={[s.fab, shadow(3)]} accessibilityLabel={t('journal.add')} accessibilityRole="button">
        <LinearGradient colors={gradients.primary} style={s.fabInner}>
          <Plus size={20} color="#fff" strokeWidth={2.4} />
          <T style={s.fabText}>{t('journal.add')}</T>
        </LinearGradient>
      </Touch>
    </View>
  );
}

function EntryCard({ entry, onDelete }: { entry: Entry; onDelete: () => void }) {
  const { t, locale } = useI18n();
  const { colors } = useTheme();
  const s = useStyles();
  const ok = entry.outcome === 'resisted';
  const time = new Date(entry.ts).toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' });
  return (
    <Card style={s.entry}>
      <View style={[s.stripe, { backgroundColor: ok ? colors.sage : colors.dawn }]} />
      <View style={{ flex: 1 }}>
        <View style={s.entryTop}>
          <View style={[s.badge, { backgroundColor: ok ? colors.sageSoft : colors.dawnSoft }]}>
            <T style={[s.badgeText, { color: ok ? colors.sage : colors.dawnDeep }]}>{ok ? t('journal.resisted') : t('journal.relapsed')}</T>
          </View>
          <T v="small">{time}</T>
          <View style={{ flex: 1 }} />
          <View style={s.meter} accessibilityLabel={t('journal.intensity', { n: entry.intensity })}>
            {[1, 2, 3, 4, 5].map((b) => (
              <View key={b} style={[s.meterBar, { height: 4 + b * 2.4 }, b <= entry.intensity && { backgroundColor: ok ? colors.sage : colors.dawn }]} />
            ))}
          </View>
          <Touch onPress={onDelete} hitSlop={10} style={{ marginLeft: 12 }} accessibilityLabel={t('common.delete')} hapticFeedback={false}>
            <Trash2 size={16} color={colors.inkGhost} />
          </Touch>
        </View>
        {entry.triggers.length > 0 ? (
          <View style={s.tags}>
            {entry.triggers.map((k) => {
              const Icon = TRIGGER_ICONS[k];
              return (
                <View key={k} style={s.tag}>
                  <Icon size={12} color={colors.inkSoft} strokeWidth={2} />
                  <T style={s.tagText}>{t(`triggers.${k}`)}</T>
                </View>
              );
            })}
          </View>
        ) : null}
        {entry.note ? <T style={{ marginTop: 10, fontSize: 14.5, lineHeight: 21 }}>{entry.note}</T> : null}
      </View>
    </Card>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  empty: { alignItems: 'center', paddingVertical: spacing.xxl, paddingHorizontal: spacing.xl },
  entry: { flexDirection: 'row', gap: 14, padding: spacing.md },
  stripe: { width: 3, borderRadius: 2, alignSelf: 'stretch' },
  entryTop: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.pill },
  badgeText: { fontFamily: fonts.bodyBold, fontSize: 12 },
  meter: { flexDirection: 'row', alignItems: 'flex-end', gap: 2, height: 16 },
  meterBar: { width: 3.5, borderRadius: 2, backgroundColor: colors.bgDeep },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 12 },
  tag: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: colors.skyMist, paddingHorizontal: 9, paddingVertical: 5, borderRadius: radius.pill },
  tagText: { fontFamily: fonts.bodySemi, fontSize: 12, color: colors.inkSoft },
  fab: { position: 'absolute', right: spacing.lg, bottom: 104, borderRadius: radius.pill },
  fabInner: { flexDirection: 'row', alignItems: 'center', gap: 8, height: 52, paddingHorizontal: 20, borderRadius: radius.pill },
  fabText: { fontFamily: fonts.bodyBold, fontSize: 15, color: '#fff' },
}));
