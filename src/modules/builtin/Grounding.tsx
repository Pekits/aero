import { Check, RotateCcw } from 'lucide-react-native';
import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { Button, T, Touch } from '../../components/ui';
import { haptic } from '../../lib/native';
import { fonts, SOS_INK, spacing } from '../../theme';
import { useModuleI18n } from '../i18n';
import { groundingStrings } from './strings';

const COUNTS = [5, 4, 3, 2, 1];

/** 5-4-3-2-1: name things you perceive with each sense to pull attention back to the present. */
export function Grounding() {
  const { t, tl } = useModuleI18n({ strings: groundingStrings });
  const senses = tl('senses');
  const [step, setStep] = useState(0);
  const [count, setCount] = useState(0);
  const finished = step >= COUNTS.length;

  const tap = () => {
    if (finished) return;
    haptic.light();
    if (count + 1 >= COUNTS[step]) {
      setStep(step + 1);
      setCount(0);
      if (step + 1 >= COUNTS.length) haptic.success();
    } else setCount(count + 1);
  };

  if (finished) {
    return (
      <Animated.View entering={FadeIn.duration(400)} style={{ alignItems: 'center', paddingVertical: spacing.lg, gap: spacing.md }}>
        <View style={styles.doneIcon}>
          <Check size={28} color={SOS_INK} strokeWidth={3} />
        </View>
        <T style={styles.big}>{t('done')}</T>
        <Button label={t('again')} kind="light" size="md" icon={RotateCcw} onPress={() => setStep(0)} />
      </Animated.View>
    );
  }

  const n = COUNTS[step];
  return (
    <View style={{ paddingVertical: spacing.sm }}>
      <T v="overline" style={{ color: 'rgba(255,255,255,0.55)' }}>{t('intro')}</T>
      <Animated.View key={step} entering={FadeIn.duration(350)}>
        <T style={styles.big}>
          {n} · {senses[step]}
        </T>
      </Animated.View>
      <View style={styles.dots}>
        {Array.from({ length: n }, (_, i) => (
          <View key={i} style={[styles.dot, i < count && styles.dotOn]} />
        ))}
      </View>
      <Button label={t('next', { n: n - count })} kind="light" size="md" onPress={tap} style={{ marginTop: spacing.lg }} />
      <View style={styles.steps}>
        {COUNTS.map((c, i) => (
          <Touch key={c} onPress={() => { setStep(i); setCount(0); }} hapticFeedback={false} style={[styles.step, i === step && styles.stepOn, i < step && styles.stepDone]}>
            <T style={[styles.stepText, i === step && { color: SOS_INK }]}>{c}</T>
          </Touch>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  big: { fontFamily: fonts.displaySemi, fontSize: 24, lineHeight: 31, color: '#fff', marginTop: spacing.sm },
  dots: { flexDirection: 'row', gap: 8, marginTop: spacing.md },
  dot: { width: 14, height: 14, borderRadius: 7, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.4)' },
  dotOn: { backgroundColor: '#A8E6CF', borderColor: '#A8E6CF' },
  steps: { flexDirection: 'row', gap: 8, marginTop: spacing.lg, justifyContent: 'center' },
  step: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.08)' },
  stepOn: { backgroundColor: '#fff' },
  stepDone: { backgroundColor: 'rgba(168,230,207,0.35)' },
  stepText: { fontFamily: fonts.bodyBold, fontSize: 14, color: '#fff' },
  doneIcon: { width: 56, height: 56, borderRadius: 28, backgroundColor: '#A8E6CF', alignItems: 'center', justifyContent: 'center' },
});
