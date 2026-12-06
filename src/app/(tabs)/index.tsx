import { Link } from 'expo-router';
import { useMemo, useState } from 'react';
import { Share, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { QuestionCard } from '@/components/QuestionCard';
import { Screen } from '@/components/Screen';
import { SessionSummaryCard } from '@/components/SessionSummaryCard';
import { buildDailyDrill } from '@/lib/daily';
import { daysBetween, toDateKey } from '@/lib/dates';
import { formatShareText, drillNumber } from '@/lib/share';
import { summarize } from '@/lib/stats';
import { completedToday, displayedStreak } from '@/lib/streak';
import type { AttemptResult } from '@/lib/types';
import { useAppData } from '@/state/AppDataContext';
import type { DailyRecord } from '@/state/model';
import { colors, spacing } from '@/theme';

export default function TodayScreen() {
  const { data, loaded, completeDaily, recordAttempt } = useAppData();
  const today = toDateKey(new Date());
  const level = data.profile?.level ?? 'intermediate';
  const questions = useMemo(() => buildDailyDrill(today, level), [today, level]);
  const [results, setResults] = useState<AttemptResult[] | null>(null);

  if (!loaded) return <Screen>{null}</Screen>;

  const done = completedToday(data.streak, today);
  const streak = displayedStreak(data.streak, today);
  const record = data.history[today];

  const onAnswer = (correct: boolean, ms: number) => {
    const current = results ?? [];
    const question = questions[current.length]!;
    recordAttempt(question, correct, ms);
    const next = [...current, { questionId: question.id, correct, ms }];
    if (next.length === questions.length) {
      completeDaily(next);
      setResults(null);
    } else {
      setResults(next);
    }
  };

  const share = () => {
    if (!record) return;
    const marks = record.marks ?? toResults(record).map((r) => r.correct);
    Share.share({
      message: formatShareText({ dateKey: today, level, marks, totalMs: record.totalMs, streak }),
    }).catch(() => {});
  };

  return (
    <Screen>
      <Text style={styles.h1}>{data.profile ? `Hi, ${data.profile.name}` : 'Daily Drill'}</Text>
      <StreakBanner streak={streak} best={data.streak.best} freezes={data.streak.freezes ?? 0} />

      {results !== null ? (
        <QuestionCard
          key={questions[results.length]!.id}
          question={questions[results.length]!}
          progressLabel={`${results.length + 1} / ${questions.length}`}
          onDone={onAnswer}
        />
      ) : done && record ? (
        <>
          <SessionSummaryCard
            summary={summarize(toResults(record))}
            title={`Drill #${drillNumber(today)}: done ✅`}
          />
          {record.marks ? (
            <Text style={styles.grid}>{record.marks.map((m) => (m ? '🟩' : '🟥')).join(' ')}</Text>
          ) : null}
          <Button label="Share result" onPress={share} testID="share-daily" />
          <Link href="/leaderboard" asChild>
            <Button label="See today's leaderboard" variant="secondary" />
          </Link>
          <Text style={styles.muted}>
            A new drill unlocks at midnight. Want more? Try Practice.
          </Text>
        </>
      ) : (
        <Card style={styles.startCard}>
          <Text style={styles.cardTitle}>Today&apos;s five</Text>
          <Text style={styles.muted}>
            Three mental-math warm-ups, one problem-solving question and one game theory question.
            Everyone at your level gets the same set today.
          </Text>
          <Button label="Start" onPress={() => setResults([])} testID="start-daily" />
        </Card>
      )}

      <WeekStrip history={data.history} today={today} />
    </Screen>
  );
}

/** Turn a stored day record back into the shape `summarize` expects. */
function toResults(r: DailyRecord): AttemptResult[] {
  return Array.from({ length: r.total }, (_, i) => ({
    questionId: String(i),
    correct: r.marks ? (r.marks[i] ?? false) : i < r.correct,
    ms: r.totalMs / r.total,
  }));
}

function StreakBanner({
  streak,
  best,
  freezes,
}: {
  streak: number;
  best: number;
  freezes: number;
}) {
  return (
    <Card style={styles.streak}>
      <View>
        <Text style={styles.streakValue} testID="streak-count">
          🔥 {streak}
        </Text>
        <Text style={styles.muted}>
          day streak{freezes > 0 ? ` · 🧊 ${freezes} freeze${freezes > 1 ? 's' : ''}` : ''}
        </Text>
      </View>
      <View style={styles.right}>
        <Text style={styles.bestValue}>{best}</Text>
        <Text style={styles.muted}>best</Text>
      </View>
    </Card>
  );
}

function WeekStrip({ history, today }: { history: Record<string, unknown>; today: string }) {
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return toDateKey(d);
  });
  return (
    <Card style={styles.week}>
      {days.map((key) => {
        const isToday = daysBetween(key, today) === 0;
        const done = key in history;
        return (
          <View key={key} style={styles.day}>
            <View
              style={[
                styles.dot,
                done && { backgroundColor: colors.accent },
                isToday && { borderColor: colors.accent },
              ]}
            />
            <Text style={styles.dayLabel}>
              {new Date(`${key}T12:00:00`).toLocaleDateString('en-US', { weekday: 'narrow' })}
            </Text>
          </View>
        );
      })}
    </Card>
  );
}

const styles = StyleSheet.create({
  h1: { color: colors.text, fontSize: 32, fontWeight: '800', marginTop: spacing.sm },
  muted: { color: colors.muted, fontSize: 14, lineHeight: 20 },
  streak: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  streakValue: { color: colors.text, fontSize: 32, fontWeight: '800' },
  right: { alignItems: 'flex-end' },
  bestValue: { color: colors.warning, fontSize: 24, fontWeight: '700' },
  startCard: { gap: spacing.md },
  grid: { fontSize: 28, textAlign: 'center', letterSpacing: 2 },
  cardTitle: { color: colors.text, fontSize: 20, fontWeight: '700' },
  week: { flexDirection: 'row', justifyContent: 'space-between' },
  day: { alignItems: 'center', gap: 6 },
  dot: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.bg,
    borderWidth: 2,
    borderColor: colors.cardBorder,
  },
  dayLabel: { color: colors.muted, fontSize: 12 },
});
