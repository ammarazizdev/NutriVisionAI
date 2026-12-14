/**
 * NutriVision AI colour tokens.
 * Derived from the reference image: forest-green brand canvas, lime accent,
 * light-grey app background, white cards, pastel macro badges.
 */
const palette = {
  forest950: '#08170B',
  forest900: '#0E2412',
  forest800: '#13301A',
  forest700: '#1B4224',
  forest600: '#245632',

  lime300: '#D8FAA6',
  lime400: '#C8F68A',
  lime500: '#B9F36B',
  lime600: '#9EDB4A',
  lime700: '#6FA82A',

  green500: '#3DB82E',

  white: '#FFFFFF',
  grey50: '#F7F8F6',
  grey100: '#EEF0ED',
  grey200: '#E3E6E1',
  grey300: '#CDD2CA',
  grey400: '#A3A9A0',
  grey500: '#7D847A',
  grey600: '#5B6158',
  grey800: '#262A24',
  ink: '#111410',
  black: '#000000',

  pink100: '#FBE4F6',
  pink500: '#D45FC4',
  peach100: '#FDE7DE',
  peach500: '#EC7A55',
  mint100: '#E0F5D8',
  mint500: '#3FA845',
  sky100: '#E0F0FB',
  sky500: '#2F92D0',
  amber100: '#FFF2D6',
  amber500: '#D99A0B',
  red100: '#FDE3E1',
  red500: '#D93B30',
} as const;

export const colors = {
  palette,

  // Surfaces
  background: palette.grey100,
  surface: palette.white,
  surfaceMuted: palette.grey50,
  brand: palette.forest900,
  brandElevated: palette.forest800,
  brandBorder: palette.forest700,
  overlay: 'rgba(8, 23, 11, 0.55)',
  scrim: 'rgba(0, 0, 0, 0.35)',

  // Text
  text: palette.ink,
  textSecondary: palette.grey500,
  textTertiary: palette.grey400,
  textOnBrand: palette.white,
  textOnBrandMuted: 'rgba(255,255,255,0.62)',
  textOnAccent: palette.forest950,

  // Accent / actions
  accent: palette.lime500,
  accentPressed: palette.lime600,
  accentSoft: palette.lime300,
  primaryAction: palette.ink, // black buttons on light surfaces (reference FAB)
  selected: palette.green500, // date strip selection

  // Lines
  border: palette.grey200,
  borderStrong: palette.grey300,

  // Feedback
  success: palette.mint500,
  warning: palette.amber500,
  danger: palette.red500,
  dangerSoft: palette.red100,
  info: palette.sky500,

  // Macros (badge background / foreground / bar)
  macro: {
    calories: {bg: palette.ink, fg: palette.white, bar: palette.ink},
    protein: {bg: palette.pink100, fg: palette.pink500, bar: '#EFA6E4'},
    fats: {bg: palette.peach100, fg: palette.peach500, bar: '#F4A285'},
    carbs: {bg: palette.mint100, fg: palette.mint500, bar: '#5CC25A'},
    score: {bg: palette.sky100, fg: palette.sky500, bar: palette.sky500},
  },
} as const;

export type MacroKey = keyof typeof colors.macro;
