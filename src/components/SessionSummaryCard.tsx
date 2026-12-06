import { StyleSheet, Text, View } from 'react-native';

import { formatSeconds, type SessionSummary } from '@/lib/stats';
import { colors, spacing } from '@/theme';

import { Card } from './Card';

export function SessionSummaryCard({ summary, title }: { summary: SessionSummary; title: string }) {
  return (
    <Card style={styles.card}>
      <Text style={styles.title}>{title}</Text>
      <View style={styles.row}>
        <Stat label="Score" value={`${summary.correct}/${summary.total}`} />
        <Stat label="Time" value={formatSeconds(summary.totalMs)} />
        <Stat label="Avg" value={formatSeconds(summary.averageMs)} />
      </View>
    </Card>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.value}>{value}</Text>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.md },
  title: { color: colors.text, fontSize: 18, fontWeight: '700' },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  stat: { alignItems: 'center', flex: 1 },
  value: { color: colors.accent, fontSize: 24, fontWeight: '700', fontVariant: ['tabular-nums'] },
  label: { color: colors.muted, fontSize: 13, marginTop: 2 },
});
