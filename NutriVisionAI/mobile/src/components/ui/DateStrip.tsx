import React, {memo, useMemo} from 'react';
import {Pressable, StyleSheet, View} from 'react-native';
import {colors, spacing} from '../../theme';
import {isSameDay, startOfDay, weekdayLetter, weekOf} from '../../utils/date';
import {Text} from './Text';

export interface DateStripProps {
  selected: Date;
  onSelect: (d: Date) => void;
  /** Days after this are disabled (defaults to today). */
  maxDate?: Date;
}

/** Horizontal Monday–Sunday strip; selected day in a solid green circle. */
export const DateStrip = memo(function DateStrip({selected, onSelect, maxDate}: DateStripProps) {
  const days = useMemo(() => weekOf(selected), [selected]);
  const max = startOfDay(maxDate ?? new Date());
  return (
    <View style={styles.row} accessibilityRole="tablist">
      {days.map(d => {
        const active = isSameDay(d, selected);
        const disabled = d > max;
        return (
          <Pressable
            key={d.toISOString()}
            disabled={disabled}
            onPress={() => onSelect(d)}
            accessibilityRole="tab"
            accessibilityState={{selected: active, disabled}}
            accessibilityLabel={d.toDateString()}
            style={styles.cell}>
            <Text variant="label" color={colors.textSecondary}>
              {weekdayLetter(d)}
            </Text>
            <View style={[styles.dot, active && styles.dotActive]}>
              <Text
                variant="bodyStrong"
                color={
                  active
                    ? colors.textOnBrand
                    : disabled
                      ? colors.textTertiary
                      : colors.text
                }>
                {d.getDate()}
              </Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
});

const styles = StyleSheet.create({
  row: {flexDirection: 'row', justifyContent: 'space-between'},
  cell: {alignItems: 'center', gap: spacing.sm, flex: 1},
  dot: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotActive: {backgroundColor: colors.selected},
});
