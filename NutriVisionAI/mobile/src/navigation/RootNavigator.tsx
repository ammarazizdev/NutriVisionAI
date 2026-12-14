import React from 'react';
import {createBottomTabNavigator, type BottomTabBarProps} from '@react-navigation/bottom-tabs';
import {DefaultTheme, NavigationContainer, type Theme} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {ForgotPasswordScreen} from '../features/auth/screens/ForgotPasswordScreen';
import {LoginScreen} from '../features/auth/screens/LoginScreen';
import {RegisterScreen} from '../features/auth/screens/RegisterScreen';
import {ResetPasswordScreen} from '../features/auth/screens/ResetPasswordScreen';
import {VerifyEmailScreen} from '../features/auth/screens/VerifyEmailScreen';
import {makePhasePlaceholder} from '../features/common/PhasePlaceholderScreen';
import {HomeScreen} from '../features/dashboard/screens/HomeScreen';
import {DesignSystemScreen} from '../features/dev/screens/DesignSystemScreen';
import {WelcomeScreen} from '../features/onboarding/screens/WelcomeScreen';
import {ProfileScreen} from '../features/profile/screens/ProfileScreen';
import {ScannerScreen} from '../features/scanner/screens/ScannerScreen';
import {useAuthStore} from '../stores/authStore';
import {colors} from '../theme';
import {TabBar} from './TabBar';
import type {MainTabParamList, RootStackParamList} from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tabs = createBottomTabNavigator<MainTabParamList>();

const navTheme: Theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: colors.background,
    card: colors.surface,
    primary: colors.text,
    text: colors.text,
    border: colors.border,
  },
};

const HistoryScreen = makePhasePlaceholder({
  title: 'History',
  icon: 'history',
  phase: 9,
  description: 'Meal history plus weekly and monthly nutrition analytics.',
});
const AssistantScreen = makePhasePlaceholder({
  title: 'AI Coach',
  icon: 'chat',
  phase: 8,
  description: 'Ask for meal ideas and advice based on your real nutrition data.',
});
const NoopScreen = () => null;
const renderTabBar = (props: BottomTabBarProps) => <TabBar {...props} />;

function MainTabs() {
  return (
    <Tabs.Navigator screenOptions={{headerShown: false}} tabBar={renderTabBar}>
      <Tabs.Screen name="Home" component={HomeScreen} />
      <Tabs.Screen name="History" component={HistoryScreen} />
      <Tabs.Screen name="ScanTab" component={NoopScreen} />
      <Tabs.Screen name="Assistant" component={AssistantScreen} />
      <Tabs.Screen name="Profile" component={ProfileScreen} />
    </Tabs.Navigator>
  );
}

/**
 * Screens are chosen by auth state (React Navigation's auth-flow pattern):
 * signing in/out or verifying swaps the whole stack, so Back can never
 * return to a screen from the other state.
 */
export function RootNavigator({hasSeenWelcome}: {hasSeenWelcome: boolean}) {
  const status = useAuthStore(s => s.status);
  const verified = useAuthStore(s => s.user?.emailVerified ?? false);

  return (
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator
        // Applied whenever the signed-out group mounts (first launch or after logout).
        initialRouteName={hasSeenWelcome ? 'Login' : 'Welcome'}
        screenOptions={{headerShown: false, animation: 'fade_from_bottom'}}>
        {status !== 'signedIn' ? (
          <Stack.Group screenOptions={{animation: 'slide_from_right'}}>
            <Stack.Screen name="Welcome" component={WelcomeScreen} />
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
            <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
            <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} />
          </Stack.Group>
        ) : !verified ? (
          <Stack.Screen name="VerifyEmail" component={VerifyEmailScreen} />
        ) : (
          <>
            <Stack.Screen name="Main" component={MainTabs} />
            <Stack.Screen
              name="Scanner"
              component={ScannerScreen}
              options={{presentation: 'fullScreenModal', animation: 'slide_from_bottom'}}
            />
            <Stack.Screen
              name="DesignSystem"
              component={DesignSystemScreen}
              options={{animation: 'slide_from_right'}}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
