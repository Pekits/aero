import React, { createContext, useContext, useMemo } from 'react';
import { type ImageStyle, StyleSheet, type TextStyle, useColorScheme, type ViewStyle } from 'react-native';

type StylesShape = Record<string, ViewStyle | TextStyle | ImageStyle>;

import { gradientsFor, type Gradients, type Palette, palettes, type Scheme, shadowFor, typeFor, type TypeScale } from './index';

export type Theme = {
  scheme: Scheme;
  isDark: boolean;
  colors: Palette;
  gradients: Gradients;
  type: TypeScale;
  shadow: (level?: 1 | 2 | 3) => object;
};

function build(scheme: Scheme): Theme {
  const colors = palettes[scheme];
  return { scheme, isDark: scheme === 'dark', colors, gradients: gradientsFor(scheme), type: typeFor(colors), shadow: shadowFor(scheme) };
}
const THEMES: Record<Scheme, Theme> = { light: build('light'), dark: build('dark') };

const ThemeContext = createContext<Theme>(THEMES.light);

/**
 * Provides the colour theme. `appearance` comes from the user's settings once their data is loaded;
 * before that (e.g. on the lock screen) the system setting is used.
 */
export function ThemeProvider({ children, appearance = 'system' }: { children: React.ReactNode; appearance?: 'system' | Scheme }) {
  const system = useColorScheme();
  const scheme: Scheme = appearance === 'system' ? (system === 'dark' ? 'dark' : 'light') : appearance;
  return <ThemeContext.Provider value={THEMES[scheme]}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => useContext(ThemeContext);

/**
 * Theme-aware StyleSheet: `const useStyles = makeStyles((t) => ({ ... }))`, then
 * `const s = useStyles()` inside the component. One sheet is created per scheme and cached.
 */
export function makeStyles<T extends StylesShape>(factory: (t: Theme) => T & StylesShape) {
  const cache: Partial<Record<Scheme, T>> = {};
  return function useStyles(): T {
    const theme = useTheme();
    return useMemo(() => (cache[theme.scheme] ??= StyleSheet.create(factory(theme)) as T), [theme]);
  };
}
