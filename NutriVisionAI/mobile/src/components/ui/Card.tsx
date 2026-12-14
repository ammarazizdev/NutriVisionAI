import React from 'react';
import {StyleSheet, View, type ViewProps} from 'react-native';
import {colors, radii, shadows, spacing} from '../../theme';

export interface CardProps extends ViewProps {
  variant?: 'elevated' | 'outlined' | 'brand' | 'flat';
  padding?: keyof typeof spacing;
  radius?: keyof typeof radii;
}

export function Card({
  variant = 'elevated',
  padding = 'lg',
  radius = 'xl',
  style,
  ...rest
}: CardProps) {
  return (
    <View
      style={[
        styles.base,
        {padding: spacing[padding], borderRadius: radii[radius]},
        variant === 'elevated' && shadows.sm,
        variant === 'outlined' && styles.outlined,
        variant === 'brand' && styles.brand,
        variant === 'flat' && styles.flat,
        style,
      ]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  base: {backgroundColor: colors.surface},
  outlined: {borderWidth: 1, borderColor: colors.border},
  brand: {
    backgroundColor: colors.brandElevated,
    borderWidth: 1,
    borderColor: colors.brandBorder,
  },
  flat: {backgroundColor: colors.surfaceMuted},
});
