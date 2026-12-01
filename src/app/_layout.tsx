import '@/lib/notifications';

import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AppStateProvider, useApp } from '@/state/AppState';
import { colors } from '@/theme';

function RootStack() {
  const { d } = useApp();
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.bg },
        headerTintColor: colors.text,
        contentStyle: { backgroundColor: colors.bg },
      }}
    >
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="onboarding" options={{ headerShown: false, gestureEnabled: false }} />
      <Stack.Screen name="sos" options={{ headerShown: false, presentation: 'fullScreenModal' }} />
      <Stack.Screen name="urge" options={{ title: d.urge.title, presentation: 'modal' }} />
      <Stack.Screen name="relapse" options={{ title: '', presentation: 'modal' }} />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AppStateProvider>
        <StatusBar style="light" />
        <RootStack />
      </AppStateProvider>
    </SafeAreaProvider>
  );
}
