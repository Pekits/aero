import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Body, Button, Input, Screen, Stepper, Title } from '@/components/ui';
import { useApp } from '@/state/AppState';
import { colors, spacing } from '@/theme';

const STEPS = 4;

export default function Onboarding() {
  const { d, fmt, completeOnboarding } = useApp();
  const [step, setStep] = useState(0);
  const [daysAgo, setDaysAgo] = useState(0);
  const [reasons, setReasons] = useState(['', '', '']);

  const next = () => {
    if (step < STEPS - 1) return setStep(step + 1);
    completeOnboarding(daysAgo, reasons);
    router.replace('/');
  };

  return (
    <Screen edges={['top', 'bottom']}>
      <View style={styles.dots}>
        {Array.from({ length: STEPS }, (_, i) => (
          <View key={i} style={[styles.dot, i <= step && styles.dotActive]} />
        ))}
      </View>

      {step === 0 && (
        <>
          <Text style={styles.emoji}>🌱</Text>
          <Title>{d.onboarding.welcomeTitle}</Title>
          <Body>{d.onboarding.welcomeBody}</Body>
        </>
      )}

      {step === 1 && (
        <>
          <Text style={styles.emoji}>🔒</Text>
          <Title>{d.onboarding.privacyTitle}</Title>
          <Body>{d.onboarding.privacyBody}</Body>
        </>
      )}

      {step === 2 && (
        <>
          <Text style={styles.emoji}>📅</Text>
          <Title>{d.onboarding.startTitle}</Title>
          <Body muted>{d.onboarding.startBody}</Body>
          <Stepper
            value={daysAgo}
            onChange={setDaysAgo}
            min={0}
            max={3650}
            format={(n) => (n === 0 ? d.onboarding.today : fmt(d.onboarding.daysAgo, { n }))}
          />
        </>
      )}

      {step === 3 && (
        <>
          <Text style={styles.emoji}>💡</Text>
          <Title>{d.onboarding.reasonsTitle}</Title>
          <Body muted>{d.onboarding.reasonsBody}</Body>
          {reasons.map((r, i) => (
            <Input
              key={i}
              value={r}
              placeholder={i === 0 ? d.onboarding.reasonPlaceholder : ''}
              onChangeText={(text) => setReasons(reasons.map((x, j) => (j === i ? text : x)))}
              maxLength={140}
            />
          ))}
        </>
      )}

      <View style={{ gap: spacing.sm, marginTop: spacing.lg }}>
        <Button label={step === STEPS - 1 ? d.onboarding.start : d.common.continue} onPress={next} />
        {step > 0 && <Button variant="ghost" label={d.common.back} onPress={() => setStep(step - 1)} />}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  dots: { flexDirection: 'row', gap: 6, justifyContent: 'center', marginBottom: spacing.xl },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.border },
  dotActive: { backgroundColor: colors.primary, width: 24 },
  emoji: { fontSize: 56, textAlign: 'center', marginVertical: spacing.lg },
});
