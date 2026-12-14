import React, {memo} from 'react';
import {StyleSheet, View} from 'react-native';
import {Card} from '../../../components/ui/Card';
import {MacroBar} from '../../../components/ui/MacroBar';
import {ProgressRing} from '../../../components/ui/ProgressRing';
import {Text} from '../../../components/ui/Text';
import {colors, spacing} from '../../../theme';

export interface MacroTotals {
  protein: number;
  carbs: number;
  fats: number;
}

export interface CalorieCardProps {
  goalCalories: number;
  consumedCalories: number;
  consumed: MacroTotals;
  targets: MacroTotals;
}

/** Dashboard summary: open-arc calorie ring + three macro bars. */
export const CalorieCard = memo(function CalorieCard({
  goalCalories,
  consumedCalories,
  consumed,
  targets,
}: CalorieCardProps) {
  const remaining = goalCalories - consumedCalories;
  const over = remaining < 0;
  return (
    <Card style={styles.card}>
      <ProgressRing
        size={150}
        strokeWidth={12}
        progress={goalCalories > 0 ? consumedCalories / goalCalories : 0}
        color={over ? colors.danger : colors.text}
        accessibilityLabel={`${Math.abs(Math.round(remaining))} calories ${over ? 'over goal' : 'left'}`}>
        <Text variant="metric">{Math.abs(Math.round(remaining))}</Text>
        <Text variant="caption" color={colors.textSecondary}>
          {over ? 'Calories over' : 'Calories left'}
        </Text>
      </ProgressRing>
      <View style={styles.macros}>
        <MacroBar label="Protein" tone="protein" consumed={consumed.protein} target={targets.protein} />
        <MacroBar label="Fats" tone="fats" consumed={consumed.fats} target={targets.fats} />
        <MacroBar label="Carbs" tone="carbs" consumed={consumed.carbs} target={targets.carbs} />
      </View>
      <View style={styles.footer}>
        <Stat label="Goal" value={goalCalories} />
        <Stat label="Eaten" value={consumedCalories} />
        <Stat label="Remaining" value={Math.max(remaining, 0)} />
      </View>
    </Card>
  );
});

function Stat({label, value}: {label: string; value: number}) {
  return (
    <View style={styles.stat}>
      <Text variant="metricSm">{Math.round(value)}</Text>
      <Text variant="caption" color={colors.textSecondary}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.xl},
  macros: {flex: 1, gap: spacing.md},
  footer: {
    flexBasis: '100%',
    flexDirection: 'row',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    paddingTop: spacing.md,
  },
  stat: {flex: 1, alignItems: 'center'},
});
