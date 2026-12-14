import type {BottomTabScreenProps} from '@react-navigation/bottom-tabs';
import type {CompositeScreenProps, NavigatorScreenParams} from '@react-navigation/native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';

export type MainTabParamList = {
  Home: undefined;
  History: undefined;
  ScanTab: undefined; // placeholder — the centre button opens the Scanner modal
  Assistant: undefined;
  Profile: undefined;
};

export type RootStackParamList = {
  // Signed out
  Welcome: undefined;
  Login: {email?: string} | undefined;
  Register: undefined;
  ForgotPassword: {email?: string} | undefined;
  ResetPassword: {email: string};
  // Signed in, email not yet verified
  VerifyEmail: undefined;
  // Signed in
  Main: NavigatorScreenParams<MainTabParamList>;
  Scanner: undefined;
  DesignSystem: undefined;
};

export type RootScreenProps<T extends keyof RootStackParamList> = NativeStackScreenProps<
  RootStackParamList,
  T
>;

export type TabScreenProps<T extends keyof MainTabParamList> = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, T>,
  NativeStackScreenProps<RootStackParamList>
>;

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
