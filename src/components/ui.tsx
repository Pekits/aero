import { LinearGradient } from 'expo-linear-gradient';
import type { LucideIcon } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import {
  Pressable,
  type PressableProps,
  type StyleProp,
  StyleSheet,
  Text,
  TextInput,
  type TextInputProps,
  type TextProps,
  View,
  type ViewStyle,
} from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { haptic } from '../lib/native';
import { fonts, radius, spacing, type TypeScale } from '../theme';
import { makeStyles, useTheme } from '../theme/ThemeProvider';

/* ---------- Text ---------- */

export function T({ v = 'body', style, ...rest }: TextProps & { v?: keyof TypeScale }) {
  const { type } = useTheme();
  return <Text {...rest} style={[type[v], style]} />;
}

/* ---------- Pressable with gentle scale feedback ---------- */

export function Touch({
  style,
  children,
  scale = 0.97,
  onPress,
  hapticFeedback = true,
  ...rest
}: Omit<PressableProps, 'style'> & { style?: StyleProp<ViewStyle>; scale?: number; hapticFeedback?: boolean }) {
  return (
    <Pressable
      {...rest}
      onPress={(e) => {
        if (hapticFeedback) haptic.light();
        onPress?.(e);
      }}
      style={({ pressed }) => [style, { transform: [{ scale: pressed ? scale : 1 }], opacity: pressed ? 0.92 : rest.disabled ? 0.45 : 1 }]}
    >
      {children}
    </Pressable>
  );
}

/* ---------- Card ---------- */

export function Card({ style, children, tone = 'default' }: { style?: StyleProp<ViewStyle>; children: React.ReactNode; tone?: 'default' | 'soft' | 'sky' }) {
  const s = useStyles();
  const { shadow } = useTheme();
  return <View style={[s.card, tone === 'soft' && s.cardSoft, tone === 'sky' && s.cardSky, tone === 'default' && shadow(1), style]}>{children}</View>;
}

/* ---------- Button ---------- */

type ButtonKind = 'primary' | 'dawn' | 'sage' | 'secondary' | 'ghost' | 'light' | 'danger';
export function Button({
  label,
  onPress,
  kind = 'primary',
  icon: Icon,
  disabled,
  style,
  size = 'lg',
}: {
  label: string;
  onPress?: () => void;
  kind?: ButtonKind;
  icon?: LucideIcon;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  size?: 'md' | 'lg';
}) {
  const s = useStyles();
  const { colors, gradients, shadow } = useTheme();
  const gradient = kind === 'primary' ? gradients.primary : kind === 'dawn' ? gradients.dawn : kind === 'sage' ? gradients.sage : null;
  const fg = gradient
    ? colors.onAccent
    : kind === 'secondary'
      ? colors.sky
      : kind === 'danger'
        ? colors.rose
        : kind === 'light'
          ? '#18223A'
          : colors.inkSoft;
  const height = size === 'lg' ? 56 : 46;
  const inner = (
    <View style={[s.btnInner, { height }]}>
      {Icon ? <Icon size={size === 'lg' ? 20 : 18} color={fg} strokeWidth={2} /> : null}
      <Text style={[s.btnLabel, { color: fg, fontSize: size === 'lg' ? 16 : 15 }]}>{label}</Text>
    </View>
  );
  return (
    <Touch
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={[
        { borderRadius: radius.pill },
        kind === 'secondary' && { backgroundColor: colors.skySoft },
        kind === 'light' && s.btnLight,
        kind === 'danger' && { backgroundColor: colors.roseSoft },
        gradient && shadow(2),
        style,
      ]}
    >
      {gradient ? (
        <LinearGradient colors={gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ borderRadius: radius.pill }}>
          {inner}
        </LinearGradient>
      ) : (
        inner
      )}
    </Touch>
  );
}

/* ---------- Icon badge ---------- */

export function IconBadge({ icon: Icon, color, bg, size = 40 }: { icon: LucideIcon; color?: string; bg?: string; size?: number }) {
  const { colors } = useTheme();
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2.6, backgroundColor: bg ?? colors.skySoft, alignItems: 'center', justifyContent: 'center' }}>
      <Icon size={size * 0.48} color={color ?? colors.sky} strokeWidth={2} />
    </View>
  );
}

/* ---------- Chip ---------- */

export function Chip({ label, selected, onPress, icon: Icon, tone = 'sky' }: { label: string; selected?: boolean; onPress?: () => void; icon?: LucideIcon; tone?: 'sky' | 'dawn' }) {
  const s = useStyles();
  const { colors } = useTheme();
  const active = tone === 'dawn' ? colors.dawn : colors.sky;
  const activeBg = tone === 'dawn' ? colors.dawnSoft : colors.skySoft;
  return (
    <Touch onPress={onPress} accessibilityRole="button" accessibilityState={{ selected }} style={[s.chip, selected ? { backgroundColor: activeBg, borderColor: active } : null]}>
      {Icon ? <Icon size={15} color={selected ? active : colors.inkFaint} strokeWidth={2} /> : null}
      <Text style={[s.chipLabel, selected && { color: active }]}>{label}</Text>
    </Touch>
  );
}

