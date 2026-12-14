import React, {useRef, type ComponentRef} from 'react';
import {Pressable, StyleSheet, TextInput, View} from 'react-native';
import {Text} from '../../../components/ui/Text';
import {colors, fonts, radii, spacing} from '../../../theme';

interface Props {
  value: string;
  onChange: (v: string) => void;
  length?: number;
  error?: string;
  autoFocus?: boolean;
  testID?: string;
}

/**
 * Six boxes backed by one hidden TextInput, so paste and SMS/email autofill
 * (`oneTimeCode`) work naturally.
 */
export function OtpInput({value, onChange, length = 6, error, autoFocus, testID}: Props) {
  const ref = useRef<ComponentRef<typeof TextInput>>(null);
  const digits = value.split('');
  return (
    <View style={styles.root}>
      <Pressable
        onPress={() => ref.current?.focus()}
        style={styles.row}
        accessibilityLabel={`Verification code, ${value.length} of ${length} digits entered`}>
        {Array.from({length}, (_, i) => {
          const active = i === Math.min(value.length, length - 1);
          return (
            <View
              key={i}
              style={[
                styles.box,
                digits[i] ? styles.boxFilled : null,
                active ? styles.boxActive : null,
                error ? styles.boxError : null,
              ]}>
              <Text style={styles.digit} color={colors.textOnBrand}>
                {digits[i] ?? ''}
              </Text>
            </View>
          );
        })}
      </Pressable>
      <TextInput
        ref={ref}
        testID={testID}
        value={value}
        onChangeText={t => onChange(t.replace(/\D/g, '').slice(0, length))}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="one-time-code"
        maxLength={length}
        autoFocus={autoFocus}
        style={styles.hidden}
        caretHidden
      />
      {error ? (
        <Text variant="caption" color={colors.palette.red100} align="center">
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {gap: spacing.sm},
  row: {flexDirection: 'row', justifyContent: 'space-between', gap: spacing.sm},
  box: {
    flex: 1,
    aspectRatio: 0.82,
    maxHeight: 64,
    borderRadius: radii.md,
    borderWidth: 1.25,
    borderColor: colors.brandBorder,
    backgroundColor: colors.brandElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxFilled: {borderColor: 'rgba(185,243,107,0.45)'},
  boxActive: {borderColor: colors.accent},
  boxError: {borderColor: colors.danger},
  digit: {fontFamily: fonts.bold, fontSize: 24, lineHeight: 30},
  hidden: {position: 'absolute', opacity: 0, width: 1, height: 1},
});
