import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { Card } from '@/components/Card';
import { ChoiceList } from '@/components/ChoiceList';
import { Screen } from '@/components/Screen';
import { toDateKey } from '@/lib/dates';
import { fetchLeaderboard, type LeaderboardResult, type RankedEntry } from '@/lib/leaderboard';
import { LEVELS, type Level } from '@/lib/profile';
import { drillNumber } from '@/lib/share';
import { formatSeconds } from '@/lib/stats';
import { accountsEnabled } from '@/lib/supabase';
import { useAppData } from '@/state/AppDataContext';
import { colors, spacing } from '@/theme';

export default function LeaderboardScreen() {
  const { data } = useAppData();
  const today = toDateKey(new Date());
  const [level, setLevel] = useState<Level>(data.profile?.level ?? 'intermediate');
  const [result, setResult] = useState<LeaderboardResult | null>(null);

  useEffect(() => {
    if (!accountsEnabled) return;
    let cancelled = false;
    fetchLeaderboard(today, level).then((r) => {
      if (!cancelled) setResult(r);
    });
    return () => {
      cancelled = true;
      setResult(null);
    };
  }, [today, level]);

  if (!accountsEnabled) {
    return (
      <Screen>
        <Text style={styles.muted}>
          Leaderboards switch on once accounts are set up for this app.
        </Text>
      </Screen>
    );
  }

  return (
    <Screen>
      <Text style={styles.h1}>Drill #{drillNumber(today)}</Text>
      <ChoiceList
        options={LEVELS.map(({ value, label }) => ({ value, label }))}
        value={level}
        onChange={setLevel}
      />
      {!data.profile?.email ? (
        <Text style={styles.tip}>Sign in from Settings to put your score on the board.</Text>
      ) : null}

      {result === null ? (
        <ActivityIndicator color={colors.accent} />
      ) : !result.ok ? (
        <Text style={styles.error}>{result.error}</Text>
      ) : result.entries.length === 0 ? (
        <Text style={styles.muted}>No scores yet today. Be the first.</Text>
      ) : (
        <Card style={styles.card}>
          {result.entries.map((e) => (
            <Row key={e.userId} entry={e} mine={e.userId === result.me?.userId} />
          ))}
          {result.me && !result.entries.some((e) => e.userId === result.me?.userId) ? (
            <>
              <Text style={styles.muted}>…</Text>
              <Row entry={result.me} mine />
            </>
          ) : null}
        </Card>
      )}
    </Screen>
  );
}

function Row({ entry, mine }: { entry: RankedEntry; mine: boolean }) {
  return (
    <View style={[styles.row, mine && styles.mine]}>
      <Text style={styles.rank}>{entry.rank}</Text>
      <Text style={styles.name} numberOfLines={1}>
        {entry.displayName}
        {mine ? ' (you)' : ''}
      </Text>
      <Text style={styles.score}>
        {entry.correct}/5 · {formatSeconds(entry.totalMs)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  h1: { color: colors.text, fontSize: 28, fontWeight: '800' },
  muted: { color: colors.muted, fontSize: 15, lineHeight: 22 },
  tip: { color: colors.warning, fontSize: 14 },
  error: { color: colors.danger, fontSize: 14 },
  card: { gap: spacing.xs, padding: spacing.sm },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.sm,
    borderRadius: 8,
    gap: spacing.sm,
  },
  mine: { backgroundColor: '#11261A' },
  rank: { color: colors.muted, width: 32, fontWeight: '700', fontVariant: ['tabular-nums'] },
  name: { color: colors.text, flex: 1, fontSize: 16 },
  score: { color: colors.accent, fontWeight: '700', fontVariant: ['tabular-nums'] },
});
