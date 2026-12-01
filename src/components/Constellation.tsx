import { Play, RotateCcw, Sparkles } from 'lucide-react-native';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import Animated, { FadeIn, FadeOut, useAnimatedStyle, useSharedValue, withSequence, withTiming, ZoomIn } from 'react-native-reanimated';
import Svg, { Circle, Defs, Line, RadialGradient, Stop } from 'react-native-svg';

import { useI18n } from '../i18n';
import { haptic } from '../lib/native';
import { useStore } from '../store';
import { fonts, radius, spacing } from '../theme';
import { T, Touch } from './ui';

/**
 * "Constelación": tap the stars in order (1, 2, 3…) while a line traces the constellation.
 * A quick visuospatial task — easy to start, absorbing enough to pull attention away from an urge.
 * Each round adds a star (6 → 14).
 */

type Star = { x: number; y: number };

const BOARD_H = 330;
const PAD = 30;
const MIN_DIST = 58;
const HIT = 52;
const starsForRound = (round: number) => Math.min(14, 5 + round);

function placeStars(n: number, w: number, h: number): Star[] {
  for (let attempt = 0; attempt < 40; attempt++) {
    const stars: Star[] = [];
    let tries = 0;
    while (stars.length < n && tries < 600) {
      tries++;
      const s = { x: PAD + Math.random() * (w - PAD * 2), y: PAD + Math.random() * (h - PAD * 2) };
      if (stars.every((o) => Math.hypot(o.x - s.x, o.y - s.y) >= MIN_DIST)) stars.push(s);
    }
    if (stars.length === n) return stars;
  }
  // Fallback: a loose grid if the board is too small for random placement.
  const cols = Math.ceil(Math.sqrt(n));
  return Array.from({ length: n }, (_, i) => ({
    x: PAD + ((i % cols) + 0.5) * ((w - PAD * 2) / cols),
    y: PAD + (Math.floor(i / cols) + 0.5) * ((h - PAD * 2) / Math.ceil(n / cols)),
  }));
}

export function Constellation() {
  const { t } = useI18n();
  const { state, actions } = useStore();
  const [w, setW] = useState(0);
  const [phase, setPhase] = useState<'intro' | 'playing' | 'complete'>('intro');
  const [round, setRound] = useState(1);
  const [stars, setStars] = useState<Star[]>([]);
  const [next, setNext] = useState(0);
  const [wrong, setWrong] = useState<number | null>(null);
  const [startedAt, setStartedAt] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const shake = useSharedValue(0);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  // Round clock (tenths of a second) while playing.
  useEffect(() => {
    if (phase !== 'playing') return;
    const id = setInterval(() => setElapsed(Date.now() - startedAt), 100);
    return () => clearInterval(id);
  }, [phase, startedAt]);

  const startRound = useCallback(
    (r: number) => {
      if (!w) return;
      setRound(r);
      setStars(placeStars(starsForRound(r), w, BOARD_H));
      setNext(0);
      setWrong(null);
      setStartedAt(Date.now());
      setElapsed(0);
      setPhase('playing');
    },
    [w],
  );

  const tap = (i: number) => {
    if (phase !== 'playing') return;
    if (i < next) return; // already connected
    if (i !== next) {
      haptic.medium();
      setWrong(i);
      shake.value = withSequence(withTiming(-6, { duration: 50 }), withTiming(6, { duration: 60 }), withTiming(-4, { duration: 50 }), withTiming(0, { duration: 50 }));
      return;
    }
    haptic.light();
    setWrong(null);
    const n = next + 1;
    setNext(n);
    if (n === stars.length) {
      haptic.success();
      setElapsed(Date.now() - startedAt);
      setPhase('complete');
      actions.setGameBest(round);
      timer.current = setTimeout(() => startRound(round + 1), 1400);
    }
  };

  const shakeStyle = useAnimatedStyle(() => ({ transform: [{ translateX: shake.value }] }));
  const secs = (elapsed / 1000).toFixed(1).replace('.', ',');

  return (
    <View>
      <View style={styles.head}>
        <View>
          <T v="overline" style={{ color: 'rgba(255,255,255,0.55)' }}>{phase === 'intro' ? t('game.overline') : t('game.title')}</T>
          <T style={styles.round}>{phase === 'intro' ? t('game.title') : t('game.round', { n: round })}</T>
        </View>
        {phase !== 'intro' ? (
          <View style={{ alignItems: 'flex-end' }}>
            <T style={styles.time}>{secs} s</T>
            <T style={styles.progress}>
              {next}/{stars.length}
            </T>
          </View>
        ) : null}
      </View>

      <View style={styles.board} onLayout={(e: LayoutChangeEvent) => setW(e.nativeEvent.layout.width)}>
        {w > 0 && phase !== 'intro' ? (
          <>
            <Svg width={w} height={BOARD_H} style={StyleSheet.absoluteFill}>
              <Defs>
                <RadialGradient id="glow" cx="50%" cy="50%" r="50%">
                  <Stop offset="0" stopColor="#FFFFFF" stopOpacity="0.9" />
                  <Stop offset="0.35" stopColor="#BFD2FF" stopOpacity="0.55" />
                  <Stop offset="1" stopColor="#BFD2FF" stopOpacity="0" />
                </RadialGradient>
              </Defs>
              {stars.slice(1, next).map((s, i) => (
                <Line
                  key={i}
                  x1={stars[i].x}
                  y1={stars[i].y}
                  x2={s.x}
                  y2={s.y}
                  stroke={phase === 'complete' ? '#E6EEFF' : 'rgba(220,232,255,0.65)'}
                  strokeWidth={phase === 'complete' ? 2.2 : 1.6}
                  strokeLinecap="round"
                />
              ))}
              {stars.map((s, i) => (i < next ? <Circle key={`g${i}`} cx={s.x} cy={s.y} r={phase === 'complete' ? 26 : 20} fill="url(#glow)" /> : null))}
            </Svg>
            {stars.map((s, i) => {
              const done = i < next;
              const isWrong = wrong === i;
              return (
                <Animated.View
                  key={`${round}-${i}`}
                  entering={FadeIn.delay(i * 35).duration(260)}
                  style={[styles.hit, { left: s.x - HIT / 2, top: s.y - HIT / 2 }, isWrong && shakeStyle]}
                >
                  <Pressable onPress={() => tap(i)} style={styles.hitInner} accessibilityRole="button" accessibilityLabel={String(i + 1)}>
                    <View style={[styles.star, done && styles.starDone, isWrong && styles.starWrong]}>
                      <T style={[styles.num, done && styles.numDone]}>{i + 1}</T>
                    </View>
                  </Pressable>
                </Animated.View>
              );
            })}
            {phase === 'complete' ? (
              <Animated.View entering={ZoomIn.springify().damping(16)} exiting={FadeOut} style={styles.banner} pointerEvents="none">
                <Sparkles size={16} color="#FFE3B8" />
                <T style={styles.bannerText}>{t('game.complete')}</T>
              </Animated.View>
            ) : null}
          </>
        ) : (
          <Animated.View entering={FadeIn} style={styles.intro}>
            <IntroSky />
            <T style={styles.introText}>{t('game.intro')}</T>
            <T style={styles.introWhy}>{t('game.why')}</T>
            <Touch onPress={() => startRound(1)} style={styles.playBtn} accessibilityRole="button">
              <Play size={18} color="#18223A" fill="#18223A" />
              <T style={styles.playText}>{t('game.play')}</T>
            </Touch>
            {state.gameBest > 0 ? <T style={styles.best}>{t('game.best', { n: state.gameBest })}</T> : null}
          </Animated.View>
        )}
      </View>

      {phase !== 'intro' ? (
        <Touch onPress={() => startRound(1)} style={styles.restart} accessibilityRole="button">
          <RotateCcw size={14} color="rgba(255,255,255,0.7)" />
          <T style={styles.restartText}>{t('game.again')}</T>
        </Touch>
      ) : null}
    </View>
  );
}

