import { LinearGradient } from 'expo-linear-gradient';
import type { LucideIcon } from 'lucide-react-native';
import React from 'react';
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

import { haptic } from '../lib/native';
import { colors, fonts, gradients, radius, shadow, spacing, type } from '../theme';

/* ---------- Text ---------- */

type Variant = keyof typeof type;
export function T({ v = 'body', style, ...rest }: TextProps & { v?: Variant }) {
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
  return (
    <View
      style={[
        styles.card,
        tone === 'soft' && { backgroundColor: colors.surfaceSoft },
        tone === 'sky' && { backgroundColor: colors.skyMist, borderColor: 'rgba(63,107,216,0.10)' },
        tone === 'default' && shadow(1),
        style,
      ]}
    >
      {children}
    </View>
  );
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
  const gradient = kind === 'primary' ? gradients.primary : kind === 'dawn' ? gradients.dawn : kind === 'sage' ? gradients.sage : null;
  const fg =
    gradient ? '#FFFFFF' : kind === 'secondary' ? colors.sky : kind === 'danger' ? colors.rose : kind === 'light' ? colors.ink : colors.inkSoft;
  const height = size === 'lg' ? 56 : 46;
  const inner = (
    <View style={[styles.btnInner, { height }]}>
      {Icon ? <Icon size={size === 'lg' ? 20 : 18} color={fg} strokeWidth={2} /> : null}
      <Text style={[styles.btnLabel, { color: fg, fontSize: size === 'lg' ? 16 : 15 }]}>{label}</Text>
    </View>
  );
  return (
    <Touch
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={[
        styles.btn,
        { borderRadius: radius.pill },
        kind === 'secondary' && { backgroundColor: colors.skySoft },
        kind === 'light' && { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.hairline },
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

export function IconBadge({ icon: Icon, color = colors.sky, bg = colors.skySoft, size = 40 }: { icon: LucideIcon; color?: string; bg?: string; size?: number }) {
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2.6, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}>
      <Icon size={size * 0.48} color={color} strokeWidth={2} />
    </View>
  );
}

/* ---------- Chip ---------- */

export function Chip({ label, selected, onPress, icon: Icon, tone = 'sky' }: { label: string; selected?: boolean; onPress?: () => void; icon?: LucideIcon; tone?: 'sky' | 'dawn' }) {
  const active = tone === 'dawn' ? colors.dawn : colors.sky;
  const activeBg = tone === 'dawn' ? colors.dawnSoft : colors.skySoft;
  return (
    <Touch
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={[styles.chip, selected ? { backgroundColor: activeBg, borderColor: active } : null]}
    >
      {Icon ? <Icon size={15} color={selected ? active : colors.inkFaint} strokeWidth={2} /> : null}
      <Text style={[styles.chipLabel, selected && { color: active }]}>{label}</Text>
    </Touch>
  );
}

/* ---------- Segmented control ---------- */

export function Segmented<K extends string>({ options, value, onChange, dark }: { options: { key: K; label: string }[]; value: K; onChange: (k: K) => void; dark?: boolean }) {
  return (
    <View style={[styles.seg, dark && { backgroundColor: 'rgba(255,255,255,0.10)' }]}>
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
            style={[styles.segItem, on && (dark ? { backgroundColor: 'rgba(255,255,255,0.92)' } : [{ backgroundColor: colors.surface }, shadow(1)])]}
          >
            <Text style={[styles.segLabel, dark && { color: 'rgba(255,255,255,0.75)' }, on && { color: colors.ink }]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/* ---------- Text field ---------- */

export function Field({ style, ...rest }: TextInputProps) {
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
      style={[styles.field, rest.multiline && { minHeight: 96, textAlignVertical: 'top', paddingTop: 14 }, focused && { borderColor: colors.sky, backgroundColor: colors.surface }, style]}
    />
  );
}

/* ---------- Section header ---------- */

export function SectionTitle({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <View style={styles.sectionTitle}>
      <T v="overline">{title}</T>
      {action ? (
        <Pressable onPress={onAction} hitSlop={10}>
          <Text style={styles.sectionAction}>{action}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

/* ---------- Divider ---------- */
export const Divider = () => <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: colors.hairlineStrong, marginVertical: spacing.sm }} />;

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.hairline,
    padding: spacing.lg,
  },
  btn: { overflow: 'visible' },
  btnInner: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, paddingHorizontal: 24 },
  btnLabel: { fontFamily: fonts.bodyBold, letterSpacing: 0.1 },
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
  sectionTitle: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.sm, marginTop: spacing.xs },
  sectionAction: { fontFamily: fonts.bodyBold, fontSize: 13.5, color: colors.sky },
});
