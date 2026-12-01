import { Delete } from 'lucide-react-native';
import React, { useEffect } from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';

import { haptic } from '../lib/native';
import { fonts } from '../theme';
import { makeStyles, useTheme } from '../theme/ThemeProvider';

/**
 * PIN entry: dots + numeric keypad. `length` fixes the number of dots (lock screen); without it the
 * dots grow up to 6 (creating a PIN). `shakeKey` changes to play the "wrong PIN" shake.
 */
export function PinPad({
  value,
  onChange,
  length,
  disabled,
  shakeKey,
  leftAction,
}: {
  value: string;
  onChange: (v: string) => void;
  length?: number;
  disabled?: boolean;
  shakeKey?: number;
  leftAction?: { icon: React.ReactNode; label: string; onPress: () => void };
}) {
  const s = useStyles();
  const { colors } = useTheme();
  const max = length ?? 6;
  const dots = length ?? Math.max(4, value.length);
  const x = useSharedValue(0);

  useEffect(() => {
    if (!shakeKey) return;
    haptic.error();
    x.value = withSequence(withTiming(-10, { duration: 50 }), withTiming(10, { duration: 60 }), withTiming(-6, { duration: 50 }), withTiming(0, { duration: 50 }));
  }, [shakeKey, x]);
  const shake = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));

  const press = (d: string) => {
    if (disabled || value.length >= max) return;
    haptic.select();
    onChange(value + d);
  };
  const back = () => {
    if (disabled || !value) return;
    haptic.select();
    onChange(value.slice(0, -1));
  };

  const Key = ({ d }: { d: string }) => (
    <Pressable
      onPress={() => press(d)}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={d}
      style={({ pressed }) => [s.key, pressed && s.keyPressed, disabled && { opacity: 0.4 }]}
    >
      <Text style={s.keyText}>{d}</Text>
    </Pressable>
  );

  return (
    <View style={{ alignItems: 'center' }}>
      <Animated.View style={[s.dots, shake]} accessibilityLabel={`${value.length} / ${dots}`}>
        {Array.from({ length: dots }).map((_, i) => (
          <View key={i} style={[s.dot, i < value.length && { backgroundColor: colors.sky, borderColor: colors.sky }]} />
        ))}
      </Animated.View>
      <View style={s.grid}>
        {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
          <Key key={d} d={d} />
        ))}
        {leftAction ? (
          <Pressable onPress={leftAction.onPress} accessibilityRole="button" accessibilityLabel={leftAction.label} style={({ pressed }) => [s.key, s.keyGhost, pressed && s.keyPressed]}>
            {leftAction.icon}
          </Pressable>
        ) : (
          <View style={[s.key, s.keyGhost]} />
        )}
        <Key d="0" />
        <Pressable onPress={back} accessibilityRole="button" accessibilityLabel="⌫" style={({ pressed }) => [s.key, s.keyGhost, pressed && s.keyPressed]}>
          <Delete size={24} color={colors.inkSoft} strokeWidth={1.8} />
        </Pressable>
      </View>
    </View>
  );
}

const KEY = 72;
const useStyles = makeStyles(({ colors }) => ({
  dots: { flexDirection: 'row', gap: 16, marginBottom: 36, minHeight: 16 },
  dot: { width: 14, height: 14, borderRadius: 7, borderWidth: 1.5, borderColor: colors.inkGhost },
  grid: { width: KEY * 3 + 28 * 2, flexDirection: 'row', flexWrap: 'wrap', columnGap: 28, rowGap: 16 },
  key: { width: KEY, height: KEY, borderRadius: KEY / 2, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surfaceSoft, borderWidth: 1, borderColor: colors.hairline },
  keyGhost: { backgroundColor: 'transparent', borderColor: 'transparent' },
  keyPressed: { backgroundColor: colors.skySoft },
  keyText: { fontFamily: fonts.display, fontSize: 30, color: colors.ink },
}));
