import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { IntensityPicker, TriggerPicker } from '@/components/Pickers';
import { Button, Card, Chip, H2, Input, Row, Screen } from '@/components/ui';
import type { Outcome, Trigger } from '@/lib/types';
import { useApp } from '@/state/AppState';
import { colors, font, spacing } from '@/theme';

export default function NewUrge() {
  const { d, logUrge } = useApp();
  const fromSos = useLocalSearchParams<{ from?: string }>().from === 'sos';
  const [intensity, setIntensity] = useState<1 | 2 | 3 | 4 | 5>(3);
  const [triggers, setTriggers] = useState<Trigger[]>([]);
  const [note, setNote] = useState('');
  const [outcome, setOutcome] = useState<Outcome>('resisted');

  const save = () => {
    logUrge({ intensity, triggers, note: note.trim(), outcome });
    router.back();
  };

  return (
    <Screen edges={['bottom']}>
      {fromSos && (
        <Card style={{ borderColor: colors.success }}>
          <Text style={[font.body, { color: colors.success, fontWeight: '700' }]}>💪 {d.sos.resistedToast}</Text>
        </Card>
      )}
      <H2>{d.urge.intensity}</H2>
      <IntensityPicker value={intensity} onChange={setIntensity} />

      <H2>{d.urge.triggers}</H2>
      <TriggerPicker value={triggers} onChange={setTriggers} />

      <H2>{d.urge.outcome}</H2>
      <Row style={{ gap: spacing.sm }}>
        <Chip label={`💪 ${d.urge.resisted}`} selected={outcome === 'resisted'} onPress={() => setOutcome('resisted')} />
        <Chip label={d.urge.relapsed} selected={outcome === 'relapsed'} onPress={() => setOutcome('relapsed')} />
      </Row>

      <H2>{d.urge.note}</H2>
      <Input
        value={note}
        onChangeText={setNote}
        placeholder={d.urge.notePlaceholder}
        multiline
        maxLength={1000}
        style={{ minHeight: 90, textAlignVertical: 'top' }}
      />

      <View style={{ marginTop: spacing.md }}>
        <Button label={d.common.save} onPress={save} />
      </View>
    </Screen>
  );
}
