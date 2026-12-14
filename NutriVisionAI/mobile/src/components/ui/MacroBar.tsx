import React, {useEffect} from 'react';
import {StyleSheet, View} from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import {colors, radii, spacing, type MacroKey} from '../../theme';
import {Text} from './Text';

export interface MacroBarProps {
  label: string;
  consumed: number;
  target: number;
  unit?: string;
  tone: Exclude<MacroKey, 'calories' | 'score'>;
}

/** Macro row from the dashboard card: label, thin progress bar, "12/129g". */
export function MacroBar({label, consumed, target, unit = 'g', tone}: MacroBarProps) {
  const ratio = target > 0 ? Math.min(consumed / target, 1) : 0;
  const width = useSharedValue(0);

  useEffect(() => {
    width.value = withTiming(ratio, {duration: 800, easing: Easing.out(Easing.cubic)});
  }, [ratio, width]);

  const fillStyle = useAnimatedStyle(() => ({width: `${width.value * 100}%`}));

  return (
    <View
      style={styles.root}
      accessible
      accessibilityLabel={`${label}: ${Math.round(consumed)} of ${Math.round(target)} ${unit}`}>
      <Text variant="label">{label}</Text>
      <View style={styles.track}>
        <Animated.View
          style={[styles.fill, {backgroundColor: colors.macro[tone].bar}, fillStyle]}
        />
      </View>
      <Text variant="caption" color={colors.textSecondary}>
        {Math.round(consumed)}/{Math.round(target)}
        {unit}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {gap: spacing.xs},
  track: {
    height: 4,
    borderRadius: radii.pill,
    backgroundColor: colors.palette.grey100,
    overflow: 'hidden',
  },
  fill: {height: '100%', borderRadius: radii.pill},
});
