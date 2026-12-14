import React, {memo} from 'react';
import {StyleSheet, View} from 'react-native';
import Svg, {Path} from 'react-native-svg';
import {colors, spacing} from '../../theme';
import {Text} from '../ui/Text';

/** Four-point sparkle with a small companion star — the "AI" mark. */
export const Sparkle = memo(function Sparkle({
  size = 20,
  color = colors.text,
}: {
  size?: number;
  color?: string;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d="M10 3c.5 4.2 2.3 6 6.5 6.5-4.2.5-6 2.3-6.5 6.5-.5-4.2-2.3-6-6.5-6.5C7.7 9 9.5 7.2 10 3Z"
        fill={color}
      />
      <Path
        d="M18 14c.25 2 1.1 2.85 3.1 3.1-2 .25-2.85 1.1-3.1 3.1-.25-2-1.1-2.85-3.1-3.1 2-.25 2.85-1.1 3.1-3.1Z"
        fill={color}
      />
    </Svg>
  );
});

/** Rounded-square app mark: lime sparkle in a forest tile. */
export const LogoMark = memo(function LogoMark({size = 72}: {size?: number}) {
  return (
    <View
      style={[
        styles.mark,
        {width: size, height: size, borderRadius: size * 0.3},
      ]}>
      <Sparkle size={size * 0.56} color={colors.accent} />
    </View>
  );
});

type LogoTone = 'dark' | 'light';

/** Wordmark used in headers: ✦ NutriVision AI */
export const Logo = memo(function Logo({
  tone = 'dark',
  size = 'md',
}: {
  tone?: LogoTone;
  size?: 'md' | 'lg';
}) {
  const fg = tone === 'dark' ? colors.text : colors.textOnBrand;
  const accent = tone === 'dark' ? colors.text : colors.accent;
  const lg = size === 'lg';
  return (
    <View style={styles.row}>
      <Sparkle size={lg ? 28 : 20} color={accent} />
      <Text
        variant={lg ? 'h1' : 'h3'}
        color={fg}
        style={styles.word}
        accessibilityRole="header">
        NutriVision
        <Text variant={lg ? 'h1' : 'h3'} color={accent}>
          {' '}
          AI
        </Text>
      </Text>
    </View>
  );
});

const styles = StyleSheet.create({
  mark: {
    backgroundColor: colors.brandElevated,
    borderWidth: 1,
    borderColor: colors.brandBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: {flexDirection: 'row', alignItems: 'center', gap: spacing.xs},
  word: {marginLeft: spacing.xxs},
});
