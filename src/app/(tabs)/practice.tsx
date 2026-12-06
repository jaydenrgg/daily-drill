import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text } from 'react-native';

import { Card } from '@/components/Card';
import { Screen } from '@/components/Screen';
import { questionsForTrack } from '@/lib/bank';
import { useAppData } from '@/state/AppDataContext';
import { colors, spacing } from '@/theme';

const PACKS = [
  { mode: 'quant', title: 'Quant', blurb: 'Probability, expected value and brainteasers.' },
  { mode: 'finance', title: 'Finance', blurb: 'Valuation, accounting and time value of money.' },
  { mode: 'swe', title: 'Software', blurb: 'Bits, complexity, trees and counting.' },
] as const;

export default function PracticeScreen() {
  const { data } = useAppData();
  return (
    <Screen>
      <Text style={styles.h1}>Practice</Text>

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

      {PACKS.map((p) => (
        <Link key={p.mode} href={`/session/${p.mode}`} asChild>
          <Pressable>
            <Card style={styles.pack}>
              <Text style={styles.title}>{p.title}</Text>
              <Text style={styles.blurb}>
                {p.blurb} {questionsForTrack(p.mode).length} questions.
              </Text>
            </Card>
          </Pressable>
        </Link>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  h1: { color: colors.text, fontSize: 32, fontWeight: '800', marginTop: spacing.sm },
  pack: { gap: spacing.xs },
  sprint: { borderColor: colors.accent },
  title: { color: colors.text, fontSize: 18, fontWeight: '700' },
  blurb: { color: colors.muted, fontSize: 14, lineHeight: 20 },
});