/* ---------- Segmented control with a sliding thumb ---------- */

export function Segmented<K extends string>({
  options,
  value,
  onChange,
  dark,
}: {
  options: { key: K; label: string }[];
  value: K;
  onChange: (k: K) => void;
  dark?: boolean;
}) {
  const s = useStyles();
  const { colors, shadow } = useTheme();
  const [w, setW] = useState(0);
  const idx = Math.max(0, options.findIndex((o) => o.key === value));
  const itemW = w > 0 ? (w - 8) / options.length : 0;
  const x = useSharedValue(0);
  useEffect(() => {
    x.value = withSpring(idx * itemW, { damping: 22, stiffness: 260, mass: 0.8 });
  }, [idx, itemW, x]);
  const thumb = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));

  return (
    <View style={[s.seg, dark && { backgroundColor: 'rgba(255,255,255,0.10)' }]} onLayout={(e) => setW(e.nativeEvent.layout.width)}>
      {itemW > 0 ? (
        <Animated.View
          pointerEvents="none"
          style={[s.segThumb, { width: itemW }, dark ? { backgroundColor: 'rgba(255,255,255,0.92)' } : [{ backgroundColor: colors.surface }, shadow(1)], thumb]}
        />
      ) : null}
      {options.map((o) => {
        const on = o.key === value;
        return (
          <Pressable
            key={o.key}
            onPress={() => {
              haptic.select();
              onChange(o.key);
            }}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            style={s.segItem}
          >
            <Text style={[s.segLabel, dark && { color: 'rgba(255,255,255,0.75)' }, on && { color: dark ? '#18223A' : colors.ink }]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/* ---------- Text field ---------- */

export function Field({ style, ...rest }: TextInputProps) {
  const s = useStyles();
  const { colors } = useTheme();
  const [focused, setFocused] = React.useState(false);
  return (
    <TextInput
      placeholderTextColor={colors.inkGhost}
      {...rest}
      onFocus={(e) => {
        setFocused(true);
        rest.onFocus?.(e);
      }}
      onBlur={(e) => {
        setFocused(false);
        rest.onBlur?.(e);
      }}
      style={[s.field, rest.multiline && s.fieldMulti, focused && { borderColor: colors.sky, backgroundColor: colors.surface }, style]}
    />
  );
}

/* ---------- Section header ---------- */

export function SectionTitle({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  const s = useStyles();
  return (
    <View style={s.sectionTitle}>
      <T v="overline">{title}</T>
      {action ? (
        <Pressable onPress={onAction} hitSlop={10}>
          <Text style={s.sectionAction}>{action}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

/* ---------- Small pill badge ---------- */

export function Pill({ label, color, bg, icon: Icon }: { label: string; color: string; bg: string; icon?: LucideIcon }) {
  const s = useStyles();
  return (
    <View style={[s.pill, { backgroundColor: bg }]}>
      {Icon ? <Icon size={12} color={color} strokeWidth={2.4} /> : null}
      <Text style={[s.pillText, { color }]}>{label}</Text>
    </View>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.hairline,
    padding: spacing.lg,
  },
  cardSoft: { backgroundColor: colors.surfaceSoft },
  cardSky: { backgroundColor: colors.skyMist, borderColor: colors.skySoft },
  btnInner: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, paddingHorizontal: 24 },
  btnLabel: { fontFamily: fonts.bodyBold, letterSpacing: 0.1 },
  btnLight: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: 'rgba(30,45,75,0.08)' },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    height: 38,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.hairlineStrong,
    backgroundColor: colors.surface,
  },
  chipLabel: { fontFamily: fonts.bodySemi, fontSize: 14, color: colors.inkSoft },
  seg: { flexDirection: 'row', backgroundColor: colors.bgDeep, borderRadius: radius.pill, padding: 4 },
  segThumb: { position: 'absolute', left: 4, top: 4, bottom: 4, borderRadius: radius.pill },
  segItem: { flex: 1, height: 38, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  segLabel: { fontFamily: fonts.bodySemi, fontSize: 14, color: colors.inkSoft },
  field: {
    fontFamily: fonts.bodyMedium,
    fontSize: 15.5,
    color: colors.ink,
    backgroundColor: colors.skyMist,
    borderWidth: 1,
    borderColor: colors.hairline,
    borderRadius: radius.md,
    paddingHorizontal: 16,
    minHeight: 52,
  },
  fieldMulti: { minHeight: 110, textAlignVertical: 'top', paddingTop: 14 },
  sectionTitle: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.sm, marginTop: spacing.xs },
  sectionAction: { fontFamily: fonts.bodyBold, fontSize: 13.5, color: colors.sky },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 9, paddingVertical: 4, borderRadius: radius.pill },
  pillText: { fontFamily: fonts.bodyBold, fontSize: 11.5, letterSpacing: 0.2 },
}));

export const Divider = () => {
  const { colors } = useTheme();
  return <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: colors.hairlineStrong, marginVertical: spacing.sm }} />;
};
