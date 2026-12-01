import { router } from 'expo-router';
import { ArrowLeft, X } from 'lucide-react-native';
import React from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { spacing } from '../theme';
import { makeStyles, useTheme } from '../theme/ThemeProvider';
import { T, Touch } from './ui';
import { SkyBackground } from './visuals';

export const TAB_BAR_SPACE = 112;

const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));

/** Standard screen: sky background, large editorial header, scrolling content. */
export function Screen({
  overline,
  title,
  subtitle,
  right,
  left,
  children,
  bottomSpace = TAB_BAR_SPACE,
  variant = 'sky',
}: {
  overline?: string;
  title?: string;
  subtitle?: string;
  right?: React.ReactNode;
  left?: React.ReactNode;
  children: React.ReactNode;
  bottomSpace?: number;
  variant?: 'sky' | 'dawn';
}) {
  const insets = useSafeAreaInsets();
  const s = useStyles();
  return (
    <View style={s.root}>
      <SkyBackground variant={variant} />
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + spacing.lg, paddingBottom: insets.bottom + bottomSpace, paddingHorizontal: spacing.lg }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {left ? <View style={{ marginBottom: spacing.md, alignItems: 'flex-start' }}>{left}</View> : null}
        {title ? (
          <View style={s.header}>
            <View style={{ flex: 1 }}>
              {overline ? <T v="overline" style={{ marginBottom: 6 }}>{overline}</T> : null}
              <T v="title">{title}</T>
              {subtitle ? <T style={{ marginTop: 4 }}>{subtitle}</T> : null}
            </View>
            {right}
          </View>
        ) : null}
        {children}
      </ScrollView>
    </View>
  );
}

/** Modal-style screen with a close button and keyboard handling. */
export function SheetScreen({ children, footer, variant = 'sky', top }: { children: React.ReactNode; footer?: React.ReactNode; variant?: 'sky' | 'dawn'; top?: React.ReactNode }) {
  const insets = useSafeAreaInsets();
  const s = useStyles();
  return (
    <View style={s.root}>
      <SkyBackground variant={variant} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={[s.sheetTop, { paddingTop: insets.top + 8 }]}>{top ?? <CloseButton />}</View>
        <ScrollView contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingBottom: spacing.xl }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          {children}
        </ScrollView>
        {footer ? <View style={[s.footer, { paddingBottom: insets.bottom + spacing.md }]}>{footer}</View> : null}
      </KeyboardAvoidingView>
    </View>
  );
}

export function CloseButton({ light }: { light?: boolean }) {
  const s = useStyles();
  const { colors } = useTheme();
  return (
    <Touch accessibilityLabel="Cerrar" onPress={goBack} style={[s.round, light && s.roundLight]}>
      <X size={20} color={light ? '#FFFFFF' : colors.ink} strokeWidth={2} />
    </Touch>
  );
}

export function BackButton() {
  const s = useStyles();
  const { colors } = useTheme();
  return (
    <Touch accessibilityLabel="Atrás" onPress={goBack} style={s.round}>
      <ArrowLeft size={20} color={colors.ink} strokeWidth={2} />
    </Touch>
  );
}

/** Round icon button for headers. */
export function HeaderIconButton({ children, onPress, label }: { children: React.ReactNode; onPress: () => void; label: string }) {
  const s = useStyles();
  return (
    <Touch accessibilityLabel={label} onPress={onPress} style={s.round}>
      {children}
    </Touch>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  root: { flex: 1, backgroundColor: colors.bg },
  header: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md, marginBottom: spacing.xl },
  sheetTop: { flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', paddingHorizontal: spacing.lg, paddingBottom: 4 },
  round: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.surfaceGlass,
    borderWidth: 1,
    borderColor: colors.hairline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roundLight: { backgroundColor: 'rgba(255,255,255,0.14)', borderColor: 'rgba(255,255,255,0.18)' },
  footer: { paddingHorizontal: spacing.lg, paddingTop: spacing.sm, gap: 10 },
}));
