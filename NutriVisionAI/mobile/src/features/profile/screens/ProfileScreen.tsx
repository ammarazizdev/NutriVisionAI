import React, {useState} from 'react';
import {StyleSheet, View} from 'react-native';
import {Button} from '../../../components/ui/Button';
import {Card} from '../../../components/ui/Card';
import {Badge} from '../../../components/ui/Badge';
import {Avatar, EmptyState} from '../../../components/ui/Misc';
import {Screen} from '../../../components/ui/Screen';
import {Text} from '../../../components/ui/Text';
import type {TabScreenProps} from '../../../navigation/types';
import {useAppStore} from '../../../stores/appStore';
import {useAuthStore} from '../../../stores/authStore';
import {colors, layout, spacing} from '../../../theme';

/** Account header + logout. Body stats, goals and settings arrive in Phases 4 and 9. */
export function ProfileScreen({navigation}: TabScreenProps<'Profile'>) {
  const user = useAuthStore(s => s.user);
  const signOut = useAuthStore(s => s.signOut);
  const resetWelcome = useAppStore(s => s.resetWelcome);
  const [signingOut, setSigningOut] = useState(false);

  const logout = async () => {
    setSigningOut(true);
    await signOut();
  };

  return (
    <Screen scroll bottomInset={layout.tabBarHeight + spacing.xxl}>
      <Text variant="h1" style={styles.title}>
        Profile
      </Text>

      <Card style={styles.account}>
        <Avatar name={user?.name} uri={user?.avatarUrl} size={56} />
        <View style={styles.accountText}>
          <Text variant="h3" numberOfLines={1}>
            {user?.name}
          </Text>
          <Text variant="body" color={colors.textSecondary} numberOfLines={1}>
            {user?.email}
          </Text>
        </View>
        {user?.emailVerified ? <Badge label="Verified" tone="carbs" /> : null}
      </Card>

      <EmptyState
        icon="user"
        title="Body stats & goals — Phase 4"
        message="Age, height, weight, activity and your calorie target are set up next."
      />

      <View style={styles.actions}>
        <Button
          title="Open design system"
          variant="outline"
          icon="settings"
          onPress={() => navigation.navigate('DesignSystem')}
        />
        <Button title="Log out" variant="danger" icon="logout" loading={signingOut} onPress={logout} testID="profile-logout" />
        {__DEV__ ? (
          <Button title="Show welcome on next logout (dev)" variant="ghost" size="md" onPress={resetWelcome} />
        ) : null}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {marginTop: spacing.lg, marginBottom: spacing.lg},
  account: {flexDirection: 'row', alignItems: 'center', gap: spacing.md},
  accountText: {flex: 1, gap: 2},
  actions: {gap: spacing.sm},
});
