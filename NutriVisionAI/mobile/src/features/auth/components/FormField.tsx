import React, {forwardRef, type ComponentRef} from 'react';
import {TextInput, View, StyleSheet} from 'react-native';
import {Controller, type Control, type FieldValues, type Path} from 'react-hook-form';
import {Input, type InputProps} from '../../../components/ui/Input';
import {Text} from '../../../components/ui/Text';
import {colors, spacing} from '../../../theme';
import {passwordStrength} from '../schemas';

type Props<T extends FieldValues> = Omit<InputProps, 'value' | 'onChangeText' | 'error'> & {
  control: Control<T>;
  name: Path<T>;
  showStrength?: boolean;
};

/** Input bound to react-hook-form, on the brand surface. */
function FormFieldInner<T extends FieldValues>(
  {control, name, showStrength, ...rest}: Props<T>,
  ref: React.ForwardedRef<ComponentRef<typeof TextInput>>,
) {
  return (
    <Controller
      control={control}
      name={name}
      render={({field, fieldState}) => (
        <View>
          <Input
            ref={ref}
            tone="brand"
            value={field.value ?? ''}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldState.error?.message}
            {...rest}
          />
          {showStrength ? <StrengthMeter value={field.value ?? ''} /> : null}
        </View>
      )}
    />
  );
}

export const FormField = forwardRef(FormFieldInner) as <T extends FieldValues>(
  p: Props<T> & {ref?: React.Ref<ComponentRef<typeof TextInput>>},
) => React.ReactElement;

const LABELS = ['', 'Weak', 'Fair', 'Good', 'Strong'] as const;
const COLORS = ['', colors.danger, colors.warning, colors.palette.lime600, colors.accent];

function StrengthMeter({value}: {value: string}) {
  const score = passwordStrength(value);
  if (!value) return null;
  return (
    <View style={styles.meter} accessibilityLabel={`Password strength: ${LABELS[score]}`}>
      <View style={styles.bars}>
        {[1, 2, 3, 4].map(i => (
          <View key={i} style={[styles.bar, {backgroundColor: i <= score ? COLORS[score] : colors.brandBorder}]} />
        ))}
      </View>
      <Text variant="caption" color={colors.textOnBrandMuted}>
        {LABELS[score]}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  meter: {flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginTop: spacing.sm},
  bars: {flex: 1, flexDirection: 'row', gap: spacing.xs},
  bar: {flex: 1, height: 4, borderRadius: 2},
});
