import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { Body, Button, Card, H2, ProgressBar, Screen } from '@/components/ui';
import { currentStreakMs, isSameLocalDay, nextMilestone, splitDuration } from '@/lib/stats';
import { useApp, useNow } from '@/state/AppState';
import { colors, font, spacing } from '@/theme';

function pad(n: number) {
  return String(n).padStart(2, '0');
}

export default function Home() {
  const { data, d, fmt, plural, locale } = useApp();
  const now = useNow(1000);
  const streak = currentStreakMs(data, now);
  const { days, hours, minutes, seconds } = splitDuration(streak);
  const milestone = nextMilestone(streak);
  const today = new Date(now);
  const resistedToday = data.urges.filter(
    (u) => u.outcome === 'resisted' && isSameLocalDay(new Date(u.date), today),
  ).length;
  // A different quote each day, stable throughout the day.
  const dayIndex = Math.floor((now - today.getTimezoneOffset() * 60000) / 86400000);
  const quote = d.quotes[dayIndex % d.quotes.length];

  return (
    <Screen>
      <Card style={styles.hero}>
        <Text style={font.muted}>{d.home.streakLabel}</Text>
        <Text style={styles.days} accessibilityLabel={plural(d.common.days, days)}>
          {days}
        </Text>
        <Text style={styles.daysLabel}>{plural(d.common.dayUnit, days)}</Text>
        <Text style={styles.clock}>
          {pad(hours)}:{pad(minutes)}:{pad(seconds)}
        </Text>
        <Text style={font.small}>
          {fmt(d.home.since, {
            date: new Date(data.streakStart).toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' }),
          })}
        </Text>
        <View style={{ alignSelf: 'stretch', gap: 6, marginTop: spacing.sm }}>
          {milestone ? (
            <>
              <Text style={font.muted}>
                {fmt(d.home.nextMilestone, { label: d.milestones[`d${milestone.days}`] })}
              </Text>
              <ProgressBar value={milestone.progress} color={colors.success} />
            </>
          ) : (
            <Text style={[font.muted, { textAlign: 'center' }]}>{d.home.allMilestones}</Text>
          )}
        </View>
      </Card>

      <Button big variant="sos" label={`🆘  ${d.home.sos}`} hint={d.home.sosHint} onPress={() => router.push('/sos')} />

      <Button variant="secondary" label={d.home.logUrge} onPress={() => router.push('/urge')} />

      {resistedToday > 0 && (
        <Card style={{ borderColor: colors.success }}>
          <Text style={[font.body, { color: colors.success }]}>
            💪 {d.home.today}: {plural(d.home.urgesResisted, resistedToday)}
          </Text>
        </Card>
      )}

      <Card>
        <Text style={styles.quote}>“{quote}”</Text>
      </Card>

      <Card>
        <H2>{d.home.yourReasons}</H2>
        {data.reasons.length ? (
          data.reasons.map((r, i) => (
            <Text key={i} style={font.body}>
              • {r}
            </Text>
          ))
        ) : (
          <Body muted>{d.home.noReasons}</Body>
        )}
      </Card>

      <Button variant="ghost" label={d.home.relapse} onPress={() => router.push('/relapse')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', paddingVertical: spacing.xl, gap: spacing.xs },
  days: { color: colors.text, fontSize: 80, fontWeight: '800', lineHeight: 88 },
  daysLabel: { color: colors.text, fontSize: 20, fontWeight: '600', marginTop: -4 },
  clock: { color: colors.primary, fontSize: 22, fontVariant: ['tabular-nums'], marginVertical: spacing.sm },
  quote: { ...font.body, fontStyle: 'italic', color: colors.muted },
});
