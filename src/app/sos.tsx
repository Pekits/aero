import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Linking, Platform, StyleSheet, Text, View } from 'react-native';

import { Breathing } from '@/components/Breathing';
import { Body, Button, Card, H2, ProgressBar, Screen, Title } from '@/components/ui';
import { splitDuration } from '@/lib/stats';
import { useApp, useNow } from '@/state/AppState';
import { colors, font, spacing } from '@/theme';

const TIMER_MS = 10 * 60 * 1000;

function UrgeTimer() {
  const { d } = useApp();
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const now = useNow(1000);
  const elapsed = startedAt ? Math.min(TIMER_MS, now - startedAt) : 0;
  const done = startedAt !== null && elapsed >= TIMER_MS;

  useEffect(() => {
    if (done) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  }, [done]);

  if (startedAt === null) {
    return <Button variant="secondary" label={`⏱️  ${d.sos.timerStart}`} onPress={() => setStartedAt(Date.now())} />;
  }
  const { minutes, seconds } = splitDuration(TIMER_MS - elapsed);
  return (
    <View style={{ gap: spacing.sm }}>
      <Text style={styles.timer}>
        {minutes}:{String(seconds).padStart(2, '0')}
      </Text>
      <ProgressBar value={elapsed / TIMER_MS} color={colors.success} />
      {done && <Text style={[font.body, { color: colors.success, textAlign: 'center' }]}>{d.sos.timerDone}</Text>}
    </View>
  );
}

export default function Sos() {
  const { data, d, fmt } = useApp();
  const { name, phone } = data.partner;
  const hasPartner = name.trim() !== '' && phone.trim() !== '';

  const onResisted = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    // Log the details while they are fresh: they feed the trigger statistics.
    router.replace({ pathname: '/urge', params: { from: 'sos' } });
  };

  const sms = () => {
    const body = encodeURIComponent(d.sos.partnerMessage);
    // iOS uses `&body=`, Android `?body=`.
    const sep = Platform.OS === 'ios' ? '&' : '?';
    Linking.openURL(`sms:${phone}${sep}body=${body}`).catch(() => {});
  };

  return (
    <Screen edges={['top', 'bottom']}>
      <View style={{ alignItems: 'flex-end' }}>
        <Button variant="ghost" label={`✕  ${d.common.close}`} onPress={() => router.back()} />
      </View>

      <Title>{d.sos.title}</Title>
      <Body muted>{d.sos.subtitle}</Body>

      <Card>
        <H2>{d.sos.breathe}</H2>
        <Breathing />
      </Card>

      <Card>
        <H2>{d.sos.timerTitle}</H2>
        <UrgeTimer />
      </Card>

      {data.reasons.length > 0 && (
        <Card>
          <H2>{d.sos.reasonsTitle}</H2>
          {data.reasons.map((r, i) => (
            <Text key={i} style={[font.body, { fontSize: 17 }]}>
              • {r}
            </Text>
          ))}
        </Card>
      )}

      <Card>
        <H2>{d.sos.actionsTitle}</H2>
        {d.sos.actions.map((a, i) => (
          <Text key={i} style={font.body}>
            → {a}
          </Text>
        ))}
      </Card>

      {hasPartner && (
        <View style={{ gap: spacing.sm }}>
          <Button
            variant="secondary"
            label={`📞  ${fmt(d.sos.callPartner, { name })}`}
            onPress={() => Linking.openURL(`tel:${phone}`).catch(() => {})}
          />
          <Button variant="secondary" label={`💬  ${fmt(d.sos.textPartner, { name })}`} onPress={sms} />
        </View>
      )}

      <Button big variant="success" label={`✅  ${d.sos.resisted}`} onPress={onResisted} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  timer: {
    color: colors.text,
    fontSize: 48,
    fontWeight: '800',
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
});
