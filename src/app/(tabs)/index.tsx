import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { ChevronRight, Leaf, PenLine, Quote, Sparkles, Waves, Wind } from 'lucide-react-native';
import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { Screen } from '../../components/layout';
import { Card, IconBadge, SectionTitle, T, Touch } from '../../components/ui';
import { ProgressRing, Wave } from '../../components/visuals';
import { useI18n } from '../../i18n';
import { DAY, greetingKey, milestoneProgress, splitDuration, startOfDay } from '../../lib/stats';
import { pad, useNow } from '../../lib/useNow';
import { useStore } from '../../store';
import { colors, fonts, gradients, radius, shadow, spacing } from '../../theme';

export default function Home() {
  const { state } = useStore();
  const { t, tl, locale } = useI18n();
  const now = useNow(1000);

  const elapsed = now - state.streakStart;
  const d = splitDuration(elapsed);
  const m = milestoneProgress(elapsed);
  const quotes = tl('quotes');
  const quote = quotes[Math.floor(startOfDay(now) / DAY) % Math.max(1, quotes.length)];
  const todayResisted = useMemo(
    () => state.entries.filter((e) => e.outcome === 'resisted' && e.ts >= startOfDay(now)).length,
    [state.entries, now],
  );
  const dateLabel = new Date(now).toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long' });
  const since = new Date(state.streakStart).toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' });
  const left = splitDuration(m.leftMs);
  const leftLabel = left.days >= 1 ? t('common.days', { n: left.days + (left.hours > 0 ? 1 : 0) }) : `${left.hours} h ${pad(left.minutes)} min`;

  return (
    <Screen overline={dateLabel} title={t(`greeting.${greetingKey(new Date(now))}`)} subtitle={t('home.subtitle')}>
      {/* Streak */}
      <Animated.View entering={FadeInDown.duration(500)}>
        <Card style={styles.streakCard}>
          <ProgressRing size={212} stroke={12} progress={m.progress}>
            <T style={styles.days}>{d.days}</T>
            <T style={styles.daysLabel}>
              {t('common.dayUnit', { n: d.days })} {t('home.streakLabel')}
            </T>
            <View style={styles.clock}>
              <T style={styles.clockText}>
                {pad(d.hours)}:{pad(d.minutes)}:{pad(d.seconds)}
              </T>
            </View>
          </ProgressRing>
          <T v="small" style={{ marginTop: spacing.md }}>{t('home.since', { date: since })}</T>
          <View style={styles.milestoneRow}>
            {m.next ? (
              <>
                <View style={{ flex: 1 }}>
                  <T v="overline">{t('home.nextMilestone')}</T>
                  <T v="h3" style={{ marginTop: 2 }}>{t(`milestones.${m.next.key}`)}</T>
                </View>
                <View style={styles.pill}>
                  <T style={styles.pillText}>{t('home.remaining', { left: leftLabel })}</T>
                </View>
              </>
            ) : (
              <T v="bodyStrong">{t('home.allMilestones')}</T>
            )}
          </View>
          {todayResisted > 0 ? (
            <View style={styles.todayBadge}>
              <Sparkles size={14} color={colors.sage} strokeWidth={2.2} />
              <T style={styles.todayText}>{t('home.todayOvercome', { n: todayResisted })}</T>
            </View>
          ) : null}
        </Card>
      </Animated.View>

      {/* SOS */}
      <Animated.View entering={FadeInDown.delay(80).duration(500)}>
        <Touch onPress={() => router.push('/sos')} style={[styles.sos, shadow(2)]} scale={0.98} accessibilityRole="button" accessibilityLabel={t('home.sos')}>
          <LinearGradient colors={gradients.dawn} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.sosInner}>
            <View style={styles.sosWaves} pointerEvents="none">
              <Wave color="rgba(255,255,255,0.16)" height={56} amp={7} duration={6500} />
              <Wave color="rgba(255,255,255,0.14)" height={38} amp={5} duration={4800} reverse style={{ position: 'absolute', bottom: 0, left: 0, right: 0 }} />
            </View>
            <View style={styles.sosIcon}>
              <Waves size={24} color="#fff" strokeWidth={2} />
            </View>
            <View style={{ flex: 1 }}>
              <T style={styles.sosTitle}>{t('home.sos')}</T>
              <T style={styles.sosHint}>{t('home.sosHint')}</T>
            </View>
            <ChevronRight size={22} color="rgba(255,255,255,0.9)" />
          </LinearGradient>
        </Touch>
      </Animated.View>

      {/* Quick actions */}
      <Animated.View entering={FadeInDown.delay(140).duration(500)} style={styles.quickRow}>
        <Touch style={[styles.quick, shadow(1)]} onPress={() => router.push('/urge')} accessibilityRole="button">
          <IconBadge icon={PenLine} />
          <T v="h3" style={{ marginTop: 14 }}>{t('home.logUrge')}</T>
          <T v="small" style={{ marginTop: 2 }}>{t('home.logUrgeHint')}</T>
        </Touch>
        <Touch style={[styles.quick, shadow(1)]} onPress={() => router.push({ pathname: '/sos', params: { mode: 'breathe' } })} accessibilityRole="button">
          <IconBadge icon={Wind} color={colors.lilac} bg={colors.lilacSoft} />
          <T v="h3" style={{ marginTop: 14 }}>{t('home.breathe')}</T>
          <T v="small" style={{ marginTop: 2 }}>{t('home.breatheHint')}</T>
        </Touch>
      </Animated.View>

      {/* Quote */}
      <Animated.View entering={FadeInDown.delay(200).duration(500)}>
        <SectionTitle title={t('home.forToday')} />
        <Card tone="sky" style={{ paddingVertical: spacing.xl }}>
          <Quote size={22} color={colors.sky} strokeWidth={2} style={{ opacity: 0.5, marginBottom: 10 }} />
          <T v="quote">{quote}</T>
        </Card>
      </Animated.View>

      {/* Reasons */}
      <Animated.View entering={FadeInDown.delay(260).duration(500)} style={{ marginTop: spacing.xl }}>
        <SectionTitle title={t('home.yourReasons')} action={t('common.edit')} onAction={() => router.push('/settings')} />
        <Card style={{ gap: 14 }}>
          {state.reasons.length === 0 ? (
            <Touch onPress={() => router.push('/settings')} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <IconBadge icon={Leaf} color={colors.sage} bg={colors.sageSoft} size={36} />
              <T style={{ flex: 1 }}>{t('home.noReasons')}</T>
            </Touch>
          ) : (
            state.reasons.map((r) => (
              <View key={r} style={styles.reason}>
                <Leaf size={16} color={colors.sage} strokeWidth={2.2} style={{ marginTop: 3 }} />
                <T v="bodyStrong" style={{ flex: 1 }}>{r}</T>
              </View>
            ))
          )}
        </Card>
      </Animated.View>

      <Touch onPress={() => router.push('/relapse')} style={styles.relapse} hapticFeedback={false}>
        <T style={styles.relapseText}>{t('home.relapse')}</T>
      </Touch>
    </Screen>
  );
}

