import {zodResolver} from '@hookform/resolvers/zod';
import React, {useRef, useState, type ComponentRef} from 'react';
import {Controller, useForm} from 'react-hook-form';
import {StyleSheet, TextInput} from 'react-native';
import {Button} from '../../../components/ui/Button';
import type {RootScreenProps} from '../../../navigation/types';
import {ApiError, errorMessage} from '../../../services/api/client';
import {useAuthStore} from '../../../stores/authStore';
import {spacing} from '../../../theme';
import {authApi} from '../api';
import {applyServerErrors} from '../applyServerErrors';
import {AuthScaffold, FormBanner} from '../components/AuthScaffold';
import {FormField} from '../components/FormField';
import {OtpInput} from '../components/OtpInput';
import {useCooldown} from '../hooks/useCooldown';
import {resetSchema, type ResetValues} from '../schemas';

export function ResetPasswordScreen({navigation, route}: RootScreenProps<'ResetPassword'>) {
  const {email} = route.params;
  const applySession = useAuthStore(s => s.applySession);
  const [banner, setBanner] = useState<{text: string; tone: 'error' | 'info'} | null>(null);
  const cooldown = useCooldown(60);
  const confirmRef = useRef<ComponentRef<typeof TextInput>>(null);

  const {control, handleSubmit, setError, formState} = useForm<ResetValues>({
    resolver: zodResolver(resetSchema),
    defaultValues: {code: '', password: '', confirmPassword: ''},
  });

  const onSubmit = handleSubmit(async ({code, password}) => {
    setBanner(null);
    try {
      // Success signs the user in; the root navigator takes it from there.
      await applySession(await authApi.resetPassword({email, code, password}));
    } catch (e) {
      if (e instanceof ApiError && e.code.startsWith('CODE_')) {
        setError('code', {type: 'server', message: e.message});
        return;
      }
      const msg = applyServerErrors(e, setError, ['code', 'password']);
      if (msg) setBanner({text: msg, tone: 'error'});
    }
  });

  const resend = async () => {
    try {
      await authApi.forgotPassword(email);
      cooldown.start(60);
      setBanner({text: 'A new code is on its way.', tone: 'info'});
    } catch (e) {
      setBanner({text: errorMessage(e), tone: 'error'});
    }
  };

  return (
    <AuthScaffold
      title="Check your email"
      subtitle={`If ${email} has an account, we sent a 6-digit code to it. Enter it below with your new password.`}
      onBack={navigation.goBack}>
      <Controller
        control={control}
        name="code"
        render={({field, fieldState}) => (
          <OtpInput value={field.value} onChange={field.onChange} error={fieldState.error?.message} autoFocus testID="reset-code" />
        )}
      />
      <Button
        title={cooldown.active ? `Resend code in ${cooldown.left}s` : 'Resend code'}
        variant="link"
        size="md"
        fullWidth={false}
        disabled={cooldown.active}
        style={styles.resend}
        onPress={resend}
      />
      <FormField
        control={control}
        name="password"
        label="New password"
        leftIcon="lock"
        password
        showStrength
        placeholder="At least 8 characters"
        autoComplete="new-password"
        textContentType="newPassword"
        returnKeyType="next"
        onSubmitEditing={() => confirmRef.current?.focus()}
        testID="reset-password"
      />
      <FormField
        ref={confirmRef}
        control={control}
        name="confirmPassword"
        label="Confirm new password"
        leftIcon="lock"
        password
        placeholder="Repeat your new password"
        autoComplete="new-password"
        textContentType="newPassword"
        returnKeyType="go"
        onSubmitEditing={() => onSubmit()}
        testID="reset-confirm"
      />
      <FormBanner message={banner?.text} tone={banner?.tone} />
      <Button title="Set new password" onPress={onSubmit} loading={formState.isSubmitting} testID="reset-submit" />
    </AuthScaffold>
  );
}

const styles = StyleSheet.create({
  resend: {alignSelf: 'center', marginTop: -spacing.sm},
});
