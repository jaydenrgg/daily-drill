import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import { Platform, StyleSheet, Text, TextInput, View } from 'react-native';

import { formatAnswer, isCorrect, parseAnswer } from '@/lib/answers';
import { formatSeconds } from '@/lib/stats';
import { TRACK_LABELS, type Question } from '@/lib/types';
import { colors, spacing } from '@/theme';

import { Button } from './Button';
import { Card } from './Card';
import { useElapsed } from './useElapsed';

/** Render with `key={question.id}` so each question starts with fresh state. */
interface Props {
  question: Question;
  /** e.g. "2 / 5"; omit in sprint mode. */
  progressLabel?: string;
  /** Sprint mode: no explanation step, move on immediately after each answer. */
  instant?: boolean;
  onDone: (correct: boolean, ms: number) => void;
}

type Phase = { kind: 'answering' } | { kind: 'feedback'; correct: boolean; ms: number };

export function QuestionCard({ question, progressLabel, instant = false, onDone }: Props) {
  const [input, setInput] = useState('');
  const [phase, setPhase] = useState<Phase>({ kind: 'answering' });
  const [startedAt] = useState(() => Date.now());
  const elapsed = useElapsed(startedAt, phase.kind === 'answering' && !instant);

  const submit = (skipped = false) => {
    if (phase.kind !== 'answering') return;
    if (!skipped && !parseAnswer(input)) return;
    const correct = !skipped && isCorrect(input, question);
    const ms = Date.now() - startedAt;
    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(
        correct ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error,
      ).catch(() => {});
    }
    if (instant) {
      onDone(correct, ms);
    } else {
      setPhase({ kind: 'feedback', correct, ms });
    }
  };

  const canSubmit = parseAnswer(input) !== null;

  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.tag}>
          {TRACK_LABELS[question.track]} · {'●'.repeat(question.difficulty)}
          {'○'.repeat(3 - question.difficulty)}
        </Text>
        <Text style={styles.meta}>
          {progressLabel ? `${progressLabel}  ` : ''}
          {!instant && formatSeconds(phase.kind === 'feedback' ? phase.ms : elapsed)}
        </Text>
      </View>

      <Text
        style={[styles.prompt, question.track === 'arithmetic' && styles.promptBig]}
        testID="question-prompt"
      >
        {question.prompt}
      </Text>

      <View style={styles.inputRow}>
        <TextInput
          value={input}
          onChangeText={setInput}
          editable={phase.kind === 'answering'}
          autoFocus
          placeholder="Your answer"
          placeholderTextColor={colors.muted}
          keyboardType={Platform.OS === 'ios' ? 'numbers-and-punctuation' : 'default'}
          returnKeyType="done"
          onSubmitEditing={() => submit()}
          submitBehavior="submit"
          style={styles.input}
          testID="answer-input"
        />
        {question.unit ? <Text style={styles.unit}>{question.unit}</Text> : null}
      </View>

      {phase.kind === 'answering' ? (
        <View style={styles.actions}>
          <Button
            label="Submit"
            onPress={() => submit()}
            disabled={!canSubmit}
            style={styles.flex}
          />
          {!instant && <Button label="Skip" variant="secondary" onPress={() => submit(true)} />}
        </View>
      ) : (
        <View style={styles.feedback}>
          <Text style={[styles.verdict, { color: phase.correct ? colors.accent : colors.danger }]}>
            {phase.correct ? 'Correct' : `Answer: ${formatAnswer(question)}`}
          </Text>
          {question.explanation ? (
            <Text style={styles.explanation}>{question.explanation}</Text>
          ) : null}
          <Button label="Next" onPress={() => onDone(phase.correct, phase.ms)} />
        </View>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.md },
  header: { flexDirection: 'row', justifyContent: 'space-between' },
  tag: { color: colors.accent, fontWeight: '600', fontSize: 13 },
  meta: { color: colors.muted, fontVariant: ['tabular-nums'], fontSize: 13 },
  prompt: { color: colors.text, fontSize: 20, lineHeight: 28, fontWeight: '500' },
  promptBig: { fontSize: 40, lineHeight: 48, fontWeight: '700', textAlign: 'center' },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  input: {
    flex: 1,
    backgroundColor: colors.bg,
    color: colors.text,
    fontSize: 22,
    padding: spacing.md,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
  unit: { color: colors.muted, fontSize: 18 },
  actions: { flexDirection: 'row', gap: spacing.sm },
  flex: { flex: 1 },
  feedback: { gap: spacing.sm },
  verdict: { fontSize: 18, fontWeight: '700' },
  explanation: { color: colors.muted, fontSize: 15, lineHeight: 22 },
});
