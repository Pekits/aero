import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { Check, Leaf, Mail, MessageCircle, Phone } from 'lucide-react-native';
import React, { useState } from 'react';
import { Linking, Platform, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

import { useFeedback } from '../components/feedback';
import { CloseButton } from '../components/layout';
import { Button, T, Touch } from '../components/ui';
import { Wave } from '../components/visuals';
import { useI18n } from '../i18n';
import { haptic } from '../lib/native';
import { type HelpModule, sosPanels, sosSections, useModuleI18n } from '../modules';
import { useStore } from '../store';
import { fonts, radius, SOS_GRADIENT, SOS_INK, spacing } from '../theme';

const PANELS = sosPanels();
const SECTIONS = sosSections();
const TOP_SECTIONS = SECTIONS.filter((m) => m.sosSectionPlacement !== 'bottom');
const BOTTOM_SECTIONS = SECTIONS.filter((m) => m.sosSectionPlacement === 'bottom');

/** Tab label of an SOS panel, in the module's own strings. */
function PanelTab({ mod, on, onPress }: { mod: HelpModule; on: boolean; onPress: () => void }) {
  const { t } = useModuleI18n(mod);
  const Icon = mod.icon;
  return (
    <Touch onPress={onPress} style={[styles.tab, on && styles.tabOn]} accessibilityRole="tab" accessibilityState={{ selected: on }}>
      <Icon size={16} color={on ? SOS_INK : 'rgba(255,255,255,0.75)'} strokeWidth={2.2} />
      <T style={[styles.tabText, on && { color: SOS_INK }]}>{t('sosLabel') !== 'sosLabel' ? t('sosLabel') : t('title')}</T>
    </Touch>
  );
}

export default function Sos() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ mode?: string }>();
  const { t, tl } = useI18n();
  const { state, actions } = useStore();
  const { toast } = useFeedback();
  const [mode, setMode] = useState<string>(PANELS.some((m) => m.id === params.mode) ? String(params.mode) : PANELS[0].id);
  const Panel = (PANELS.find((m) => m.id === mode) ?? PANELS[0]).SosPanel!;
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

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ marginTop: spacing.xl, marginHorizontal: -spacing.lg }}
          contentContainerStyle={{ gap: 8, paddingHorizontal: spacing.lg }}
          accessibilityRole="tablist"
        >
          {PANELS.map((m) => (
            <PanelTab key={m.id} mod={m} on={m.id === mode} onPress={() => setMode(m.id)} />
          ))}
        </ScrollView>

        <Animated.View key={mode} entering={FadeIn.duration(320)} style={styles.glass}>
          <Panel />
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

        {/* Help modules: blocks shown after the reasons (e.g. the if… then… plan) */}
        {TOP_SECTIONS.map((m) => {
          const Section = m.SosSection!;
          return <Section key={m.id} />;
        })}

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

        {BOTTOM_SECTIONS.map((m) => {
          const Section = m.SosSection!;
          return <Section key={m.id} />;
        })}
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
  tab: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 40, paddingHorizontal: 16, borderRadius: radius.pill, backgroundColor: 'rgba(255,255,255,0.10)' },
  tabOn: { backgroundColor: 'rgba(255,255,255,0.92)' },
  tabText: { fontFamily: fonts.bodyBold, fontSize: 14, color: 'rgba(255,255,255,0.75)' },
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
