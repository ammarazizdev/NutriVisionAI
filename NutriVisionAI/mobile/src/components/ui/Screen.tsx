import React, {type ReactNode} from 'react';
import {ScrollView, StatusBar, StyleSheet, View, type StyleProp, type ViewStyle} from 'react-native';
import {SafeAreaView, type Edge} from 'react-native-safe-area-context';
import {colors, layout} from '../../theme';

export interface ScreenProps {
  children: ReactNode;
  tone?: 'light' | 'brand' | 'white';
  scroll?: boolean;
  padded?: boolean;
  edges?: Edge[];
  contentStyle?: StyleProp<ViewStyle>;
  /** Extra bottom space, e.g. to clear the floating tab bar. */
  bottomInset?: number;
}

const bg = {light: colors.background, brand: colors.brand, white: colors.surface};

export function Screen({
  children,
  tone = 'light',
  scroll,
  padded = true,
  edges = ['top'],
  contentStyle,
  bottomInset = 0,
}: ScreenProps) {
  const padding = padded ? {paddingHorizontal: layout.screenPadding} : null;
  return (
    <SafeAreaView style={[styles.root, {backgroundColor: bg[tone]}]} edges={edges}>
      <StatusBar barStyle={tone === 'brand' ? 'light-content' : 'dark-content'} />
      {scroll ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[padding, {paddingBottom: bottomInset + 24}, contentStyle]}>
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.root, padding, {paddingBottom: bottomInset}, contentStyle]}>
          {children}
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({root: {flex: 1}});
