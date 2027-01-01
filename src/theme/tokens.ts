import { TextStyle } from 'react-native';

export const colors = {
  background: '#0B0E14',
  surface: '#131822',
  surfaceElevated: '#1A2230',
  surfaceElevatedMuted: 'rgba(26, 34, 48, 0.72)',
  chartBarMuted: '#2A3446',
  border: '#232C3B',
  borderHighlight: '#334157',
  accent: '#3B82F6',
  accentMuted: 'rgba(59, 130, 246, 0.16)',
  accentRowSweep: 'rgba(59, 130, 246, 0.14)',
  accentBorder: 'rgba(59, 130, 246, 0.42)',
  onAccent: '#FFFFFF',
  gold: '#F59E0B',
  goldMuted: 'rgba(245, 158, 11, 0.16)',
  goldBorder: 'rgba(245, 158, 11, 0.45)',
  onGold: '#0B0E14',
  alert: '#EF4444',
  alertMuted: 'rgba(239, 68, 68, 0.16)',
  alertBorder: 'rgba(239, 68, 68, 0.45)',
  textPrimary: '#F5F7FA',
  textSecondary: '#C8D1DF',
  textMuted: '#94A3B8',
  overlay: 'rgba(7, 9, 14, 0.80)',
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
