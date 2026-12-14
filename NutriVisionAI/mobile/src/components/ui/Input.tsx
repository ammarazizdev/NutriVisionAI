import React, {forwardRef, useState, type ComponentRef} from 'react';
import {
  Pressable,
  StyleSheet,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';
import {colors, fonts, radii, spacing} from '../../theme';
import {Icon, type IconName} from '../icons/Icon';
import {Text} from './Text';

export interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  hint?: string;
  leftIcon?: IconName;
  /** Renders a show/hide toggle and starts hidden. */
  password?: boolean;
  tone?: 'light' | 'brand';
}

export const Input = forwardRef<ComponentRef<typeof TextInput>, InputProps>(function Input(
  {label, error, hint, leftIcon, password, tone = 'light', style, onFocus, onBlur, ...rest},
  ref,
) {
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(!!password);
  const onBrand = tone === 'brand';

  const borderColor = error
    ? colors.danger
    : focused
      ? onBrand
        ? colors.accent
        : colors.text
      : onBrand
        ? colors.brandBorder
        : colors.border;

  const fg = onBrand ? colors.textOnBrand : colors.text;
  const muted = onBrand ? colors.textOnBrandMuted : colors.textSecondary;

  return (
    <View style={styles.root}>
      {label ? (
        <Text variant="label" color={muted}>
          {label}
        </Text>
      ) : null}
      <View
        style={[
          styles.field,
          {
            borderColor,
            backgroundColor: onBrand ? colors.brandElevated : colors.surface,
          },
        ]}>
        {leftIcon ? <Icon name={leftIcon} size={20} color={muted} /> : null}
        <TextInput
          ref={ref}
          placeholderTextColor={onBrand ? 'rgba(255,255,255,0.4)' : colors.textTertiary}
          selectionColor={onBrand ? colors.accent : colors.text}
          secureTextEntry={hidden}
          accessibilityLabel={label}
          onFocus={e => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={e => {
            setFocused(false);
            onBlur?.(e);
          }}
          style={[styles.input, {color: fg}, style]}
          {...rest}
        />
        {password ? (
          <Pressable
            onPress={() => setHidden(h => !h)}
            accessibilityRole="button"
            accessibilityLabel={hidden ? 'Show password' : 'Hide password'}
            hitSlop={10}>
            <Icon name={hidden ? 'eye' : 'eyeOff'} size={20} color={muted} />
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <Text variant="caption" color={colors.danger}>
          {error}
        </Text>
      ) : hint ? (
        <Text variant="caption" color={muted}>
          {hint}
        </Text>
      ) : null}
    </View>
  );
});

const styles = StyleSheet.create({
  root: {gap: spacing.xs + 2},
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    height: 56,
    borderRadius: radii.lg,
    borderWidth: 1.25,
    paddingHorizontal: spacing.lg,
  },
  input: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: 15,
    paddingVertical: 0,
  },
});
