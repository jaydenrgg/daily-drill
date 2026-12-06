import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { validateEmail, validatePassword, type Profile } from '@/lib/profile';
import { signIn, signUp } from '@/lib/supabase';
import { colors, spacing } from '@/theme';

import { Button } from './Button';
import { TextField } from './TextField';

interface Props {
  profile: Pick<Profile, 'name' | 'goal' | 'level'>;
  /** Called with the email once the user is signed in (or has signed up). */
  onSignedIn: (email: string) => void;
}

/** Email and password form that switches between "create account" and "sign in". */
export function AccountForm({ profile, onSignedIn }: Props) {
  const [mode, setMode] = useState<'signup' | 'signin'>('signup');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const emailError = submitted ? validateEmail(email) : null;
  // Only enforce password rules when creating an account.
  const passwordError = submitted && mode === 'signup' ? validatePassword(password) : null;

  const submit = async () => {
    setSubmitted(true);
    setMessage(null);
    if (validateEmail(email) || (mode === 'signup' && validatePassword(password))) return;
    setBusy(true);
    const result =
      mode === 'signup' ? await signUp(email, password, profile) : await signIn(email, password);
    setBusy(false);
    if (!result.ok) {
      setMessage(result.error);
      return;
    }
    if (result.needsConfirmation) {
      setMessage('Check your inbox to confirm your email, then sign in here.');
      setMode('signin');
      setSubmitted(false);
      return;
    }
    onSignedIn(email.trim());
  };

  return (
    <View style={styles.wrap}>
      <TextField
        label="Email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        textContentType="emailAddress"
        error={emailError}
        testID="email-input"
      />
      <TextField
        label="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
        textContentType={mode === 'signup' ? 'newPassword' : 'password'}
        error={passwordError}
        testID="password-input"
      />
      {message ? <Text style={styles.message}>{message}</Text> : null}
      <Button
        label={busy ? 'Please wait…' : mode === 'signup' ? 'Create account' : 'Sign in'}
        onPress={submit}
        disabled={busy}
      />
      <Button
        variant="secondary"
        label={mode === 'signup' ? 'I already have an account' : 'Create a new account'}
        onPress={() => {
          setMode(mode === 'signup' ? 'signin' : 'signup');
          setSubmitted(false);
          setMessage(null);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.md },
  message: { color: colors.warning, fontSize: 14, lineHeight: 20 },
});
