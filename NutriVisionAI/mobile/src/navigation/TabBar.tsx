import React from 'react';
import {Pressable, StyleSheet, View} from 'react-native';
import type {BottomTabBarProps} from '@react-navigation/bottom-tabs';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {Icon, type IconName} from '../components/icons/Icon';
import {ScalePressable} from '../components/ui/Pressable';
import {Text} from '../components/ui/Text';
import {colors, radii, shadows, spacing} from '../theme';
import type {MainTabParamList} from './types';

const meta: Record<keyof MainTabParamList, {icon: IconName; label: string}> = {
  Home: {icon: 'home', label: 'Home'},
  History: {icon: 'history', label: 'History'},
  ScanTab: {icon: 'scan', label: 'Scan'},
  Assistant: {icon: 'chat', label: 'Coach'},
  Profile: {icon: 'user', label: 'Profile'},
};

/** Floating white bar with a raised lime scan button in the centre. */
export function TabBar({state, navigation}: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  return (
    <View
      style={[styles.wrap, {paddingBottom: Math.max(insets.bottom, spacing.md)}]}
      pointerEvents="box-none">
      <View style={styles.bar}>
        {state.routes.map((route, index) => {
          const name = route.name as keyof MainTabParamList;
          const focused = state.index === index;

          if (name === 'ScanTab') {
            return (
              <View key={route.key} style={styles.item}>
                <ScalePressable
                  testID="scan-button"
                  accessibilityRole="button"
                  accessibilityLabel="Scan food"
                  pressedScale={0.92}
                  onPress={() => navigation.getParent()?.navigate('Scanner')}
                  style={[styles.scan, shadows.md]}>
                  <Icon name="scan" size={28} color={colors.textOnAccent} strokeWidth={2} />
                </ScalePressable>
              </View>
            );
          }

          const color = focused ? colors.text : colors.textTertiary;
          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityState={{selected: focused}}
              accessibilityLabel={meta[name].label}
              onPress={() => {
                const event = navigation.emit({
                  type: 'tabPress',
                  target: route.key,
                  canPreventDefault: true,
                });
                if (!focused && !event.defaultPrevented) {
                  navigation.navigate(route.name);
                }
              }}
              style={styles.item}>
              <Icon name={meta[name].icon} size={22} color={color} strokeWidth={focused ? 2.2 : 1.75} />
              <Text variant="badge" color={color}>
                {meta[name].label}
              </Text>
              <View style={[styles.indicator, focused && styles.indicatorOn]} />
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: spacing.lg,
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 68,
    borderRadius: radii.xxl,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.sm,
    ...shadows.md,
  },
  item: {flex: 1, alignItems: 'center', justifyContent: 'center', gap: 3},
  scan: {
    width: 64,
    height: 64,
    borderRadius: 32,
    marginTop: -34,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 5,
    borderColor: colors.background,
  },
  indicator: {width: 4, height: 4, borderRadius: 2, marginTop: 1},
  indicatorOn: {backgroundColor: colors.accent},
});
