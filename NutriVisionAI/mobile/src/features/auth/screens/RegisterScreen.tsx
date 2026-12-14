import {zodResolver} from '@hookform/resolvers/zod';
import React, {useRef, useState, type ComponentRef} from 'react';
import {useForm} from 'react-hook-form';
import {StyleSheet, TextInput, View} from 'react-native';
import {Button} from '../../../components/ui/Button';
import {Text} from '../../../components/ui/Text';
import type {RootScreenProps} from '../../../navigation/types';
import {ApiError} from '../../../services/api/client';
import {useAuthStore} from '../../../stores/authStore';
import {colors, spacing} from '../../../theme';
import {authApi} from '../api';
import {applyServerErrors} from '../applyServerErrors';
import {AuthScaffold, FormBanner} from '../components/AuthScaffold';
import {FormField} from '../components/FormField';
import {registerSchema, type RegisterValues} from '../schemas';

export function RegisterScreen({navigation}: RootScreenProps<'Register'>) {
  const applySession = useAuthStore(s => s.applySession);
  const [banner, setBanner] = useState<string | null>(null);
  const emailRef = useRef<ComponentRef<typeof TextInput>>(null);
  const passwordRef = useRef<ComponentRef<typeof TextInput>>(null);
  const confirmRef = useRef<ComponentRef<typeof TextInput>>(null);

  const {control, handleSubmit, setError, formState} = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {name: '', email: '', password: '', confirmPassword: ''},
  });

  const onSubmit = handleSubmit(async ({name, email, password}) => {
    setBanner(null);
    try {
      await applySession(await authApi.register({name, email, password}));
      // Root navigator switches to the verify-email screen automatically.
    } catch (e) {
      if (e instanceof ApiError && e.code === 'EMAIL_TAKEN') {
        setError('email', {type: 'server', message: 'An account with this email already exists'});
        return;
      }
      setBanner(applyServerErrors(e, setError, ['name', 'email', 'password']));
    }
  });

  return (
    <AuthScaffold
      title="Create your account"
      subtitle="Track meals in seconds with AI-powered nutrition estimates."
      onBack={navigation.canGoBack() ? navigation.goBack : undefined}
      footer={
        <View style={styles.footerRow}>
          <Text variant="body" color={colors.textOnBrandMuted}>
            Already have an account?
          </Text>
          <Button
            title="Log in"
            variant="link"
            size="md"
            fullWidth={false}
            style={styles.link}
            onPress={() => navigation.replace('Login')}
            testID="register-to-login"
          />
        </View>
      }>
      <FormField
        control={control}
        name="name"
        label="Name"
        leftIcon="user"
        placeholder="Your name"
        autoCapitalize="words"
        autoComplete="name"
        textContentType="name"
        returnKeyType="next"
        onSubmitEditing={() => emailRef.current?.focus()}
        testID="register-name"
      />
      <FormField
        ref={emailRef}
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
        testID="register-email"
      />
      <FormField
        ref={passwordRef}
        control={control}
        name="password"
        label="Password"
        leftIcon="lock"
        password
        showStrength
        placeholder="At least 8 characters"
        hint="Use 8+ characters with a letter and a number."
        autoComplete="new-password"
        textContentType="newPassword"
        returnKeyType="next"
        onSubmitEditing={() => confirmRef.current?.focus()}
        testID="register-password"
      />
      <FormField
        ref={confirmRef}
        control={control}
        name="confirmPassword"
        label="Confirm password"
        leftIcon="lock"
        password
        placeholder="Repeat your password"
        autoComplete="new-password"
        textContentType="newPassword"
        returnKeyType="go"
        onSubmitEditing={() => onSubmit()}
        testID="register-confirm"
      />
      <FormBanner message={banner} />
      <Button title="Create account" onPress={onSubmit} loading={formState.isSubmitting} testID="register-submit" />
    </AuthScaffold>
  );
}

const styles = StyleSheet.create({
  footerRow: {flexDirection: 'row', alignItems: 'center', gap: spacing.xs},
  link: {paddingHorizontal: spacing.xs},
});
