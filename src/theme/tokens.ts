import { TextStyle } from 'react-native';

export const colors = {
  background: '#0C0C0E',
  surface: '#16161A',
  surfaceElevated: '#1F1F26',
  surfaceElevatedMuted: 'rgba(31, 31, 38, 0.72)',
  chartBarMuted: '#2C2C36',
  border: '#2A2A33',
  borderHighlight: '#3D3D4A',
  accent: '#FFB020',
  accentMuted: 'rgba(255, 176, 32, 0.16)',
  accentRowSweep: 'rgba(255, 176, 32, 0.15)',
  accentRowSolid: '#282115',
  accentBorder: 'rgba(255, 176, 32, 0.42)',
  onAccent: '#0C0C0E',
  gold: '#FFB020',
  goldMuted: 'rgba(255, 176, 32, 0.16)',
  goldBorder: 'rgba(255, 176, 32, 0.45)',
  onGold: '#0C0C0E',
  alert: '#FF4D4D',
  alertMuted: 'rgba(255, 77, 77, 0.16)',
  alertBorder: 'rgba(255, 77, 77, 0.45)',
  textPrimary: '#F5F6F8',
  textSecondary: '#C9CBD2',
  textMuted: '#9699A4',
  overlay: 'rgba(8, 8, 10, 0.80)',
  transparent: 'transparent',
} as const;

export const spacing = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  full: 9999,
} as const;

export const layout = {
  screenPadding: 18,
  minTapTarget: 48,
  cardGap: 14,
} as const;

export const fontFamilies = {
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semiBold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
  extraBold: 'PlusJakartaSans_800ExtraBold',
} as const;

export const tabularNums: TextStyle = {
  fontVariant: ['tabular-nums'],
};

export const typography = {
  display: {
    fontFamily: fontFamilies.extraBold,
    fontSize: 30,
    lineHeight: 36,
    letterSpacing: -0.6,
    color: colors.textPrimary,
  } satisfies TextStyle,
  h1: {
    fontFamily: fontFamilies.bold,
    fontSize: 26,
    lineHeight: 32,
    letterSpacing: -0.4,
    color: colors.textPrimary,
  } satisfies TextStyle,
  h2: {
    fontFamily: fontFamilies.bold,
    fontSize: 19,
    lineHeight: 24,
    letterSpacing: -0.2,
    color: colors.textPrimary,
  } satisfies TextStyle,
  h3: {
    fontFamily: fontFamilies.semiBold,
    fontSize: 16,
    lineHeight: 22,
    color: colors.textPrimary,
  } satisfies TextStyle,
  body: {
    fontFamily: fontFamilies.regular,
    fontSize: 15,
    lineHeight: 21,
    color: colors.textPrimary,
  } satisfies TextStyle,
  bodyMedium: {
    fontFamily: fontFamilies.medium,
    fontSize: 15,
    lineHeight: 21,
    color: colors.textPrimary,
  } satisfies TextStyle,
  bodySemiBold: {
    fontFamily: fontFamilies.semiBold,
    fontSize: 15,
    lineHeight: 21,
    color: colors.textPrimary,
  } satisfies TextStyle,
  caption: {
    fontFamily: fontFamilies.medium,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textMuted,
  } satisfies TextStyle,
  label: {
    fontFamily: fontFamilies.bold,
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 0.9,
    textTransform: 'uppercase',
    color: colors.textMuted,
  } satisfies TextStyle,
  metricLarge: {
    fontFamily: fontFamilies.extraBold,
    fontSize: 24,
    lineHeight: 28,
    color: colors.textPrimary,
    ...tabularNums,
  } satisfies TextStyle,
  timer: {
    fontFamily: fontFamilies.bold,
    fontSize: 22,
    lineHeight: 26,
    color: colors.textPrimary,
    ...tabularNums,
  } satisfies TextStyle,
} as const;

export const springConfig = {
  snappy: {
    damping: 20,
    stiffness: 340,
    mass: 0.8,
  },
  bouncy: {
    damping: 14,
    stiffness: 300,
    mass: 0.75,
  },
} as const;
