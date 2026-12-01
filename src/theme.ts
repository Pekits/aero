export const colors = {
  bg: '#0B1220',
  card: '#152033',
  cardAlt: '#1C2A42',
  border: '#24344F',
  text: '#F1F5F9',
  muted: '#94A3B8',
  primary: '#38BDF8',
  primaryText: '#04263A',
  success: '#34D399',
  danger: '#F87171',
  sos: '#F97316',
  warning: '#FBBF24',
};

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };

export const radius = { sm: 8, md: 14, lg: 20, pill: 999 };

export const font = {
  title: { fontSize: 26, fontWeight: '700' as const, color: colors.text },
  h2: { fontSize: 18, fontWeight: '700' as const, color: colors.text },
  body: { fontSize: 15, lineHeight: 22, color: colors.text },
  muted: { fontSize: 14, lineHeight: 20, color: colors.muted },
  small: { fontSize: 12, color: colors.muted },
};
