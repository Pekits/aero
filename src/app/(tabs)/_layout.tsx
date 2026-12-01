import { Redirect } from 'expo-router';
import { Tabs } from 'expo-router/tabs';
import { Text } from 'react-native';

import { useApp } from '@/state/AppState';
import { colors } from '@/theme';

function TabIcon({ emoji, focused }: { emoji: string; focused: boolean }) {
  return <Text style={{ fontSize: 20, opacity: focused ? 1 : 0.55 }}>{emoji}</Text>;
}

function icon(emoji: string) {
  return function TabBarIcon({ focused }: { focused: boolean }) {
    return <TabIcon emoji={emoji} focused={focused} />;
  };
}

export default function TabsLayout() {
  const { data, d } = useApp();
  if (!data.onboarded) return <Redirect href="/onboarding" />;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: { backgroundColor: colors.card, borderTopColor: colors.border },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        sceneStyle: { backgroundColor: colors.bg },
      }}
    >
      <Tabs.Screen name="index" options={{ title: d.tabs.home, tabBarIcon: icon('🌱') }} />
      <Tabs.Screen name="journal" options={{ title: d.tabs.journal, tabBarIcon: icon('📓') }} />
      <Tabs.Screen name="shield" options={{ title: d.tabs.shield, tabBarIcon: icon('🛡️') }} />
      <Tabs.Screen name="progress" options={{ title: d.tabs.progress, tabBarIcon: icon('📈') }} />
      <Tabs.Screen name="settings" options={{ title: d.tabs.settings, tabBarIcon: icon('⚙️') }} />
    </Tabs>
  );
}
