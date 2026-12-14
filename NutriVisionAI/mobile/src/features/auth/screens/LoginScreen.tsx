import {zodResolver} from '@hookform/resolvers/zod';
import React, {useEffect, useRef, useState, type ComponentRef} from 'react';
import {useForm} from 'react-hook-form';
import {StyleSheet, TextInput, View} from 'react-native';
import {Button} from '../../../components/ui/Button';
import {Text} from '../../../components/ui/Text';
import type {RootScreenProps} from '../../../navigation/types';
import {useAuthStore} from '../../../stores/authStore';
import {colors, spacing} from '../../../theme';
import {authApi} from '../api';
import {applyServerErrors} from '../applyServerErrors';
import {AuthScaffold, FormBanner} from '../components/AuthScaffold';
import {FormField} from '../components/FormField';
import {loginSchema, type LoginValues} from '../schemas';

export function LoginScreen({navigation, route}: RootScreenProps<'Login'>) {
  const applySession = useAuthStore(s => s.applySession);
  const signOutReason = useAuthStore(s => s.signOutReason);
  const clearSignOutReason = useAuthStore(s => s.clearSignOutReason);
  const [banner, setBanner] = useState<string | null>(null);
  const passwordRef = useRef<ComponentRef<typeof TextInput>>(null);

  const {control, handleSubmit, setError, getValues, formState} = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {email: route.params?.email ?? '', password: ''},
  });

  useEffect(() => {
    if (signOutReason) {
      setBanner(signOutReason);
      clearSignOutReason();
    }
  }, [signOutReason, clearSignOutReason]);

  const onSubmit = handleSubmit(async values => {
    setBanner(null);
    try {
      await applySession(await authApi.login(values));
    } catch (e) {
      setBanner(applyServerErrors(e, setError, ['email', 'password']));
    }
  });

  return (
    <AuthScaffold
      title="Welcome back"
      subtitle="Log in to keep tracking your meals."
      onBack={navigation.canGoBack() ? navigation.goBack : undefined}
      footer={
        <View style={styles.footerRow}>
          <Text variant="body" color={colors.textOnBrandMuted}>
            New to NutriVision?
          </Text>
          <Button
            title="Create account"
            variant="link"
            size="md"
            fullWidth={false}
            style={styles.link}
            onPress={() => navigation.replace('Register')}
            testID="login-to-register"
          />
        </View>
      }>
      <FormField
        control={control}
        name="email"
        label="Email"
        leftIcon="mail"
        placeholder="you@example.com"
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        textContentType="emailAddress"
        returnKeyType="next"
        onSubmitEditing={() => passwordRef.current?.focus()}
        testID="login-email"
      />
      <FormField
        ref={passwordRef}
        control={control}
        name="password"
        label="Password"
        leftIcon="lock"
        password
        placeholder="Your password"
        autoComplete="current-password"
        textContentType="password"
        returnKeyType="go"
        onSubmitEditing={() => onSubmit()}
        testID="login-password"
      />
      <Button
        title="Forgot password?"
        variant="link"
        size="md"
        fullWidth={false}
        style={styles.forgot}
        onPress={() => navigation.navigate('ForgotPassword', {email: getValues('email')})}
      />
      <FormBanner message={banner} />
      <Button title="Log in" onPress={onSubmit} loading={formState.isSubmitting} testID="login-submit" />
    </AuthScaffold>
  );
}

const styles = StyleSheet.create({
  forgot: {alignSelf: 'flex-end', marginTop: -spacing.sm, paddingHorizontal: 0},
  footerRow: {flexDirection: 'row', alignItems: 'center', gap: spacing.xs},
  link: {paddingHorizontal: spacing.xs},
});
