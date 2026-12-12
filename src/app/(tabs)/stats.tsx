import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Screen } from '@/components/Screen';
import { toDateKey } from '@/lib/dates';
import { LEVELS } from '@/lib/profile';
import { ratingFor, suggestedLevel } from '@/lib/rating';
import { formatSeconds, statsByTrack, weakestTrack } from '@/lib/stats';
import { displayedStreak } from '@/lib/streak';
import { TRACK_LABELS } from '@/lib/types';
import { useAppData } from '@/state/AppDataContext';
import { colors, spacing } from '@/theme';

const DAYS = 28;

export default function StatsScreen() {
  const { data, saveProfile } = useAppData();
  const level = data.profile?.level ?? 'intermediate';
  const today = toDateKey(new Date());
  const tracks = statsByTrack(data.log);
  const weakest = weakestTrack(tracks);
  const suggestion = suggestedLevel(data.ratings, level);
  const drills = Object.values(data.history);
  const drillAccuracy = drills.length
    ? drills.reduce((s, d) => s + d.correct, 0) / drills.reduce((s, d) => s + d.total, 0)
    : 0;

  return (
    <Screen>
      <Text style={styles.h1}>Stats</Text>

      <View style={styles.tiles}>
        <Tile label="Streak" value={`🔥 ${displayedStreak(data.streak, today)}`} />
        <Tile label="Best streak" value={String(data.streak.best)} />
        <Tile label="Drills" value={String(drills.length)} />
        <Tile label="Drill accuracy" value={`${Math.round(drillAccuracy * 100)}%`} />
        <Tile label="Sprint best" value={String(data.sprintBest)} />
        <Tile label="Answers" value={String(data.log.length)} />
      </View>

      {suggestion && data.profile ? (
        <Card style={[styles.card, styles.suggest]}>
          <Text style={styles.cardTitle}>
            {suggestion === 'advanced' || (suggestion === 'intermediate' && level === 'beginner')
              ? `You're ready for ${LEVELS.find((l) => l.value === suggestion)?.label} 🚀`
              : `${LEVELS.find((l) => l.value === suggestion)?.label} might suit you better`}
          </Text>
          <Text style={styles.muted}>Based on your ratings in the daily drill topics.</Text>
          <Button
            label="Switch level"
            onPress={() => data.profile && saveProfile({ ...data.profile, level: suggestion })}
          />
        </Card>
      ) : null}

      <Card style={styles.card}>
        <Text style={styles.cardTitle}>Last {DAYS} days</Text>
        <Heatmap history={data.history} />
      </Card>

      <Card style={styles.card}>
        <Text style={styles.cardTitle}>Topics</Text>
        {tracks.length === 0 ? (
          <Text style={styles.muted}>Answer a few questions and your topics show up here.</Text>
        ) : (
          tracks.map((t) => {
            const rating = ratingFor(data.ratings, t.track, level);
            return (
              <View key={t.track} style={styles.topic}>
                <View style={styles.topicHeader}>
                  <Text style={styles.topicName}>{TRACK_LABELS[t.track]}</Text>
                  <Text style={styles.rating}>{rating}</Text>
                </View>
                <View style={styles.barTrack}>
                  <View style={[styles.barFill, { width: `${Math.round(t.accuracy * 100)}%` }]} />
                </View>
                <Text style={styles.muted}>
                  {Math.round(t.accuracy * 100)}% of {t.attempted} · avg{' '}
                  {formatSeconds(t.averageMs)}
                </Text>
              </View>
            );
          })
        )}
        {weakest ? (
          <Text style={styles.tip}>
            Weakest topic: {TRACK_LABELS[weakest.track]}. A practice pack there will move your
            rating fastest.
          </Text>
        ) : null}
        <Text style={styles.muted}>
          Ratings work like chess Elo: beating harder questions raises them more.
        </Text>
      </Card>
    </Screen>
  );
}

function Tile({ label, value }: { label: string; value: string }) {
  return (
    <Card style={styles.tile}>
      <Text style={styles.tileValue}>{value}</Text>
      <Text style={styles.muted}>{label}</Text>
    </Card>
  );
}

function Heatmap({ history }: { history: Record<string, { correct: number; total: number }> }) {
  const days = Array.from({ length: DAYS }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (DAYS - 1 - i));
    return toDateKey(d);
  });
  return (
    <View style={styles.heatmap}>
      {days.map((key) => {
        const r = history[key];
        const share = r ? r.correct / r.total : null;
        return (
          <View
            key={key}
            accessibilityLabel={r ? `${key}: ${r.correct} of ${r.total}` : `${key}: missed`}
            style={[
              styles.cell,
              share !== null && { backgroundColor: colors.accent, opacity: 0.35 + 0.65 * share },
            ]}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  h1: { color: colors.text, fontSize: 32, fontWeight: '800', marginTop: spacing.sm },
  tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  tile: { width: '31%', alignItems: 'center', padding: spacing.sm },
  tileValue: { color: colors.text, fontSize: 20, fontWeight: '700' },
  card: { gap: spacing.md },
  suggest: { borderColor: colors.accent },
  cardTitle: { color: colors.text, fontSize: 18, fontWeight: '700' },
  muted: { color: colors.muted, fontSize: 13, lineHeight: 18 },
  tip: { color: colors.warning, fontSize: 14, lineHeight: 20 },
  topic: { gap: 6 },
  topicHeader: { flexDirection: 'row', justifyContent: 'space-between' },
  topicName: { color: colors.text, fontSize: 16, fontWeight: '600' },
  rating: { color: colors.accent, fontSize: 16, fontWeight: '700', fontVariant: ['tabular-nums'] },
  barTrack: { height: 8, borderRadius: 4, backgroundColor: colors.bg, overflow: 'hidden' },
  barFill: { height: 8, backgroundColor: colors.accent },
  heatmap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  cell: {
    width: 32,
    height: 32,
    borderRadius: 6,
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
});
