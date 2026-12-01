import { Pressable, StyleSheet, Text, View } from 'react-native';

import { TRIGGERS, type Trigger } from '@/lib/types';
import { useApp } from '@/state/AppState';
import { colors, radius, spacing } from '@/theme';
import { Chip } from './ui';

export function TriggerPicker({ value, onChange }: { value: Trigger[]; onChange: (v: Trigger[]) => void }) {
  const { d } = useApp();
  return (
    <View style={styles.wrap}>
      {TRIGGERS.map((t) => {
        const selected = value.includes(t);
        return (
          <Chip
            key={t}
            label={d.triggers[t]}
            selected={selected}
            onPress={() => onChange(selected ? value.filter((x) => x !== t) : [...value, t])}
          />
        );
      })}
    </View>
  );
}

const INTENSITY_COLORS = ['#34D399', '#A3E635', '#FBBF24', '#FB923C', '#F87171'];

export function IntensityPicker({
  value,
  onChange,
}: {
  value: 1 | 2 | 3 | 4 | 5;
  onChange: (v: 1 | 2 | 3 | 4 | 5) => void;
}) {
  return (
    <View style={styles.intensityRow}>
      {([1, 2, 3, 4, 5] as const).map((n) => {
        const selected = n === value;
        return (
          <Pressable
            key={n}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            accessibilityLabel={`${n}/5`}
            onPress={() => onChange(n)}
            style={[
              styles.intensity,
              { borderColor: INTENSITY_COLORS[n - 1] },
              selected && { backgroundColor: INTENSITY_COLORS[n - 1] },
            ]}
          >
            <Text style={[styles.intensityText, selected && { color: colors.bg }]}>{n}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  intensityRow: { flexDirection: 'row', gap: spacing.sm },
  intensity: {
    flex: 1,
    height: 48,
    borderRadius: radius.sm,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  intensityText: { color: colors.text, fontSize: 18, fontWeight: '700' },
});
