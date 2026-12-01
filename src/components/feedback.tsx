import { CircleCheck, type LucideIcon } from 'lucide-react-native';
import React, { createContext, useCallback, useContext, useRef, useState } from 'react';
import { Modal, Pressable, Text, View } from 'react-native';
import Animated, { FadeIn, FadeInUp, FadeOutUp, ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { fonts, radius, spacing } from '../theme';
import { makeStyles, useTheme } from '../theme/ThemeProvider';
import { Button, T } from './ui';

type ToastData = { id: number; message: string; icon?: LucideIcon };
type ConfirmOpts = { title: string; body?: string; confirm: string; cancel: string; destructive?: boolean };

type Ctx = {
  toast: (message: string, icon?: LucideIcon) => void;
  confirm: (opts: ConfirmOpts) => Promise<boolean>;
};
const FeedbackContext = createContext<Ctx | null>(null);

export function FeedbackProvider({ children }: { children: React.ReactNode }) {
  const insets = useSafeAreaInsets();
  const s = useStyles();
  const { colors, shadow } = useTheme();
  const [toastData, setToast] = useState<ToastData | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [dialog, setDialog] = useState<(ConfirmOpts & { resolve: (v: boolean) => void }) | null>(null);

  const toast = useCallback((message: string, icon?: LucideIcon) => {
    if (timer.current) clearTimeout(timer.current);
    setToast({ id: Date.now(), message, icon });
    timer.current = setTimeout(() => setToast(null), 2600);
  }, []);

  const confirm = useCallback((opts: ConfirmOpts) => new Promise<boolean>((resolve) => setDialog({ ...opts, resolve })), []);

  const close = (v: boolean) => {
    dialog?.resolve(v);
    setDialog(null);
  };

  const Icon = toastData?.icon ?? CircleCheck;

  return (
    <FeedbackContext.Provider value={{ toast, confirm }}>
      {children}
      {toastData ? (
        <Animated.View
          key={toastData.id}
          entering={FadeInUp.springify().damping(18)}
          exiting={FadeOutUp.duration(200)}
          style={[s.toastWrap, { top: insets.top + 10 }]}
          pointerEvents="none"
        >
          <View style={[s.toast, shadow(3)]}>
            <Icon size={18} color={colors.sage} strokeWidth={2.2} />
            <Text style={s.toastText}>{toastData.message}</Text>
          </View>
        </Animated.View>
      ) : null}
      <Modal transparent visible={!!dialog} animationType="fade" onRequestClose={() => close(false)}>
        <Pressable style={s.backdrop} onPress={() => close(false)}>
          {dialog ? (
            <Animated.View entering={ZoomIn.springify().damping(20).stiffness(260)} style={{ width: '100%', alignItems: 'center' }}>
              <Pressable style={[s.dialog, shadow(3)]}>
                <Animated.View entering={FadeIn.delay(60)}>
                  <T v="h2" style={{ textAlign: 'center' }}>
                    {dialog.title}
                  </T>
                  {dialog.body ? <T style={{ textAlign: 'center', marginTop: 8 }}>{dialog.body}</T> : null}
                  <View style={{ gap: 10, marginTop: spacing.xl }}>
                    <Button label={dialog.confirm} kind={dialog.destructive ? 'danger' : 'primary'} onPress={() => close(true)} size="md" />
                    <Button label={dialog.cancel} kind="ghost" onPress={() => close(false)} size="md" />
                  </View>
                </Animated.View>
              </Pressable>
            </Animated.View>
          ) : null}
        </Pressable>
      </Modal>
    </FeedbackContext.Provider>
  );
}

export function useFeedback() {
  const ctx = useContext(FeedbackContext);
  if (!ctx) throw new Error('useFeedback must be used inside FeedbackProvider');
  return ctx;
}

const useStyles = makeStyles(({ colors }) => ({
  toastWrap: { position: 'absolute', left: 0, right: 0, alignItems: 'center', zIndex: 1000 },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.surface,
    borderRadius: radius.pill,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: colors.hairline,
    maxWidth: 440,
    marginHorizontal: 20,
  },
  toastText: { fontFamily: fonts.bodySemi, fontSize: 14.5, color: colors.ink, flexShrink: 1 },
  backdrop: { flex: 1, backgroundColor: colors.scrim, alignItems: 'center', justifyContent: 'center', padding: 24 },
  dialog: { backgroundColor: colors.surface, borderRadius: radius.xl, padding: spacing.xl, width: '100%', maxWidth: 380, borderWidth: 1, borderColor: colors.hairline },
}));
