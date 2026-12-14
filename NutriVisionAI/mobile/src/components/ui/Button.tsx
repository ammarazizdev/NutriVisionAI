import React from 'react';
import {ActivityIndicator, StyleSheet, View, type StyleProp, type ViewStyle} from 'react-native';
import {colors, radii, spacing} from '../../theme';
import {Icon, type IconName} from '../icons/Icon';
import {Sparkle} from '../brand/Logo';
import {ScalePressable} from './Pressable';
import {Text} from './Text';

/** `link` is the text-only action for dark brand surfaces (lime on forest). */
export type ButtonVariant = 'primary' | 'dark' | 'outline' | 'ghost' | 'danger' | 'link';
export type ButtonSize = 'md' | 'lg';

export interface ButtonProps {
  title: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: IconName | 'sparkle';
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

const variantStyles: Record<ButtonVariant, {bg: string; fg: string; border?: string}> = {
  primary: {bg: colors.accent, fg: colors.textOnAccent},
  dark: {bg: colors.primaryAction, fg: colors.textOnBrand},
  outline: {bg: colors.surface, fg: colors.text, border: colors.text},
  ghost: {bg: 'transparent', fg: colors.text},
  danger: {bg: colors.dangerSoft, fg: colors.danger},
  link: {bg: 'transparent', fg: colors.accent},
};

export function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'lg',
  icon,
  loading,
  disabled,
  fullWidth = true,
  style,
  testID,
}: ButtonProps) {
  const v = variantStyles[variant];
  const isDisabled = disabled || loading;
  return (
    <ScalePressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{disabled: !!isDisabled, busy: !!loading}}
      onPress={onPress}
      disabled={isDisabled}
      style={[
        styles.base,
        size === 'lg' ? styles.lg : styles.md,
        {backgroundColor: v.bg},
        v.border ? {borderWidth: 1.25, borderColor: v.border} : null,
        fullWidth && styles.full,
        style,
      ]}>
      {loading ? (
        <ActivityIndicator color={v.fg} />
      ) : (
        <View style={styles.content}>
          {icon === 'sparkle' ? (
            <Sparkle size={18} color={v.fg} />
          ) : icon ? (
            <Icon name={icon} size={18} color={v.fg} strokeWidth={2} />
          ) : null}
          <Text variant="bodyStrong" color={v.fg}>
            {title}
          </Text>
        </View>
      )}
    </ScalePressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radii.lg,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  md: {height: 44},
  lg: {height: 56},
  full: {alignSelf: 'stretch'},
  content: {flexDirection: 'row', alignItems: 'center', gap: spacing.sm},
});
