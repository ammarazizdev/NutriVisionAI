import React, {useCallback, useEffect, useState} from 'react';
import {StyleSheet, View} from 'react-native';
import {GestureHandlerRootView} from 'react-native-gesture-handler';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {QueryClientProvider} from '@tanstack/react-query';
import {SplashScreen} from '../features/splash/SplashScreen';
import {RootNavigator} from '../navigation/RootNavigator';
import {queryClient} from '../services/queryClient';
import {useAppStore} from '../stores/appStore';
import {useAuthStore} from '../stores/authStore';
import {colors} from '../theme';

export function App() {
  const hydrated = useAppStore(s => s.hydrated);
  const hasSeenWelcome = useAppStore(s => s.hasSeenWelcome);
  const authStatus = useAuthStore(s => s.status);
  const bootstrap = useAuthStore(s => s.bootstrap);
  const [splashVisible, setSplashVisible] = useState(true);
  const hideSplash = useCallback(() => setSplashVisible(false), []);

  // Restore the session from the keychain while the splash plays.
  useEffect(() => {
    void bootstrap();
  }, [bootstrap]);

  const ready = hydrated && authStatus !== 'booting';

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <View style={styles.root}>
            {ready ? <RootNavigator hasSeenWelcome={hasSeenWelcome} /> : null}
            {splashVisible ? <SplashScreen ready={ready} onFinish={hideSplash} /> : null}
          </View>
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {flex: 1, backgroundColor: colors.brand},
});
