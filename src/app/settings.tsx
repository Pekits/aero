import Constants from 'expo-constants';
import { router } from 'expo-router';
import { Bell, BellOff, ChevronRight, Cloud, Coffee, Database, ExternalLink, EyeOff, Fingerprint, Globe, Heart, KeyRound, LifeBuoy, Lock, Minus, Moon, Plus, ScanFace, Trash2, X } from 'lucide-react-native';
import React, { useState } from 'react';
import { Linking, Platform, Switch, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';

import { PROJECT } from '../config';
import { useFeedback } from '../components/feedback';
import { BackButton, Screen } from '../components/layout';
import { Button, Card, Field, IconBadge, Segmented, SectionTitle, T, Touch } from '../components/ui';
import { useI18n } from '../i18n';
import { cancelReminders, scheduleDailyReminder } from '../lib/native';
import { pad } from '../lib/useNow';
import { useAccount } from '../cloud/AccountProvider';
import { useLock } from '../security/LockProvider';
import { LOCK_TIMEOUTS, type LockTimeout } from '../security/policy';
import { type Appearance, type Language, useStore } from '../store';
import { fonts, radius, spacing } from '../theme';
import { makeStyles, useTheme } from '../theme/ThemeProvider';

export default function Settings() {
  const { state, actions, storage } = useStore();
  const lock = useLock();
  const { account } = useAccount();
  const isNative = Platform.OS !== 'web';
  const { t, tl } = useI18n();
  const { toast, confirm } = useFeedback();
  const { colors, shadow } = useTheme();
  const s = useStyles();
  const [draft, setDraft] = useState('');
  const { reminder } = state;

  const reminderText = (discreet: boolean) =>
    discreet
      ? { title: t('settings.reminderDiscreetTitle'), body: t('settings.reminderDiscreetMessage') }
      : { title: t('settings.reminderTitle'), body: t('settings.reminderMessage') };

  const applyReminder = async (next: typeof reminder, discreet = lock.config.discreetNotifications) => {
    actions.setReminder(next);
    if (!next.enabled) return cancelReminders();
    const res = await scheduleDailyReminder({ hour: next.hour, minute: next.minute, ...reminderText(discreet) });
    if (res === 'denied') {
      toast(t('settings.reminderDenied'), Bell);
      actions.setReminder({ ...next, enabled: false });
    } else if (res === 'unsupported') {
      toast(t('settings.reminderWeb'), Bell);
    }
  };

  const shiftTime = (deltaMin: number) => {
    const total = (reminder.hour * 60 + reminder.minute + deltaMin + 1440) % 1440;
    applyReminder({ ...reminder, hour: Math.floor(total / 60), minute: total % 60 });
  };

  const addReason = () => {
    const v = draft.trim();
    if (!v) return;
    actions.setReasons([...state.reasons, v]);
    setDraft('');
  };

  const switchColors = { trackColor: { true: colors.sky, false: colors.bgDeep }, thumbColor: '#fff', ...(Platform.OS === 'web' ? { activeThumbColor: '#fff' } : {}) };

  return (
    <Screen left={<BackButton />} title={t('settings.title')} subtitle={t('settings.subtitle')} bottomSpace={48}>
      {/* Account & sync */}
      <Animated.View entering={FadeInDown.duration(400)}>
        <Touch style={[s.accountCard, shadow(1)]} onPress={() => router.push('/account')} accessibilityRole="button">
          <IconBadge icon={Cloud} />
          <View style={{ flex: 1 }}>
            <T v="h3">{t('account.entry')}</T>
            <T v="small" style={{ marginTop: 2 }}>{account.status === 'signedIn' ? account.email : t('account.entryBody')}</T>
          </View>
          <ChevronRight size={20} color={colors.inkFaint} />
        </Touch>
      </Animated.View>

      {/* Security & privacy */}
      <Animated.View entering={FadeInDown.delay(30).duration(400)} style={{ marginTop: spacing.xl }}>
        <SectionTitle title={t('security.title')} />
        <Card style={{ gap: spacing.md }}>
          <View style={s.rowItem}>
            <IconBadge icon={Lock} />
            <View style={{ flex: 1 }}>
              <T v="h3">{t('security.pinLock')}</T>
              <T v="small" style={{ marginTop: 2 }}>{t('security.pinLockBody')}</T>
            </View>
            <Switch
              value={!!lock.config.pin}
              onValueChange={(v) => router.push({ pathname: '/security-pin', params: { mode: v ? 'create' : 'remove' } })}
              accessibilityLabel={t('security.pinLock')}
              {...switchColors}
            />
          </View>
          {lock.config.pin ? (
            <Animated.View entering={FadeIn} style={{ gap: spacing.md }}>
              <Touch style={[s.rowItem, s.divided]} onPress={() => router.push({ pathname: '/security-pin', params: { mode: 'change' } })} accessibilityRole="button">
                <IconBadge icon={KeyRound} color={colors.inkSoft} bg={colors.bgDeep} />
                <T v="h3" style={{ flex: 1 }}>{t('security.changePin')}</T>
                <ChevronRight size={20} color={colors.inkFaint} />
              </Touch>
              {isNative ? (
                <View style={[s.rowItem, s.divided]}>
                  <IconBadge icon={lock.bio.kind === 'face' ? ScanFace : Fingerprint} color={colors.sage} bg={colors.sageSoft} />
                  <View style={{ flex: 1 }}>
                    <T v="h3">{t('security.biometrics')}</T>
                    <T v="small" style={{ marginTop: 2 }}>{lock.bio.available ? t('security.biometricsBody') : t('security.biometricsUnavailable')}</T>
                  </View>
                  <Switch
                    value={lock.config.biometrics}
                    disabled={!lock.bio.available}
                    onValueChange={(v) => {
                      lock.setBiometrics(v);
                    }}
                    accessibilityLabel={t('security.biometrics')}
                    {...switchColors}
                  />
                </View>
              ) : null}
              <View style={s.divided}>
                <T v="h3" style={{ marginBottom: spacing.sm }}>{t('security.autoLock')}</T>
                <Segmented<string>
                  value={String(lock.config.timeoutMs)}
                  onChange={(v) => lock.setOptions({ timeoutMs: Number(v) as LockTimeout })}
                  options={LOCK_TIMEOUTS.map((ms, i) => ({ key: String(ms), label: tl('security.autoLockOptions')[i] }))}
                />
              </View>
            </Animated.View>
          ) : null}
        </Card>

        <Card style={{ gap: spacing.md, marginTop: spacing.sm }}>
          <View style={s.rowItem}>
            <IconBadge icon={EyeOff} color={colors.lilac} bg={colors.lilacSoft} />
            <View style={{ flex: 1 }}>
              <T v="h3">{t('security.screen')}</T>
              <T v="small" style={{ marginTop: 2 }}>{isNative ? t('security.screenBody') : `${t('security.screenBody')} ${t('security.phoneOnly')}`}</T>
            </View>
            <Switch
              value={lock.config.screenProtection}
              onValueChange={(v) => lock.setOptions({ screenProtection: v })}
              accessibilityLabel={t('security.screen')}
              {...switchColors}
            />
          </View>
          <View style={[s.rowItem, s.divided]}>
            <IconBadge icon={BellOff} color={colors.amber} bg={colors.amberSoft} />
            <View style={{ flex: 1 }}>
              <T v="h3">{t('security.discreet')}</T>
              <T v="small" style={{ marginTop: 2 }}>{t('security.discreetBody')}</T>
            </View>
            <Switch
              value={lock.config.discreetNotifications}
              onValueChange={async (v) => {
                await lock.setOptions({ discreetNotifications: v });
                if (reminder.enabled) applyReminder(reminder, v);
              }}
              accessibilityLabel={t('security.discreet')}
              {...switchColors}
            />
          </View>
          <View style={[s.rowItem, s.divided, { alignItems: 'flex-start' }]}>
            <IconBadge icon={Database} color={storage?.encrypted ? colors.sage : colors.amber} bg={storage?.encrypted ? colors.sageSoft : colors.amberSoft} />
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                <T v="h3" style={{ flex: 1 }}>{t('security.storage')}</T>
                <T style={[s.badge, { color: storage?.encrypted ? colors.sage : colors.amber }]}>{storage?.encrypted ? t('security.encrypted') : t('security.notEncrypted')}</T>
              </View>
              <T v="small" style={{ marginTop: 4, lineHeight: 18 }}>
                {storage?.encrypted
                  ? t('security.encryptedBody')
                  : storage?.fallbackReason && storage.fallbackReason !== 'web-harness'
                    ? t('security.fallbackBody')
                    : t('security.notEncryptedBody')}
              </T>
            </View>
          </View>
        </Card>
      </Animated.View>

      {/* Appearance */}
      <Animated.View entering={FadeInDown.delay(40).duration(400)} style={{ marginTop: spacing.xl }}>
        <Card>
          <View style={[s.rowItem, { marginBottom: spacing.md }]}>
            <IconBadge icon={Moon} color={colors.lilac} bg={colors.lilacSoft} />
            <T v="h3" style={{ flex: 1 }}>{t('settings.appearance')}</T>
          </View>
          <Segmented<Appearance>
            value={state.appearance}
            onChange={actions.setAppearance}
            options={[
              { key: 'system', label: t('settings.appearanceSystem') },
              { key: 'light', label: t('settings.appearanceLight') },
              { key: 'dark', label: t('settings.appearanceDark') },
            ]}
          />
        </Card>
      </Animated.View>

      {/* Language */}
      <Animated.View entering={FadeInDown.delay(50).duration(400)} style={{ marginTop: spacing.sm }}>
        <Card>
          <View style={[s.rowItem, { marginBottom: spacing.md }]}>
            <IconBadge icon={Globe} />
            <T v="h3" style={{ flex: 1 }}>{t('settings.language')}</T>
          </View>
          <Segmented<Language>
            value={state.language}
            onChange={actions.setLanguage}
            options={[
              { key: 'system', label: t('settings.languageSystem') },
              { key: 'es', label: 'Español' },
              { key: 'en', label: 'English' },
            ]}
          />
        </Card>
      </Animated.View>

      {/* Reminder */}
      <Animated.View entering={FadeInDown.delay(100).duration(400)} style={{ marginTop: spacing.sm }}>
        <Card>
          <View style={s.rowItem}>
            <IconBadge icon={Bell} color={colors.amber} bg={colors.amberSoft} />
            <View style={{ flex: 1 }}>
              <T v="h3">{t('settings.reminder')}</T>
              <T v="small" style={{ marginTop: 2 }}>{t('settings.reminderBody')}</T>
            </View>
            <Switch value={reminder.enabled} onValueChange={(v) => applyReminder({ ...reminder, enabled: v })} {...switchColors} />
          </View>
          {reminder.enabled ? (
            <Animated.View entering={FadeIn} style={s.timeRow}>
              <T v="bodyStrong">{t('settings.reminderTime')}</T>
              <View style={s.stepper}>
                <Touch onPress={() => shiftTime(-15)} style={s.stepBtn} accessibilityLabel="-15 min">
                  <Minus size={16} color={colors.ink} />
                </Touch>
                <T style={s.time}>
                  {pad(reminder.hour)}:{pad(reminder.minute)}
                </T>
                <Touch onPress={() => shiftTime(15)} style={s.stepBtn} accessibilityLabel="+15 min">
                  <Plus size={16} color={colors.ink} />
                </Touch>
              </View>
            </Animated.View>
          ) : null}
        </Card>
      </Animated.View>

      {/* Support */}
      <Animated.View entering={FadeInDown.delay(150).duration(400)} style={{ marginTop: spacing.sm }}>
        <Card tone="sky">
          <View style={s.rowItem}>
            <IconBadge icon={Heart} color={colors.dawn} bg={colors.dawnSoft} />
            <View style={{ flex: 1 }}>
              <T v="h3">{t('settings.supportTitle')}</T>
              <T v="small" style={{ marginTop: 2, lineHeight: 18 }}>{t('settings.supportBody')}</T>
            </View>
          </View>
          <View style={{ gap: 8, marginTop: spacing.md }}>
            {/* Google Play: no external donation links in the Android build (payments policy). */}
            {Platform.OS !== 'android' && PROJECT.donations.map((d) => (
              <Button key={d.url} label={t('settings.donateWith', { name: d.label })} kind="dawn" icon={Coffee} size="md" onPress={() => Linking.openURL(d.url)} />
            ))}
            <Button label={t('settings.supportCode')} kind="secondary" icon={ExternalLink} size="md" onPress={() => Linking.openURL(PROJECT.repoUrl)} />
          </View>
        </Card>
      </Animated.View>

      {/* Reasons */}
      <View style={{ marginTop: spacing.xl }}>
        <SectionTitle title={t('settings.reasons')} />
        <Card style={{ gap: 10 }}>
          {state.reasons.map((r, i) => (
            <View key={`${r}-${i}`} style={s.reason}>
              <T v="bodyStrong" style={{ flex: 1, fontSize: 15 }}>{r}</T>
              <Touch onPress={() => actions.setReasons(state.reasons.filter((_, j) => j !== i))} hitSlop={10} accessibilityLabel={t('common.delete')}>
                <X size={18} color={colors.inkFaint} />
              </Touch>
            </View>
          ))}
          <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
            <Field value={draft} onChangeText={setDraft} placeholder={t('settings.addReason')} onSubmitEditing={addReason} returnKeyType="done" style={{ flex: 1 }} />
            <Touch onPress={addReason} disabled={!draft.trim()} style={s.addBtn} accessibilityLabel={t('common.add')}>
              <Plus size={20} color="#fff" strokeWidth={2.4} />
            </Touch>
          </View>
        </Card>
      </View>

      {/* Help & privacy */}
      <View style={{ marginTop: spacing.xl, gap: spacing.sm }}>
        <Card>
          <View style={s.rowItem}>
            <IconBadge icon={LifeBuoy} color={colors.dawn} bg={colors.dawnSoft} />
            <T v="h3" style={{ flex: 1 }}>{t('settings.help')}</T>
          </View>
          <T style={{ marginTop: spacing.sm, fontSize: 14.5, lineHeight: 21 }}>{t('settings.helpBody')}</T>
          <Button
            label={t('settings.helpLines')}
            kind="secondary"
            size="md"
            onPress={() => router.push({ pathname: '/tool/[id]', params: { id: 'crisis' } })}
            style={{ marginTop: spacing.md }}
          />
        </Card>
        <Card>
          <View style={s.rowItem}>
            <IconBadge icon={Lock} color={colors.sage} bg={colors.sageSoft} />
            <View style={{ flex: 1 }}>
              <T v="h3">{t('settings.privacy')}</T>
              <T v="small" style={{ marginTop: 2 }}>{t('settings.privacyBody')}</T>
            </View>
          </View>
        </Card>
      </View>

      <Button
        label={t('settings.reset')}
        kind="danger"
        icon={Trash2}
        size="md"
        style={{ marginTop: spacing.xl }}
        onPress={async () => {
          const ok = await confirm({ title: t('settings.resetTitle'), body: t('settings.resetConfirm'), confirm: t('common.delete'), cancel: t('common.cancel'), destructive: true });
          if (ok) {
            await cancelReminders();
            actions.reset();
            router.replace('/onboarding');
          }
        }}
      />
      <T v="small" style={{ textAlign: 'center', marginTop: spacing.lg }}>{t('settings.version', { v: Constants.expoConfig?.version ?? '0.3.0' })}</T>
    </Screen>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  reason: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: radius.md,
    backgroundColor: colors.skyMist,
  },
  addBtn: { width: 52, height: 52, borderRadius: radius.md, backgroundColor: colors.sky, alignItems: 'center', justifyContent: 'center' },
  rowItem: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  accountCard: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.hairline },
  divided: { paddingTop: spacing.md, borderTopWidth: 1, borderTopColor: colors.hairline },
  badge: { fontFamily: fonts.bodyBold, fontSize: 12.5 },
  timeRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing.md, paddingTop: spacing.md, borderTopWidth: 1, borderTopColor: colors.hairline },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  stepBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.skyMist, borderWidth: 1, borderColor: colors.hairline, alignItems: 'center', justifyContent: 'center' },
  time: { fontFamily: fonts.displaySemi, fontSize: 22, color: colors.ink, minWidth: 64, textAlign: 'center', fontVariant: ['tabular-nums'] },
}));
