import {zodResolver} from '@hookform/resolvers/zod';
import React, {useState} from 'react';
import {useForm} from 'react-hook-form';
import {Button} from '../../../components/ui/Button';
import type {RootScreenProps} from '../../../navigation/types';
import {authApi} from '../api';
import {applyServerErrors} from '../applyServerErrors';
import {AuthScaffold, FormBanner} from '../components/AuthScaffold';
import {FormField} from '../components/FormField';
import {forgotSchema, type ForgotValues} from '../schemas';

export function ForgotPasswordScreen({navigation, route}: RootScreenProps<'ForgotPassword'>) {
  const [banner, setBanner] = useState<string | null>(null);
  const {control, handleSubmit, setError, formState} = useForm<ForgotValues>({
    resolver: zodResolver(forgotSchema),
    defaultValues: {email: route.params?.email ?? ''},
  });

  const onSubmit = handleSubmit(async ({email}) => {
    setBanner(null);
    try {
      await authApi.forgotPassword(email);
      navigation.navigate('ResetPassword', {email: email.trim().toLowerCase()});
    } catch (e) {
      setBanner(applyServerErrors(e, setError, ['email']));
    }
  });

  return (
    <AuthScaffold
      title="Reset password"
      subtitle="Enter your account email and we'll send you a 6-digit code."
      onBack={navigation.goBack}>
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
        returnKeyType="send"
        onSubmitEditing={() => onSubmit()}
        autoFocus
        testID="forgot-email"
      />
      <FormBanner message={banner} />
      <Button title="Send code" onPress={onSubmit} loading={formState.isSubmitting} testID="forgot-submit" />
    </AuthScaffold>
  );
}
