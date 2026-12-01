import * as Crypto from 'expo-crypto';
import * as LocalAuthentication from 'expo-local-authentication';
import * as ScreenCapture from 'expo-screen-capture';
import { Platform } from 'react-native';

import type { Rng } from './crypto';

/** OS cryptographically secure random generator. */
export const rng: Rng = (n) => Crypto.getRandomBytes(n);

const native = Platform.OS !== 'web';

export type BiometricSupport = { available: boolean; kind: 'face' | 'fingerprint' | 'other' | null };

export async function biometricSupport(): Promise<BiometricSupport> {
  if (!native) return { available: false, kind: null };
  try {
    const [hw, enrolled, types] = await Promise.all([
      LocalAuthentication.hasHardwareAsync(),
      LocalAuthentication.isEnrolledAsync(),
      LocalAuthentication.supportedAuthenticationTypesAsync(),
    ]);
    const kind = types.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)
      ? 'face'
      : types.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)
        ? 'fingerprint'
        : types.length
          ? 'other'
          : null;
    return { available: hw && enrolled, kind };
  } catch {
    return { available: false, kind: null };
  }
}

/** Biometric check only (no device passcode fallback: the Aero PIN is the fallback). */
export async function authenticateBiometric(prompt: string, cancelLabel: string): Promise<boolean> {
  if (!native) return false;
  try {
    const res = await LocalAuthentication.authenticateAsync({ promptMessage: prompt, cancelLabel, disableDeviceFallback: true });
    return res.success;
  } catch {
    return false;
  }
}

/**
 * Screen protection: on Android blocks screenshots/recording and blanks the preview in recent apps
 * (FLAG_SECURE); on iOS blocks recording and blurs the app switcher preview.
 */
export async function setScreenProtection(on: boolean) {
  if (!native) return;
  try {
    if (on) {
      await ScreenCapture.preventScreenCaptureAsync('aero');
      if (Platform.OS === 'ios') await ScreenCapture.enableAppSwitcherProtectionAsync(0.9);
    } else {
      await ScreenCapture.allowScreenCaptureAsync('aero');
      if (Platform.OS === 'ios') await ScreenCapture.disableAppSwitcherProtectionAsync();
    }
  } catch {
    // Not available (e.g. Expo Go on some devices): the in-app privacy cover still applies.
  }
}
