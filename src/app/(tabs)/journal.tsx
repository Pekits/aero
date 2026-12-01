import { router } from 'expo-router';
import { Alert, Pressable, Text, View } from 'react-native';

import { Body, Button, Card, Row, Screen, Title } from '@/components/ui';
import type { UrgeEntry } from '@/lib/types';
import { useApp } from '@/state/AppState';
import { colors, font, spacing } from '@/theme';

function Entry({ entry }: { entry: UrgeEntry }) {
  const { d, fmt, locale, deleteUrge } = useApp();
  const resisted = entry.outcome === 'resisted';
  const date = new Date(entry.date);

  const confirmDelete = () =>
    Alert.alert(d.journal.deleteConfirm, undefined, [
      { text: d.common.cancel, style: 'cancel' },
      { text: d.common.delete, style: 'destructive', onPress: () => deleteUrge(entry.id) },
    ]);

  return (
    <Pressable onLongPress={confirmDelete} accessibilityHint={d.common.delete}>
      <Card style={{ borderLeftWidth: 4, borderLeftColor: resisted ? colors.success : colors.danger }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <Text style={[font.body, { fontWeight: '700', color: resisted ? colors.success : colors.danger }]}>
            {resisted ? `💪 ${d.journal.resisted}` : d.journal.relapsed}
          </Text>
          <Text style={font.small}>
            {date.toLocaleDateString(locale, { day: 'numeric', month: 'short' })} ·{' '}
            {date.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })}
          </Text>
        </Row>
        <Text style={font.muted}>{fmt(d.journal.intensity, { n: entry.intensity })}</Text>
        {entry.triggers.length > 0 && (
          <Text style={font.muted}>{entry.triggers.map((t) => d.triggers[t]).join(' · ')}</Text>
        )}
        {entry.note ? <Text style={font.body}>{entry.note}</Text> : null}
      </Card>
    </Pressable>
  );
}

export default function Journal() {
  const { data, d } = useApp();
  return (
    <Screen>
      <Title>{d.journal.title}</Title>
      <Button label={`＋  ${d.journal.add}`} onPress={() => router.push('/urge')} />
      {data.urges.length === 0 ? (
        <Card>
          <Body muted>{d.journal.empty}</Body>
        </Card>
      ) : (
        <View style={{ gap: spacing.md }}>
          {data.urges.map((u) => (
            <Entry key={u.id} entry={u} />
          ))}
        </View>
      )}
    </Screen>
  );
}
