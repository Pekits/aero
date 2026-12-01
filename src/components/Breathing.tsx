import { useEffect, useState } from 'react';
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
  const [scale] = useState(() => new Animated.Value(0.55));
  // Seconds elapsed in the current phase; the interval below advances both.
  const [{ phase, elapsed }, setClock] = useState({ phase: 0, elapsed: 0 });

  useEffect(() => {
    const id = setInterval(
      () =>
        setClock(({ phase, elapsed }) =>
          elapsed + 1 >= PHASES[phase].seconds
            ? { phase: (phase + 1) % PHASES.length, elapsed: 0 }
            : { phase, elapsed: elapsed + 1 },
        ),
      1000,
    );
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const p = PHASES[phase];
    const anim = Animated.timing(scale, {
      toValue: p.to,
      duration: p.seconds * 1000,
      easing: Easing.inOut(Easing.ease),
      useNativeDriver: true,
    });
    anim.start();
    return () => anim.stop();
  }, [phase, scale]);

  const label = d.sos[PHASES[phase].key];

  return (
    <View style={styles.wrap} accessibilityLiveRegion="polite" accessibilityLabel={label}>
      <Animated.View style={[styles.circle, { transform: [{ scale }] }]} />
      <View style={styles.center} pointerEvents="none">
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.count}>{PHASES[phase].seconds - elapsed}</Text>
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
