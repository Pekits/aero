import { Fraunces_400Regular_Italic, Fraunces_500Medium, Fraunces_600SemiBold, useFonts } from '@expo-google-fonts/fraunces';
import { Manrope_400Regular, Manrope_500Medium, Manrope_600SemiBold, Manrope_700Bold } from '@expo-google-fonts/manrope';
import type { ErrorBoundaryProps } from 'expo-router';
import { Stack } from 'expo-router/js-stack';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import React, { useEffect } from 'react';
import { Platform, Pressable, Text, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { FeedbackProvider } from '../components/feedback';
import { AccountProvider } from '../cloud/AccountProvider';
import { configureNotifications } from '../lib/native';
import { LockProvider } from '../security/LockProvider';
import { breathTransition, fadeTransition, pageTransition, sheetTransition } from '../lib/transitions';
import { StoreProvider, useStore } from '../store';
import { MAX_WIDTH, palettes } from '../theme';
import { makeStyles, ThemeProvider, useTheme } from '../theme/ThemeProvider';

SplashScreen.preventAutoHideAsync().catch(() => {});

/** Shown instead of a blank screen if anything throws while rendering. */
export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  const c = palettes.light;
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, backgroundColor: c.bg, gap: 12 }}>
      <Text style={{ fontSize: 20, fontWeight: '700', color: c.ink, textAlign: 'center' }}>Algo no ha cargado bien</Text>
      <Text style={{ fontSize: 14, color: c.inkSoft, textAlign: 'center' }}>{error.message}</Text>
      <Pressable onPress={retry} style={{ marginTop: 8, backgroundColor: c.sky, paddingHorizontal: 22, paddingVertical: 12, borderRadius: 999 }}>
        <Text style={{ color: '#fff', fontWeight: '700' }}>Reintentar</Text>
      </Pressable>
    </View>
  );
}

function RootStack() {
  const { hydrated } = useStore();
  const { colors, isDark } = useTheme();
  const ready = hydrated;

  useEffect(() => {
    SystemUI.setBackgroundColorAsync(colors.bg).catch(() => {});
  }, [colors.bg]);

  if (!ready) return <View style={{ flex: 1, backgroundColor: colors.bg }} />;

  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, cardStyle: { backgroundColor: colors.bg }, ...pageTransition }}>
        <Stack.Screen name="(tabs)" options={fadeTransition} />
        <Stack.Screen name="onboarding" options={fadeTransition} />
        <Stack.Screen name="sos" options={breathTransition} />
        <Stack.Screen name="urge" options={sheetTransition} />
        <Stack.Screen name="relapse" options={sheetTransition} />
        <Stack.Screen name="settings" />
        <Stack.Screen name="lesson/[day]" />
        <Stack.Screen name="tool/[id]" />
        <Stack.Screen name="security-pin" options={sheetTransition} />
        <Stack.Screen name="account" />
      </Stack>
    </>
  );
}

function Frame({ children }: { children: React.ReactNode }) {
  const s = useStyles();
  if (Platform.OS !== 'web') return <>{children}</>;
  // On wide screens, present the app as a centered phone-width column.
  return (
    <View style={s.webOuter}>
      <View style={s.webInner}>{children}</View>
    </View>
  );
}

/** Applies the user's chosen appearance once their data is loaded. */
function AppTheme({ children }: { children: React.ReactNode }) {
  const { state } = useStore();
  return <ThemeProvider appearance={state.appearance}>{children}</ThemeProvider>;
}

/**
 * Order matters for privacy: the lock (if a PIN is set) comes before the data store, so no
 * personal data is read from disk until the user unlocks.
 */
export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Fraunces_400Regular_Italic,
    Fraunces_500Medium,
    Fraunces_600SemiBold,
    Manrope_400Regular,
    Manrope_500Medium,
    Manrope_600SemiBold,
    Manrope_700Bold,
  });
  // If a font fails to load, continue with fallback fonts rather than staying on a blank screen.
  const fontsReady = fontsLoaded || !!fontError;

  useEffect(() => {
    configureNotifications().catch(() => {});
  }, []);

  useEffect(() => {
    if (fontsReady) SplashScreen.hideAsync().catch(() => {});
  }, [fontsReady]);

  if (!fontsReady) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemeProvider>
          <Frame>
            <LockProvider>
              <StoreProvider>
                <AppTheme>
                  <FeedbackProvider>
                    <AccountProvider>
                      <RootStack />
                    </AccountProvider>
                  </FeedbackProvider>
                </AppTheme>
              </StoreProvider>
            </LockProvider>
          </Frame>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  webOuter: { flex: 1, alignItems: 'center', backgroundColor: colors.bgDeep },
  webInner: { flex: 1, width: '100%', maxWidth: MAX_WIDTH, overflow: 'hidden', backgroundColor: colors.bg },
}));
