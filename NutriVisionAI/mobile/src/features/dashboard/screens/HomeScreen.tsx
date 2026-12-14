import React, {useState} from 'react';
import {StyleSheet, View} from 'react-native';
import {Logo} from '../../../components/brand/Logo';
import {Card} from '../../../components/ui/Card';
import {Avatar, EmptyState, SectionHeader} from '../../../components/ui/Misc';
import {DateStrip} from '../../../components/ui/DateStrip';
import {IconButton} from '../../../components/ui/IconButton';
import {Screen} from '../../../components/ui/Screen';
import {Text} from '../../../components/ui/Text';
import type {TabScreenProps} from '../../../navigation/types';
import {useAuthStore} from '../../../stores/authStore';
import {colors, layout, spacing} from '../../../theme';
import {greetingFor} from '../../../utils/date';

/**
 * Phase 1: real header, greeting and date strip. Daily totals and recent meals
 * are wired to the nutrition API in Phase 5 — until then we show honest empty
 * states instead of fake numbers.
 */
export function HomeScreen({navigation}: TabScreenProps<'Home'>) {
  const [selected, setSelected] = useState(() => new Date());
  const user = useAuthStore(s => s.user);
  const firstName = user?.name.split(' ')[0];

  return (
    <Screen scroll bottomInset={layout.tabBarHeight + spacing.xxl}>
      <View style={styles.header}>
        <View style={styles.headerSide} />
        <Logo />
        <View style={[styles.headerSide, styles.headerRight]}>
          <Avatar size={36} name={user?.name} uri={user?.avatarUrl} />
        </View>
      </View>

      <Text variant="h2" style={styles.greeting}>
        {firstName ? `${greetingFor(new Date()).replace('!', ',')} ${firstName}!` : greetingFor(new Date())}
      </Text>
      <Text variant="body" color={colors.textSecondary}>
        Here is your day at a glance.
      </Text>

      <View style={styles.dates}>
        <DateStrip selected={selected} onSelect={setSelected} />
      </View>

      <Card style={styles.card}>
        <EmptyState
          icon="flame"
          title="Set your daily goal"
          message="Your calorie ring and macro targets appear here once your profile is set up."
        />
      </Card>

      <SectionHeader
        title="Recently"
        action={
          <IconButton
            icon="scan"
            accessibilityLabel="Scan a meal"
            variant="surface"
            size={36}
            onPress={() => navigation.navigate('Scanner')}
          />
        }
      />
      <Card>
        <EmptyState
          icon="camera"
          title="No meals yet"
          message="Scan your first meal and it will show up here."
          actionLabel="Scan a meal"
          onAction={() => navigation.navigate('Scanner')}
        />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
  },
  headerSide: {width: 40},
  headerRight: {alignItems: 'flex-end'},
  greeting: {marginBottom: spacing.xxs},
  dates: {marginVertical: spacing.xl},
  card: {marginBottom: spacing.xxl},
});
