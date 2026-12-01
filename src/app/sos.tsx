import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { Check, Leaf, Mail, MessageCircle, Pause, Phone, Play, RotateCcw } from 'lucide-react-native';
import React, { useEffect, useMemo, useState } from 'react';
import { Linking, Platform, ScrollView, StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import Animated, { Easing, FadeIn, FadeInDown, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Defs, LinearGradient as SvgLinear, Path, Stop } from 'react-native-svg';
import { StatusBar } from 'expo-status-bar';

import { useFeedback } from '../components/feedback';
import { Constellation } from '../components/Constellation';
import { CloseButton } from '../components/layout';
import { Button, Segmented, T, Touch } from '../components/ui';
import { Orb, Wave } from '../components/visuals';
import { useI18n } from '../i18n';
import { haptic } from '../lib/native';
import { pad } from '../lib/useNow';
import { useStore } from '../store';
import { fonts, radius, SOS_GRADIENT, SOS_INK, spacing } from '../theme';

type Mode = 'breathe' | 'wave' | 'game';
const BREATH = [
  { key: 'inhale', secs: 4, scale: 1 },
  { key: 'hold', secs: 4, scale: 1 },
  { key: 'exhale', secs: 6, scale: 0.62 },
] as const;
const CYCLE = BREATH.reduce((a, b) => a + b.secs, 0);
const WAVE_SECONDS = 600;

export default function Sos() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ mode?: string }>();
  const { t, tl } = useI18n();
  const { state, actions } = useStore();
  const { toast } = useFeedback();
  const [mode, setMode] = useState<Mode>(params.mode === 'wave' || params.mode === 'game' ? params.mode : 'breathe');
  const [done, setDone] = useState<Set<number>>(new Set());

  const resisted = () => {
    haptic.success();
    actions.addEntry({ intensity: 3, triggers: [], note: '', outcome: 'resisted' });
    toast(t('sos.resistedToast'));
    router.canGoBack() ? router.back() : router.replace('/');
  };

  const partner = state.partner;
  const phone = partner?.phone.replace(/[^\d+]/g, '') ?? '';
  const smsBody = encodeURIComponent(t('sos.partnerMessage'));
  const smsUrl = Platform.OS === 'ios' ? `sms:${phone}&body=${smsBody}` : `sms:${phone}?body=${smsBody}`;

  return (
    <View style={{ flex: 1 }}>
      <StatusBar style="light" />
      <LinearGradient colors={SOS_GRADIENT} style={StyleSheet.absoluteFill} />
      <View style={styles.bottomWaves} pointerEvents="none">
        <Wave color="rgba(155,180,255,0.08)" height={140} amp={16} duration={9000} />
        <Wave color="rgba(155,180,255,0.07)" height={100} amp={12} duration={7000} reverse style={styles.abs} />
      </View>

      <View style={[styles.topBar, { paddingTop: insets.top + 8 }]}>
        <T v="overline" style={{ color: 'rgba(255,255,255,0.6)' }}>{t('sos.overline')}</T>
        <CloseButton light />
      </View>

      <ScrollView contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingBottom: spacing.xl }} showsVerticalScrollIndicator={false}>
        <Animated.View entering={FadeInDown.duration(500)}>
          <T v="hero" style={{ color: '#fff' }}>{t('sos.title')}</T>
          <T style={{ color: 'rgba(255,255,255,0.72)', marginTop: 8 }}>{t('sos.subtitle')}</T>
        </Animated.View>

        <View style={{ marginTop: spacing.xl }}>
          <Segmented
            dark
            value={mode}
            onChange={setMode}
            options={[
              { key: 'breathe', label: t('sos.modeBreathe') },
              { key: 'wave', label: t('sos.modeWave') },
              { key: 'game', label: t('sos.modeGame') },
            ]}
          />
        </View>

        <Animated.View key={mode} entering={FadeIn.duration(320)} style={styles.glass}>
          {mode === 'breathe' ? <Breathing /> : mode === 'wave' ? <UrgeWave /> : <Constellation />}
        </Animated.View>

        {/* Reasons */}
        {state.reasons.length > 0 ? (
          <Animated.View entering={FadeIn.delay(150)}>
            <T v="overline" style={styles.darkOverline}>{t('sos.reasonsTitle')}</T>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingRight: spacing.lg }} style={{ marginHorizontal: -spacing.lg, paddingLeft: spacing.lg }}>
              {state.reasons.map((r) => (
                <View key={r} style={styles.reasonCard}>
                  <Leaf size={16} color="#A8E6CF" strokeWidth={2.2} />
                  <T style={styles.reasonText}>{r}</T>
                </View>
              ))}
            </ScrollView>
          </Animated.View>
        ) : null}

        {/* Letter written in lesson 29 */}
        {state.lessons[29]?.reflection ? (
          <Animated.View entering={FadeIn.delay(200)}>
            <T v="overline" style={styles.darkOverline}>{t('sos.letterTitle')}</T>
            <View style={styles.letter}>
              <Mail size={18} color="#F6C9A8" strokeWidth={2} />
              <T style={styles.letterText}>{state.lessons[29].reflection}</T>
            </View>
          </Animated.View>
        ) : null}

        {/* Actions */}
        <T v="overline" style={styles.darkOverline}>{t('sos.actionsTitle')}</T>
        <View style={styles.list}>
          {tl('sos.actions').map((a, i) => {
            const on = done.has(i);
            return (
              <Touch
                key={a}
                scale={0.99}
                onPress={() => {
                  const n = new Set(done);
                  on ? n.delete(i) : n.add(i);
                  setDone(n);
                }}
                style={[styles.action, i > 0 && styles.actionBorder]}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: on }}
              >
                <View style={[styles.tick, on && styles.tickOn]}>{on ? <Check size={14} color={SOS_INK} strokeWidth={3} /> : null}</View>
                <T style={[styles.actionText, on && { color: 'rgba(255,255,255,0.5)', textDecorationLine: 'line-through' }]}>{a}</T>
              </Touch>
            );
          })}
        </View>

        {/* Partner */}
        <T v="overline" style={styles.darkOverline}>{partner ? t('sos.partnerTitle', { name: partner.name }) : t('shield.partnerTitle')}</T>
        {partner && phone ? (
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Touch style={styles.partnerBtn} onPress={() => Linking.openURL(`tel:${phone}`)}>
              <Phone size={18} color="#fff" strokeWidth={2} />
              <T style={styles.partnerText}>{t('sos.call')}</T>
            </Touch>
            <Touch style={styles.partnerBtn} onPress={() => Linking.openURL(smsUrl)}>
              <MessageCircle size={18} color="#fff" strokeWidth={2} />
              <T style={styles.partnerText}>{t('sos.text')}</T>
            </Touch>
          </View>
        ) : (
          <Touch style={styles.noPartner} onPress={() => router.replace('/shield')}>
            <T style={{ color: 'rgba(255,255,255,0.72)', fontFamily: fonts.bodyMedium, fontSize: 14.5, lineHeight: 21 }}>{t('sos.noPartner')}</T>
          </Touch>
        )}
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.md }]}>
        <LinearGradient colors={['rgba(78,82,128,0)', 'rgba(78,82,128,0.92)', 'rgba(86,88,134,1)']} locations={[0, 0.35, 1]} style={StyleSheet.absoluteFill} pointerEvents="none" />
        <Button label={t('sos.resisted')} kind="sage" icon={Check} onPress={resisted} />
        <Touch onPress={() => router.replace('/relapse')} style={{ alignSelf: 'center', paddingVertical: 10 }} hapticFeedback={false}>
          <T style={{ color: 'rgba(255,255,255,0.55)', fontFamily: fonts.bodySemi, fontSize: 14 }}>{t('sos.relapsed')}</T>
        </Touch>
      </View>
    </View>
  );
}

