import { CloudOff, CloudUpload, LogOut, Mail, PowerOff, ShieldCheck, Smartphone, Trash2, UserRound } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';

import { type AccountError } from '../cloud/account';
import { useAccount } from '../cloud/AccountProvider';
import { useFeedback } from '../components/feedback';
import { BackButton, Screen } from '../components/layout';
import { Button, Card, Field, IconBadge, SectionTitle, T } from '../components/ui';
import { useI18n } from '../i18n';
import { haptic } from '../lib/native';
import { useNow } from '../lib/useNow';
import { fonts, spacing } from '../theme';
import { makeStyles, useTheme } from '../theme/ThemeProvider';

const HOW_ICONS = [CloudUpload, ShieldCheck, Smartphone, PowerOff, Trash2];
const RESEND_SECONDS = 60;

export default function Account() {
  const { t, dict } = useI18n();
  const { colors } = useTheme();
  const s = useStyles();
  const { account, service } = useAccount();
  const { toast, confirm } = useFeedback();
  const now = useNow(1000);
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<AccountError | null>(null);
  const [sentAt, setSentAt] = useState(0);
  const resendLeft = Math.min(RESEND_SECONDS, Math.max(0, RESEND_SECONDS - Math.floor((now - sentAt) / 1000)));

  useEffect(() => {
    if (account.status === 'signedIn') {
      setStep('email');
      setCode('');
    }
  }, [account.status]);

  const run = async (fn: () => Promise<{ ok: true } | { ok: false; error: AccountError }>, onOk?: () => void) => {
    setBusy(true);
    setError(null);
    const r = await fn();
    setBusy(false);
    if (r.ok) onOk?.();
    else {
      haptic.error();
      setError(r.error);
    }
  };

  const sendCode = () =>
    service &&
    run(
      () => service.sendCode(email),
      () => {
        setStep('code');
        setSentAt(Date.now());
      },
    );

  return (
    <Screen left={<BackButton />} title={t('account.title')} subtitle={t('account.subtitle')} bottomSpace={48}>
      {/* State-dependent card */}
      <Animated.View entering={FadeInDown.duration(400)}>
        {account.status === 'unconfigured' ? (
          <Card tone="sky" style={s.row}>
            <IconBadge icon={CloudOff} color={colors.inkSoft} bg={colors.bgDeep} />
            <T style={{ flex: 1 }}>{t('account.unconfigured')}</T>
          </Card>
        ) : account.status === 'loading' ? (
          <Card>
            <T>…</T>
          </Card>
        ) : account.status === 'signedIn' ? (
          <Card>
            <View style={s.row}>
              <IconBadge icon={UserRound} color={colors.sage} bg={colors.sageSoft} />
              <View style={{ flex: 1 }}>
                <T v="small">{t('account.signedInAs')}</T>
                <T v="h3" numberOfLines={1}>{account.email}</T>
              </View>
            </View>
            <T style={{ marginTop: spacing.md, fontSize: 14.5, lineHeight: 21 }}>{t('account.syncSoon')}</T>
            <Button
              label={t('account.signOut')}
              kind="secondary"
              icon={LogOut}
              size="md"
              style={{ marginTop: spacing.lg }}
              onPress={async () => {
                const ok = await confirm({ title: t('account.signOutTitle'), body: t('account.signOutBody'), confirm: t('account.signOut'), cancel: t('common.cancel') });
                if (ok && service) run(() => service.signOut(), () => toast(t('account.signedOut')));
              }}
            />
          </Card>
        ) : (
          <Card>
            {step === 'email' ? (
              <Animated.View key="email" entering={FadeIn}>
                <T v="h3">{t('account.email')}</T>
                <Field
                  value={email}
                  onChangeText={(v) => {
                    setEmail(v);
                    setError(null);
                  }}
                  placeholder={t('account.emailPlaceholder')}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoComplete="email"
                  autoCorrect={false}
                  onSubmitEditing={sendCode}
                  style={{ marginTop: spacing.sm }}
                  accessibilityLabel={t('account.email')}
                />
                <Button label={t('account.sendCode')} icon={Mail} disabled={busy || !email.trim()} style={{ marginTop: spacing.md }} onPress={sendCode} />
                <T v="small" style={{ marginTop: spacing.sm, lineHeight: 18 }}>{t('account.noPassword')}</T>
              </Animated.View>
            ) : (
              <Animated.View key="code" entering={FadeIn}>
                <T>{t('account.codeSent', { email: email.trim().toLowerCase() })}</T>
                <Field
                  value={code}
                  onChangeText={(v) => {
                    setCode(v.replace(/\D/g, '').slice(0, 10));
                    setError(null);
                  }}
                  placeholder={t('account.codePlaceholder')}
                  keyboardType="number-pad"
                  autoComplete="one-time-code"
                  textContentType="oneTimeCode"
                  style={[{ marginTop: spacing.sm }, code ? s.code : s.codeEmpty]}
                  accessibilityLabel={t('account.codePlaceholder')}
                />
                <Button
                  label={t('account.verify')}
                  disabled={busy || code.length < 6}
                  style={{ marginTop: spacing.md }}
                  onPress={() => service && run(() => service.verifyCode(email, code), () => (haptic.success(), toast(t('account.signedIn'))))}
                />
                <View style={s.links}>
                  <Button
                    label={resendLeft > 0 ? t('account.resendIn', { s: resendLeft }) : t('account.resend')}
                    kind="ghost"
                    size="md"
                    disabled={busy || resendLeft > 0}
                    onPress={sendCode}
                  />
                  <Button label={t('account.changeEmail')} kind="ghost" size="md" onPress={() => (setStep('email'), setCode(''), setError(null))} />
                </View>
              </Animated.View>
            )}
          </Card>
        )}
        {error ? (
          <Animated.View entering={FadeIn}>
            <T style={s.error} accessibilityLiveRegion="polite">{t(`account.errors.${error}`)}</T>
          </Animated.View>
        ) : null}
      </Animated.View>

      {/* How it works */}
      <Animated.View entering={FadeInDown.delay(80).duration(400)} style={{ marginTop: spacing.xl }}>
        <SectionTitle title={t('account.howTitle')} />
        <Card style={{ gap: spacing.lg }}>
          {dict.account.how.map((item, i) => {
            const Icon = HOW_ICONS[i];
            return (
              <View key={item.title} style={[s.row, { alignItems: 'flex-start' }]}>
                <IconBadge icon={Icon} size={36} />
                <View style={{ flex: 1 }}>
                  <T v="h3">{item.title}</T>
                  <T style={{ marginTop: 2, fontSize: 14.5, lineHeight: 21 }}>{item.body}</T>
                </View>
              </View>
            );
          })}
        </Card>
      </Animated.View>

      {account.status === 'signedIn' ? (
        <Button
          label={t('account.delete')}
          kind="danger"
          icon={Trash2}
          size="md"
          style={{ marginTop: spacing.xl }}
          onPress={async () => {
            const ok = await confirm({ title: t('account.deleteTitle'), body: t('account.deleteBody'), confirm: t('account.delete'), cancel: t('common.cancel'), destructive: true });
            if (ok && service) run(() => service.deleteAccount(), () => toast(t('account.deleted')));
          }}
        />
      ) : null}
    </Screen>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  row: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  code: { fontFamily: fonts.bodyBold, fontSize: 22, letterSpacing: 6, textAlign: 'center' },
  codeEmpty: { textAlign: 'center' },
  links: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 },
  error: { fontFamily: fonts.bodySemi, fontSize: 14, color: colors.dawnDeep, marginTop: spacing.sm, lineHeight: 20 },
}));
