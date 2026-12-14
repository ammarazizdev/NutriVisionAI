import React, {type ReactNode} from 'react';
import {KeyboardAvoidingView, Platform, ScrollView, StatusBar, StyleSheet, View} from 'react-native';
import Animated, {FadeInDown, FadeInUp} from 'react-native-reanimated';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {Logo} from '../../../components/brand/Logo';
import {IconButton} from '../../../components/ui/IconButton';
import {Text} from '../../../components/ui/Text';
import {colors, radii, spacing} from '../../../theme';

interface Props {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  children: ReactNode;
  /** Pinned under the form (e.g. "Don't have an account? Sign up"). */
  footer?: ReactNode;
}

/** Forest-green auth layout matching the Welcome screen. */
export function AuthScaffold({title, subtitle, onBack, children, footer}: Props) {
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.content,
            {paddingTop: insets.top + spacing.md, paddingBottom: insets.bottom + spacing.xl},
          ]}>
          <View style={styles.topBar}>
            {onBack ? (
              <IconButton icon="back" variant="brand" accessibilityLabel="Go back" onPress={onBack} />
            ) : (
              <View style={styles.backSpacer} />
            )}
            <Logo tone="light" />
            <View style={styles.backSpacer} />
          </View>

          <Animated.View entering={FadeInDown.duration(450)} style={styles.heading}>
            <Text variant="h1" color={colors.textOnBrand}>
              {title}
            </Text>
            {subtitle ? (
              <Text variant="body" color={colors.textOnBrandMuted}>
                {subtitle}
              </Text>
            ) : null}
          </Animated.View>

          <Animated.View entering={FadeInUp.delay(120).duration(500)} style={styles.form}>
            {children}
          </Animated.View>

          {footer ? <View style={styles.footer}>{footer}</View> : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

/** Inline error/info banner shown above the submit button. */
export function FormBanner({message, tone = 'error'}: {message?: string | null; tone?: 'error' | 'info'}) {
  if (!message) return null;
  return (
    <Animated.View
      entering={FadeInDown.duration(250)}
      accessibilityLiveRegion="polite"
      style={[styles.banner, tone === 'error' ? styles.bannerError : styles.bannerInfo]}>
      <Text variant="label" color={tone === 'error' ? colors.palette.red100 : colors.accent}>
        {message}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: {flex: 1, backgroundColor: colors.brand},
  flex: {flex: 1},
  content: {flexGrow: 1, paddingHorizontal: spacing.xxl},
  topBar: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.xxxl},
  backSpacer: {width: 40, height: 40},
  heading: {gap: spacing.sm, marginBottom: spacing.xxl},
  form: {gap: spacing.lg},
  footer: {flex: 1, justifyContent: 'flex-end', alignItems: 'center', paddingTop: spacing.xxl},
  banner: {borderRadius: radii.md, paddingHorizontal: spacing.lg, paddingVertical: spacing.md, borderWidth: 1},
  bannerError: {backgroundColor: 'rgba(217,59,48,0.16)', borderColor: 'rgba(217,59,48,0.5)'},
  bannerInfo: {backgroundColor: 'rgba(185,243,107,0.10)', borderColor: 'rgba(185,243,107,0.4)'},
});