/* ---------- Guided breathing (4 · 4 · 6) ---------- */

function Breathing() {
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

/* ---------- Urge surfing: a 10-minute wave that rises, crests and falls ---------- */

const PEAK = 0.33;
const intensityAt = (p: number) => Math.exp(-((p - PEAK) ** 2) / (2 * 0.17 ** 2));

function UrgeWave() {
  const { t, tl } = useI18n();
  const [w, setW] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const H = 150;
  const finished = elapsed >= WAVE_SECONDS;

  useEffect(() => {
    if (!running || finished) return;
    const id = setInterval(() => setElapsed((e) => Math.min(WAVE_SECONDS, e + 1)), 1000);
    return () => clearInterval(id);
  }, [running, finished]);

  useEffect(() => {
    if (finished) haptic.success();
  }, [finished]);

  const p = elapsed / WAVE_SECONDS;
  const phases = tl('sos.wavePhases');
  const phaseText = finished ? t('sos.waveDone') : !running && elapsed === 0 ? t('sos.waveBody') : phases[p < 0.25 ? 0 : p < 0.5 ? 1 : 2];
  const left = WAVE_SECONDS - elapsed;

  const { line, area, dot } = useMemo(() => {
    if (!w) return { line: '', area: '', dot: { x: 0, y: 0 } };
    const inset = 16;
    const xAt = (q: number) => inset + q * (w - inset * 2);
    const pts: [number, number][] = [];
    for (let i = 0; i <= 60; i++) {
      const q = i / 60;
      pts.push([xAt(q), H - 16 - intensityAt(q) * (H - 40)]);
    }
    const l = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
    return { line: l, area: `${l} L ${xAt(1)} ${H} L ${xAt(0)} ${H} Z`, dot: { x: xAt(p), y: H - 16 - intensityAt(p) * (H - 40) } };
  }, [w, p]);

  return (
    <View style={{ paddingVertical: spacing.sm }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' }}>
        <View>
          <T v="overline" style={{ color: 'rgba(255,255,255,0.55)' }}>{t('sos.waveTitle')}</T>
          <T style={styles.timer}>
            {pad(Math.floor(left / 60))}:{pad(left % 60)}
          </T>
        </View>
        <Touch
          onPress={() => {
            if (finished) {
              setElapsed(0);
              setRunning(true);
            } else setRunning(!running);
          }}
          style={styles.playBtn}
          accessibilityLabel={running ? t('sos.wavePause') : t('sos.waveStart')}
        >
          {finished ? <RotateCcw size={20} color={SOS_INK} /> : running ? <Pause size={20} color={SOS_INK} fill={SOS_INK} /> : <Play size={20} color={SOS_INK} fill={SOS_INK} />}
        </Touch>
      </View>

      <View style={{ height: H, marginTop: spacing.md }} onLayout={(e: LayoutChangeEvent) => setW(e.nativeEvent.layout.width)}>
        {w > 0 ? (
          <Svg width={w} height={H}>
            <Defs>
              <SvgLinear id="area" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor="#9DB8F7" stopOpacity="0.45" />
                <Stop offset="1" stopColor="#9DB8F7" stopOpacity="0" />
              </SvgLinear>
            </Defs>
            <Path d={area} fill="url(#area)" />
            <Path d={line} stroke="rgba(255,255,255,0.35)" strokeWidth={2} fill="none" strokeDasharray="4 6" />
            {elapsed > 0 ? (
              <>
                <Circle cx={dot.x} cy={dot.y} r={14} fill="rgba(255,255,255,0.18)" />
                <Circle cx={dot.x} cy={dot.y} r={7} fill="#FFFFFF" />
              </>
            ) : null}
          </Svg>
        ) : null}
      </View>

      <Animated.View key={phaseText} entering={FadeIn.duration(400)}>
        <T style={styles.wavePhase}>{phaseText}</T>
      </Animated.View>
      {!running && elapsed === 0 ? (
        <Button label={t('sos.waveStart')} kind="light" icon={Play} size="md" onPress={() => setRunning(true)} style={{ marginTop: spacing.md }} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  abs: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  bottomWaves: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 140 },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.lg, paddingBottom: spacing.sm },
  glass: {
    marginTop: spacing.md,
    borderRadius: radius.xl,
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.10)',
    padding: spacing.lg,
  },
  orbArea: { width: 250, height: 250, alignItems: 'center', justifyContent: 'center' },
  orbRing: { position: 'absolute', width: 236, height: 236, borderRadius: 118, borderWidth: 1, borderColor: 'rgba(255,255,255,0.16)' },
  orbLabel: { position: 'absolute', alignItems: 'center' },
  phase: { fontFamily: fonts.displaySemi, fontSize: 26, color: SOS_INK, letterSpacing: -0.3 },
  phaseCount: { fontFamily: fonts.bodyBold, fontSize: 15, color: 'rgba(24,34,58,0.55)', marginTop: 2 },
  breathDots: { flexDirection: 'row', gap: 6, marginTop: spacing.md },
  breathDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.25)' },
  breathDotOn: { width: 22, backgroundColor: '#fff' },
  timer: { fontFamily: fonts.display, fontSize: 48, lineHeight: 54, color: '#fff', letterSpacing: -1, fontVariant: ['tabular-nums'] },
  playBtn: { width: 52, height: 52, borderRadius: 26, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', marginBottom: 6 },
  wavePhase: { fontFamily: fonts.bodyMedium, fontSize: 15, lineHeight: 22, color: 'rgba(255,255,255,0.82)', marginTop: spacing.sm },
  darkOverline: { color: 'rgba(255,255,255,0.55)', marginTop: spacing.xl, marginBottom: spacing.sm },
  reasonCard: {
    width: 220,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.10)',
    gap: 10,
  },
  letter: { padding: spacing.lg, borderRadius: radius.lg, backgroundColor: 'rgba(246,201,168,0.10)', borderWidth: 1, borderColor: 'rgba(246,201,168,0.22)', gap: 10 },
  letterText: { fontFamily: fonts.displayItalic, fontSize: 17, lineHeight: 26, color: '#FFF4EC' },
  reasonText: { fontFamily: fonts.bodySemi, fontSize: 15, lineHeight: 21, color: '#fff' },
  list: { borderRadius: radius.lg, backgroundColor: 'rgba(255,255,255,0.06)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)', overflow: 'hidden' },
  action: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: spacing.md, paddingVertical: 15 },
  actionBorder: { borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.07)' },
  tick: { width: 24, height: 24, borderRadius: 12, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.35)', alignItems: 'center', justifyContent: 'center' },
  tickOn: { backgroundColor: '#A8E6CF', borderColor: '#A8E6CF' },
  actionText: { flex: 1, fontFamily: fonts.bodyMedium, fontSize: 15, color: '#fff' },
  partnerBtn: {
    flex: 1,
    height: 52,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.12)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  partnerText: { fontFamily: fonts.bodyBold, fontSize: 15, color: '#fff' },
  noPartner: { padding: spacing.md, borderRadius: radius.md, borderWidth: 1, borderStyle: 'dashed', borderColor: 'rgba(255,255,255,0.2)' },
  footer: { paddingHorizontal: spacing.lg, paddingTop: spacing.xl, marginTop: -spacing.lg },
});
