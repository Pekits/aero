import { StyleSheet, Text, View } from 'react-native';

import { Body, Card, H2, ProgressBar, Row, Screen, Title } from '@/components/ui';
import {
  MILESTONE_DAYS,
  bestStreakMs,
  currentStreakMs,
  hourBucketCounts,
  resistedCount,
  splitDuration,
  successRate,
  triggerCounts,
  unlockedMilestones,
  type HourBucket,
} from '@/lib/stats';
import { useApp, useNow } from '@/state/AppState';
import { colors, font, radius, spacing } from '@/theme';

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={[font.small, { textAlign: 'center' }]}>{label}</Text>
    </View>
  );
}

const BUCKETS: HourBucket[] = ['morning', 'afternoon', 'evening', 'lateNight'];

export default function Progress() {
  const { data, d, plural } = useApp();
  const now = useNow(60_000);
  const days = (ms: number) => plural(d.common.days, splitDuration(ms).days);

  const rate = successRate(data.urges);
  const triggers = triggerCounts(data).slice(0, 5);
  const maxTrigger = triggers[0]?.[1] ?? 1;
  const buckets = hourBucketCounts(data.urges);
  const maxBucket = Math.max(1, ...Object.values(buckets));
  const unlocked = unlockedMilestones(bestStreakMs(data, now));

  return (
    <Screen>
      <Title>{d.progress.title}</Title>

      <Row style={{ gap: spacing.sm }}>
        <Stat label={d.progress.current} value={days(currentStreakMs(data, now))} />
        <Stat label={d.progress.best} value={days(bestStreakMs(data, now))} />
      </Row>
      <Row style={{ gap: spacing.sm }}>
        <Stat label={d.progress.resisted} value={String(resistedCount(data.urges))} />
        <Stat label={d.progress.relapses} value={String(data.relapses.length)} />
        <Stat label={d.progress.successRate} value={rate === null ? '—' : `${Math.round(rate * 100)}%`} />
      </Row>

      <Card>
        <H2>{d.progress.achievements}</H2>
        <View style={styles.badges}>
          {MILESTONE_DAYS.map((m) => {
            const on = unlocked.includes(m);
            return (
              <View key={m} style={[styles.badge, on && styles.badgeOn]}>
                <Text style={{ fontSize: 22, opacity: on ? 1 : 0.3 }}>{on ? '🏅' : '🔒'}</Text>
                <Text style={[font.small, on && { color: colors.text }]}>{d.milestones[`d${m}`]}</Text>
              </View>
            );
          })}
        </View>
      </Card>

      <Card>
        <H2>{d.progress.triggersTitle}</H2>
        {triggers.length === 0 ? (
          <Body muted>{d.progress.noData}</Body>
        ) : (
          triggers.map(([t, n]) => (
            <View key={t} style={{ gap: 4 }}>
              <Row style={{ justifyContent: 'space-between' }}>
                <Text style={font.body}>{d.triggers[t]}</Text>
                <Text style={font.muted}>{n}</Text>
              </Row>
              <ProgressBar value={n / maxTrigger} color={colors.warning} />
            </View>
          ))
        )}
      </Card>

      <Card>
        <H2>{d.progress.hoursTitle}</H2>
        {data.urges.length === 0 ? (
          <Body muted>{d.progress.noData}</Body>
        ) : (
          BUCKETS.map((b) => (
            <View key={b} style={{ gap: 4 }}>
              <Row style={{ justifyContent: 'space-between' }}>
                <Text style={font.body}>{d.progress.hourBuckets[b]}</Text>
                <Text style={font.muted}>{buckets[b]}</Text>
              </Row>
              <ProgressBar value={buckets[b] / maxBucket} />
            </View>
          ))
        )}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  stat: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: spacing.md,
    alignItems: 'center',
    gap: 4,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  statValue: { color: colors.text, fontSize: 20, fontWeight: '800', textAlign: 'center' },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  badge: {
    width: '30%',
    flexGrow: 1,
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderRadius: radius.sm,
    backgroundColor: colors.cardAlt,
    gap: 4,
  },
  badgeOn: { borderWidth: 1, borderColor: colors.warning },
});
