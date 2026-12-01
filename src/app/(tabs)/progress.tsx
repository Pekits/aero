import { Award, Lightbulb, Lock } from 'lucide-react-native';
import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { Screen } from '../../components/layout';
import { Card, SectionTitle, T } from '../../components/ui';
import { useI18n } from '../../i18n';
import { bestStreakMs, computeStats, DAY, lastNDays, MILESTONES, splitDuration } from '../../lib/stats';
import { TRIGGER_ICONS } from '../../lib/triggers';
import { useNow } from '../../lib/useNow';
import { useStore } from '../../store';
import { colors, fonts, radius, spacing } from '../../theme';

export default function Progress() {
  const { state } = useStore();
  const { t, tl, locale } = useI18n();
  const now = useNow(60_000);
  const stats = useMemo(() => computeStats(state.entries), [state.entries]);
  const days14 = useMemo(() => lastNDays(state.entries, 14, now), [state.entries, now]);
  const current = splitDuration(now - state.streakStart).days;
  const bestMs = bestStreakMs(state, now);
  const best = splitDuration(bestMs).days;
  const totalFree = Math.floor((state.pastStreaks.reduce((a, p) => a + (p.end - p.start), 0) + (now - state.streakStart)) / DAY);
  const max14 = Math.max(1, ...days14.map((d) => d.resisted + d.relapsed));
  const maxTrigger = Math.max(1, ...stats.topTriggers.map(([, n]) => n));
  const maxBucket = Math.max(1, ...Object.values(stats.buckets));
  const hasData = state.entries.length > 0;

  return (
    <Screen title={t('progress.title')} subtitle={t('progress.subtitle')}>
      {/* Streaks */}
      <Animated.View entering={FadeInDown.duration(450)} style={styles.row}>
        <Card style={[styles.half, { backgroundColor: colors.sky, borderColor: colors.sky }]}>
          <T v="overline" style={{ color: 'rgba(255,255,255,0.75)' }}>{t('progress.current')}</T>
          <T style={[styles.big, { color: '#fff' }]}>{current}</T>
          <T style={[styles.unit, { color: 'rgba(255,255,255,0.85)' }]}>{t('common.dayUnit', { n: current })}</T>
        </Card>
        <Card style={styles.half}>
          <T v="overline">{t('progress.best')}</T>
          <T style={styles.big}>{best}</T>
          <T style={styles.unit}>{t('common.dayUnit', { n: best })}</T>
        </Card>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(60).duration(450)} style={[styles.row, { marginTop: spacing.sm }]}>
        <Stat label={t('progress.resisted')} value={String(stats.resisted)} color={colors.sage} />
        <Stat label={t('progress.successRate')} value={stats.successRate === null ? '—' : `${stats.successRate}%`} color={colors.sky} />
        <Stat label={t('progress.totalFree')} value={String(totalFree)} color={colors.lilac} />
      </Animated.View>

      {/* 14-day chart */}
      <Animated.View entering={FadeInDown.delay(120).duration(450)} style={{ marginTop: spacing.xl }}>
        <SectionTitle title={t('progress.last14')} />
        <Card>
          <View style={styles.chart}>
            {days14.map((d, i) => {
              const total = d.resisted + d.relapsed;
              const isToday = i === days14.length - 1;
              return (
                <View key={d.day} style={styles.col}>
                  <View style={styles.colTrack}>
                    {total === 0 ? (
                      <View style={styles.colEmpty} />
                    ) : (
                      <>
                        {d.relapsed > 0 ? <View style={[styles.seg, { height: `${(d.relapsed / max14) * 100}%`, backgroundColor: colors.dawn }]} /> : null}
                        {d.resisted > 0 ? <View style={[styles.seg, { height: `${(d.resisted / max14) * 100}%`, backgroundColor: colors.sage }]} /> : null}
                      </>
                    )}
                  </View>
                  <T style={[styles.colLabel, isToday && { color: colors.sky }]}>{new Date(d.day).toLocaleDateString(locale, { weekday: 'narrow' })}</T>
                </View>
              );
            })}
          </View>
          <View style={styles.legend}>
            {[colors.sage, colors.dawn].map((c, i) => (
              <View key={c} style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: c }]} />
                <T v="small">{tl('progress.last14Legend')[i]}</T>
              </View>
            ))}
          </View>
        </Card>
      </Animated.View>

      {/* Triggers */}
      <Animated.View entering={FadeInDown.delay(180).duration(450)} style={{ marginTop: spacing.xl }}>
        <SectionTitle title={t('progress.triggersTitle')} />
        <Card style={{ gap: 14 }}>
          {!hasData || stats.topTriggers.length === 0 ? (
            <T>{t('progress.noData')}</T>
          ) : (
            stats.topTriggers.map(([k, n]) => {
              const Icon = TRIGGER_ICONS[k];
              return (
                <View key={k} style={{ gap: 8 }}>
                  <View style={styles.hRow}>
                    <Icon size={16} color={colors.inkSoft} strokeWidth={2} />
                    <T v="bodyStrong" style={styles.hLabel} numberOfLines={1}>{t(`triggers.${k}`)}</T>
                    <T style={styles.hValue}>{n}</T>
                  </View>
                  <View style={styles.hTrack}>
                    <View style={[styles.hFill, { width: `${(n / maxTrigger) * 100}%` }]} />
                  </View>
                </View>
              );
            })
          )}
        </Card>
      </Animated.View>

      {/* Time of day */}
      <Animated.View entering={FadeInDown.delay(240).duration(450)} style={{ marginTop: spacing.xl }}>
        <SectionTitle title={t('progress.hoursTitle')} />
        <Card>
          {!hasData ? (
            <T>{t('progress.noData')}</T>
          ) : (
            <>
              <View style={styles.buckets}>
                {(['morning', 'afternoon', 'evening', 'lateNight'] as const).map((b) => {
                  const n = stats.buckets[b];
                  const top = stats.topBucket === b;
                  return (
                    <View key={b} style={styles.bucket}>
                      <View style={styles.bucketTrack}>
                        <View style={[styles.bucketFill, { height: `${Math.max(6, (n / maxBucket) * 100)}%` }, top && { backgroundColor: colors.lilac }]} />
                      </View>
                      <T style={[styles.bucketLabel, top && { color: colors.ink }]}>{t(`progress.hourBuckets.${b}`)}</T>
                      <T v="small">{t(`progress.hourRanges.${b}`)}</T>
                    </View>
                  );
                })}
              </View>
              {stats.topBucket ? (
                <View style={styles.insight}>
                  <Lightbulb size={16} color={colors.lilac} strokeWidth={2.2} />
                  <T style={{ flex: 1, fontSize: 14, lineHeight: 20, color: colors.inkSoft }}>
                    {t('progress.insight', { bucket: t(`progress.hourBuckets.${stats.topBucket}`).toLowerCase() })}
                  </T>
                </View>
              ) : null}
            </>
          )}
        </Card>
      </Animated.View>

      {/* Milestones */}
      <Animated.View entering={FadeInDown.delay(300).duration(450)} style={{ marginTop: spacing.xl }}>
        <SectionTitle title={t('progress.achievements')} />
        <View style={styles.badges}>
          {MILESTONES.map((m) => {
            const reached = bestMs >= m.days * DAY;
            return (
              <View key={m.key} style={[styles.badge, reached && styles.badgeOn]}>
                <View style={[styles.badgeIcon, reached && { backgroundColor: colors.skySoft }]}>
                  {reached ? <Award size={20} color={colors.sky} strokeWidth={2} /> : <Lock size={16} color={colors.inkGhost} strokeWidth={2} />}
                </View>
                <T style={[styles.badgeLabel, reached && { color: colors.ink }]}>{t(`milestones.${m.key}`)}</T>
              </View>
            );
          })}
        </View>
      </Animated.View>
    </Screen>
  );
}

