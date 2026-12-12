import * as Linking from 'expo-linking';
import { useEffect, useState } from 'react';
import { Share, StyleSheet, Text } from 'react-native';

import { sprintQuestion } from '@/lib/daily';
import { ratingFor } from '@/lib/rating';
import { formatChallengeText } from '@/lib/share';
import { useAppData } from '@/state/AppDataContext';
import { colors } from '@/theme';

import { Button } from './Button';
import { QuestionCard } from './QuestionCard';

export const SPRINT_MS = 120_000;

interface Props {
  /**
   * A friend challenge: a fixed seed so both players get identical questions,
   * and the score to beat. Without it the sprint adapts to your rating.
   */
  challenge?: { seed: number; score: number; from: string };
}

export function Sprint({ challenge }: Props) {
  const { data, recordSprint, recordAttempt } = useAppData();
  const level = data.profile?.level ?? 'intermediate';
  // The rating is fixed when a run starts so questions don't shift mid-run.
  const [run, setRun] = useState<{ seed: number; rating?: number } | null>(null);
  const seed = run?.seed ?? null;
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
    setRun(
      challenge
        ? { seed: challenge.seed }
        : { seed: Date.now(), rating: ratingFor(data.ratings, 'arithmetic', level) },
    );
  };

  const question =
    seed === null
      ? null
      : challenge
        ? sprintQuestion(seed, index, 'intermediate')
        : sprintQuestion(seed, index, level, run?.rating);

  const shareChallenge = async () => {
    if (seed === null) return;
    const url = Linking.createURL('/challenge', {
      queryParams: {
        seed: String(seed),
        score: String(score),
        from: data.profile?.name ?? 'A friend',
      },
    });
    await Share.share({
      message: formatChallengeText({ name: data.profile?.name ?? 'I', score, url }),
    }).catch(() => {});
  };

  if (seed === null || !question) {
    return (
      <>
        {challenge ? <Text style={styles.big}>{challenge.score}</Text> : null}
        <Text style={styles.body}>
          {challenge
            ? `${challenge.from} scored ${challenge.score}. You get the same questions and the same two minutes. Beat it.`
            : `Answer as many as you can in two minutes. The questions adapt to you, and wrong answers don't cost points. Your best is ${data.sprintBest}.`}
        </Text>
        <Button label="Go" onPress={start} testID="sprint-go" />
      </>
    );
  }

  if (running) {
    return (
      <>
        <Text style={styles.clock}>
          {Math.ceil(remaining / 1000)}s · {score} correct
          {challenge ? ` · target ${challenge.score}` : ''}
        </Text>
        <QuestionCard
          key={index}
          instant
          question={question}
          onDone={(correct, ms) => {
            recordAttempt(question, correct, ms);
            if (correct) setScore((s) => s + 1);
            setIndex((i) => i + 1);
          }}
        />
      </>
    );
  }

  const beat = challenge && score > challenge.score;
  return (
    <>
      <Text style={styles.big}>{score}</Text>
      <Text style={styles.body}>
        correct out of {index} attempted.{' '}
        {challenge
          ? beat
            ? `You beat ${challenge.from}! 🎉`
            : `${challenge.from} wins this time.`
          : score >= data.sprintBest && score > 0
            ? 'New best! 🎉'
            : `Best: ${data.sprintBest}`}
      </Text>
      <Button label="Challenge a friend" onPress={shareChallenge} />
      {!challenge ? <Button label="Try again" variant="secondary" onPress={start} /> : null}
    </>
  );
}

const styles = StyleSheet.create({
  body: { color: colors.text, fontSize: 16, lineHeight: 24 },
  clock: { color: colors.accent, fontSize: 20, fontWeight: '700', fontVariant: ['tabular-nums'] },
  big: { color: colors.accent, fontSize: 72, fontWeight: '800', textAlign: 'center' },
});
