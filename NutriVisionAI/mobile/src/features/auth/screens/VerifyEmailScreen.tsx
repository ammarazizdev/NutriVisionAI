import React, {useEffect, useState} from 'react';
import {StyleSheet, View} from 'react-native';
import {Button} from '../../../components/ui/Button';
import {Text} from '../../../components/ui/Text';
import {ApiError, errorMessage} from '../../../services/api/client';
import {useAuthStore} from '../../../stores/authStore';
import {colors, spacing} from '../../../theme';
import {authApi} from '../api';
import {AuthScaffold, FormBanner} from '../components/AuthScaffold';
import {OtpInput} from '../components/OtpInput';
import {useCooldown} from '../hooks/useCooldown';

/** Shown to signed-in users until their email is verified. */
export function VerifyEmailScreen() {
  const user = useAuthStore(s => s.user);
  const setUser = useAuthStore(s => s.setUser);
  const signOut = useAuthStore(s => s.signOut);
  const [code, setCode] = useState('');
  const [codeError, setCodeError] = useState<string | undefined>();
  const [banner, setBanner] = useState<{text: string; tone: 'error' | 'info'} | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const cooldown = useCooldown(60);

  const submit = async (value = code) => {
    if (!/^\d{6}$/.test(value)) {
      setCodeError('Enter the 6-digit code');
      return;
    }
    setSubmitting(true);
    setBanner(null);
    setCodeError(undefined);
    try {
      const {user: verified} = await authApi.verifyEmail(value);
      setUser(verified); // root navigator moves on to the app
    } catch (e) {
      if (e instanceof ApiError && e.code.startsWith('CODE_')) {
        const left = (e.details as {attemptsLeft?: number} | undefined)?.attemptsLeft;
        setCodeError(left !== undefined && left > 0 ? `${e.message} ${left} attempt${left === 1 ? '' : 's'} left.` : e.message);
        setCode('');
      } else {
        setBanner({text: errorMessage(e), tone: 'error'});
      }
    } finally {
      setSubmitting(false);
    }
  };

  // Submit automatically once all six digits are in.
  useEffect(() => {
    if (code.length === 6 && !submitting) void submit(code);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code]);

  const resend = async () => {
    setBanner(null);
    try {
      const r = await authApi.resendVerification();
      if (r.alreadyVerified) {
        const {user: fresh} = await authApi.me();
        setUser(fresh);
        return;
      }
      cooldown.start(60);
      setCodeError(undefined);
      setBanner({text: 'A new code is on its way.', tone: 'info'});
    } catch (e) {
      setBanner({text: errorMessage(e), tone: 'error'});
    }
  };

  return (
    <AuthScaffold
      title="Verify your email"
      subtitle={`We sent a 6-digit code to ${user?.email ?? 'your email'}. It expires in 15 minutes.`}
      footer={
        <View style={styles.footerRow}>
          <Text variant="body" color={colors.textOnBrandMuted}>
            Wrong email?
          </Text>
          <Button
            title="Use another account"
            variant="link"
            size="md"
            fullWidth={false}
            style={styles.link}
            onPress={() => void signOut()}
          />
        </View>
      }>
      <OtpInput
        value={code}
        onChange={v => {
          setCode(v);
          if (codeError) setCodeError(undefined);
        }}
        error={codeError}
        autoFocus
        testID="verify-code"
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
      <FormBanner message={banner?.text} tone={banner?.tone} />
      <Button title="Verify email" onPress={() => void submit()} loading={submitting} testID="verify-submit" />
    </AuthScaffold>
  );
}

const styles = StyleSheet.create({
  resend: {alignSelf: 'center', marginTop: -spacing.sm},
  footerRow: {flexDirection: 'row', alignItems: 'center', gap: spacing.xs},
  link: {paddingHorizontal: spacing.xs},
});
