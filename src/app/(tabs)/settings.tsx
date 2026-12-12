import { useState } from 'react';
import { Alert, Platform, StyleSheet, Switch, Text, View } from 'react-native';

import { AccountForm } from '@/components/AccountForm';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { ChoiceList } from '@/components/ChoiceList';
import { Screen } from '@/components/Screen';
import { TextField } from '@/components/TextField';
import { toDateKey } from '@/lib/dates';
import {
  cancelReminders,
  requestReminderPermission,
  scheduleDailyReminder,
} from '@/lib/notifications';
import { GOALS, LEVELS, validateName, type Profile } from '@/lib/profile';
import { displayedStreak } from '@/lib/streak';
import { accountsEnabled, signOut, syncProfile } from '@/lib/supabase';
import { useAppData } from '@/state/AppDataContext';
import { colors, spacing } from '@/theme';

function formatTime(hour: number, minute: number): string {
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${h12}:${String(minute).padStart(2, '0')} ${hour < 12 ? 'AM' : 'PM'}`;
}

export default function SettingsScreen() {
  const { data, updateSettings, resetProgress, saveProfile } = useAppData();
  const profile = data.profile;
  const [name, setName] = useState(profile?.name ?? '');
  const { reminderEnabled, reminderHour, reminderMinute } = data.settings;
  const [error, setError] = useState<string | null>(null);
  const streak = displayedStreak(data.streak, toDateKey(new Date()));

  const apply = async (enabled: boolean, hour: number, minute: number) => {
    setError(null);
    if (Platform.OS === 'web') {
      setError('Reminders work on iOS and Android.');
      return;
    }
    try {
      if (enabled) {
        const ok = await requestReminderPermission();
        if (!ok) {
          setError('Notifications are turned off for this app in your phone settings.');
          updateSettings({ reminderEnabled: false });
          return;
        }
        await scheduleDailyReminder(hour, minute, streak);
      } else {
        await cancelReminders();
      }
      updateSettings({ reminderEnabled: enabled, reminderHour: hour, reminderMinute: minute });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not update the reminder.');
    }
  };

  const shift = (minutes: number) => {
    const total = (reminderHour * 60 + reminderMinute + minutes + 24 * 60) % (24 * 60);
    apply(reminderEnabled, Math.floor(total / 60), total % 60);
  };

  const editProfile = (patch: Partial<Profile>) => {
    if (!profile) return;
    const next = { ...profile, ...patch };
    saveProfile(next);
    syncProfile(next).catch(() => {});
  };

  const confirmReset = () => {
    const run = () => resetProgress();
    if (Platform.OS === 'web') return run();
    Alert.alert('Reset progress?', 'This clears your streak and history.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Reset', style: 'destructive', onPress: run },
    ]);
  };

  return (
    <Screen>
      <Text style={styles.h1}>Settings</Text>

      {profile ? (
        <Card style={styles.card}>
          <Text style={styles.label}>Profile</Text>
          <TextField
            label="Name"
            value={name}
            onChangeText={setName}
            onEndEditing={() => {
              if (!validateName(name)) editProfile({ name: name.trim() });
              else setName(profile.name);
            }}
          />
          <Text style={styles.subLabel}>Goal</Text>
          <ChoiceList
            options={GOALS}
            value={profile.goal}
            onChange={(goal) => editProfile({ goal })}
          />
          <Text style={styles.subLabel}>Level</Text>
          <ChoiceList
            options={LEVELS}
            value={profile.level}
            onChange={(level) => editProfile({ level })}
          />
        </Card>
      ) : null}

      {profile && accountsEnabled ? (
        <Card style={styles.card}>
          <Text style={styles.label}>Account</Text>
          {profile.email ? (
            <>
              <Text style={styles.muted}>Signed in as {profile.email}</Text>
              <Button
                label="Sign out"
                variant="secondary"
                onPress={async () => {
                  await signOut().catch(() => {});
                  saveProfile({ ...profile, email: undefined });
                }}
              />
            </>
          ) : (
            <>
              <Text style={styles.muted}>Sign in to keep your profile if you change phones.</Text>
              <AccountForm profile={profile} onSignedIn={(email) => editProfile({ email })} />
            </>
          )}
        </Card>
      ) : null}

      <Card style={styles.card}>
        <View style={styles.row}>
          <Text style={styles.label}>Daily reminder</Text>
          <Switch
            value={reminderEnabled}
            onValueChange={(v) => apply(v, reminderHour, reminderMinute)}
            trackColor={{ true: colors.accentDim, false: colors.cardBorder }}
            thumbColor={reminderEnabled ? colors.accent : colors.muted}
          />
        </View>
        <View style={styles.row}>
          <Button label="−30m" variant="secondary" onPress={() => shift(-30)} />
          <Text style={styles.time}>{formatTime(reminderHour, reminderMinute)}</Text>
          <Button label="+30m" variant="secondary" onPress={() => shift(30)} />
        </View>
        {error ? <Text style={styles.error}>{error}</Text> : null}
      </Card>

      <Card style={styles.card}>
        <Text style={styles.label}>Progress</Text>
        <Text style={styles.muted}>
          {Object.keys(data.history).length} drills completed · best streak {data.streak.best} ·
          best sprint {data.sprintBest}
        </Text>
        <Button label="Reset progress" variant="secondary" onPress={confirmReset} />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  h1: { color: colors.text, fontSize: 32, fontWeight: '800', marginTop: spacing.sm },
  card: { gap: spacing.md },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  label: { color: colors.text, fontSize: 17, fontWeight: '600' },
  subLabel: { color: colors.muted, fontSize: 13, fontWeight: '600' },
  time: { color: colors.text, fontSize: 24, fontWeight: '700', fontVariant: ['tabular-nums'] },
  muted: { color: colors.muted, fontSize: 14, lineHeight: 20 },
  error: { color: colors.danger, fontSize: 14 },
});
