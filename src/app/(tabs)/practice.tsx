import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text } from 'react-native';

import { Card } from '@/components/Card';
import { Screen } from '@/components/Screen';
import { questionsForTrack } from '@/lib/bank';
import { difficultiesFor, LEVELS, packsForGoal } from '@/lib/profile';
import { TRACK_LABELS, type BankTrack } from '@/lib/types';
import { useAppData } from '@/state/AppDataContext';
import { colors, spacing } from '@/theme';

const BLURBS: Record<BankTrack, string> = {
  puzzle: 'Logic puzzles and classic brainteasers.',
  gametheory: 'Strategy, bluffing and Nash equilibria.',
  quant: 'Probability, expected value and brainteasers.',
  finance: 'Valuation, accounting and time value of money.',
  swe: 'Bits, complexity, trees and counting.',
};

export default function PracticeScreen() {
  const { data } = useAppData();
  const goal = data.profile?.goal ?? 'brain';
  const level = data.profile?.level ?? 'intermediate';
  const { forYou, more } = packsForGoal(goal);
  const levelLabel = LEVELS.find((l) => l.value === level)?.label;

  const pack = (track: BankTrack) => (
    <Link key={track} href={`/session/${track}`} asChild>
      <Pressable>
        <Card style={styles.pack}>
          <Text style={styles.title}>{TRACK_LABELS[track]}</Text>
          <Text style={styles.blurb}>
            {BLURBS[track]} {questionsForTrack(track, difficultiesFor(level)).length} at your level.
          </Text>
        </Card>
      </Pressable>
    </Link>
  );

  return (
    <Screen>
      <Text style={styles.h1}>Practice</Text>
      <Text style={styles.muted}>
        Showing {levelLabel} questions. Change your level in Settings.
      </Text>

      <Link href="/session/sprint" asChild>
        <Pressable>
          <Card style={[styles.pack, styles.sprint]}>
            <Text style={styles.title}>⚡ 2-minute sprint</Text>
            <Text style={styles.blurb}>
              Rapid-fire arithmetic, like trading-firm speed tests. Best: {data.sprintBest}
            </Text>
          </Card>
        </Pressable>
      </Link>

      <Text style={styles.h2}>For you</Text>
      {forYou.map(pack)}

      <Text style={styles.h2}>Explore</Text>
      {more.map(pack)}
    </Screen>
  );
}

const styles = StyleSheet.create({
  h1: { color: colors.text, fontSize: 32, fontWeight: '800', marginTop: spacing.sm },
  h2: { color: colors.text, fontSize: 18, fontWeight: '700', marginTop: spacing.sm },
  muted: { color: colors.muted, fontSize: 14 },
  pack: { gap: spacing.xs },
  sprint: { borderColor: colors.accent },
  title: { color: colors.text, fontSize: 18, fontWeight: '700' },
  blurb: { color: colors.muted, fontSize: 14, lineHeight: 20 },
});
