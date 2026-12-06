import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, spacing } from '@/theme';

interface Option<T extends string> {
  value: T;
  label: string;
  blurb?: string;
}

interface Props<T extends string> {
  options: Option<T>[];
  value: T | null;
  onChange: (value: T) => void;
}

/** A vertical list of selectable rows, one of which can be chosen. */
export function ChoiceList<T extends string>({ options, value, onChange }: Props<T>) {
  return (
    <View style={styles.list} accessibilityRole="radiogroup">
      {options.map((o) => {
        const selected = o.value === value;
        return (
          <Pressable
            key={o.value}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            onPress={() => onChange(o.value)}
            style={[styles.row, selected && styles.selected]}
            testID={`choice-${o.value}`}
          >
            <Text style={styles.label}>{o.label}</Text>
            {o.blurb ? <Text style={styles.blurb}>{o.blurb}</Text> : null}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.sm },
  row: {
    padding: spacing.md,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    backgroundColor: colors.card,
    gap: 2,
  },
  selected: { borderColor: colors.accent, backgroundColor: '#11261A' },
  label: { color: colors.text, fontSize: 16, fontWeight: '600' },
  blurb: { color: colors.muted, fontSize: 13 },
});
