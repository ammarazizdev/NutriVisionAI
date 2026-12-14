import React, {useEffect} from 'react';
import {StyleSheet, View} from 'react-native';
import Animated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import {LogoMark, Logo} from '../../components/brand/Logo';
import {Text} from '../../components/ui/Text';
import {colors, spacing} from '../../theme';

export const SPLASH_TAGLINE = 'Scan. Analyze. Eat Smarter.';

/**
 * Animated brand splash rendered over the app while persisted state hydrates.
 * Calls `onFinish` once the intro has played AND `ready` is true.
 */
export function SplashScreen({ready, onFinish}: {ready: boolean; onFinish: () => void}) {
  const markScale = useSharedValue(0.6);
  const markOpacity = useSharedValue(0);
  const textY = useSharedValue(14);
  const textOpacity = useSharedValue(0);
  const introDone = useSharedValue(0);
  const rootOpacity = useSharedValue(1);

  useEffect(() => {
    markOpacity.value = withTiming(1, {duration: 380});
    markScale.value = withSpring(1, {damping: 12, stiffness: 140});
    textOpacity.value = withDelay(280, withTiming(1, {duration: 420}));
    textY.value = withDelay(
      280,
      withTiming(0, {duration: 480, easing: Easing.out(Easing.cubic)}),
    );
    introDone.value = withDelay(1300, withTiming(1, {duration: 1}));
  }, [introDone, markOpacity, markScale, textOpacity, textY]);

  useEffect(() => {
    if (!ready) return;
    // Wait for the intro if it is still playing, then fade out.
    const remaining = introDone.value === 1 ? 0 : 1300;
    rootOpacity.value = withDelay(
      remaining,
      withSequence(
        withTiming(1, {duration: 1}),
        withTiming(0, {duration: 320}, finished => {
          if (finished) runOnJS(onFinish)();
        }),
      ),
    );
  }, [ready, introDone, rootOpacity, onFinish]);

  const markStyle = useAnimatedStyle(() => ({
    opacity: markOpacity.value,
    transform: [{scale: markScale.value}],
  }));
  const textStyle = useAnimatedStyle(() => ({
    opacity: textOpacity.value,
    transform: [{translateY: textY.value}],
  }));
  const rootStyle = useAnimatedStyle(() => ({opacity: rootOpacity.value}));

  return (
    <Animated.View style={[StyleSheet.absoluteFill, styles.root, rootStyle]}>
      <View style={styles.glow} />
      <Animated.View style={markStyle}>
        <LogoMark size={88} />
      </Animated.View>
      <Animated.View style={[styles.text, textStyle]}>
        <Logo tone="light" size="lg" />
        <Text variant="bodyMedium" color={colors.textOnBrandMuted} align="center">
          {SPLASH_TAGLINE}
        </Text>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: {
    backgroundColor: colors.brand,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xxl,
    zIndex: 100,
  },
  glow: {
    position: 'absolute',
    width: 320,
    height: 320,
    borderRadius: 160,
    backgroundColor: colors.palette.forest800,
    opacity: 0.8,
  },
  text: {alignItems: 'center', gap: spacing.sm},
});
