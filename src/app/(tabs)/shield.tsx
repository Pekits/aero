import * as Clipboard from 'expo-clipboard';
import { Check, Copy, HeartHandshake, ShieldCheck, ShieldOff, Sparkles } from 'lucide-react-native';
import React, { useState } from 'react';
import { Platform, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';

import { useFeedback } from '../../components/feedback';
import { Screen } from '../../components/layout';
import { Button, Card, Field, IconBadge, Pill, Segmented, SectionTitle, T, Touch } from '../../components/ui';
import { useI18n } from '../../i18n';
import { haptic } from '../../lib/native';
import { useStore } from '../../store';
import { fonts, radius, spacing } from '../../theme';
import { makeStyles, useTheme } from '../../theme/ThemeProvider';

const PROVIDERS = [
  { key: 'cloudflare', host: 'family.cloudflare-dns.com' },
  { key: 'cleanbrowsing', host: 'adult-filter-dns.cleanbrowsing.org' },
] as const;

export default function Shield() {
  const { state, actions } = useStore();
  const { t, tl } = useI18n();
  const { toast } = useFeedback();
  const { colors } = useTheme();
  const s = useStyles();
  const [platform, setPlatform] = useState<'android' | 'ios'>(Platform.OS === 'ios' ? 'ios' : 'android');
  const [name, setName] = useState(state.partner?.name ?? '');
  const [phone, setPhone] = useState(state.partner?.phone ?? '');
  const partnerDirty = name !== (state.partner?.name ?? '') || phone !== (state.partner?.phone ?? '');
  const on = state.shieldDone;

  const steps = tl(platform === 'android' ? 'shield.androidSteps' : 'shield.iosSteps');

  return (
    <Screen title={t('shield.title')} subtitle={t('shield.subtitle')}>
      <Animated.View entering={FadeInDown.duration(450)}>
        <Card style={[s.status, on && { borderColor: colors.sageSoft }]}>
          <IconBadge icon={on ? ShieldCheck : ShieldOff} size={52} color={on ? colors.sage : colors.inkFaint} bg={on ? colors.sageSoft : colors.bgDeep} />
          <View style={{ flex: 1 }}>
            <T v="overline">{t('shield.status')}</T>
            <T v="h2" style={{ color: on ? colors.sage : colors.ink }}>{on ? t('shield.active') : t('shield.inactive')}</T>
          </View>
        </Card>
        <T style={{ marginTop: spacing.md, marginBottom: spacing.xl }}>{t('shield.intro')}</T>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(70).duration(450)}>
        <Segmented
          value={platform}
          onChange={setPlatform}
          options={[
            { key: 'android', label: t('shield.android') },
            { key: 'ios', label: t('shield.ios') },
          ]}
        />
      </Animated.View>
      <Animated.View key={platform} entering={FadeIn.duration(300)}>
        <Card style={{ marginTop: spacing.md }}>
          <T v="h2">{platform === 'android' ? t('shield.androidTitle') : t('shield.iosTitle')}</T>
          <View style={{ marginTop: spacing.md, gap: 14 }}>
            {steps.map((st, i) => (
              <View key={st} style={s.step}>
                <View style={s.stepNum}>
                  <T style={s.stepNumText}>{i + 1}</T>
                </View>
                <T style={s.stepText}>{st}</T>
              </View>
            ))}
          </View>

          {platform === 'android' ? (
            <View style={{ gap: 10, marginTop: spacing.lg }}>
              {PROVIDERS.map((p) => (
                <View key={p.key} style={s.provider}>
                  <View style={{ flex: 1 }}>
                    <T v="h3">{t(`shield.providers.${p.key}.name`)}</T>
                    <T v="small" style={{ marginTop: 2 }}>{t(`shield.providers.${p.key}.desc`)}</T>
                    <T style={s.host} selectable>{p.host}</T>
                  </View>
                  <Touch
                    style={s.copy}
                    onPress={async () => {
                      try {
                        await Clipboard.setStringAsync(p.host);
                        toast(t('shield.copied'), Copy);
                      } catch {
                        // Some web views refuse clipboard access; the address stays selectable.
                      }
                    }}
                    accessibilityLabel={t('shield.copy')}
                  >
                    <Copy size={16} color={colors.sky} strokeWidth={2.2} />
                    <T style={s.copyText}>{t('shield.copy')}</T>
                  </Touch>
                </View>
              ))}
            </View>
          ) : null}

          <Button
            label={on ? t('shield.markUndone') : t('shield.markDone')}
            kind={on ? 'ghost' : 'sage'}
            icon={on ? undefined : Check}
            size="md"
            style={{ marginTop: spacing.lg }}
            onPress={() => {
              if (!on) haptic.success();
              actions.setShieldDone(!on);
            }}
          />
        </Card>
      </Animated.View>

      <View style={{ marginTop: spacing.xl }}>
        <SectionTitle title={t('shield.partnerTitle')} />
        <Card>
          <View style={{ flexDirection: 'row', gap: 14, alignItems: 'flex-start' }}>
            <IconBadge icon={HeartHandshake} color={colors.dawn} bg={colors.dawnSoft} />
            <T style={{ flex: 1, fontSize: 14.5, lineHeight: 21 }}>{t('shield.partnerBody')}</T>
          </View>
          <View style={{ gap: 10, marginTop: spacing.md }}>
            <Field value={name} onChangeText={setName} placeholder={t('shield.partnerName')} autoComplete="name" />
            <Field value={phone} onChangeText={setPhone} placeholder={t('shield.partnerPhone')} keyboardType="phone-pad" autoComplete="tel" />
          </View>
          {partnerDirty ? (
            <Animated.View entering={FadeIn}>
              <Button
                label={t('common.save')}
                size="md"
                style={{ marginTop: spacing.md }}
                onPress={() => {
                  actions.setPartner(name.trim() ? { name: name.trim(), phone: phone.trim() } : null);
                  toast(t('shield.partnerSaved'));
                }}
              />
            </Animated.View>
          ) : null}
        </Card>
      </View>

      <View style={{ marginTop: spacing.xl }}>
        <SectionTitle title={t('shield.extraTitle')} />
        <Card style={{ gap: 14 }}>
          {tl('shield.extraTips').map((tip) => (
            <View key={tip} style={s.step}>
              <View style={s.tipDot} />
              <T style={s.stepText}>{tip}</T>
            </View>
          ))}
        </Card>
      </View>

      <Card tone="sky" style={{ marginTop: spacing.xl }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <IconBadge icon={Sparkles} color={colors.lilac} bg={colors.lilacSoft} />
          <Pill label={t('shield.soonBadge')} color={colors.lilac} bg={colors.lilacSoft} />
        </View>
        <T v="h2" style={{ marginTop: spacing.md }}>{t('shield.soonTitle')}</T>
        <T style={{ marginTop: 4 }}>{t('shield.soonBody')}</T>
      </Card>
    </Screen>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  status: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  step: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  stepNum: { width: 26, height: 26, borderRadius: 13, backgroundColor: colors.skySoft, alignItems: 'center', justifyContent: 'center', marginTop: -1 },
  stepNumText: { fontFamily: fonts.bodyBold, fontSize: 13, color: colors.sky },
  stepText: { flex: 1, fontFamily: fonts.bodyMedium, fontSize: 15, lineHeight: 22, color: colors.ink },
  provider: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: spacing.md, borderRadius: radius.md, backgroundColor: colors.skyMist, borderWidth: 1, borderColor: colors.hairline },
  host: { fontFamily: fonts.bodySemi, fontSize: 12.5, color: colors.sky, marginTop: 6 },
  copy: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, height: 38, borderRadius: radius.pill, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.hairline },
  copyText: { fontFamily: fonts.bodyBold, fontSize: 13.5, color: colors.sky },
  tipDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.sage, marginTop: 8 },
}));
