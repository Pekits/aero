import { router } from 'expo-router';
import { ArrowLeft, Check, Lock, Minus, Plus, X } from 'lucide-react-native';
import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import Animated, { FadeInDown, FadeInRight } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, Card, Chip, Field, IconBadge, T, Touch } from '../components/ui';
import { Orb, SkyBackground, Wave } from '../components/visuals';
import { useI18n } from '../i18n';
import { haptic } from '../lib/native';
import { useStore } from '../store';
import { fonts, radius, spacing } from '../theme';
import { makeStyles, useTheme } from '../theme/ThemeProvider';

const TOTAL = 4;

export default function Onboarding() {
  const styles = useStyles();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { t, tl } = useI18n();
  const { actions } = useStore();
  const [step, setStep] = useState(0);
  const [daysAgo, setDaysAgo] = useState(0);
  const [reasons, setReasons] = useState<string[]>([]);
  const [draft, setDraft] = useState('');
  const [isAdult, setIsAdult] = useState(false);

  const next = () => {
    if (step === 0 && !isAdult) return;
    if (step < TOTAL - 1) {
      setStep(step + 1);
      return;
    }
    const all = draft.trim() ? [...reasons, draft.trim()] : reasons;
    haptic.success();
    actions.completeOnboarding({ daysAgo, reasons: all });
    router.replace('/');
  };

  const addReason = (r: string) => {
    const v = r.trim();
    if (!v || reasons.includes(v)) return;
    setReasons([...reasons, v]);
    setDraft('');
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <SkyBackground />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={[styles.top, { paddingTop: insets.top + 12 }]}>
          {step > 0 ? (
            <Touch onPress={() => setStep(step - 1)} style={styles.back} accessibilityLabel={t('common.back')}>
              <ArrowLeft size={20} color={colors.ink} strokeWidth={2} />
            </Touch>
          ) : (
            <View style={{ width: 40 }} />
          )}
          <View style={styles.dots}>
            {Array.from({ length: TOTAL }).map((_, i) => (
              <View key={i} style={[styles.dot, i === step && styles.dotOn, i < step && { backgroundColor: colors.sky, opacity: 0.4 }]} />
            ))}
          </View>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <Animated.View key={step} entering={FadeInRight.duration(380)}>
            {step === 0 && (
              <View>
                <View style={styles.hero}>
                  <Orb size={150} />
                  <View style={styles.heroWaves}>
                    <Wave stroke={1.5} color="rgba(63,107,216,0.22)" height={40} amp={7} duration={8000} style={{ position: 'absolute', top: 0, left: 0, right: 0 }} />
                    <Wave stroke={1.5} color="rgba(63,107,216,0.14)" height={40} amp={5} duration={6000} reverse style={{ position: 'absolute', top: 14, left: 0, right: 0 }} />
                    <Wave stroke={1.5} color="rgba(63,107,216,0.08)" height={40} amp={4} duration={10000} style={{ position: 'absolute', top: 28, left: 0, right: 0 }} />
                  </View>
                </View>
                <T v="overline" style={{ color: colors.sky }}>{t('onboarding.welcomeOverline')}</T>
                <T v="hero" style={{ marginTop: 8 }}>{t('onboarding.welcomeTitle')}</T>
                <T style={{ marginTop: 12 }}>{t('onboarding.welcomeBody')}</T>
                <View style={{ marginTop: spacing.xl, gap: 12 }}>
                  {tl('onboarding.welcomePoints').map((p, i) => (
                    <Animated.View key={p} entering={FadeInDown.delay(200 + i * 90)} style={styles.point}>
                      <View style={styles.check}>
                        <Check size={14} color={colors.sky} strokeWidth={2.6} />
                      </View>
                      <T v="bodyStrong" style={{ flex: 1, fontSize: 15 }}>{p}</T>
                    </Animated.View>
                  ))}
                </View>
                <Card tone="soft" style={{ marginTop: spacing.xl, gap: 14 }}>
                  <T v="small">{t('onboarding.disclaimer')}</T>
                  <Touch
                    onPress={() => setIsAdult(!isAdult)}
                    style={styles.point}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: isAdult }}
                    accessibilityLabel={t('onboarding.ageConfirm')}
                  >
                    <View style={[styles.box, isAdult && styles.boxOn]}>
                      {isAdult && <Check size={14} color="#fff" strokeWidth={2.8} />}
                    </View>
                    <T v="bodyStrong" style={{ flex: 1, fontSize: 15 }}>{t('onboarding.ageConfirm')}</T>
                  </Touch>
                </Card>
              </View>
            )}

            {step === 1 && (
              <View>
                <View style={{ alignItems: 'flex-start', marginTop: spacing.xxl, marginBottom: spacing.xl }}>
                  <IconBadge icon={Lock} size={64} />
                </View>
                <T v="hero">{t('onboarding.privacyTitle')}</T>
                <T style={{ marginTop: 12 }}>{t('onboarding.privacyBody')}</T>
                <Card style={{ marginTop: spacing.xl, gap: 14 }}>
                  {tl('onboarding.privacyPoints').map((p) => (
                    <View key={p} style={styles.point}>
                      <View style={[styles.check, { backgroundColor: colors.sageSoft }]}>
                        <Check size={14} color={colors.sage} strokeWidth={2.6} />
                      </View>
                      <T v="bodyStrong" style={{ flex: 1, fontSize: 15 }}>{p}</T>
                    </View>
                  ))}
                </Card>
              </View>
            )}

            {step === 2 && (
              <View style={{ marginTop: spacing.xxl }}>
                <T v="hero">{t('onboarding.startTitle')}</T>
                <T style={{ marginTop: 12 }}>{t('onboarding.startBody')}</T>
                <Card style={styles.counterCard}>
                  <Touch onPress={() => setDaysAgo(Math.max(0, daysAgo - 1))} style={styles.round} accessibilityLabel="-1">
                    <Minus size={22} color={colors.ink} strokeWidth={2} />
                  </Touch>
                  <View style={{ alignItems: 'center', minWidth: 120 }}>
                    <T style={styles.bigNumber}>{daysAgo}</T>
                    <T v="small">{daysAgo === 0 ? t('onboarding.startToday') : t('onboarding.daysAgo', { n: daysAgo })}</T>
                  </View>
                  <Touch onPress={() => setDaysAgo(Math.min(3650, daysAgo + 1))} style={styles.round} accessibilityLabel="+1">
                    <Plus size={22} color={colors.ink} strokeWidth={2} />
                  </Touch>
                </Card>
                <View style={styles.chipsRow}>
                  {[0, 3, 7, 30, 90].map((d) => (
                    <Chip key={d} label={d === 0 ? t('common.today') : t('common.days', { n: d })} selected={daysAgo === d} onPress={() => setDaysAgo(d)} />
                  ))}
                </View>
              </View>
            )}

            {step === 3 && (
              <View style={{ marginTop: spacing.xxl }}>
                <T v="hero">{t('onboarding.reasonsTitle')}</T>
                <T style={{ marginTop: 12 }}>{t('onboarding.reasonsBody')}</T>
                <View style={[styles.chipsRow, { marginTop: spacing.lg }]}>
                  {tl('onboarding.reasonSuggestions').map((s) => (
                    <Chip
                      key={s}
                      label={s}
                      selected={reasons.includes(s)}
                      onPress={() => (reasons.includes(s) ? setReasons(reasons.filter((r) => r !== s)) : addReason(s))}
                    />
                  ))}
                </View>
                <View style={styles.addRow}>
                  <Field
                    value={draft}
                    onChangeText={setDraft}
                    placeholder={t('onboarding.reasonPlaceholder')}
                    onSubmitEditing={() => addReason(draft)}
                    returnKeyType="done"
                    style={{ flex: 1 }}
                  />
                  <Touch onPress={() => addReason(draft)} style={[styles.addBtn, !draft.trim() && { opacity: 0.4 }]} disabled={!draft.trim()} accessibilityLabel={t('common.add')}>
                    <Plus size={22} color="#fff" strokeWidth={2.4} />
                  </Touch>
                </View>
                <View style={{ gap: 8, marginTop: spacing.md }}>
                  {reasons
                    .filter((r) => !tl('onboarding.reasonSuggestions').includes(r))
                    .map((r) => (
                      <Animated.View key={r} entering={FadeInDown} style={styles.reasonItem}>
                        <T v="bodyStrong" style={{ flex: 1, fontSize: 15 }}>{r}</T>
                        <Touch onPress={() => setReasons(reasons.filter((x) => x !== r))} hitSlop={10} accessibilityLabel={t('common.delete')}>
                          <X size={18} color={colors.inkFaint} />
                        </Touch>
                      </Animated.View>
                    ))}
                </View>
              </View>
            )}
          </Animated.View>
        </ScrollView>

        <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.md }]}>
          <T v="small" style={{ textAlign: 'center', marginBottom: 10 }}>{t('onboarding.step', { n: step + 1, total: TOTAL })}</T>
          {step === 0 && !isAdult && (
            <T v="small" style={{ textAlign: 'center', marginBottom: 10 }}>{t('onboarding.ageRequired')}</T>
          )}
          <Button
            label={step === TOTAL - 1 ? t('onboarding.start') : t('common.continue')}
            onPress={next}
            disabled={step === 0 && !isAdult}
          />
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const useStyles = makeStyles(({ colors, shadow }) => ({
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.lg },
  back: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surfaceGlass, borderWidth: 1, borderColor: colors.hairline },
  dots: { flexDirection: 'row', gap: 6 },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.inkGhost, opacity: 0.6 },
  dotOn: { width: 26, backgroundColor: colors.sky, opacity: 1 },
  scroll: { paddingHorizontal: spacing.xl, paddingBottom: spacing.xl, flexGrow: 1 },
  hero: { height: 240, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.lg, marginHorizontal: -spacing.xl },
  heroWaves: { position: 'absolute', left: 0, right: 0, bottom: 6, height: 70 },
  point: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  box: { width: 26, height: 26, borderRadius: 8, borderWidth: 2, borderColor: colors.sky, alignItems: 'center', justifyContent: 'center' },
  boxOn: { backgroundColor: colors.sky },
  check: { width: 26, height: 26, borderRadius: 13, backgroundColor: colors.skySoft, alignItems: 'center', justifyContent: 'center' },
  counterCard: { marginTop: spacing.xl, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: spacing.xl },
  round: { width: 52, height: 52, borderRadius: 26, backgroundColor: colors.skyMist, borderWidth: 1, borderColor: colors.hairline, alignItems: 'center', justifyContent: 'center' },
  bigNumber: { fontFamily: fonts.display, fontSize: 64, lineHeight: 72, color: colors.ink, letterSpacing: -2 },
  chipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: spacing.md },
  addRow: { flexDirection: 'row', gap: 10, marginTop: spacing.lg, alignItems: 'center' },
  addBtn: { width: 52, height: 52, borderRadius: radius.md, backgroundColor: colors.sky, alignItems: 'center', justifyContent: 'center', ...shadow(1) },
  reasonItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: colors.hairline,
  },
  footer: { paddingHorizontal: spacing.xl, paddingTop: spacing.sm },
}));
