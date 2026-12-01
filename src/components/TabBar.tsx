import { BlurView } from 'expo-blur';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { BookOpen, ChartNoAxesColumn, House, type LucideIcon, ShieldCheck, SlidersHorizontal } from 'lucide-react-native';
import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { useI18n } from '../i18n';
import { haptic } from '../lib/native';
import { colors, fonts, radius, shadow } from '../theme';

const ICONS: Record<string, LucideIcon> = {
  index: House,
  journal: BookOpen,
  shield: ShieldCheck,
  progress: ChartNoAxesColumn,
  settings: SlidersHorizontal,
};
const LABEL_KEYS: Record<string, string> = {
  index: 'tabs.home',
  journal: 'tabs.journal',
  shield: 'tabs.shield',
  progress: 'tabs.progress',
  settings: 'tabs.settings',
};

export function TabBar({ state, emitter, navigateToTab, insets }: BottomTabBarProps) {
  const { t } = useI18n();
  const bottom = Math.max(insets.bottom, 12);
  const content = (
    <View style={styles.row}>
      {state.routes.map((route, index) => {
        const focused = index === state.index;
        const Icon = ICONS[route.name] ?? House;
        const label = t(LABEL_KEYS[route.name] ?? route.name);
        return (
          <Pressable
            key={route.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={label}
            onPress={() => {
              const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
              if (!focused && !event.defaultPrevented) {
                haptic.select();
                navigateToTab(route.key);
              }
            }}
            style={styles.item}
          >
            <View style={[styles.iconWrap, focused && styles.iconWrapOn]}>
              <Icon size={21} color={focused ? colors.sky : colors.inkFaint} strokeWidth={focused ? 2.2 : 1.9} />
            </View>
            <Text style={[styles.label, focused && styles.labelOn]} numberOfLines={1}>
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );

  return (
    <View style={[styles.wrap, { paddingBottom: bottom }]} pointerEvents="box-none">
      <View style={[styles.bar, shadow(3)]}>
        {Platform.OS === 'web' ? (
          <View style={[StyleSheet.absoluteFill, styles.webGlass]} />
        ) : (
          <BlurView intensity={40} tint="light" style={StyleSheet.absoluteFill} />
        )}
        {content}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center', paddingHorizontal: 16 },
  bar: {
    width: '100%',
    maxWidth: 480,
    borderRadius: radius.xl,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.9)',
    backgroundColor: Platform.OS === 'web' ? 'transparent' : 'rgba(255,255,255,0.78)',
  },
  webGlass: {
    backgroundColor: 'rgba(255,255,255,0.82)',
    // @ts-expect-error web-only style
    backdropFilter: 'blur(18px) saturate(160%)',
  },
  row: { flexDirection: 'row', paddingVertical: 8, paddingHorizontal: 6 },
  item: { flex: 1, alignItems: 'center', gap: 3 },
  iconWrap: { width: 46, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  iconWrapOn: { backgroundColor: colors.skySoft },
  label: { fontFamily: fonts.bodySemi, fontSize: 11, color: colors.inkFaint },
  labelOn: { color: colors.sky },
});
