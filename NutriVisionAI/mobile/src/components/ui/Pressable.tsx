import React, {useCallback} from 'react';
import {Pressable, StyleSheet, type PressableProps, type StyleProp, type ViewStyle} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import {motion} from '../../theme';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export interface ScalePressableProps extends Omit<PressableProps, 'style'> {
  style?: StyleProp<ViewStyle>;
  /** Scale reached while pressed. */
  pressedScale?: number;
  /** Fade when disabled (default true). Turn off for display-only usage. */
  dimWhenDisabled?: boolean;
}

/** Pressable with a subtle spring scale micro-interaction. */
export function ScalePressable({
  style,
  pressedScale = 0.97,
  onPressIn,
  onPressOut,
  disabled,
  dimWhenDisabled = true,
  ...rest
}: ScalePressableProps) {
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{scale: scale.value}],
  }));

  const handleIn = useCallback<NonNullable<PressableProps['onPressIn']>>(
    e => {
      scale.value = withSpring(pressedScale, motion.spring);
      onPressIn?.(e);
    },
    [onPressIn, pressedScale, scale],
  );
  const handleOut = useCallback<NonNullable<PressableProps['onPressOut']>>(
    e => {
      scale.value = withSpring(1, motion.spring);
      onPressOut?.(e);
    },
    [onPressOut, scale],
  );

  return (
    <AnimatedPressable
      {...rest}
      disabled={disabled}
      onPressIn={handleIn}
      onPressOut={handleOut}
      style={[style, animatedStyle, disabled && dimWhenDisabled && styles.dimmed]}
    />
  );
}

const styles = StyleSheet.create({dimmed: {opacity: 0.5}});
