import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { Button } from '@/components/Button';
import { QuestionCard } from '@/components/QuestionCard';
import { Screen } from '@/components/Screen';
import { SessionSummaryCard } from '@/components/SessionSummaryCard';
import { Sprint } from '@/components/Sprint';
import { buildPracticeSet } from '@/lib/daily';
import { ratingFor } from '@/lib/rating';
import { summarize } from '@/lib/stats';
import { TRACK_LABELS, type AttemptResult, type BankTrack } from '@/lib/types';
import { useAppData } from '@/state/AppDataContext';
import { colors } from '@/theme';

const PACK_SIZE = 8;
const TRACKS: readonly BankTrack[] = ['puzzle', 'gametheory', 'quant', 'finance', 'swe'];

export default function SessionScreen() {
  const { mode } = useLocalSearchParams<{ mode: string }>();
  if (mode === 'sprint') {
    return (
      <Screen>
        <Stack.Screen options={{ title: '2-minute sprint' }} />
        <Sprint />
      </Screen>
    );
  }
  if (TRACKS.includes(mode as BankTrack)) return <Pack track={mode as BankTrack} />;
  return (
    <Screen>
      <Text style={styles.muted}>Unknown practice mode.</Text>
    </Screen>
  );
}

function Pack({ track }: { track: BankTrack }) {
  const router = useRouter();
  const { data, recordAttempt } = useAppData();
  const level = data.profile?.level ?? 'intermediate';
  // Snapshot the rating when a pack starts so questions don't change mid-pack.
  const [start, setStart] = useState(() => ({
    seed: Date.now(),
    rating: ratingFor(data.ratings, track, level),
  }));
  const questions = useMemo(
    () => buildPracticeSet(track, PACK_SIZE, start.seed, level, start.rating),
    [track, start, level],
  );
  const [results, setResults] = useState<AttemptResult[]>([]);
  const finished = results.length === questions.length;

  return (
    <Screen>
      <Stack.Screen options={{ title: TRACK_LABELS[track] }} />
      {finished ? (
        <>
          <SessionSummaryCard summary={summarize(results)} title="Pack complete" />
          <Text style={styles.muted}>
            {TRACK_LABELS[track]} rating: {ratingFor(data.ratings, track, level)}
          </Text>
          <Button
            label="Another pack"
            onPress={() => {
              setResults([]);
              setStart({ seed: Date.now(), rating: ratingFor(data.ratings, track, level) });
            }}
          />
          <Button label="Done" variant="secondary" onPress={() => router.back()} />
        </>
      ) : (
        <QuestionCard
          key={`${start.seed}-${results.length}`}
          question={questions[results.length]!}
          progressLabel={`${results.length + 1} / ${questions.length}`}
          onDone={(correct, ms) => {
            const question = questions[results.length]!;
            recordAttempt(question, correct, ms);
            setResults((r) => [...r, { questionId: question.id, correct, ms }]);
          }}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  muted: { color: colors.muted, fontSize: 15 },
});
