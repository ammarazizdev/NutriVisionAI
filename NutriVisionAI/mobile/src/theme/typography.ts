import type {TextStyle} from 'react-native';

/**
 * Plus Jakarta Sans static files live in android/app/src/main/assets/fonts
 * (and are registered for iOS via react-native.config.js). On Android each
 * weight is a separate family name, so weights are selected by family.
 */
export const fonts = {
  regular: 'PlusJakartaSans-Regular',
  medium: 'PlusJakartaSans-Medium',
  semibold: 'PlusJakartaSans-SemiBold',
  bold: 'PlusJakartaSans-Bold',
  extrabold: 'PlusJakartaSans-ExtraBold',
} as const;

const t = (
  fontFamily: string,
  fontSize: number,
  lineHeight: number,
  letterSpacing = 0,
): TextStyle => ({fontFamily, fontSize, lineHeight, letterSpacing});

export const typography = {
  display: t(fonts.extrabold, 34, 40, -0.8),
  h1: t(fonts.bold, 28, 34, -0.6),
  h2: t(fonts.bold, 22, 28, -0.4),
  h3: t(fonts.bold, 18, 24, -0.2),
  title: t(fonts.semibold, 16, 22, -0.1),
  body: t(fonts.regular, 15, 22),
  bodyMedium: t(fonts.medium, 15, 22),
  bodyStrong: t(fonts.semibold, 15, 22),
  label: t(fonts.medium, 13, 18),
  caption: t(fonts.regular, 12, 16),
  badge: t(fonts.medium, 11, 14, 0.1),
  metric: t(fonts.extrabold, 36, 40, -1),
  metricSm: t(fonts.bold, 20, 24, -0.4),
} as const;

export type TypographyVariant = keyof typeof typography;
