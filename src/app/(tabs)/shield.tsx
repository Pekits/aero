import * as Clipboard from 'expo-clipboard';
import * as IntentLauncher from 'expo-intent-launcher';
import { Alert, Linking, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { Body, Button, Card, H2, Input, NumberedList, Row, Screen, Title } from '@/components/ui';
import type { DnsProvider } from '@/lib/types';
import { useApp } from '@/state/AppState';
import { colors, font, radius, spacing } from '@/theme';

/** DNS-over-TLS hostnames for Android's Private DNS setting. */
const DNS_HOSTS: Record<DnsProvider, string> = {
  cloudflare: 'family.cloudflare-dns.com',
  cleanbrowsing: 'adult-filter-dns.cleanbrowsing.org',
};

function AndroidGuide() {
  const { data, d, update } = useApp();
  const provider = data.blocker.provider;
  const options: { key: DnsProvider; name: string; desc: string }[] = [
    { key: 'cloudflare', name: d.shield.providerCloudflare, desc: d.shield.providerCloudflareDesc },
    { key: 'cleanbrowsing', name: d.shield.providerCleanBrowsing, desc: d.shield.providerCleanBrowsingDesc },
  ];

  const copy = async () => {
    await Clipboard.setStringAsync(DNS_HOSTS[provider]);
    Alert.alert('📋', d.shield.copied);
  };

  const openSettings = () =>
    IntentLauncher.startActivityAsync(IntentLauncher.ActivityAction.WIRELESS_SETTINGS).catch(() =>
      Linking.openSettings(),
    );

  return (
    <Card>
      <H2>{d.shield.androidTitle}</H2>
      <NumberedList items={d.shield.androidSteps} />
      {options.map((o) => {
        const selected = o.key === provider;
        return (
          <Pressable
            key={o.key}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            onPress={() => update((prev) => ({ ...prev, blocker: { ...prev.blocker, provider: o.key } }))}
            style={[styles.option, selected && styles.optionSelected]}
          >
            <Text style={[font.body, { fontWeight: '700' }]}>
              {selected ? '◉' : '○'} {o.name}
            </Text>
            <Text style={font.muted}>{o.desc}</Text>
            <Text selectable style={styles.host}>
              {DNS_HOSTS[o.key]}
            </Text>
          </Pressable>
        );
      })}
      <Button variant="secondary" label={`📋  ${d.shield.copy}`} onPress={copy} />
      <Button variant="secondary" label={`⚙️  ${d.shield.openSettings}`} onPress={openSettings} />
    </Card>
  );
}

function IosGuide() {
  const { d } = useApp();
  return (
    <Card>
      <H2>{d.shield.iosTitle}</H2>
      <NumberedList items={d.shield.iosSteps} />
    </Card>
  );
}

export default function Shield() {
  const { data, d, update } = useApp();
  const { configured } = data.blocker;

  const setConfigured = (value: boolean) =>
    update((prev) => ({
      ...prev,
      blocker: { ...prev.blocker, configured: value, configuredAt: value ? new Date().toISOString() : null },
    }));

  const setPartner = (patch: Partial<typeof data.partner>) =>
    update((prev) => ({ ...prev, partner: { ...prev.partner, ...patch } }));

  return (
    <Screen>
      <Title>{d.shield.title}</Title>
      <Body muted>{d.shield.intro}</Body>

      <Card style={{ borderColor: configured ? colors.success : colors.warning }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <Text style={font.muted}>{d.shield.status}</Text>
          <Text style={[font.body, { fontWeight: '700', color: configured ? colors.success : colors.warning }]}>
            {configured ? `🛡️ ${d.shield.active}` : `⚠️ ${d.shield.inactive}`}
          </Text>
        </Row>
      </Card>

      {Platform.OS === 'ios' ? <IosGuide /> : <AndroidGuide />}

      {configured ? (
        <Button variant="ghost" label={d.shield.markUndone} onPress={() => setConfigured(false)} />
      ) : (
        <Button variant="success" label={`✅  ${d.shield.markDone}`} onPress={() => setConfigured(true)} />
      )}

      <Card>
        <H2>{d.shield.partnerTitle}</H2>
        <Body muted>{d.shield.partnerBody}</Body>
        <Input
          value={data.partner.name}
          onChangeText={(name) => setPartner({ name })}
          placeholder={d.shield.partnerName}
          maxLength={60}
        />
        <Input
          value={data.partner.phone}
          onChangeText={(phone) => setPartner({ phone })}
          placeholder={d.shield.partnerPhone}
          keyboardType="phone-pad"
          maxLength={30}
        />
      </Card>

      <Card>
        <H2>{d.shield.extraTitle}</H2>
        {d.shield.extraTips.map((tip, i) => (
          <Text key={i} style={font.body}>
            • {tip}
          </Text>
        ))}
      </Card>

      <View style={styles.soon}>
        <Text style={font.small}>🚧 {d.shield.comingSoon}</Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  option: {
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: 2,
  },
  optionSelected: { borderColor: colors.primary, backgroundColor: colors.cardAlt },
  host: { color: colors.primary, fontFamily: Platform.select({ ios: 'Menlo', default: 'monospace' }), marginTop: 4 },
  soon: { padding: spacing.md, borderRadius: radius.sm, borderWidth: 1, borderColor: colors.border, borderStyle: 'dashed' },
});
