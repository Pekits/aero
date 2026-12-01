import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';

import { useApp } from '@/state/AppState';
import { colors } from '@/theme';

// A longer exhale than inhale activates the body's calming response.
const PHASES = [
  { key: 'inhale', seconds: 4, to: 1 },
  { key: 'hold', seconds: 4, to: 1 },
  { key: 'exhale', seconds: 6, to: 0.55 },
] as const;

export function Breathing() {
  const { d } = useApp();
  const scale = useRef(new Animated.Value(0.55)).current;
  const [phase, setPhase] = useState(0);
  const [remaining, setRemaining] = useState<number>(PHASES[0].seconds);

  useEffect(() => {
    const p = PHASES[phase];
    setRemaining(p.seconds);
    const anim = Animated.timing(scale, {
      toValue: p.to,
      duration: p.seconds * 1000,
      easing: Easing.inOut(Easing.ease),
      useNativeDriver: true,
    });
    anim.start();
    const tick = setInterval(() => setRemaining((r) => Math.max(1, r - 1)), 1000);
    const next = setTimeout(() => setPhase((i) => (i + 1) % PHASES.length), p.seconds * 1000);
    return () => {
      anim.stop();
      clearInterval(tick);
      clearTimeout(next);
    };
  }, [phase, scale]);

  const label = d.sos[PHASES[phase].key];

  return (
    <View style={styles.wrap} accessibilityLiveRegion="polite" accessibilityLabel={label}>
      <Animated.View style={[styles.circle, { transform: [{ scale }] }]} />
      <View style={styles.center} pointerEvents="none">
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.count}>{remaining}</Text>
      </View>
    </View>
  );
}

const SIZE = 220;

const styles = StyleSheet.create({
  wrap: { height: SIZE, alignItems: 'center', justifyContent: 'center' },
  circle: {
    position: 'absolute',
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,
    backgroundColor: colors.primary,
    opacity: 0.25,
    borderWidth: 2,
    borderColor: colors.primary,
  },
  center: { alignItems: 'center' },
  label: { color: colors.text, fontSize: 22, fontWeight: '700' },
  count: { color: colors.muted, fontSize: 18, marginTop: 4 },
});
