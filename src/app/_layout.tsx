import { Fraunces_400Regular_Italic, Fraunces_500Medium, Fraunces_600SemiBold, useFonts } from '@expo-google-fonts/fraunces';
import { Manrope_400Regular, Manrope_500Medium, Manrope_600SemiBold, Manrope_700Bold } from '@expo-google-fonts/manrope';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { FeedbackProvider } from '../components/feedback';
import { StoreProvider, useStore } from '../store';
import { colors, MAX_WIDTH } from '../theme';

SplashScreen.preventAutoHideAsync().catch(() => {});

function RootStack() {
  const { hydrated } = useStore();
  const [fontsLoaded, fontError] = useFonts({
    Fraunces_400Regular_Italic,
    Fraunces_500Medium,
    Fraunces_600SemiBold,
    Manrope_400Regular,
    Manrope_500Medium,
    Manrope_600SemiBold,
    Manrope_700Bold,
  });
  // If a font fails to load, continue with system fonts rather than staying on a blank screen.
  const ready = hydrated && (fontsLoaded || !!fontError);

  useEffect(() => {
    if (ready) SplashScreen.hideAsync().catch(() => {});
  }, [ready]);

  if (!ready) return <View style={{ flex: 1, backgroundColor: colors.bg }} />;

  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="onboarding" options={{ animation: 'fade' }} />
      <Stack.Screen name="sos" options={{ presentation: 'fullScreenModal', animation: 'fade' }} />
      <Stack.Screen name="urge" options={{ presentation: 'modal' }} />
      <Stack.Screen name="relapse" options={{ presentation: 'modal' }} />
    </Stack>
  );
}

export default function RootLayout() {
  const app = (
    <StoreProvider>
      <FeedbackProvider>
        <StatusBar style="dark" />
        <RootStack />
      </FeedbackProvider>
    </StoreProvider>
  );

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        {Platform.OS === 'web' ? (
          // On wide screens, present the app as a centered phone-width column.
          <View style={styles.webOuter}>
            <View style={styles.webInner}>{app}</View>
          </View>
        ) : (
          app
        )}
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  webOuter: { flex: 1, alignItems: 'center', backgroundColor: colors.bgDeep },
  webInner: { flex: 1, width: '100%', maxWidth: MAX_WIDTH, overflow: 'hidden', backgroundColor: colors.bg },
});
