import Constants from 'expo-constants';
import { router } from 'expo-router';
import { Bell, Globe, LifeBuoy, Lock, Minus, Plus, Trash2, X } from 'lucide-react-native';
import React, { useState } from 'react';
import { Platform, StyleSheet, Switch, View } from 'react-native';

import { useFeedback } from '../../components/feedback';
import { Screen } from '../../components/layout';
import { Button, Card, Field, IconBadge, Segmented, SectionTitle, T, Touch } from '../../components/ui';
import { useI18n } from '../../i18n';
import { cancelReminders, scheduleDailyReminder } from '../../lib/native';
import { pad } from '../../lib/useNow';
import { type Language, useStore } from '../../store';
import { colors, fonts, radius, spacing } from '../../theme';

export default function Settings() {
  const { state, actions } = useStore();
  const { t } = useI18n();
  const { toast, confirm } = useFeedback();
  const [draft, setDraft] = useState('');
  const { reminder } = state;

  const applyReminder = async (next: typeof reminder) => {
    actions.setReminder(next);
    if (!next.enabled) return cancelReminders();
    const res = await scheduleDailyReminder({ hour: next.hour, minute: next.minute, title: t('settings.reminderTitle'), body: t('settings.reminderMessage') });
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

  return (
    <Screen title={t('settings.title')} subtitle={t('settings.subtitle')}>
      {/* Reasons */}
      <SectionTitle title={t('settings.reasons')} />
      <Card style={{ gap: 10 }}>
        {state.reasons.map((r, i) => (
          <View key={`${r}-${i}`} style={styles.reason}>
            <T v="bodyStrong" style={{ flex: 1, fontSize: 15 }}>{r}</T>
            <Touch onPress={() => actions.setReasons(state.reasons.filter((_, j) => j !== i))} hitSlop={10} accessibilityLabel={t('common.delete')}>
              <X size={18} color={colors.inkFaint} />
            </Touch>
          </View>
        ))}
        <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
          <Field value={draft} onChangeText={setDraft} placeholder={t('settings.addReason')} onSubmitEditing={addReason} returnKeyType="done" style={{ flex: 1 }} />
          <Touch onPress={addReason} disabled={!draft.trim()} style={styles.addBtn} accessibilityLabel={t('common.add')}>
            <Plus size={20} color="#fff" strokeWidth={2.4} />
          </Touch>
        </View>
      </Card>

      {/* Reminder */}
      <View style={{ marginTop: spacing.xl }}>
        <Card>
          <View style={styles.rowItem}>
            <IconBadge icon={Bell} />
            <View style={{ flex: 1 }}>
              <T v="h3">{t('settings.reminder')}</T>
              <T v="small" style={{ marginTop: 2 }}>{t('settings.reminderBody')}</T>
            </View>
            <Switch
              value={reminder.enabled}
              onValueChange={(v) => applyReminder({ ...reminder, enabled: v })}
              trackColor={{ true: colors.sky, false: colors.bgDeep }}
              thumbColor="#fff"
              {...(Platform.OS === 'web' ? { activeThumbColor: '#fff' } : {})}
            />
          </View>
          {reminder.enabled ? (
            <View style={styles.timeRow}>
              <T v="bodyStrong">{t('settings.reminderTime')}</T>
              <View style={styles.stepper}>
                <Touch onPress={() => shiftTime(-15)} style={styles.stepBtn} accessibilityLabel="-15 min">
                  <Minus size={16} color={colors.ink} />
                </Touch>
                <T style={styles.time}>
                  {pad(reminder.hour)}:{pad(reminder.minute)}
                </T>
                <Touch onPress={() => shiftTime(15)} style={styles.stepBtn} accessibilityLabel="+15 min">
                  <Plus size={16} color={colors.ink} />
                </Touch>
              </View>
            </View>
          ) : null}
        </Card>
      </View>

      {/* Language */}
      <View style={{ marginTop: spacing.sm }}>
        <Card>
          <View style={[styles.rowItem, { marginBottom: spacing.md }]}>
            <IconBadge icon={Globe} color={colors.lilac} bg={colors.lilacSoft} />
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
      </View>

      {/* Help & privacy */}
      <View style={{ marginTop: spacing.xl, gap: spacing.sm }}>
        <Card tone="sky">
          <View style={styles.rowItem}>
            <IconBadge icon={LifeBuoy} color={colors.dawn} bg={colors.dawnSoft} />
            <T v="h3" style={{ flex: 1 }}>{t('settings.help')}</T>
          </View>
          <T style={{ marginTop: spacing.sm, fontSize: 14.5, lineHeight: 21 }}>{t('settings.helpBody')}</T>
        </Card>
        <Card>
          <View style={styles.rowItem}>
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
      <T v="small" style={{ textAlign: 'center', marginTop: spacing.lg }}>{t('settings.version', { v: Constants.expoConfig?.version ?? '0.2.0' })}</T>
    </Screen>
  );
}

const styles = StyleSheet.create({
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
  timeRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing.md, paddingTop: spacing.md, borderTopWidth: 1, borderTopColor: colors.hairline },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  stepBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.skyMist, borderWidth: 1, borderColor: colors.hairline, alignItems: 'center', justifyContent: 'center' },
  time: { fontFamily: fonts.displaySemi, fontSize: 22, color: colors.ink, minWidth: 64, textAlign: 'center', fontVariant: ['tabular-nums'] },
});
