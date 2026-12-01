import { router } from 'expo-router';
import { X } from 'lucide-react-native';
import React from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, spacing } from '../theme';
import { T, Touch } from './ui';
import { SkyBackground } from './visuals';

export const TAB_BAR_SPACE = 112;

/** Standard tab screen: sky background, large editorial header, scrolling content. */
export function Screen({
  overline,
  title,
  subtitle,
  right,
  children,
  bottomSpace = TAB_BAR_SPACE,
  variant = 'sky',
}: {
  overline?: string;
  title?: string;
  subtitle?: string;
  right?: React.ReactNode;
  children: React.ReactNode;
  bottomSpace?: number;
  variant?: 'sky' | 'dawn';
}) {
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.root}>
      <SkyBackground variant={variant} />
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + spacing.lg, paddingBottom: insets.bottom + bottomSpace, paddingHorizontal: spacing.lg }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {title ? (
          <View style={styles.header}>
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
export function SheetScreen({ children, footer, variant = 'sky' }: { children: React.ReactNode; footer?: React.ReactNode; variant?: 'sky' | 'dawn' }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.root}>
      <SkyBackground variant={variant} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={[styles.sheetTop, { paddingTop: insets.top + 8 }]}>
          <CloseButton />
        </View>
        <ScrollView contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingBottom: spacing.xl }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          {children}
        </ScrollView>
        {footer ? <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.md }]}>{footer}</View> : null}
      </KeyboardAvoidingView>
    </View>
  );
}

export function CloseButton({ light }: { light?: boolean }) {
  return (
    <Touch
      accessibilityLabel="Cerrar"
      onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
      style={[styles.close, light && { backgroundColor: 'rgba(255,255,255,0.14)', borderColor: 'rgba(255,255,255,0.18)' }]}
    >
      <X size={20} color={light ? '#FFFFFF' : colors.ink} strokeWidth={2} />
    </Touch>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  header: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md, marginBottom: spacing.xl },
  sheetTop: { flexDirection: 'row', justifyContent: 'flex-end', paddingHorizontal: spacing.lg, paddingBottom: 4 },
  close: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.8)',
    borderWidth: 1,
    borderColor: colors.hairline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: { paddingHorizontal: spacing.lg, paddingTop: spacing.sm, gap: 10 },
});
