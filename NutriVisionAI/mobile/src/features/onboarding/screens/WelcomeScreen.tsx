import React from 'react';
import {StatusBar, StyleSheet, View} from 'react-native';
import Animated, {FadeInDown, FadeInUp} from 'react-native-reanimated';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {Logo, Sparkle} from '../../../components/brand/Logo';
import {Button} from '../../../components/ui/Button';
import {ProgressRing} from '../../../components/ui/ProgressRing';
import {Text} from '../../../components/ui/Text';
import type {RootScreenProps} from '../../../navigation/types';
import {useAppStore} from '../../../stores/appStore';
import {colors, radii, shadows, spacing} from '../../../theme';

const chips = [
  {label: 'Protein', style: {top: 18, left: 0}},
  {label: 'Fats', style: {top: 118, right: -6}},
  {label: 'Carbs', style: {bottom: 14, left: 18}},
] as const;

export function WelcomeScreen({navigation}: RootScreenProps<'Welcome'>) {
  const insets = useSafeAreaInsets();
  const markWelcomeSeen = useAppStore(s => s.markWelcomeSeen);

  // The welcome flag is set when leaving, so Back from Register/Login still works;
  // next launch starts on Login.
  const start = () => {
    navigation.navigate('Register');
    markWelcomeSeen();
  };
  const login = () => {
    navigation.navigate('Login');
    markWelcomeSeen();
  };

  return (
    <View style={[styles.root, {paddingTop: insets.top + spacing.lg, paddingBottom: insets.bottom + spacing.xl}]}>
      <StatusBar barStyle="light-content" />
      <Animated.View entering={FadeInDown.duration(500)} style={styles.header}>
        <Logo tone="light" />
      </Animated.View>

      {/* Hero: illustrative gauge with floating macro labels (decorative, not data). */}
      <Animated.View
        entering={FadeInUp.delay(150).duration(600)}
        style={styles.hero}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants">
        <View style={styles.heroBox}>
        <View style={styles.heroCircle}>
          <ProgressRing
            progress={0.68}
            size={220}
            strokeWidth={16}
            color={colors.accent}
            trackColor={colors.brandBorder}>
            <Sparkle size={44} color={colors.accent} />
          </ProgressRing>
        </View>
        {chips.map((c, i) => (
          <Animated.View
            key={c.label}
            entering={FadeInUp.delay(450 + i * 120).springify()}
            style={[styles.chip, shadows.md, c.style]}>
            <Text variant="title">{c.label}</Text>
          </Animated.View>
        ))}
        </View>
      </Animated.View>

      <Animated.View entering={FadeInUp.delay(300).duration(600)} style={styles.copy}>
        <Text variant="display" color={colors.accent}>
          Scan your meal.{'\n'}
          <Text variant="display" color={colors.textOnBrand}>
            AI calculates.{'\n'}Stay on track.
          </Text>
        </Text>
        <Text variant="body" color={colors.textOnBrandMuted}>
          Point your camera at any meal and get calories, protein, carbs and fats in
          seconds — then fine-tune the result yourself.
        </Text>
      </Animated.View>

      <Animated.View entering={FadeInUp.delay(450).duration(600)} style={styles.actions}>
        <Button title="Get started" onPress={start} testID="welcome-start" />
        <Button title="I already have an account" variant="link" onPress={login} testID="welcome-login" />
        <Text variant="caption" color={colors.textOnBrandMuted} align="center">
          Nutrition values from photos are AI estimates, not exact measurements.
        </Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.brand,
    paddingHorizontal: spacing.xxl,
  },
  header: {alignItems: 'flex-start'},
  hero: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 260,
  },
  heroBox: {
    width: 300,
    height: 300,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroCircle: {
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: colors.brandElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chip: {
    position: 'absolute',
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radii.pill,
  },
  copy: {gap: spacing.md, marginBottom: spacing.xxl},
  actions: {gap: spacing.md},
});
