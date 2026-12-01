import { Fingerprint, ScanFace } from 'lucide-react-native';
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AppState, type AppStateStatus, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PinPad } from '../components/PinPad';
import { Button, T } from '../components/ui';
import { Orb, SkyBackground } from '../components/visuals';
import { destroyLocalData } from '../data/open';
import { useI18n } from '../i18n';
import { cancelReminders, haptic } from '../lib/native';
import { useNow } from '../lib/useNow';
import { fonts, radius, spacing } from '../theme';
import { makeStyles, useTheme } from '../theme/ThemeProvider';
import { hashPin, verifyPin } from './crypto';
import { authenticateBiometric, type BiometricSupport, biometricSupport, rng, setScreenProtection } from './device';
import { lockStore } from './lockStore';
import { type Attempts, defaultLockConfig, FREE_ATTEMPTS, type LockConfig, noAttempts, registerFailure, shouldLockOnResume } from './policy';

type Options = Partial<Pick<LockConfig, 'timeoutMs' | 'screenProtection' | 'discreetNotifications'>>;

type LockCtx = {
  config: LockConfig;
  bio: BiometricSupport;
  setPin: (pin: string) => Promise<void>;
  /** Checks a PIN (counts towards the wrong-PIN limit). */
  checkPin: (pin: string) => Promise<'ok' | 'wrong' | 'wait'>;
  removePin: () => Promise<void>;
  setBiometrics: (on: boolean) => Promise<boolean>;
  setOptions: (o: Options) => Promise<void>;
};
const LockContext = createContext<LockCtx | null>(null);

export function useLock() {
  const ctx = useContext(LockContext);
  if (!ctx) throw new Error('useLock must be used inside LockProvider');
  return ctx;
}

/**
 * App lock. When a PIN is set, nothing below this provider (and so no personal data) is mounted
 * until the user unlocks. After that, leaving the app for longer than the chosen time shows the
 * lock screen again, and a privacy cover hides the content in the app switcher.
 */
