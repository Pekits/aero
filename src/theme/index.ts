import { Platform } from 'react-native';

export type Scheme = 'light' | 'dark';

/**
 * "Aire y calma" — light: dawn sky. Dark: "noche serena", a deep warm night blue
 * (never pure black) with softened accents so nothing glares at night.
 */
const light = {
  bg: '#F3F6FB',
  bgDeep: '#E7EEF8',
  surface: '#FFFFFF',
  surfaceSoft: 'rgba(255,255,255,0.72)',
  surfaceGlass: 'rgba(255,255,255,0.82)',
  hairline: 'rgba(30,45,75,0.08)',
  hairlineStrong: 'rgba(30,45,75,0.14)',

  ink: '#18223A',
  inkSoft: '#4E5B76',
  inkFaint: '#8C97AE',
  inkGhost: '#B9C2D3',
  onAccent: '#FFFFFF',

  sky: '#3F6BD8',
  skyDeep: '#2C4FB0',
  skySoft: '#E3ECFD',
  skyMist: '#F0F5FF',

  dawn: '#EE7C5C',
  dawnDeep: '#D9603F',
  dawnSoft: '#FDEDE6',

  sage: '#3E9F7E',
  sageSoft: '#E2F3EC',
  lilac: '#8A7CE8',
  lilacSoft: '#EEEBFD',
  amber: '#D99A2B',
  amberSoft: '#FBF1DC',
  rose: '#D35D74',
  roseSoft: '#FBE7EB',

  cloud: '#FFFFFF',
  cloudTint: '#C9DBFA',
  cloudDawn: '#FFD9C7',
  scrim: 'rgba(20,28,48,0.38)',
  shadow: '#1F3463',
};

export type Palette = { [K in keyof typeof light]: string };

const dark: Palette = {
  bg: '#0E1426',
  bgDeep: '#0A0F1D',
  surface: '#172038',
  surfaceSoft: 'rgba(23,32,56,0.72)',
  surfaceGlass: 'rgba(22,30,52,0.84)',
  hairline: 'rgba(200,215,255,0.08)',
  hairlineStrong: 'rgba(200,215,255,0.14)',

  ink: '#E9EFFB',
  inkSoft: '#A9B5CE',
  inkFaint: '#7783A0',
  inkGhost: '#4A5675',
  onAccent: '#FFFFFF',

  sky: '#86A6F6',
  skyDeep: '#A9C0FA',
  skySoft: 'rgba(134,166,246,0.16)',
  skyMist: 'rgba(134,166,246,0.08)',

  dawn: '#F2906F',
  dawnDeep: '#F6A88C',
  dawnSoft: 'rgba(242,144,111,0.15)',

  sage: '#62C9A3',
  sageSoft: 'rgba(98,201,163,0.15)',
  lilac: '#AFA4F7',
  lilacSoft: 'rgba(175,164,247,0.15)',
  amber: '#E8B65A',
  amberSoft: 'rgba(232,182,90,0.15)',
  rose: '#EE8299',
  roseSoft: 'rgba(238,130,153,0.15)',

  cloud: '#3B4F8C',
  cloudTint: '#2B3A6B',
  cloudDawn: '#4A3550',
  scrim: 'rgba(3,6,14,0.62)',
  shadow: '#000000',
};

export const palettes: Record<Scheme, Palette> = { light, dark };

const gradientSets = {
  light: {
    sky: ['#DCE8FB', '#EEF3FB', '#F7F3EE'],
    dawnSky: ['#E4ECFB', '#F4EEF0', '#FBEEE6'],
    primary: ['#5482EA', '#3F6BD8'],
    dawn: ['#F39270', '#E86E55'],
    sage: ['#5BB896', '#3E9F7E'],
    lesson: ['#5E86EC', '#4166CF', '#3A55B4'],
  },
  dark: {
    sky: ['#121B33', '#0F1629', '#131426'],
    dawnSky: ['#151C33', '#1B1830', '#251B2C'],
    primary: ['#6E93F0', '#4F77E0'],
    dawn: ['#F0906F', '#DE6A50'],
    sage: ['#4FB48F', '#38967A'],
    lesson: ['#2D4288', '#273A78', '#212F63'],
  },
} as const;

