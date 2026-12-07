import { Pressable, StyleSheet, View } from 'react-native';

import { radius, space, usePalette } from '@/theme';

import { Text } from './text';

/** A row of tappable pills. Used for onboarding answers and the 1–10 fear scale. */
export function Choice<T extends string | number>({
  options,
  selected,
  onToggle,
  label,
}: {
  options: { value: T; label: string }[];
  selected: T[];
  onToggle: (v: T) => void;
  label: string;
}) {
  const p = usePalette();
  return (
    <View style={styles.row} accessibilityLabel={label}>
      {options.map((o) => {
        const on = selected.includes(o.value);
        return (
          <Pressable
            key={String(o.value)}
            accessibilityRole="button"
            accessibilityState={{ selected: on }}
            accessibilityLabel={`${label}: ${o.label}`}
            onPress={() => onToggle(o.value)}
            style={[styles.pill, { borderColor: on ? p.primary : p.line, backgroundColor: on ? p.primary : p.surface }]}>
            <Text variant="label" style={{ color: on ? p.onPrimary : p.ink }}>
              {o.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export const SCALE = Array.from({ length: 10 }, (_, i) => ({ value: i + 1, label: String(i + 1) }));

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  pill: {
    minHeight: 44,
    minWidth: 44,
    paddingHorizontal: space.md,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
