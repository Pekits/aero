import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { T } from '../../components/ui';
import { Orb } from '../../components/visuals';
import { useI18n } from '../../i18n';
import { haptic } from '../../lib/native';
import { fonts, SOS_INK, spacing } from '../../theme';

const BREATH = [
  { key: 'inhale', secs: 4, scale: 1 },
  { key: 'hold', secs: 4, scale: 1 },
  { key: 'exhale', secs: 6, scale: 0.62 },
] as const;
const CYCLE = BREATH.reduce((a, b) => a + b.secs, 0);

/* ---------- Guided breathing (4 · 4 · 6) ---------- */

export function Breathing() {
  const { t } = useI18n();
  const [tick, setTick] = useState(0);
  const scale = useSharedValue(0.62);

  useEffect(() => {
    const id = setInterval(() => setTick((x) => x + 1), 1000);
    return () => clearInterval(id);
  }, []);

  const pos = tick % CYCLE;
  let acc = 0;
  let phaseIdx = 0;
  for (let i = 0; i < BREATH.length; i++) {
    if (pos < acc + BREATH[i].secs) {
      phaseIdx = i;
      break;
    }
    acc += BREATH[i].secs;
  }
  const phase = BREATH[phaseIdx];
  const remaining = phase.secs - (pos - acc);
  const cycles = Math.floor(tick / CYCLE);

  useEffect(() => {
    scale.value = withTiming(phase.scale, { duration: phase.secs * 1000, easing: Easing.inOut(Easing.sin) });
    if (phase.key !== 'hold') haptic.light();
  }, [phaseIdx, cycles, phase.scale, phase.secs, phase.key, scale]);

  const orbStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <View style={{ alignItems: 'center', paddingVertical: spacing.lg }}>
      <View style={styles.orbArea}>
        <View style={styles.orbRing} />
        <Animated.View style={orbStyle}>
          <Orb size={200} color="#8FA9F5" />
        </Animated.View>
        <View style={styles.orbLabel} pointerEvents="none">
          <T style={styles.phase}>{t(`sos.${phase.key}`)}</T>
          <T style={styles.phaseCount}>{remaining}</T>
        </View>
      </View>
      <View style={styles.breathDots}>
        {BREATH.map((b, i) => (
          <View key={b.key} style={[styles.breathDot, i === phaseIdx && styles.breathDotOn]} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  orbArea: { width: 250, height: 250, alignItems: 'center', justifyContent: 'center' },
  orbRing: { position: 'absolute', width: 236, height: 236, borderRadius: 118, borderWidth: 1, borderColor: 'rgba(255,255,255,0.16)' },
  orbLabel: { position: 'absolute', alignItems: 'center' },
  phase: { fontFamily: fonts.displaySemi, fontSize: 26, color: SOS_INK, letterSpacing: -0.3 },
  phaseCount: { fontFamily: fonts.bodyBold, fontSize: 15, color: 'rgba(24,34,58,0.55)', marginTop: 2 },
  breathDots: { flexDirection: 'row', gap: 6, marginTop: spacing.md },
  breathDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.25)' },
  breathDotOn: { width: 22, backgroundColor: '#fff' },
});
