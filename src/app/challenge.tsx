import { Stack, useLocalSearchParams } from 'expo-router';
import { Text } from 'react-native';

import { Screen } from '@/components/Screen';
import { Sprint } from '@/components/Sprint';
import { colors } from '@/theme';

/** Opened from a shared link: dailydrill://challenge?seed=…&score=…&from=… */
export default function ChallengeScreen() {
  const params = useLocalSearchParams<{ seed?: string; score?: string; from?: string }>();
  const seed = Number(params.seed);
  const score = Number(params.score);
  const valid = Number.isInteger(seed) && Number.isInteger(score) && score >= 0;

  return (
    <Screen>
      <Stack.Screen options={{ title: 'Sprint challenge' }} />
      {valid ? (
        <Sprint challenge={{ seed, score, from: (params.from ?? 'A friend').slice(0, 40) }} />
      ) : (
        <Text style={{ color: colors.muted }}>This challenge link is broken.</Text>
      )}
    </Screen>
  );
}
