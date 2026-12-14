import React, {useState} from 'react';
import {StyleSheet, View} from 'react-native';
import {
  Badge,
  Button,
  Card,
  DateStrip,
  EmptyState,
  Icon,
  IconButton,
  Input,
  Logo,
  LogoMark,
  Screen,
  SectionHeader,
  Skeleton,
  Text,
  ValueTile,
  type IconName,
} from '../../../components/ui';
import {CalorieCard} from '../../dashboard/components/CalorieCard';
import {MealCard} from '../../meals/components/MealCard';
import type {RootScreenProps} from '../../../navigation/types';
import {colors, radii, spacing, typography, type TypographyVariant} from '../../../theme';

/**
 * Living style guide. Every value below is SAMPLE content for previewing
 * components — nothing here is user data.
 */
const swatches: [string, string][] = [
  ['Forest 900', colors.palette.forest900],
  ['Forest 800', colors.palette.forest800],
  ['Lime 500', colors.palette.lime500],
  ['Lime 300', colors.palette.lime300],
  ['Selected', colors.selected],
  ['Ink', colors.palette.ink],
  ['Grey 100', colors.palette.grey100],
  ['White', colors.palette.white],
];

const icons: IconName[] = [
  'home', 'history', 'scan', 'camera', 'chat', 'user', 'flash', 'gallery',
  'edit', 'bell', 'settings', 'flame', 'send', 'mail', 'lock', 'logout',
];

export function DesignSystemScreen({navigation}: RootScreenProps<'DesignSystem'>) {
  const [date, setDate] = useState(() => new Date());
  return (
    <Screen scroll>
      <View style={styles.top}>
        <IconButton icon="back" accessibilityLabel="Back" variant="surface" onPress={() => navigation.goBack()} />
        <Text variant="h3">Design system</Text>
        <View style={{width: 40}} />
      </View>
      <Badge label="Sample content — preview only" tone="neutral" style={styles.notice} />

      <Section title="Brand">
        <Card variant="brand" style={styles.brandRow}>
          <LogoMark size={56} />
          <Logo tone="light" />
        </Card>
        <Card style={styles.brandRow}>
          <Logo />
        </Card>
      </Section>

      <Section title="Colour">
        <View style={styles.swatches}>
          {swatches.map(([name, hex]) => (
            <View key={name} style={styles.swatch}>
              <View style={[styles.swatchChip, {backgroundColor: hex}]} />
              <Text variant="caption">{name}</Text>
              <Text variant="caption" color={colors.textSecondary}>{hex}</Text>
            </View>
          ))}
        </View>
      </Section>

      <Section title="Typography">
        <Card style={{gap: spacing.sm}}>
          {(Object.keys(typography) as TypographyVariant[]).map(v => (
            <Text key={v} variant={v} numberOfLines={1}>
              {v} · Eat smarter
            </Text>
          ))}
        </Card>
      </Section>

      <Section title="Buttons">
        <View style={{gap: spacing.md}}>
          <Button title="Primary — Save Meal" />
          <Button title="Dark action" variant="dark" icon="plus" />
          <Button title="Fix Result" variant="outline" icon="sparkle" />
          <View style={styles.row}>
            <Button title="Small" size="md" fullWidth={false} />
            <Button title="Loading" size="md" fullWidth={false} loading variant="dark" />
            <Button title="Danger" size="md" fullWidth={false} variant="danger" />
          </View>
        </View>
      </Section>

      <Section title="Inputs">
        <View style={{gap: spacing.md}}>
          <Input label="Email" placeholder="you@example.com" leftIcon="mail" keyboardType="email-address" />
          <Input label="Password" placeholder="••••••••" leftIcon="lock" password />
          <Input label="With error" defaultValue="not-an-email" error="Enter a valid email address" />
        </View>
      </Section>

      <Section title="Badges">
        <View style={styles.row}>
          <Badge label="Cal" tone="calories" />
          <Badge label="Protein" tone="protein" />
          <Badge label="Fats" tone="fats" />
          <Badge label="Carbs" tone="carbs" />
          <Badge label="Health Score" tone="score" />
          <Badge label="Estimate" tone="accent" />
        </View>
      </Section>

      <Section title="Calorie card">
        <CalorieCard
          goalCalories={2000}
          consumedCalories={1290}
          consumed={{protein: 62, carbs: 140, fats: 41}}
          targets={{protein: 129, carbs: 233, fats: 69}}
        />
      </Section>

      <Section title="Analysis tiles">
        <Card style={{gap: spacing.sm}}>
          <View style={styles.row2}>
            <ValueTile value="350" badge="Cal" tone="calories" />
            <ValueTile value="1" badge="Portions" tone="neutral" />
          </View>
          <View style={styles.row2}>
            <ValueTile value="12g" badge="Protein" tone="protein" />
            <ValueTile value="20g" badge="Fats" tone="fats" />
          </View>
          <View style={styles.row2}>
            <ValueTile value="50g" badge="Carbs" tone="carbs" />
            <ValueTile value="8/10" badge="Health Score" tone="score" />
          </View>
        </Card>
      </Section>

      <Section title="Meal card">
        <MealCard name="Sample bowl" calories={520} protein={38} carbs={55} fats={15} time="12:30 PM" />
      </Section>

      <Section title="Date strip">
        <Card>
          <DateStrip selected={date} onSelect={setDate} />
        </Card>
      </Section>

      <Section title="Icons">
        <Card style={styles.icons}>
          {icons.map(n => (
            <Icon key={n} name={n} size={24} />
          ))}
        </Card>
      </Section>

      <Section title="Loading & empty">
        <Card style={{gap: spacing.sm}}>
          <Skeleton height={20} width="60%" />
          <Skeleton height={14} />
          <Skeleton height={14} width="80%" />
        </Card>
        <Card style={{marginTop: spacing.md}}>
          <EmptyState icon="camera" title="No meals yet" message="Scan your first meal." />
        </Card>
      </Section>
    </Screen>
  );
}

function Section({title, children}: {title: string; children: React.ReactNode}) {
  return (
    <View style={styles.section}>
      <SectionHeader title={title} />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
  },
  notice: {alignSelf: 'center', marginBottom: spacing.md},
  section: {marginTop: spacing.xxl},
  brandRow: {flexDirection: 'row', alignItems: 'center', gap: spacing.lg, marginBottom: spacing.md},
  swatches: {flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md},
  swatch: {width: '22%', gap: 2},
  swatchChip: {
    height: 56,
    borderRadius: radii.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.borderStrong,
    marginBottom: spacing.xs,
  },
  row: {flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm},
  row2: {flexDirection: 'row', gap: spacing.sm},
  icons: {flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xl, justifyContent: 'center'},
});
