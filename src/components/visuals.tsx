import React, { useEffect, useState } from 'react';
import { StyleSheet, View, type LayoutChangeEvent, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { Easing, cancelAnimation, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Defs, Ellipse, LinearGradient as SvgLinear, Path, RadialGradient, Stop } from 'react-native-svg';
import { LinearGradient } from 'expo-linear-gradient';

import { colors, gradients } from '../theme';

/* ---------- Sky background: soft gradient + diffuse "clouds" ---------- */

export function SkyBackground({ variant = 'sky' }: { variant?: 'sky' | 'dawn' }) {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <LinearGradient colors={variant === 'dawn' ? gradients.dawnSky : gradients.sky} style={StyleSheet.absoluteFill} />
      <Svg width="100%" height="100%" style={StyleSheet.absoluteFill} preserveAspectRatio="none" viewBox="0 0 400 900">
        <Defs>
          <RadialGradient id="c1" cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor="#FFFFFF" stopOpacity="0.9" />
            <Stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
          </RadialGradient>
          <RadialGradient id="c2" cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor={variant === 'dawn' ? '#FFD9C7' : '#C9DBFA'} stopOpacity="0.75" />
            <Stop offset="1" stopColor={variant === 'dawn' ? '#FFD9C7' : '#C9DBFA'} stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Ellipse cx="330" cy="60" rx="220" ry="130" fill="url(#c2)" />
        <Ellipse cx="60" cy="180" rx="200" ry="110" fill="url(#c1)" />
        <Ellipse cx="340" cy="420" rx="180" ry="120" fill="url(#c1)" />
      </Svg>
    </View>
  );
}

/* ---------- Progress ring ---------- */

export function ProgressRing({
  size,
  stroke = 10,
  progress,
  children,
  from = '#7FA4F4',
  to = colors.sky,
  track = 'rgba(63,107,216,0.10)',
}: {
  size: number;
  stroke?: number;
  progress: number;
  children?: React.ReactNode;
  from?: string;
  to?: string;
  track?: string;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const p = Math.min(1, Math.max(0, progress));
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Defs>
          <SvgLinear id="ring" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={from} />
            <Stop offset="1" stopColor={to} />
          </SvgLinear>
        </Defs>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={track} strokeWidth={stroke} fill="none" />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke="url(#ring)"
          strokeWidth={stroke}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={`${c} ${c}`}
          strokeDashoffset={c * (1 - Math.max(p, 0.015))}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      {children}
    </View>
  );
}

/* ---------- Animated wave band ---------- */

function wavePath(w: number, h: number, amp: number, waves: number, open = false) {
  // Two full periods side by side so translating by -w loops seamlessly.
  const total = w * 2;
  const seg = w / waves;
  let d = `M0 ${h / 2}`;
  for (let x = 0; x < total; x += seg) {
    d += ` Q ${x + seg / 4} ${h / 2 - amp} ${x + seg / 2} ${h / 2} T ${x + seg} ${h / 2}`;
  }
  if (!open) d += ` L ${total} ${h} L 0 ${h} Z`;
  return d;
}

export function Wave({
  color,
  height = 80,
  amp = 10,
  waves = 2,
  duration = 6000,
  reverse,
  style,
  stroke,
}: {
  stroke?: number;
  color: string;
  height?: number;
  amp?: number;
  waves?: number;
  duration?: number;
  reverse?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const [w, setW] = useState(0);
  const x = useSharedValue(0);
  useEffect(() => {
    if (!w) return;
    x.value = reverse ? -w : 0;
    x.value = withRepeat(withTiming(reverse ? 0 : -w, { duration, easing: Easing.linear }), -1, false);
    return () => cancelAnimation(x);
  }, [w, duration, reverse, x]);
  const anim = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  return (
    <View style={[{ height, overflow: 'hidden' }, style]} onLayout={(e: LayoutChangeEvent) => setW(Math.round(e.nativeEvent.layout.width))} pointerEvents="none">
      {w > 0 ? (
        <Animated.View style={[{ width: w * 2, height }, anim]}>
          <Svg width={w * 2} height={height}>
            {stroke ? (
              <Path d={wavePath(w, height, amp, waves, true)} stroke={color} strokeWidth={stroke} fill="none" strokeLinecap="round" />
            ) : (
              <Path d={wavePath(w, height, amp, waves)} fill={color} />
            )}
          </Svg>
        </Animated.View>
      ) : null}
    </View>
  );
}

/* ---------- Soft orb (used for breathing) ---------- */

export function Orb({ size, color = '#9DB8F7' }: { size: number; color?: string }) {
  return (
    <Svg width={size} height={size}>
      <Defs>
        <RadialGradient id="orb" cx="40%" cy="35%" r="65%">
          <Stop offset="0" stopColor="#FFFFFF" stopOpacity="0.95" />
          <Stop offset="0.45" stopColor={color} stopOpacity="0.85" />
          <Stop offset="1" stopColor={color} stopOpacity="0.25" />
        </RadialGradient>
      </Defs>
      <Circle cx={size / 2} cy={size / 2} r={size / 2} fill="url(#orb)" />
    </Svg>
  );
}

/* ---------- Sunrise illustration (relapse screen) ---------- */

export function Sunrise({ width = 220 }: { width?: number }) {
  const h = width * 0.55;
  return (
    <Svg width={width} height={h} viewBox="0 0 220 121">
      <Defs>
        <RadialGradient id="sun" cx="50%" cy="100%" r="60%">
          <Stop offset="0" stopColor="#FFC9A8" />
          <Stop offset="1" stopColor="#F39270" />
        </RadialGradient>
        <SvgLinear id="ground" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#FBE4D8" stopOpacity="0" />
          <Stop offset="0.25" stopColor="#FBE4D8" stopOpacity="1" />
          <Stop offset="0.75" stopColor="#FBE4D8" stopOpacity="1" />
          <Stop offset="1" stopColor="#FBE4D8" stopOpacity="0" />
        </SvgLinear>
        <SvgLinear id="ground2" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#F8F1EC" stopOpacity="0" />
          <Stop offset="0.2" stopColor="#F8F1EC" stopOpacity="1" />
          <Stop offset="0.8" stopColor="#F8F1EC" stopOpacity="1" />
          <Stop offset="1" stopColor="#F8F1EC" stopOpacity="0" />
        </SvgLinear>
        <RadialGradient id="halo" cx="50%" cy="100%" r="50%">
          <Stop offset="0" stopColor="#FFE3D3" stopOpacity="0.9" />
          <Stop offset="1" stopColor="#FFE3D3" stopOpacity="0" />
        </RadialGradient>
      </Defs>
      <Circle cx="110" cy="121" r="110" fill="url(#halo)" />
      <Path d="M58 121 A52 52 0 0 1 162 121 Z" fill="url(#sun)" />
      <Path d="M0 108 Q 55 96 110 108 T 220 108 L220 121 L0 121 Z" fill="url(#ground)" />
      <Path d="M0 114 Q 55 104 110 114 T 220 114 L220 121 L0 121 Z" fill="url(#ground2)" />
    </Svg>
  );
}
