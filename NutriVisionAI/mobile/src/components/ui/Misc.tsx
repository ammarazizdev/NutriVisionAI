import React, {useEffect, type ReactNode} from 'react';
import {Image, StyleSheet, View, type DimensionValue, type StyleProp, type ViewStyle} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import {colors, radii, spacing, type MacroKey} from '../../theme';
import {Icon, type IconName} from '../icons/Icon';
import {Badge} from './Badge';
import {Button} from './Button';
import {Text} from './Text';

/* ───────── Avatar ───────── */

export function Avatar({
  name,
  uri,
  size = 36,
}: {
  name?: string;
  uri?: string | null;
  size?: number;
}) {
  const initials = (name ?? '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(p => p[0]!.toUpperCase())
    .join('');
  const style = {width: size, height: size, borderRadius: size / 2};
  if (uri) {
    return <Image source={{uri}} style={style} accessibilityLabel={name} />;
  }
  return (
    <View style={[styles.avatar, style]} accessibilityLabel={name}>
      {initials ? (
        <Text variant="label" color={colors.textOnAccent}>
          {initials}
        </Text>
      ) : (
        <Icon name="user" size={size * 0.5} color={colors.textOnAccent} />
      )}
    </View>
  );
}

/* ───────── EmptyState ───────── */

export function EmptyState({
  icon = 'info',
  title,
  message,
  actionLabel,
  onAction,
  tone = 'light',
}: {
  icon?: IconName;
  title: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
  tone?: 'light' | 'brand';
}) {
  const onBrand = tone === 'brand';
  return (
    <View style={styles.empty}>
      <View style={[styles.emptyIcon, onBrand && {backgroundColor: colors.brandElevated}]}>
        <Icon name={icon} size={26} color={onBrand ? colors.accent : colors.text} />
      </View>
      <Text variant="h3" align="center" color={onBrand ? colors.textOnBrand : colors.text}>
        {title}
      </Text>
      {message ? (
        <Text
          variant="body"
          align="center"
          color={onBrand ? colors.textOnBrandMuted : colors.textSecondary}>
          {message}
        </Text>
      ) : null}
      {actionLabel && onAction ? (
        <Button
          title={actionLabel}
          onPress={onAction}
          size="md"
          fullWidth={false}
          variant={onBrand ? 'primary' : 'dark'}
          style={{marginTop: spacing.sm}}
        />
      ) : null}
    </View>
  );
}

/* ───────── Skeleton ───────── */

export function Skeleton({
  width = '100%',
  height = 16,
  radius = radii.sm,
  style,
}: {
  width?: DimensionValue;
  height?: DimensionValue;
  radius?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const opacity = useSharedValue(0.55);
  useEffect(() => {
    opacity.value = withRepeat(withTiming(1, {duration: 750}), -1, true);
  }, [opacity]);
  const animated = useAnimatedStyle(() => ({opacity: opacity.value}));
  return (
    <Animated.View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[
        {width, height, borderRadius: radius, backgroundColor: colors.palette.grey200},
        animated,
        style,
      ]}
    />
  );
}

/* ───────── ValueTile (analysis grid) ───────── */

export function ValueTile({
  value,
  badge,
  tone,
  right,
}: {
  value: string;
  badge?: string;
  tone?: MacroKey | 'neutral';
  right?: ReactNode;
}) {
  return (
    <View style={styles.tile}>
      <Text variant="bodyStrong">{value}</Text>
      {right ?? (badge ? <Badge label={badge} tone={tone} style={styles.tileBadge} /> : null)}
    </View>
  );
}

/* ───────── SectionHeader ───────── */

export function SectionHeader({title, action}: {title: string; action?: ReactNode}) {
  return (
    <View style={styles.section}>
      <Text variant="title">{title}</Text>
      {action}
    </View>
  );
}

/* ───────── Divider ───────── */

export function Divider({style}: {style?: StyleProp<ViewStyle>}) {
  return <View style={[styles.divider, style]} />;
}

const styles = StyleSheet.create({
  avatar: {
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  empty: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xxxl,
    paddingHorizontal: spacing.xxl,
  },
  emptyIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.palette.grey100,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  tile: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 52,
    paddingHorizontal: spacing.md,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  tileBadge: {alignSelf: 'center'},
  section: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  divider: {height: StyleSheet.hairlineWidth, backgroundColor: colors.border},
});
