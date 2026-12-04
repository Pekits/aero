import { Pause, Play, RotateCcw } from 'lucide-react-native';
import React, { useEffect, useMemo, useState } from 'react';
import { type LayoutChangeEvent, StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import Svg, { Circle, Defs, LinearGradient as SvgLinear, Path, Stop } from 'react-native-svg';

import { Button, T, Touch } from '../../components/ui';
import { useI18n } from '../../i18n';
import { haptic } from '../../lib/native';
import { pad } from '../../lib/useNow';
import { fonts, SOS_INK, spacing } from '../../theme';

const WAVE_SECONDS = 600;

/* ---------- Urge surfing: a 10-minute wave that rises, crests and falls ---------- */

const PEAK = 0.33;
const intensityAt = (p: number) => Math.exp(-((p - PEAK) ** 2) / (2 * 0.17 ** 2));

export function UrgeWave() {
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
  timer: { fontFamily: fonts.display, fontSize: 48, lineHeight: 54, color: '#fff', letterSpacing: -1, fontVariant: ['tabular-nums'] },
  playBtn: { width: 52, height: 52, borderRadius: 26, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', marginBottom: 6 },
  wavePhase: { fontFamily: fonts.bodyMedium, fontSize: 15, lineHeight: 22, color: 'rgba(255,255,255,0.82)', marginTop: spacing.sm },
});