const styles = StyleSheet.create({
  streakCard: { alignItems: 'center', paddingTop: spacing.xl, paddingBottom: spacing.lg },
  days: { fontFamily: fonts.display, fontSize: 68, lineHeight: 74, color: colors.ink, letterSpacing: -2.5 },
  daysLabel: { fontFamily: fonts.bodySemi, fontSize: 14, color: colors.inkSoft, marginTop: -2 },
  clock: { marginTop: 10, backgroundColor: colors.skyMist, paddingHorizontal: 12, paddingVertical: 4, borderRadius: radius.pill },
  clockText: { fontFamily: fonts.bodyBold, fontSize: 13.5, color: colors.sky, letterSpacing: 1, fontVariant: ['tabular-nums'] },
  milestoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'stretch',
    marginTop: spacing.lg,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.hairline,
  },
  pill: { backgroundColor: colors.skySoft, paddingHorizontal: 12, paddingVertical: 6, borderRadius: radius.pill },
  pillText: { fontFamily: fonts.bodyBold, fontSize: 12.5, color: colors.sky },
  todayBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: spacing.md, backgroundColor: colors.sageSoft, paddingHorizontal: 12, paddingVertical: 6, borderRadius: radius.pill },
  todayText: { fontFamily: fonts.bodyBold, fontSize: 12.5, color: colors.sage },
  sos: { marginTop: spacing.lg, borderRadius: radius.lg },
  sosInner: { borderRadius: radius.lg, padding: spacing.lg, paddingVertical: 22, flexDirection: 'row', alignItems: 'center', gap: 14, overflow: 'hidden' },
  sosWaves: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 56 },
  sosIcon: { width: 48, height: 48, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' },
  sosTitle: { fontFamily: fonts.displaySemi, fontSize: 21, color: '#fff', letterSpacing: -0.2 },
  sosHint: { fontFamily: fonts.bodyMedium, fontSize: 13.5, color: 'rgba(255,255,255,0.88)', marginTop: 2 },
  quickRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm, marginBottom: spacing.xl },
  quick: { flex: 1, backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.hairline },
  reason: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  relapse: { alignSelf: 'center', marginTop: spacing.xl, paddingVertical: 10, paddingHorizontal: 18 },
  relapseText: { fontFamily: fonts.bodySemi, fontSize: 14, color: colors.inkFaint, textDecorationLine: 'underline' },
});
