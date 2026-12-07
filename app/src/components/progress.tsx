// Brave Days progress: a ring toward the next life stage, and the last seven days as a strip.
import { Flame } from 'lucide-react-native';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedProps, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';

import { localDate } from '@/lib/spark';
import { motion } from '@/lib/feel';
import { space, usePalette } from '@/theme';

import { Text } from './text';

const ARC = Animated.createAnimatedComponent(Circle);

export function Ring({
  value,
  size = 92,
  stroke = 10,
  children,
}: {
  value: number;
  size?: number;
  stroke?: number;
  children?: React.ReactNode;
}) {
  const p = usePalette();
  const r = (size - stroke) / 2;
  const len = 2 * Math.PI * r;
  const v = useSharedValue(0);
  useEffect(() => v.set(withTiming(Math.min(1, value), { duration: motion.slow * 2 })), [value, v]);
  const props = useAnimatedProps(() => ({ strokeDashoffset: len * (1 - v.value) }));
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={[StyleSheet.absoluteFill, { transform: [{ rotate: '-90deg' }] }]}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={p.line} strokeWidth={stroke} fill="none" />
        <ARC
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={p.primary}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={len}
          animatedProps={props}
        />
      </Svg>
      {children}
    </View>
  );
}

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