export function LockProvider({ children }: { children: React.ReactNode }) {
  const { t } = useI18n();
  const [config, setConfig] = useState<LockConfig | null>(null);
  const [attempts, setAttempts] = useState<Attempts>(noAttempts());
  const [bio, setBio] = useState<BiometricSupport>({ available: false, kind: null });
  const [locked, setLocked] = useState(true);
  const [everUnlocked, setEverUnlocked] = useState(false);
  const [appState, setAppState] = useState<AppStateStatus>((AppState.currentState as AppStateStatus | null) ?? 'active');
  const [generation, setGeneration] = useState(0);
  const backgroundAt = useRef<number | null>(null);
  const configRef = useRef<LockConfig | null>(null);
  configRef.current = config;

  useEffect(() => {
    (async () => {
      const [c, a, b] = await Promise.all([
        lockStore.loadConfig().catch(() => defaultLockConfig()),
        lockStore.loadAttempts().catch(() => noAttempts()),
        biometricSupport(),
      ]);
      setConfig(c);
      setAttempts(a);
      setBio(b);
      if (!c.pin) {
        setLocked(false);
        setEverUnlocked(true);
      }
    })();
  }, []);

  useEffect(() => {
    if (config) setScreenProtection(config.screenProtection);
  }, [config?.screenProtection]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const sub = AppState.addEventListener('change', (next) => {
      setAppState(next);
      const c = configRef.current;
      if (next === 'background') {
        backgroundAt.current = Date.now();
        if (c?.pin && c.timeoutMs === 0) setLocked(true);
      } else if (next === 'active') {
        if (c?.pin && shouldLockOnResume(backgroundAt.current, Date.now(), c.timeoutMs)) setLocked(true);
        backgroundAt.current = null;
      }
    });
    return () => sub.remove();
  }, []);

  const save = useCallback(async (c: LockConfig) => {
    await lockStore.saveConfig(c);
    setConfig(c);
  }, []);

  const resetAttempts = useCallback(async () => {
    const a = noAttempts();
    setAttempts(a);
    await lockStore.saveAttempts(a).catch(() => {});
  }, []);

  const checkPin = useCallback(
    async (pin: string): Promise<'ok' | 'wrong' | 'wait'> => {
      const c = configRef.current;
      if (!c?.pin) return 'ok';
      const current = await lockStore.loadAttempts().catch(() => attempts);
      if (current.lockedUntil > Date.now()) {
        setAttempts(current);
        return 'wait';
      }
      if (await verifyPin(pin, c.pin)) {
        await resetAttempts();
        return 'ok';
      }
      const next = registerFailure(current, Date.now());
      setAttempts(next);
      await lockStore.saveAttempts(next).catch(() => {});
      return 'wrong';
    },
    [attempts, resetAttempts],
  );

  const unlock = useCallback(() => {
    setLocked(false);
    setEverUnlocked(true);
  }, []);

  const ctx: LockCtx | null = config
    ? {
        config,
        bio,
        checkPin,
        setPin: async (pin) => {
          await save({ ...config, pin: await hashPin(pin, rng) });
          await resetAttempts();
        },
        removePin: async () => save({ ...config, pin: null, biometrics: false }),
        setBiometrics: async (on) => {
          if (on) {
            const ok = await authenticateBiometric(t('lock.biometricPrompt'), t('common.cancel'));
            if (!ok) return false;
          }
          await save({ ...config, biometrics: on });
          return true;
        },
        setOptions: async (o) => save({ ...config, ...o }),
      }
    : null;

  if (!config || !ctx) return null;

  const wipe = async () => {
    await destroyLocalData().catch(() => {});
    await cancelReminders().catch(() => {});
    await lockStore.clear().catch(() => {});
    const fresh = defaultLockConfig();
    await lockStore.saveConfig(fresh).catch(() => {});
    setConfig(fresh);
    setAttempts(noAttempts());
    setGeneration((g) => g + 1); // remount the app with empty data
    unlock();
  };

  const showCover = appState !== 'active' && (!!config.pin || config.screenProtection);

  return (
    <LockContext.Provider value={ctx}>
      {everUnlocked ? <React.Fragment key={generation}>{children}</React.Fragment> : null}
      {locked && config.pin ? (
        <LockScreen config={config} bio={bio} attempts={attempts} checkPin={checkPin} onUnlock={unlock} onWipe={wipe} onBiometricSuccess={resetAttempts} />
      ) : null}
      {showCover && !(locked && config.pin) ? <PrivacyCover /> : null}
    </LockContext.Provider>
  );
}

/* ---------- lock screen ---------- */

function formatWait(ms: number) {
  const s = Math.ceil(ms / 1000);
  return s >= 60 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')} min` : `${s} s`;
}

