import { router, useLocalSearchParams } from 'expo-router';
import { Check, CircleCheck, Clock, Lock, PenLine, Sparkles } from 'lucide-react-native';
import React, { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeInUp, ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useFeedback } from '../../components/feedback';
import { BackButton } from '../../components/layout';
import { toneColors } from '../../components/program';
import { Button, Card, Field, IconBadge, T } from '../../components/ui';
import { SkyBackground } from '../../components/visuals';
import { useI18n } from '../../i18n';
import { haptic } from '../../lib/native';
import { minutesFor, moduleOf, programProgress, TOTAL_DAYS, useProgram } from '../../lib/program';
import { useStore } from '../../store';
import { fonts, radius, spacing } from '../../theme';
import { makeStyles, useTheme } from '../../theme/ThemeProvider';

export default function Lesson() {
  const params = useLocalSearchParams<{ day: string }>();
  const day = Math.min(TOTAL_DAYS, Math.max(1, Number(params.day) || 1));
  const insets = useSafeAreaInsets();
  const theme = useTheme();
  const s = useStyles();
  const { t, locale } = useI18n();
  const { state, actions } = useStore();
  const { toast } = useFeedback();
  const program = useProgram();
  const lesson = program.lessons[day - 1];
  const mod = moduleOf(day);
  const tone = toneColors(theme, mod.tone);
  const saved = state.lessons[day];
  const status = programProgress(state).status(day);

  const [text, setText] = useState(saved?.reflection ?? state.drafts[day] ?? '');
  const [justDone, setJustDone] = useState(false);

  // Autosave the reflection as you type (draft before completion, the saved answer after).
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const id = setTimeout(() => actions.saveReflection(day, text), 400);
    return () => clearTimeout(id);
  }, [text, day, actions]);

  if (status === 'locked' || status === 'plus') {
    return (
      <View style={[s.root, s.center]}>
        <SkyBackground />
        <IconBadge icon={Lock} size={60} />
        <T v="h2" style={{ marginTop: spacing.md, textAlign: 'center' }}>{lesson.title}</T>
        <T style={{ textAlign: 'center', marginTop: 6 }}>{status === 'plus' ? t('program.plusBody') : t('program.locked', { n: programProgress(state).current ?? day })}</T>
        <Button label={t('lesson.backToProgram')} kind="secondary" size="md" style={{ marginTop: spacing.xl }} onPress={() => router.back()} />
      </View>
    );
  }

  const complete = () => {
    haptic.success();
    actions.completeLesson(day, text.trim());
    setJustDone(true);
  };

  if (justDone) {
    const done = Object.keys(state.lessons).length;
    const finished = done >= TOTAL_DAYS;
    const next = program.lessons[day];
    return (
      <View style={[s.root, s.center]}>
        <SkyBackground />
        <Animated.View entering={ZoomIn.springify().damping(14).stiffness(180)} style={s.doneBadge}>
          <Check size={44} color="#fff" strokeWidth={3} />
        </Animated.View>
        <Animated.View entering={FadeInUp.delay(180).duration(500)} style={{ alignItems: 'center' }}>
          <T v="title" style={{ marginTop: spacing.xl, textAlign: 'center' }}>{t('lesson.doneTitle')}</T>
          <T style={{ textAlign: 'center', marginTop: 8, maxWidth: 320 }}>{finished ? t('lesson.finishedBody') : t('lesson.doneBody', { done, total: TOTAL_DAYS })}</T>
          {!finished && next ? (
            <Card tone="sky" style={{ marginTop: spacing.xl, alignSelf: 'stretch', minWidth: 300 }}>
              <T v="overline">{t('lesson.nextUp')}</T>
              <T v="h3" style={{ marginTop: 4 }}>{next.title}</T>
            </Card>
          ) : null}
        </Animated.View>
        <Animated.View entering={FadeIn.delay(450)} style={{ alignSelf: 'stretch', marginTop: spacing.xl }}>
          <Button label={t('lesson.backToProgram')} onPress={() => router.back()} />
        </Animated.View>
      </View>
    );
  }

  return (
    <View style={s.root}>
      <SkyBackground />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={[s.top, { paddingTop: insets.top + 8 }]}>
          <BackButton />
          <T v="small" style={{ fontFamily: fonts.bodyBold }}>{t('program.dayOf', { n: day, total: TOTAL_DAYS })}</T>
          <View style={{ width: 42 }} />
        </View>
        <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          <Animated.View entering={FadeInDown.duration(450)}>
            <T v="overline" style={{ color: tone.fg }}>{program.modules[mod.key].title}</T>
            <T style={s.title}>{lesson.title}</T>
            <View style={s.meta}>
              <Clock size={14} color={theme.colors.inkFaint} />
              <T v="small">{t('program.minutes', { n: minutesFor(lesson) })}</T>
              {saved ? (
                <>
                  <View style={s.dot} />
                  <CircleCheck size={14} color={theme.colors.sage} />
                  <T v="small" style={{ color: theme.colors.sage }}>
                    {t('lesson.completedOn', { date: new Date(saved.completedAt).toLocaleDateString(locale, { day: 'numeric', month: 'long' }) })}
                  </T>
                </>
              ) : null}
            </View>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(80).duration(450)} style={{ gap: spacing.md, marginTop: spacing.xl }}>
            {lesson.body.map((p, i) => (
              <T key={i} v="reading">{p}</T>
            ))}
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(160).duration(450)}>
            <View style={[s.keyCard, { backgroundColor: tone.bg }]}>
              <View style={s.keyHead}>
                <Sparkles size={16} color={tone.fg} strokeWidth={2.2} />
                <T v="overline" style={{ color: tone.fg }}>{t('lesson.key')}</T>
              </View>
              <T v="quote" style={{ fontSize: 21, lineHeight: 30 }}>{lesson.key}</T>
            </View>
          </Animated.View>

          {lesson.practice ? (
            <Animated.View entering={FadeInDown.delay(220).duration(450)}>
              <T v="overline" style={s.section}>{t('lesson.practice')}</T>
              <Card style={{ gap: 14 }}>
                {lesson.practice.map((step, i) => (
                  <View key={i} style={s.step}>
                    <View style={[s.stepNum, { backgroundColor: tone.bg }]}>
                      <T style={[s.stepNumText, { color: tone.fg }]}>{i + 1}</T>
                    </View>
                    <T style={s.stepText}>{step}</T>
                  </View>
                ))}
              </Card>
            </Animated.View>
          ) : null}

          <Animated.View entering={FadeInDown.delay(280).duration(450)}>
            <T v="overline" style={s.section}>{t('lesson.reflect')}</T>
            <Card>
              <View style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
                <PenLine size={18} color={theme.colors.sky} strokeWidth={2} style={{ marginTop: 3 }} />
                <T v="h3" style={{ flex: 1, fontSize: 17, lineHeight: 24 }}>{lesson.prompt}</T>
              </View>
              <Field value={text} onChangeText={setText} placeholder={t('lesson.placeholder')} multiline style={{ marginTop: spacing.md, minHeight: 140 }} />
              <T v="small" style={{ marginTop: 8 }}>{t('lesson.privateNote')}</T>
            </Card>
          </Animated.View>
        </ScrollView>
        <View style={[s.footer, { paddingBottom: insets.bottom + spacing.md }]}>
          {saved ? (
            <Button
              label={t('lesson.backToProgram')}
              kind="secondary"
              onPress={() => {
                actions.saveReflection(day, text);
                if (text !== saved.reflection) toast(t('lesson.saved'));
                router.back();
              }}
            />
          ) : (
            <Button label={t('lesson.complete')} icon={Check} onPress={complete} />
          )}
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  root: { flex: 1, backgroundColor: colors.bg },
  center: { alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.lg, paddingBottom: spacing.xs },
  scroll: { paddingHorizontal: spacing.xl, paddingTop: spacing.md, paddingBottom: spacing.xxl },
  title: { fontFamily: fonts.display, fontSize: 32, lineHeight: 38, letterSpacing: -0.6, color: colors.ink, marginTop: 8 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 12, flexWrap: 'wrap' },
  dot: { width: 3, height: 3, borderRadius: 2, backgroundColor: colors.inkGhost, marginHorizontal: 4 },
  keyCard: { marginTop: spacing.xl, borderRadius: radius.lg, padding: spacing.xl, gap: 10 },
  keyHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  section: { marginTop: spacing.xl, marginBottom: spacing.sm },
  step: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  stepNum: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  stepNumText: { fontFamily: fonts.bodyBold, fontSize: 13 },
  stepText: { flex: 1, fontFamily: fonts.bodyMedium, fontSize: 15, lineHeight: 22, color: colors.ink },
  footer: { paddingHorizontal: spacing.lg, paddingTop: spacing.sm, borderTopWidth: 1, borderTopColor: colors.hairline, backgroundColor: colors.surfaceGlass },
  doneBadge: { width: 96, height: 96, borderRadius: 48, backgroundColor: colors.sage, alignItems: 'center', justifyContent: 'center' },
}));
