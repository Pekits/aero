import { Platform } from 'react-native';

/**
 * "Aire y calma" — a light, airy palette built from dawn skies.
 * Ink tones are slightly blue so text never feels harsh on the mist background.
 */
export const colors = {
  // Surfaces
  bg: '#F3F6FB',
  bgDeep: '#E7EEF8',
  surface: '#FFFFFF',
  surfaceSoft: 'rgba(255,255,255,0.72)',
  hairline: 'rgba(30,45,75,0.08)',
  hairlineStrong: 'rgba(30,45,75,0.14)',

  // Ink
  ink: '#18223A',
  inkSoft: '#4E5B76',
  inkFaint: '#8C97AE',
  inkGhost: '#B9C2D3',

  // Sky (primary)
  sky: '#3F6BD8',
  skyDeep: '#2C4FB0',
  skySoft: '#E3ECFD',
  skyMist: '#F0F5FF',

  // Dawn (warm accent — used for SOS and moments that need warmth)
  dawn: '#EE7C5C',
  dawnDeep: '#D9603F',
  dawnSoft: '#FDEDE6',

  // Calm states
  sage: '#3E9F7E',
  sageSoft: '#E2F3EC',
  lilac: '#8A7CE8',
  lilacSoft: '#EEEBFD',
  amber: '#D99A2B',
  amberSoft: '#FBF1DC',
  rose: '#D35D74',
  roseSoft: '#FBE7EB',
} as const;

/** Gradients used across the app (top → bottom). */
export const gradients = {
  sky: ['#DCE8FB', '#EEF3FB', '#F7F3EE'] as const,
  dawnSky: ['#E4ECFB', '#F4EEF0', '#FBEEE6'] as const,
  sos: ['#1E2A4A', '#33406A', '#5B5C87'] as const,
  primary: ['#5482EA', '#3F6BD8'] as const,
  dawn: ['#F39270', '#E86E55'] as const,
  sage: ['#5BB896', '#3E9F7E'] as const,
};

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

export const type = {
  hero: { fontFamily: fonts.display, fontSize: 34, lineHeight: 40, letterSpacing: -0.6, color: colors.ink },
  title: { fontFamily: fonts.display, fontSize: 28, lineHeight: 34, letterSpacing: -0.4, color: colors.ink },
  h2: { fontFamily: fonts.displaySemi, fontSize: 20, lineHeight: 26, letterSpacing: -0.2, color: colors.ink },
  h3: { fontFamily: fonts.bodyBold, fontSize: 16, lineHeight: 22, color: colors.ink },
  body: { fontFamily: fonts.body, fontSize: 15.5, lineHeight: 23, color: colors.inkSoft },
  bodyStrong: { fontFamily: fonts.bodySemi, fontSize: 15.5, lineHeight: 23, color: colors.ink },
  small: { fontFamily: fonts.bodyMedium, fontSize: 13, lineHeight: 18, color: colors.inkFaint },
  overline: {
    fontFamily: fonts.bodyBold,
    fontSize: 11.5,
    lineHeight: 16,
    letterSpacing: 1.4,
    textTransform: 'uppercase' as const,
    color: colors.inkFaint,
  },
  quote: { fontFamily: fonts.displayItalic, fontSize: 19, lineHeight: 28, color: colors.ink },
} as const;

/** Soft, diffuse elevation. Web uses boxShadow, native uses shadow props/elevation. */
export function shadow(level: 1 | 2 | 3 = 1) {
  const y = [0, 6, 12, 20][level];
  const blur = [0, 18, 30, 44][level];
  const opacity = [0, 0.06, 0.09, 0.14][level];
  if (Platform.OS === 'web') {
    return { boxShadow: `0px ${y}px ${blur}px rgba(31, 52, 99, ${opacity})` } as object;
  }
  return {
    shadowColor: '#1F3463',
    shadowOffset: { width: 0, height: y },
    shadowOpacity: opacity,
    shadowRadius: blur / 2,
    elevation: level * 2,
  };
}

export const MAX_WIDTH = 520;