function LockScreen({
  config,
  bio,
  attempts,
  checkPin,
  onUnlock,
  onWipe,
  onBiometricSuccess,
}: {
  config: LockConfig;
  bio: BiometricSupport;
  attempts: Attempts;
  checkPin: LockCtx['checkPin'];
  onUnlock: () => void;
  onWipe: () => void;
  onBiometricSuccess: () => Promise<void>;
}) {
  const { t } = useI18n();
  const { colors } = useTheme();
  const s = useStyles();
  const insets = useSafeAreaInsets();
  const now = useNow(1000);
  const [pin, setPin] = useState('');
  const [busy, setBusy] = useState(false);
  const [shake, setShake] = useState(0);
  const [message, setMessage] = useState<string | null>(null);
  const [forgot, setForgot] = useState(false);
  const length = config.pin?.length ?? 6;
  const waiting = attempts.lockedUntil > now;
  const canBio = config.biometrics && bio.available;
  const BioIcon = bio.kind === 'face' ? ScanFace : Fingerprint;
  const asked = useRef(false);

  const tryBiometric = useCallback(async () => {
    if (!canBio) return;
    if (await authenticateBiometric(t('lock.biometricPrompt'), t('lock.usePin'))) {
      haptic.success();
      await onBiometricSuccess();
      onUnlock();
    }
  }, [canBio, onBiometricSuccess, onUnlock, t]);

  useEffect(() => {
    if (!asked.current) {
      asked.current = true;
      tryBiometric();
    }
  }, [tryBiometric]);

  const onChange = async (v: string) => {
    setMessage(null);
    setPin(v);
    if (v.length < length || busy) return;
    setBusy(true);
    const res = await checkPin(v);
    setBusy(false);
    if (res === 'ok') {
      haptic.success();
      onUnlock();
      return;
    }
    setPin('');
    setShake((n) => n + 1);
    if (res === 'wrong') {
      const left = FREE_ATTEMPTS - (attempts.failed + 1);
      setMessage(left > 0 ? `${t('lock.wrong')}. ${t('lock.attemptsLeft', { n: left })}` : t('lock.wrong'));
    }
  };

  return (
    <Animated.View entering={FadeIn.duration(200)} exiting={FadeOut.duration(250)} style={[StyleSheet.absoluteFill, s.root]}>
      <SkyBackground />
      <View style={[s.content, { paddingTop: insets.top + spacing.xxl, paddingBottom: insets.bottom + spacing.lg }]}>
        <View style={{ alignItems: 'center' }}>
          <Orb size={72} />
          <T v="title" style={{ marginTop: spacing.lg, textAlign: 'center' }}>{t('lock.title')}</T>
          <Text style={[s.message, waiting && { color: colors.dawnDeep }]} accessibilityLiveRegion="polite">
            {waiting ? t('lock.wait', { time: formatWait(attempts.lockedUntil - now) }) : (message ?? ' ')}
          </Text>
        </View>

        {forgot ? (
          <Animated.View entering={FadeIn} style={s.forgotCard}>
            <T v="h2">{t('lock.forgotTitle')}</T>
            {canBio ? (
              <>
                <T style={{ marginTop: 8 }}>{t('lock.forgotBio')}</T>
                <Button label={t('lock.biometric')} icon={BioIcon} style={{ marginTop: spacing.lg }} onPress={tryBiometric} />
              </>
            ) : (
              <>
                <T style={{ marginTop: 8 }}>{t('lock.forgotWipe')}</T>
                <Button label={t('lock.forgotWipeConfirm')} kind="danger" style={{ marginTop: spacing.lg }} onPress={onWipe} />
              </>
            )}
            <Button label={t('common.cancel')} kind="ghost" size="md" style={{ marginTop: 6 }} onPress={() => setForgot(false)} />
          </Animated.View>
        ) : (
          <PinPad
            value={pin}
            onChange={onChange}
            length={length}
            disabled={busy || waiting}
            shakeKey={shake}
            leftAction={canBio ? { icon: <BioIcon size={26} color={colors.sky} strokeWidth={1.8} />, label: t('lock.biometric'), onPress: tryBiometric } : undefined}
          />
        )}

        {!forgot ? (
          <Pressable onPress={() => setForgot(true)} hitSlop={12} style={{ alignSelf: 'center', padding: 8 }}>
            <Text style={s.forgot}>{t('lock.forgot')}</Text>
          </Pressable>
        ) : (
          <View />
        )}
      </View>
    </Animated.View>
  );
}

/** Hides the app's content in the app switcher / while the app is not in the foreground. */
function PrivacyCover() {
  const s = useStyles();
  return (
    <View style={[StyleSheet.absoluteFill, s.root, { alignItems: 'center', justifyContent: 'center' }]} pointerEvents="none">
      <SkyBackground />
      <Orb size={88} />
    </View>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  root: { backgroundColor: colors.bg, zIndex: 100 },
  content: { flex: 1, justifyContent: 'space-between', alignItems: 'stretch', paddingHorizontal: spacing.xl },
  message: { fontFamily: fonts.bodySemi, fontSize: 14, color: colors.inkSoft, marginTop: 8, minHeight: 40, textAlign: 'center' },
  forgot: { fontFamily: fonts.bodySemi, fontSize: 14, color: colors.inkFaint, textDecorationLine: 'underline' },
  forgotCard: { backgroundColor: colors.surface, borderRadius: radius.xl, padding: spacing.xl, borderWidth: 1, borderColor: colors.hairline },
}));
