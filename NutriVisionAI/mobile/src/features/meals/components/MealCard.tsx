import React, {memo} from 'react';
import {Image, StyleSheet, View} from 'react-native';
import {Badge} from '../../../components/ui/Badge';
import {Card} from '../../../components/ui/Card';
import {Icon} from '../../../components/icons/Icon';
import {ScalePressable} from '../../../components/ui/Pressable';
import {Text} from '../../../components/ui/Text';
import {colors, radii, spacing} from '../../../theme';

export interface MealCardProps {
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  /** Already-formatted time label, e.g. "12:30 PM". */
  time: string;
  imageUri?: string | null;
  onPress?: () => void;
}

/** "Recently" list row from the reference dashboard. */
export const MealCard = memo(function MealCard({
  name,
  calories,
  protein,
  carbs,
  fats,
  time,
  imageUri,
  onPress,
}: MealCardProps) {
  return (
    <ScalePressable
      onPress={onPress}
      disabled={!onPress}
      dimWhenDisabled={false}
      pressedScale={0.98}
      accessibilityRole="button"
      accessibilityLabel={`${name}, ${Math.round(calories)} calories, ${time}`}>
      <Card padding="md" radius="lg" style={styles.row}>
        {imageUri ? (
          <Image source={{uri: imageUri}} style={styles.thumb} />
        ) : (
          <View style={[styles.thumb, styles.thumbEmpty]}>
            <Icon name="camera" size={22} color={colors.textTertiary} />
          </View>
        )}
        <View style={styles.body}>
          <View style={styles.titleRow}>
            <Text variant="label" numberOfLines={2} style={styles.name}>
              {name}
            </Text>
            <Text variant="caption" color={colors.textSecondary}>
              {time}
            </Text>
          </View>
          <Text variant="h3">{Math.round(calories)} Calories</Text>
          <View style={styles.badges}>
            <Badge tone="protein" label={`${Math.round(protein)}g Protein`} />
            <Badge tone="fats" label={`${Math.round(fats)}g Fats`} />
            <Badge tone="carbs" label={`${Math.round(carbs)}g Carbs`} />
          </View>
        </View>
      </Card>
    </ScalePressable>
  );
});

const styles = StyleSheet.create({
  row: {flexDirection: 'row', gap: spacing.md, alignItems: 'center'},
  thumb: {width: 64, height: 64, borderRadius: radii.md},
  thumbEmpty: {
    backgroundColor: colors.palette.grey100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {flex: 1, gap: spacing.xs},
  titleRow: {flexDirection: 'row', justifyContent: 'space-between', gap: spacing.sm},
  name: {flex: 1},
  badges: {flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs},
});
