import React from 'react';
import {StyleSheet, View, type StyleProp, type ViewStyle} from 'react-native';
import {colors, radii, spacing, type MacroKey} from '../../theme';
import {Text} from './Text';

export interface BadgeProps {
  label: string;
  tone?: MacroKey | 'neutral' | 'accent';
  style?: StyleProp<ViewStyle>;
}

/** Small pill used for macro labels ("Protein", "50g Carbs", "Cal"). */
export function Badge({label, tone = 'neutral', style}: BadgeProps) {
  const {bg, fg} =
    tone === 'neutral'
      ? {bg: colors.palette.grey100, fg: colors.textSecondary}
      : tone === 'accent'
        ? {bg: colors.accent, fg: colors.textOnAccent}
        : colors.macro[tone];
  return (
    <View style={[styles.badge, {backgroundColor: bg}, style]}>
      <Text variant="badge" color={fg} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radii.pill,
    alignSelf: 'flex-start',
  },
});
