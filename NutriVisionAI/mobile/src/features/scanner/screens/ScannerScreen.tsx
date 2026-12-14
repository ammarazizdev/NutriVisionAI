import React from 'react';
import {StatusBar, StyleSheet, View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {IconButton} from '../../../components/ui/IconButton';
import {EmptyState} from '../../../components/ui/Misc';
import type {RootScreenProps} from '../../../navigation/types';
import {colors, spacing} from '../../../theme';

/** Phase 1 shell of the scanner modal. Vision Camera capture arrives in Phase 6. */
export function ScannerScreen({navigation}: RootScreenProps<'Scanner'>) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.root, {paddingTop: insets.top + spacing.sm}]}>
      <StatusBar barStyle="light-content" />
      <IconButton
        icon="back"
        variant="glass"
        accessibilityLabel="Close scanner"
        onPress={() => navigation.goBack()}
        style={styles.back}
      />
      <View style={styles.center}>
        <EmptyState
          tone="brand"
          icon="camera"
          title="Camera scanner — Phase 6"
          message="Full-screen camera, gallery upload, flash and AI food recognition are built in Phase 6."
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {flex: 1, backgroundColor: colors.palette.forest950},
  back: {marginLeft: spacing.lg},
  center: {flex: 1, justifyContent: 'center'},
});