/** Small decorative constellation for the intro state. */
function IntroSky() {
  const pts = [
    [30, 34],
    [74, 14],
    [116, 40],
    [160, 22],
    [196, 52],
  ];
  return (
    <Svg width={226} height={70} style={{ marginBottom: spacing.md }}>
      {pts.slice(1).map((p, i) => (
        <Line key={i} x1={pts[i][0]} y1={pts[i][1]} x2={p[0]} y2={p[1]} stroke="rgba(220,232,255,0.45)" strokeWidth={1.4} />
      ))}
      {pts.map(([x, y], i) => (
        <Circle key={`c${i}`} cx={x} cy={y} r={i === 2 ? 4 : 3} fill="#E6EEFF" />
      ))}
    </Svg>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: spacing.sm },
  round: { fontFamily: fonts.displaySemi, fontSize: 24, lineHeight: 30, color: '#fff' },
  time: { fontFamily: fonts.display, fontSize: 24, lineHeight: 30, color: '#fff', fontVariant: ['tabular-nums'] },
  progress: { fontFamily: fonts.bodyBold, fontSize: 12, color: 'rgba(255,255,255,0.55)' },
  board: {
    height: BOARD_H,
    borderRadius: radius.lg,
    backgroundColor: 'rgba(10,16,36,0.35)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    overflow: 'hidden',
  },
  hit: { position: 'absolute', width: HIT, height: HIT },
  hitInner: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  star: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.10)',
    borderWidth: 1.5,
    borderColor: 'rgba(220,232,255,0.55)',
  },
  starDone: { backgroundColor: '#E6EEFF', borderColor: '#FFFFFF' },
  starWrong: { borderColor: '#F2906F', backgroundColor: 'rgba(242,144,111,0.25)' },
  num: { fontFamily: fonts.bodyBold, fontSize: 14, color: '#FFFFFF' },
  numDone: { color: '#2C3E78' },
  banner: {
    position: 'absolute',
    alignSelf: 'center',
    bottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(20,28,56,0.85)',
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: 'rgba(255,227,184,0.3)',
  },
  bannerText: { fontFamily: fonts.bodyBold, fontSize: 14, color: '#FFE3B8' },
  intro: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.lg },
  introText: { fontFamily: fonts.bodySemi, fontSize: 16, lineHeight: 23, color: '#fff', textAlign: 'center' },
  introWhy: { fontFamily: fonts.bodyMedium, fontSize: 13.5, lineHeight: 20, color: 'rgba(255,255,255,0.6)', textAlign: 'center', marginTop: 8 },
  playBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 24,
    height: 48,
    borderRadius: radius.pill,
    marginTop: spacing.lg,
  },
  playText: { fontFamily: fonts.bodyBold, fontSize: 16, color: '#18223A' },
  best: { fontFamily: fonts.bodySemi, fontSize: 12.5, color: 'rgba(255,255,255,0.55)', marginTop: 12 },
  restart: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'center', marginTop: spacing.sm, paddingVertical: 6, paddingHorizontal: 10 },
  restartText: { fontFamily: fonts.bodySemi, fontSize: 13, color: 'rgba(255,255,255,0.7)' },
});