function Stat({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <Card style={styles.stat}>
      <T style={[styles.statValue, { color }]}>{value}</T>
      <T v="small" style={{ lineHeight: 16 }}>{label}</T>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.sm },
  half: { flex: 1, paddingVertical: spacing.lg },
  big: { fontFamily: fonts.display, fontSize: 52, lineHeight: 58, color: colors.ink, letterSpacing: -1.5, marginTop: 6 },
  unit: { fontFamily: fonts.bodySemi, fontSize: 14, color: colors.inkSoft },
  stat: { flex: 1, padding: spacing.md, gap: 4 },
  statValue: { fontFamily: fonts.displaySemi, fontSize: 26, lineHeight: 32, letterSpacing: -0.5 },
  chart: { flexDirection: 'row', alignItems: 'flex-end', height: 130, gap: 6 },
  col: { flex: 1, alignItems: 'center', gap: 6, height: '100%' },
  colTrack: { flex: 1, width: '100%', justifyContent: 'flex-end', gap: 2 },
  colEmpty: { height: 4, borderRadius: 2, backgroundColor: colors.bgDeep },
  seg: { width: '100%', borderRadius: 4, minHeight: 6 },
  colLabel: { fontFamily: fonts.bodySemi, fontSize: 11, color: colors.inkFaint, textTransform: 'uppercase' },
  legend: { flexDirection: 'row', gap: spacing.lg, marginTop: spacing.md },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  hRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  hLabel: { flex: 1, fontSize: 14 },
  hTrack: { height: 8, borderRadius: 4, backgroundColor: colors.bgDeep, overflow: 'hidden' },
  hFill: { height: '100%', borderRadius: 4, backgroundColor: colors.sky },
  hValue: { fontFamily: fonts.bodyBold, fontSize: 13, color: colors.inkSoft },
  buckets: { flexDirection: 'row', gap: 10 },
  bucket: { flex: 1, alignItems: 'center', gap: 4 },
  bucketTrack: { height: 90, width: '100%', justifyContent: 'flex-end', backgroundColor: colors.skyMist, borderRadius: radius.sm, overflow: 'hidden', marginBottom: 6 },
  bucketFill: { width: '100%', backgroundColor: '#B9CCF6', borderRadius: radius.sm },
  bucketLabel: { fontFamily: fonts.bodyBold, fontSize: 12.5, color: colors.inkSoft },
  insight: { flexDirection: 'row', gap: 10, alignItems: 'flex-start', marginTop: spacing.lg, padding: spacing.md, backgroundColor: colors.lilacSoft, borderRadius: radius.md },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  badge: {
    width: '31%',
    flexGrow: 1,
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    backgroundColor: 'rgba(255,255,255,0.55)',
    borderWidth: 1,
    borderColor: colors.hairline,
    gap: 8,
  },
  badgeOn: { backgroundColor: colors.surface },
  badgeIcon: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.bgDeep, alignItems: 'center', justifyContent: 'center' },
  badgeLabel: { fontFamily: fonts.bodyBold, fontSize: 13, color: colors.inkFaint },
});
