import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { AccountForm } from '@/components/AccountForm';
import { Button } from '@/components/Button';
import { ChoiceList } from '@/components/ChoiceList';
import { Screen } from '@/components/Screen';
import { TextField } from '@/components/TextField';
import { GOALS, LEVELS, validateName, type Goal, type Level, type Profile } from '@/lib/profile';
import { accountsEnabled } from '@/lib/supabase';
import { useAppData } from '@/state/AppDataContext';
import { colors, spacing } from '@/theme';

export default function OnboardingScreen() {
  const router = useRouter();
  const { saveProfile } = useAppData();
  const [step, setStep] = useState<'about' | 'account'>('about');
  const [name, setName] = useState('');
  const [goal, setGoal] = useState<Goal | null>(null);
  const [level, setLevel] = useState<Level | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const nameError = submitted ? validateName(name) : null;
  const ready = !validateName(name) && goal !== null && level !== null;

  const finish = (email?: string) => {
    if (!goal || !level) return;
    const profile: Profile = { name: name.trim(), goal, level, ...(email ? { email } : {}) };
    saveProfile(profile);
    router.replace('/');
  };

  const next = () => {
    setSubmitted(true);
    if (!ready) return;
    if (accountsEnabled) setStep('account');
    else finish();
  };

  if (step === 'account' && goal && level) {
    return (
      <Screen>
        <Text style={styles.h1}>Save your progress</Text>
        <Text style={styles.body}>
          An account keeps your profile safe if you change phones. You can skip this and add one
          later in Settings.
        </Text>
        <AccountForm profile={{ name: name.trim(), goal, level }} onSignedIn={finish} />
        <Button label="Skip for now" variant="secondary" onPress={() => finish()} />
      </Screen>
    );
  }

  return (
    <Screen>
      <Text style={styles.h1}>Welcome to Daily Drill</Text>
      <Text style={styles.body}>
        Three quick questions so we can pick the right drills for you.
      </Text>

      <TextField
        label="What should we call you?"
        value={name}
        onChangeText={setName}
        placeholder="Your name"
        autoComplete="given-name"
        error={nameError}
        testID="name-input"
      />

      <Text style={styles.h2}>What are you training for?</Text>
      <ChoiceList options={GOALS} value={goal} onChange={setGoal} />

      <Text style={styles.h2}>How confident are you?</Text>
      <ChoiceList options={LEVELS} value={level} onChange={setLevel} />

      {submitted && !ready && !nameError ? (
        <Text style={styles.error}>Pick a goal and a level to continue.</Text>
      ) : null}
      <Button label="Continue" onPress={next} testID="onboarding-continue" />
    </Screen>
  );
}

const styles = StyleSheet.create({
  h1: { color: colors.text, fontSize: 30, fontWeight: '800', marginTop: spacing.lg },
  h2: { color: colors.text, fontSize: 18, fontWeight: '700', marginTop: spacing.sm },
  body: { color: colors.muted, fontSize: 15, lineHeight: 22 },
  error: { color: colors.danger, fontSize: 14 },
});
