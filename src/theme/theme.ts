export const colors = {
  background: '#0F1720',
  surface: '#1A2531',
  surfaceAlt: '#212E3D',
  primary: '#4ADE80',
  primaryDark: '#22C55E',
  secondary: '#38BDF8',
  accent: '#FB923C',
  text: '#F1F5F9',
  textMuted: '#94A3B8',
  border: '#2A3644',
  danger: '#F87171',
  success: '#4ADE80',
  white: '#FFFFFF',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const radius = {
  sm: 8,
  md: 14,
  lg: 20,
  xl: 28,
  full: 999,
};

export const typography = {
  h1: { fontSize: 28, fontWeight: '800' as const },
  h2: { fontSize: 22, fontWeight: '700' as const },
  h3: { fontSize: 18, fontWeight: '700' as const },
  body: { fontSize: 15, fontWeight: '400' as const },
  bodyBold: { fontSize: 15, fontWeight: '600' as const },
  small: { fontSize: 13, fontWeight: '400' as const },
  caption: { fontSize: 12, fontWeight: '500' as const },
};

export const goalColors: Record<string, string> = {
  perte_de_poids: '#FB923C',
  remise_en_forme: '#4ADE80',
  endurance: '#38BDF8',
  renforcement_musculaire: '#A78BFA',
  bien_etre: '#F472B6',
};
