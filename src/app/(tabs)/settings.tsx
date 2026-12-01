import Constants from 'expo-constants';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, Switch, Text, View } from 'react-native';

import { Body, Button, Card, Chip, H2, Input, Row, Screen, Stepper, Title } from '@/components/ui';
import { getDictionary, resolveLocale } from '@/i18n';
import { cancelReminders, scheduleDailyReminder } from '@/lib/notifications';
import type { Language } from '@/lib/types';
import { useApp } from '@/state/AppState';
import { colors, font, spacing } from '@/theme';

export default function Settings() {
  const { data, d, fmt, update, resetAll } = useApp();
  const { reminder, language } = data.settings;
  const [newReason, setNewReason] = useState('');

  /** Applies a settings change and keeps the scheduled reminder in sync with it. */
  const applyReminder = async (next: { enabled: boolean; hour: number; minute: number }, lang: Language) => {
    if (!next.enabled) {
      await cancelReminders().catch(() => {});
    } else {
      const dict = getDictionary(resolveLocale(lang));
      const ok = await scheduleDailyReminder({
        hour: next.hour,
        minute: next.minute,
        title: dict.settings.reminderTitle,
        body: dict.settings.reminderMessage,
      }).catch(() => false);
      if (!ok) {
        Alert.alert(d.settings.reminder, d.settings.reminderDenied);
        next = { ...next, enabled: false };
      }
    }
    update((prev) => ({ ...prev, settings: { ...prev.settings, language: lang, reminder: next } }));
  };

  const languages: { key: Language; label: string }[] = [
    { key: 'system', label: d.settings.languageSystem },
    { key: 'es', label: 'Español' },
    { key: 'en', label: 'English' },
  ];

  const addReason = () => {
    const text = newReason.trim();
    if (!text) return;
    update((prev) => ({ ...prev, reasons: [...prev.reasons, text] }));
    setNewReason('');
  };

  const removeReason = (index: number) =>
    update((prev) => ({ ...prev, reasons: prev.reasons.filter((_, i) => i !== index) }));

  const confirmReset = () =>
    Alert.alert(d.settings.reset, d.settings.resetConfirm, [
      { text: d.common.cancel, style: 'cancel' },
      {
        text: d.common.delete,
        style: 'destructive',
        onPress: () => {
          cancelReminders().catch(() => {});
          resetAll();
          router.replace('/onboarding');
        },
      },
    ]);

  return (
    <Screen>
      <Title>{d.settings.title}</Title>

      <Card>
        <H2>{d.settings.language}</H2>
        <Row style={{ gap: spacing.sm, flexWrap: 'wrap' }}>
          {languages.map((l) => (
            <Chip
              key={l.key}
              label={l.label}
              selected={language === l.key}
              onPress={() => applyReminder(reminder, l.key)}
            />
          ))}
        </Row>
      </Card>

      <Card>
        <Row style={{ justifyContent: 'space-between', gap: spacing.md }}>
          <View style={{ flex: 1 }}>
            <H2>{d.settings.reminder}</H2>
            <Body muted>{d.settings.reminderBody}</Body>
          </View>
          <Switch
            value={reminder.enabled}
            onValueChange={(enabled) => applyReminder({ ...reminder, enabled }, language)}
            trackColor={{ true: colors.primary, false: colors.border }}
          />
        </Row>
        {reminder.enabled && (
          <>
            <Text style={font.muted}>{d.settings.reminderTime}</Text>
            <Stepper
              value={reminder.hour}
              min={0}
              max={23}
              onChange={(hour) => applyReminder({ ...reminder, hour }, language)}
              format={(h) => `${String(h).padStart(2, '0')}:${String(reminder.minute).padStart(2, '0')}`}
            />
          </>
        )}
      </Card>

      <Card>
        <H2>{d.settings.reasons}</H2>
        {data.reasons.map((r, i) => (
          <Row key={i} style={{ justifyContent: 'space-between', gap: spacing.sm }}>
            <Text style={[font.body, { flex: 1 }]}>• {r}</Text>
            <Pressable accessibilityRole="button" accessibilityLabel={d.common.delete} onPress={() => removeReason(i)}>
              <Text style={{ color: colors.danger, fontSize: 18, padding: 4 }}>✕</Text>
            </Pressable>
          </Row>
        ))}
        <Input
          value={newReason}
          onChangeText={setNewReason}
          placeholder={d.onboarding.reasonPlaceholder}
          onSubmitEditing={addReason}
          returnKeyType="done"
          maxLength={140}
        />
        <Button variant="secondary" label={d.settings.addReason} onPress={addReason} disabled={!newReason.trim()} />
      </Card>

      <Card>
        <H2>{d.settings.help}</H2>
        <Body muted>{d.settings.helpBody}</Body>
      </Card>

      <Card>
        <H2>{d.settings.privacy}</H2>
        <Body muted>{d.settings.privacyBody}</Body>
      </Card>

      <Button variant="danger" label={d.settings.reset} onPress={confirmReset} />
      <Text style={[font.small, { textAlign: 'center' }]}>
        {fmt(d.settings.version, { v: Constants.expoConfig?.version ?? '1.0.0' })}
      </Text>
    </Screen>
  );
}
