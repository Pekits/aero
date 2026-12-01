import { router } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { TriggerPicker } from '@/components/Pickers';
import { Body, Button, Card, H2, Input, Screen, Title } from '@/components/ui';
import { currentStreakMs, splitDuration } from '@/lib/stats';
import type { Trigger } from '@/lib/types';
import { useApp } from '@/state/AppState';
import { font, spacing } from '@/theme';

export default function RelapseScreen() {
  const { data, d, fmt, plural, relapse } = useApp();
  const [triggers, setTriggers] = useState<Trigger[]>([]);
  const [note, setNote] = useState('');
  const [openedAt] = useState(Date.now);
  const { days, hours } = splitDuration(currentStreakMs(data, openedAt));
  const duration = days > 0 ? plural(d.common.days, days) : `${hours} h`;

  const confirm = () => {
    relapse(triggers, note.trim());
    router.back();
  };

  return (
    <Screen edges={['bottom']}>
      <Text style={{ fontSize: 48, textAlign: 'center' }}>🤝</Text>
      <Title>{d.relapse.title}</Title>
      <Body>{d.relapse.body}</Body>
      <Card>
        <Text style={font.body}>{fmt(d.relapse.lastStreak, { duration })}</Text>
      </Card>

      <H2>{d.relapse.whatHappened}</H2>
      <TriggerPicker value={triggers} onChange={setTriggers} />

      <H2>{d.relapse.note}</H2>
      <Input
        value={note}
        onChangeText={setNote}
        placeholder={d.relapse.notePlaceholder}
        multiline
        maxLength={1000}
        style={{ minHeight: 90, textAlignVertical: 'top' }}
      />

      <View style={{ gap: spacing.sm, marginTop: spacing.md }}>
        <Button label={d.relapse.confirm} onPress={confirm} />
        <Button variant="ghost" label={d.common.cancel} onPress={() => router.back()} />
      </View>
    </Screen>
  );
}
