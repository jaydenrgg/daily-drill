import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { Button } from '@/components/Button';
import { QuestionCard } from '@/components/QuestionCard';
import { Screen } from '@/components/Screen';
import { SessionSummaryCard } from '@/components/SessionSummaryCard';
import { buildPracticeSet, sprintQuestion } from '@/lib/daily';
import { summarize } from '@/lib/stats';
import { TRACK_LABELS, type AttemptResult, type BankTrack } from '@/lib/types';
import { useAppData } from '@/state/AppDataContext';
import { colors } from '@/theme';

const SPRINT_MS = 120_000;
const PACK_SIZE = 8;
const TRACKS: readonly BankTrack[] = ['puzzle', 'gametheory', 'quant', 'finance', 'swe'];

export default function SessionScreen() {
  const { mode } = useLocalSearchParams<{ mode: string }>();
  if (mode === 'sprint') return <Sprint />;
  if (TRACKS.includes(mode as BankTrack)) return <Pack track={mode as BankTrack} />;
  return (
    <Screen>
      <Text style={styles.muted}>Unknown practice mode.</Text>
    </Screen>
  );
}

function Pack({ track }: { track: BankTrack }) {
  const router = useRouter();
  const { data } = useAppData();
  const level = data.profile?.level;
  const [seed, setSeed] = useState(() => Date.now());
  const questions = useMemo(
    () => buildPracticeSet(track, PACK_SIZE, seed, level),
    [track, seed, level],
  );
  const [results, setResults] = useState<AttemptResult[]>([]);
  const finished = results.length === questions.length;

  return (
    <Screen>
      <Stack.Screen options={{ title: TRACK_LABELS[track] }} />
      {finished ? (
        <>
          <SessionSummaryCard summary={summarize(results)} title="Pack complete" />
          <Button
            label="Another pack"
            onPress={() => {
              setResults([]);
              setSeed(Date.now());
            }}
          />
          <Button label="Done" variant="secondary" onPress={() => router.back()} />
        </>
      ) : (
        <QuestionCard
          key={`${seed}-${results.length}`}
          question={questions[results.length]!}
          progressLabel={`${results.length + 1} / ${questions.length}`}
          onDone={(correct, ms) =>
            setResults((r) => [...r, { questionId: questions[r.length]!.id, correct, ms }])
          }
        />
      )}
    </Screen>
  );
}

function Sprint() {
  const { data, recordSprint } = useAppData();
  const [seed, setSeed] = useState<number | null>(null);
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [remaining, setRemaining] = useState(SPRINT_MS);
  const running = seed !== null && remaining > 0;

  useEffect(() => {
    if (seed === null) return;
    const endsAt = Date.now() + SPRINT_MS;
    const timer = setInterval(() => {
      const left = Math.max(0, endsAt - Date.now());
      setRemaining(left);
      if (left === 0) clearInterval(timer);
    }, 200);
    return () => clearInterval(timer);
  }, [seed]);

  useEffect(() => {
    if (seed !== null && remaining === 0) recordSprint(score);
  }, [seed, remaining, score, recordSprint]);

  const start = () => {
    setIndex(0);
    setScore(0);
    setRemaining(SPRINT_MS);
    setSeed(Date.now());
  };

  return (
    <Screen>
      <Stack.Screen options={{ title: '2-minute sprint' }} />
      {seed === null ? (
        <>
          <Text style={styles.body}>
            Answer as many as you can in two minutes. Wrong answers don&apos;t cost points, so keep
            moving. Your best is {data.sprintBest}.
          </Text>
          <Button label="Go" onPress={start} />
        </>
      ) : running ? (
        <>
          <Text style={styles.clock}>
            {Math.ceil(remaining / 1000)}s · {score} correct
          </Text>
          <QuestionCard
            key={index}
            instant
            question={sprintQuestion(seed, index, data.profile?.level)}
            onDone={(correct) => {
              if (correct) setScore((s) => s + 1);
              setIndex((i) => i + 1);
            }}
          />
        </>
      ) : (
        <>
          <Text style={styles.big}>{score}</Text>
          <Text style={styles.body}>
            correct out of {index} attempted.{' '}
            {score >= data.sprintBest && score > 0 ? 'New best! 🎉' : `Best: ${data.sprintBest}`}
          </Text>
          <Button label="Try again" onPress={start} />
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  muted: { color: colors.muted },
  body: { color: colors.text, fontSize: 16, lineHeight: 24 },
  clock: { color: colors.accent, fontSize: 20, fontWeight: '700', fontVariant: ['tabular-nums'] },
  big: { color: colors.accent, fontSize: 72, fontWeight: '800', textAlign: 'center' },
});
