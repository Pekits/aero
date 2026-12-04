import { router } from 'expo-router';
import { ExternalLink, LifeBuoy, Phone } from 'lucide-react-native';
import React from 'react';
import { Linking, StyleSheet, View } from 'react-native';

import { Card, SectionTitle, T, Touch } from '../../components/ui';
import { fonts, radius, spacing } from '../../theme';
import { makeStyles, useTheme } from '../../theme/ThemeProvider';
import { useModuleI18n } from '../i18n';
import type { HelpModule } from '../types';
import { strings } from './strings';

type Line = { country: string; name: string; number: string; dial: string; note?: string };


function CrisisScreen() {
  const { t, tl, app } = useModuleI18n({ strings });
  const { colors } = useTheme();
  const s = useStyles();
  const lines = (strings[app.lang].lines ?? []) as Line[];
  return (
    <>
      <Card tone="soft" style={{ marginBottom: spacing.lg }}>
        <T v="bodyStrong">{t('disclaimer')}</T>
      </Card>

      <Card style={{ borderColor: colors.roseSoft, borderWidth: 1 }}>
        <T v="h3" style={{ color: colors.rose }}>{t('dangerTitle')}</T>
        <T style={{ marginTop: 6 }}>{t('dangerBody')}</T>
        <View style={{ marginTop: spacing.md, gap: spacing.xs }}>
          {lines.map((l) => (
            <Touch key={`${l.country}-${l.dial}`} style={s.line} onPress={() => Linking.openURL(`tel:${l.dial}`)} accessibilityRole="button" accessibilityLabel={t('call', { name: l.name })}>
              <View style={{ flex: 1 }}>
                <T v="small" style={{ fontFamily: fonts.bodyBold }}>{l.country}</T>
                <T v="bodyStrong">{l.name}</T>
                {l.note ? <T v="small">{l.note}</T> : null}
              </View>
              <View style={s.number}>
                <Phone size={16} color={colors.onAccent} strokeWidth={2.2} />
                <T style={s.numberText}>{l.number}</T>
              </View>
            </Touch>
          ))}
        </View>
        <Touch style={s.other} onPress={() => Linking.openURL(t('otherUrl'))}>
          <T v="bodyStrong" style={{ color: colors.sky }}>{t('otherCountries')}</T>
          <ExternalLink size={16} color={colors.sky} />
        </Touch>
      </Card>

      <SectionTitle title={t('proTitle')} />
      <Card style={{ gap: 10 }}>
        {tl('proPoints').map((p) => (
          <View key={p} style={{ flexDirection: 'row', gap: 10 }}>
            <T style={{ color: colors.sky }}>•</T>
            <T style={{ flex: 1 }}>{p}</T>
          </View>
        ))}
        <T v="bodyStrong" style={{ marginTop: 4 }}>{t('proBody')}</T>
      </Card>
    </>
  );
}

function CrisisSosLink() {
  const { t } = useModuleI18n({ strings });
  return (
    <Touch style={dark.link} onPress={() => router.push({ pathname: '/tool/[id]', params: { id: 'crisis' } })} accessibilityRole="button">
      <LifeBuoy size={18} color="#F6B3C0" strokeWidth={2} />
      <T style={dark.text}>{t('sosLink')}</T>
    </Touch>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  line: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: 10, borderTopWidth: 1, borderTopColor: colors.hairline },
  number: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.rose, paddingHorizontal: 14, paddingVertical: 10, borderRadius: radius.pill },
  numberText: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.onAccent },
  other: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: spacing.md },
}));

const dark = StyleSheet.create({
  link: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: spacing.xl, padding: spacing.md, borderRadius: radius.md, backgroundColor: 'rgba(238,130,153,0.12)', borderWidth: 1, borderColor: 'rgba(238,130,153,0.28)' },
  text: { flex: 1, fontFamily: fonts.bodySemi, fontSize: 15, color: '#FFE3E9' },
});

export const crisisModule: HelpModule = {
  id: 'crisis',
  icon: LifeBuoy,
  tone: 'dawn',
  strings,
  Screen: CrisisScreen,
  SosSection: CrisisSosLink,
  sosSectionPlacement: 'bottom',
};
