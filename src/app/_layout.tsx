import { Fraunces_400Regular_Italic, Fraunces_500Medium, Fraunces_600SemiBold, useFonts } from '@expo-google-fonts/fraunces';
import { Manrope_400Regular, Manrope_500Medium, Manrope_600SemiBold, Manrope_700Bold } from '@expo-google-fonts/manrope';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import type { ErrorBoundaryProps } from 'expo-router';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { FeedbackProvider } from '../components/feedback';
import { StoreProvider, useStore } from '../store';
import { colors, MAX_WIDTH } from '../theme';

SplashScreen.preventAutoHideAsync().catch(() => {});

/** Shown instead of a blank screen if anything throws while rendering. */
export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  return (
    <View style={styles.error}>
      <Text style={styles.errorTitle}>Algo no ha cargado bien</Text>
      <Text style={styles.errorBody}>{error.message}</Text>
      <Pressable onPress={retry} style={styles.errorBtn}>
        <Text style={styles.errorBtnText}>Reintentar</Text>
      </Pressable>
    </View>
  );
}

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
  error: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, backgroundColor: colors.bg, gap: 12 },
  errorTitle: { fontSize: 20, fontWeight: '700', color: colors.ink, textAlign: 'center' },
  errorBody: { fontSize: 14, color: colors.inkSoft, textAlign: 'center' },
  errorBtn: { marginTop: 8, backgroundColor: colors.sky, paddingHorizontal: 22, paddingVertical: 12, borderRadius: 999 },
  errorBtnText: { color: '#fff', fontWeight: '700' },
  webOuter: { flex: 1, alignItems: 'center', backgroundColor: colors.bgDeep },
  webInner: { flex: 1, width: '100%', maxWidth: MAX_WIDTH, overflow: 'hidden', backgroundColor: colors.bg },
});
