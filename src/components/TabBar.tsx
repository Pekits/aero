import { BlurView } from 'expo-blur';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { BookOpen, ChartNoAxesColumn, House, type LucideIcon, ShieldCheck, Sprout } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { useI18n } from '../i18n';
import { haptic } from '../lib/native';
import { fonts, radius } from '../theme';
import { makeStyles, useTheme } from '../theme/ThemeProvider';

const ICONS: Record<string, LucideIcon> = {
  index: House,
  program: Sprout,
  journal: BookOpen,
  progress: ChartNoAxesColumn,
  shield: ShieldCheck,
};

const ROW_PAD = 6;
const PILL_W = 46;

export function TabBar({ state, emitter, navigateToTab, insets }: BottomTabBarProps) {
  const { t } = useI18n();
  const s = useStyles();
  const { colors, shadow, isDark } = useTheme();
  const bottom = Math.max(insets.bottom, 12);
  const [rowW, setRowW] = useState(0);
  const itemW = rowW > 0 ? (rowW - ROW_PAD * 2) / state.routes.length : 0;

  // The active-tab pill glides between tabs instead of jumping.
  const x = useSharedValue(0);
  useEffect(() => {
    if (!itemW) return;
    x.value = withSpring(ROW_PAD + state.index * itemW + (itemW - PILL_W) / 2, { damping: 20, stiffness: 240, mass: 0.7 });
  }, [state.index, itemW, x]);
  const pill = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));

  return (
    <View style={[s.wrap, { paddingBottom: bottom }]} pointerEvents="box-none">
      <View style={[s.bar, shadow(3)]}>
        {Platform.OS === 'web' ? (
          <View style={[StyleSheet.absoluteFill, s.webGlass]} />
        ) : (
          <BlurView intensity={40} tint={isDark ? 'dark' : 'light'} style={StyleSheet.absoluteFill} />
        )}
        <View style={s.row} onLayout={(e) => setRowW(e.nativeEvent.layout.width)}>
          {itemW > 0 ? <Animated.View pointerEvents="none" style={[s.pill, pill]} /> : null}
          {state.routes.map((route, index) => {
            const focused = index === state.index;
            const Icon = ICONS[route.name] ?? House;
            const label = t(`tabs.${route.name === 'index' ? 'home' : route.name}`);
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
                style={s.item}
              >
                <View style={s.iconWrap}>
                  <Icon size={21} color={focused ? colors.sky : colors.inkFaint} strokeWidth={focused ? 2.2 : 1.9} />
                </View>
                <Text style={[s.label, focused && { color: colors.sky }]} numberOfLines={1}>
                  {label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    </View>
  );
}

const useStyles = makeStyles(({ colors, isDark }) => ({
  wrap: { position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center', paddingHorizontal: 16 },
  bar: {
    width: '100%',
    maxWidth: 480,
    borderRadius: radius.xl,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: isDark ? 'rgba(200,215,255,0.10)' : 'rgba(255,255,255,0.9)',
    backgroundColor: Platform.OS === 'web' ? 'transparent' : isDark ? 'rgba(20,28,50,0.7)' : 'rgba(255,255,255,0.78)',
  },
  webGlass: {
    backgroundColor: colors.surfaceGlass,
    ...({ backdropFilter: 'blur(18px) saturate(160%)' } as ViewStyle), // web-only
  },
  row: { flexDirection: 'row', paddingVertical: 8, paddingHorizontal: ROW_PAD },
  pill: { position: 'absolute', top: 8, left: 0, width: PILL_W, height: 30, borderRadius: 15, backgroundColor: colors.skySoft },
  item: { flex: 1, alignItems: 'center', gap: 3 },
  iconWrap: { width: PILL_W, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  label: { fontFamily: fonts.bodySemi, fontSize: 11, color: colors.inkFaint },
}));
