import { Redirect, useLocalSearchParams } from 'expo-router';
import React from 'react';
import { View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { BackButton, Screen } from '../../components/layout';
import { IconBadge, T } from '../../components/ui';
import { toneColors } from '../../components/program';
import { moduleById, useModuleI18n } from '../../modules';
import type { HelpModule } from '../../modules';
import { spacing } from '../../theme';
import { useTheme } from '../../theme/ThemeProvider';

/** Full screen of a help module (see `src/modules`). */
export default function ToolScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const mod = moduleById(String(id));
  if (!mod?.Screen) return <Redirect href="/" />;
  return <ToolBody mod={mod as HelpModule & { Screen: React.ComponentType }} />;
}

function ToolBody({ mod }: { mod: HelpModule & { Screen: React.ComponentType } }) {
  const { t } = useModuleI18n(mod);
  const theme = useTheme();
  const tone = toneColors(theme, mod.tone);
  const Body = mod.Screen;
  return (
    <Screen left={<BackButton />} bottomSpace={spacing.xxxl}>
      <Animated.View entering={FadeInDown.duration(400)} style={{ marginBottom: spacing.xl }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
          <IconBadge icon={mod.icon} color={tone.fg} bg={tone.bg} size={52} />
          <View style={{ flex: 1 }}>
            <T v="title">{t('title')}</T>
          </View>
        </View>
        <T style={{ marginTop: spacing.sm }}>{t('summary')}</T>
      </Animated.View>
      <Body />
    </Screen>
  );
}
