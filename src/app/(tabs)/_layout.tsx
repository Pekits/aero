import { Redirect } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';
import React from 'react';

import { TabBar } from '../../components/TabBar';
import { tabTransition } from '../../lib/transitions';
import { useStore } from '../../store';
import { useTheme } from '../../theme/ThemeProvider';

export default function TabsLayout() {
  const { state } = useStore();
  const { colors } = useTheme();
  if (!state.onboarded) return <Redirect href="/onboarding" />;

  return (
    <Tabs
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.bg }, ...tabTransition }}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="program" />
      <Tabs.Screen name="journal" />
      <Tabs.Screen name="progress" />
      <Tabs.Screen name="shield" />
    </Tabs>
  );
}
