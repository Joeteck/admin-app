export const colors = {
  primary: '#FF6600',
  primaryDark: '#CC5200',
  primaryLight: '#FFE5CC',
  success: '#1FAA59',
  successLight: '#E3F6EA',
  warning: '#F5B301',
  warningLight: '#FEF3D8',
  danger: '#E03131',
  dangerLight: '#FBE3E3',
  info: '#3B7DDB',
  infoLight: '#E4EEFB',

  background: '#FFFFFF',
  surface: '#FAFAFA',
  border: '#E7E7E7',

  textPrimary: '#111111',
  textSecondary: '#6B6B6B',
  textMuted: '#9C9C9C',
  textOnPrimary: '#FFFFFF',
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  full: 999,
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const typography = {
  h1: { fontSize: 28, fontWeight: '700' as const },
  h2: { fontSize: 22, fontWeight: '700' as const },
  h3: { fontSize: 18, fontWeight: '600' as const },
  body: { fontSize: 15, fontWeight: '400' as const },
  bodyBold: { fontSize: 15, fontWeight: '600' as const },
  caption: { fontSize: 13, fontWeight: '400' as const },
  label: { fontSize: 12, fontWeight: '600' as const },
};
