// The last seven days as a strip; brave days glow.
import { Flame } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { localDate } from '@/lib/spark';
import { space, usePalette } from '@/theme';

import { Text } from './text';

const DAY = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

/** The last 7 days ending today; brave days glow. */
export function WeekStrip({ dates }: { dates: Set<string> }) {
  const p = usePalette();
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - 6 + i);
    return { key: localDate(d), letter: DAY[d.getDay()], today: i === 6 };
  });
  return (
    <View style={styles.week} accessible accessibilityLabel={`${days.filter((d) => dates.has(d.key)).length} brave days this week`}>
      {days.map((d) => {
        const brave = dates.has(d.key);
        return (
          <View key={d.key} style={styles.day}>
            <View
              style={[
                styles.dot,
                { backgroundColor: brave ? p.primary : p.bg, borderColor: brave ? p.primary : d.today ? p.ink : p.line },
              ]}>
              {brave && <Flame size={14} color={p.onPrimary} strokeWidth={2.6} fill={p.onPrimary} />}
            </View>
            <Text variant="caption" style={{ color: d.today ? p.ink : p.muted, fontFamily: d.today ? 'Beacon-Bold' : undefined }}>
              {d.letter}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  week: { flexDirection: 'row', justifyContent: 'space-between', gap: space.xs },
  day: { alignItems: 'center', gap: 4, flex: 1 },
  dot: { width: 30, height: 30, borderRadius: 15, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
});
