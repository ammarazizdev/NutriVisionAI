import React from 'react';
import {StyleSheet, type StyleProp, type ViewStyle} from 'react-native';
import {colors, layout} from '../../theme';
import {Icon, type IconName} from '../icons/Icon';
import {ScalePressable} from './Pressable';

export interface IconButtonProps {
  icon: IconName;
  onPress?: () => void;
  accessibilityLabel: string;
  variant?: 'plain' | 'surface' | 'glass' | 'brand';
  size?: number;
  iconColor?: string;
  style?: StyleProp<ViewStyle>;
}

const bg = {
  plain: 'transparent',
  surface: colors.surface,
  glass: 'rgba(255,255,255,0.18)',
  brand: colors.brandElevated,
} as const;

export function IconButton({
  icon,
  onPress,
  accessibilityLabel,
  variant = 'plain',
  size = 40,
  iconColor,
  style,
}: IconButtonProps) {
  const fg =
    iconColor ??
    (variant === 'glass' || variant === 'brand' ? colors.textOnBrand : colors.text);
  return (
    <ScalePressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      hitSlop={layout.hitSlop}
      onPress={onPress}
      pressedScale={0.9}
      style={[
        styles.base,
        {width: size, height: size, borderRadius: size / 2, backgroundColor: bg[variant]},
        style,
      ]}>
      <Icon name={icon} size={size * 0.5} color={fg} strokeWidth={2} />
    </ScalePressable>
  );
}

const styles = StyleSheet.create({
  base: {alignItems: 'center', justifyContent: 'center'},
});
