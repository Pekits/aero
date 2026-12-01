import { LinearGradient } from 'expo-linear-gradient';
import { ArrowRight, Check, Clock, Lock, Sparkles } from 'lucide-react-native';
import React from 'react';
import { View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { Screen } from '../../components/layout';
import { toneColors, useOpenLesson } from '../../components/program';
import { Card, IconBadge, Pill, T, Touch } from '../../components/ui';
import { useI18n } from '../../i18n';
import { FREE_DAYS, minutesFor, MODULES, moduleOf, programProgress, TOTAL_DAYS, useProgram } from '../../lib/program';
import { useStore } from '../../store';
import { fonts, radius, spacing } from '../../theme';
import { makeStyles, useTheme } from '../../theme/ThemeProvider';

export default function Program() {
  const { state } = useStore();
  const { t } = useI18n();
  const theme = useTheme();
  const s = useStyles();
  const program = useProgram();
  const p = programProgress(state);
  const open = useOpenLesson();

  const heroDay = p.current ?? TOTAL_DAYS;
  const heroLesson = program.lessons[heroDay - 1];
  const heroModule = moduleOf(heroDay);

  return (
    <Screen title={t('program.title')} subtitle={t('program.subtitle')}>
      {/* Today's lesson */}
      <Animated.View entering={FadeInDown.duration(450)}>
        <Touch onPress={() => open(heroDay)} scale={0.98} style={[s.hero, theme.shadow(2)]} accessibilityRole="button">
          <LinearGradient colors={theme.gradients.lesson} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={s.heroInner}>
            <View style={s.heroGlow} pointerEvents="none" />
            <T v="overline" style={{ color: 'rgba(255,255,255,0.75)' }}>
              {p.finished ? t('program.finished') : p.doneToday ? t('program.doneToday') : t('program.today')}
            </T>
            <T style={s.heroTitle}>{p.finished ? t('program.finishedBody') : heroLesson.title}</T>
            {!p.finished ? (
              <View style={s.heroMeta}>
                <T style={s.heroMetaText}>
                  {t('program.dayOf', { n: heroDay, total: TOTAL_DAYS })} · {program.modules[heroModule.key].title}
                </T>
                <View style={s.heroDot} />
                <Clock size={13} color="rgba(255,255,255,0.8)" />
                <T style={s.heroMetaText}>{t('program.minutes', { n: minutesFor(heroLesson) })}</T>
              </View>
            ) : null}
            {p.doneToday && !p.finished ? <T style={s.heroNote}>{t('program.doneTodayBody')}</T> : null}
            {!p.finished ? (
              <View style={s.heroCta}>
                <T style={s.heroCtaText}>{p.doneToday ? t('program.keepGoing') : t('program.start')}</T>
                <ArrowRight size={18} color="#2C4FB0" strokeWidth={2.4} />
              </View>
            ) : null}
          </LinearGradient>
        </Touch>
      </Animated.View>

      {/* Progress by stage */}
      <Animated.View entering={FadeInDown.delay(70).duration(450)} style={s.progressWrap}>
        <View style={s.progressHead}>
          <T v="h3">{t('program.progress', { done: p.completed, total: TOTAL_DAYS })}</T>
          <T v="small">{Math.round((p.completed / TOTAL_DAYS) * 100)}%</T>
        </View>
        <View style={s.segments}>
          {MODULES.map((m) => {
            const len = m.to - m.from + 1;
            const done = Array.from({ length: len }, (_, i) => m.from + i).filter((d) => state.lessons[d]).length;
            const c = toneColors(theme, m.tone);
            return (
              <View key={m.key} style={[s.segment, { flex: len }]}>
                <View style={[s.segTrack, { backgroundColor: c.bg }]}>
                  <View style={[s.segFill, { width: `${(done / len) * 100}%`, backgroundColor: c.fg }]} />
                </View>
                <T style={[s.segLabel, { color: done > 0 ? c.fg : theme.colors.inkFaint }]} numberOfLines={1}>
                  {program.modules[m.key].title}
                </T>
              </View>
            );
          })}
        </View>
      </Animated.View>

      {/* Stages */}
      {MODULES.map((m, mi) => {
        const c = toneColors(theme, m.tone);
        return (
          <Animated.View key={m.key} entering={FadeInDown.delay(120 + mi * 60).duration(450)} style={{ marginTop: spacing.xl }}>
            <View style={s.moduleHead}>
              <IconBadge icon={m.icon} color={c.fg} bg={c.bg} size={44} />
              <View style={{ flex: 1 }}>
                <T v="overline">{t('program.stage', { n: mi + 1, from: m.from, to: m.to })}</T>
                <T v="h2">{program.modules[m.key].title}</T>
              </View>
            </View>
            <T style={{ marginTop: 6, marginBottom: spacing.md }}>{program.modules[m.key].desc}</T>
            <Card style={{ paddingVertical: 4, paddingHorizontal: 0 }}>
              {Array.from({ length: m.to - m.from + 1 }, (_, i) => m.from + i).map((day, i) => {
                const lesson = program.lessons[day - 1];
                const st = p.status(day);
                const isNext = day === p.current;
                return (
                  <Touch key={day} scale={0.99} onPress={() => open(day)} style={[s.row, i > 0 && s.rowBorder]} accessibilityRole="button" accessibilityLabel={`${t('program.day', { n: day })}: ${lesson.title}`}>
                    <View
                      style={[
                        s.num,
                        st === 'done' && { backgroundColor: theme.colors.sage, borderColor: theme.colors.sage },
                        isNext && st !== 'plus' && { borderColor: c.fg, backgroundColor: c.bg },
                      ]}
                    >
                      {st === 'done' ? (
                        <Check size={15} color="#fff" strokeWidth={3} />
                      ) : st === 'locked' || (st === 'plus' && !isNext) ? (
                        <Lock size={13} color={theme.colors.inkGhost} strokeWidth={2.2} />
                      ) : (
                        <T style={[s.numText, isNext && { color: c.fg }]}>{day}</T>
                      )}
                    </View>
                    <View style={{ flex: 1 }}>
                      <T v="small" style={{ fontSize: 12 }}>{t('program.day', { n: day })}</T>
                      <T style={[s.rowTitle, (st === 'locked' || st === 'plus') && !isNext && { color: theme.colors.inkFaint }]} numberOfLines={2}>
                        {lesson.title}
                      </T>
                    </View>
                    {day > FREE_DAYS && !state.plus ? (
                      <Pill label={t('program.plusBadge')} color={theme.colors.lilac} bg={theme.colors.lilacSoft} icon={Sparkles} />
                    ) : (
                      <T v="small">{t('program.minutes', { n: minutesFor(lesson) })}</T>
                    )}
                  </Touch>
                );
              })}
            </Card>
          </Animated.View>
        );
      })}
    </Screen>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  hero: { borderRadius: radius.xl },
  heroInner: { borderRadius: radius.xl, padding: spacing.xl, overflow: 'hidden' },
  heroGlow: { position: 'absolute', right: -60, top: -60, width: 200, height: 200, borderRadius: 100, backgroundColor: 'rgba(255,255,255,0.10)' },
  heroTitle: { fontFamily: fonts.display, fontSize: 27, lineHeight: 33, color: '#fff', letterSpacing: -0.4, marginTop: 8 },
  heroMeta: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 10 },
  heroMetaText: { fontFamily: fonts.bodySemi, fontSize: 13, color: 'rgba(255,255,255,0.85)' },
  heroDot: { width: 3, height: 3, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.6)', marginHorizontal: 2 },
  heroNote: { fontFamily: fonts.bodyMedium, fontSize: 14, lineHeight: 20, color: 'rgba(255,255,255,0.82)', marginTop: 12 },
  heroCta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    alignSelf: 'flex-start',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 18,
    height: 44,
    borderRadius: radius.pill,
    marginTop: spacing.lg,
  },
  heroCtaText: { fontFamily: fonts.bodyBold, fontSize: 15, color: '#2C4FB0' },
  progressWrap: { marginTop: spacing.xl },
  progressHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 10 },
  segments: { flexDirection: 'row', gap: 6 },
  segment: { gap: 6 },
  segTrack: { height: 8, borderRadius: 4, overflow: 'hidden' },
  segFill: { height: '100%', borderRadius: 4 },
  segLabel: { fontFamily: fonts.bodyBold, fontSize: 11 },
  moduleHead: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: spacing.md, paddingVertical: 13 },
  rowBorder: { borderTopWidth: 1, borderTopColor: colors.hairline },
  num: { width: 34, height: 34, borderRadius: 17, borderWidth: 1.5, borderColor: colors.hairlineStrong, alignItems: 'center', justifyContent: 'center' },
  numText: { fontFamily: fonts.bodyBold, fontSize: 13.5, color: colors.inkSoft },
  rowTitle: { fontFamily: fonts.bodySemi, fontSize: 15, lineHeight: 20, color: colors.ink },
}));