export type Gradient = readonly [string, string, ...string[]];
export type Gradients = { [K in keyof (typeof gradientSets)['light']]: Gradient };
export const gradientsFor = (s: Scheme): Gradients => gradientSets[s] as unknown as Gradients;

/** The SOS screen always uses its own calm night palette, whatever the app theme. */
export const SOS_GRADIENT: Gradient = ['#1E2A4A', '#33406A', '#5B5C87'];
export const SOS_INK = '#18223A';

export const spacing = { xxs: 4, xs: 8, sm: 12, md: 16, lg: 20, xl: 24, xxl: 32, xxxl: 44 } as const;
export const radius = { sm: 12, md: 18, lg: 24, xl: 32, pill: 999 } as const;

// On web the family string goes straight into CSS, so it can carry a fallback stack
// in case a font file can't load. Native needs the bare registered name.
const serif = (f: string) => (Platform.OS === 'web' ? `${f}, "Iowan Old Style", Georgia, serif` : f);
const sans = (f: string) => (Platform.OS === 'web' ? `${f}, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif` : f);

export const fonts = {
  display: serif('Fraunces_500Medium'),
  displayItalic: serif('Fraunces_400Regular_Italic'),
  displaySemi: serif('Fraunces_600SemiBold'),
  body: sans('Manrope_400Regular'),
  bodyMedium: sans('Manrope_500Medium'),
  bodySemi: sans('Manrope_600SemiBold'),
  bodyBold: sans('Manrope_700Bold'),
};

export function typeFor(c: Palette) {
  return {
    hero: { fontFamily: fonts.display, fontSize: 34, lineHeight: 40, letterSpacing: -0.6, color: c.ink },
    title: { fontFamily: fonts.display, fontSize: 28, lineHeight: 34, letterSpacing: -0.4, color: c.ink },
    h2: { fontFamily: fonts.displaySemi, fontSize: 20, lineHeight: 26, letterSpacing: -0.2, color: c.ink },
    h3: { fontFamily: fonts.bodyBold, fontSize: 16, lineHeight: 22, color: c.ink },
    body: { fontFamily: fonts.body, fontSize: 15.5, lineHeight: 23, color: c.inkSoft },
    bodyStrong: { fontFamily: fonts.bodySemi, fontSize: 15.5, lineHeight: 23, color: c.ink },
    reading: { fontFamily: fonts.body, fontSize: 16.5, lineHeight: 27, color: c.ink },
    small: { fontFamily: fonts.bodyMedium, fontSize: 13, lineHeight: 18, color: c.inkFaint },
    overline: {
      fontFamily: fonts.bodyBold,
      fontSize: 11.5,
      lineHeight: 16,
      letterSpacing: 1.4,
      textTransform: 'uppercase' as const,
      color: c.inkFaint,
    },
    quote: { fontFamily: fonts.displayItalic, fontSize: 19, lineHeight: 28, color: c.ink },
  };
}
export type TypeScale = ReturnType<typeof typeFor>;

/** Soft, diffuse elevation. Web uses boxShadow, native uses shadow props/elevation. */
export function shadowFor(s: Scheme) {
  return (level: 1 | 2 | 3 = 1): object => {
    const y = [0, 6, 12, 20][level];
    const blur = [0, 18, 30, 44][level];
    const opacity = s === 'dark' ? [0, 0.28, 0.36, 0.45][level] : [0, 0.06, 0.09, 0.14][level];
    const color = s === 'dark' ? '0, 0, 0' : '31, 52, 99';
    if (Platform.OS === 'web') return { boxShadow: `0px ${y}px ${blur}px rgba(${color}, ${opacity})` };
    return {
      shadowColor: palettes[s].shadow,
      shadowOffset: { width: 0, height: y },
      shadowOpacity: opacity,
      shadowRadius: blur / 2,
      elevation: level * 2,
    };
  };
}

export const MAX_WIDTH = 520;

