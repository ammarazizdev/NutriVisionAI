import type {ViewStyle} from 'react-native';
import {colors} from './colors';
import {fonts, typography} from './typography';

/** 4-pt spacing scale. */
export const spacing = {
  none: 0,
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 48,
} as const;

export const radii = {
  xs: 6,
  sm: 10,
  md: 14,
  lg: 20,
  xl: 24,
  xxl: 32,
  pill: 999,
} as const;

/** Soft, low-contrast elevation; the reference relies mostly on hairlines. */
export const shadows: Record<'none' | 'sm' | 'md' | 'lg', ViewStyle> = {
  none: {},
  sm: {
    shadowColor: '#0E2412',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: {width: 0, height: 2},
    elevation: 2,
  },
  md: {
    shadowColor: '#0E2412',
    shadowOpacity: 0.1,
    shadowRadius: 16,
    shadowOffset: {width: 0, height: 6},
    elevation: 6,
  },
  lg: {
    shadowColor: '#0E2412',
    shadowOpacity: 0.18,
    shadowRadius: 24,
    shadowOffset: {width: 0, height: 12},
    elevation: 12,
  },
};

export const motion = {
  fast: 150,
  normal: 250,
  slow: 400,
  spring: {damping: 18, stiffness: 180, mass: 0.9},
} as const;

export const layout = {
  screenPadding: spacing.xl,
  hitSlop: {top: 10, bottom: 10, left: 10, right: 10},
  tabBarHeight: 72,
} as const;

export const theme = {colors, fonts, typography, spacing, radii, shadows, motion, layout};
export type Theme = typeof theme;

export {colors, fonts, typography};
export type {MacroKey} from './colors';
export type {TypographyVariant} from './typography';
