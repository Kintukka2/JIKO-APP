// Brave Days as a growth path: today's Jiko, a pip per day to the next stage, and the next stage as a mystery outline.
import { Flame } from 'lucide-react-native';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming, ZoomIn } from 'react-native-reanimated';

import type { LifeStage } from '@/lib/spark';
import { space, usePalette } from '@/theme';

import { Card } from './card';
import { Jiko } from './jiko';
import { WeekStrip } from './progress';
import { STAGE_NAME } from './spark-sheets';
import { Text } from './text';

const STAGES: { stage: LifeStage; at: number }[] = [
  { stage: 'snowdrop', at: 0 },
  { stage: 'scamp', at: 7 },
  { stage: 'wanderer', at: 30 },
  { stage: 'trailblazer', at: 66 },
];

export function Growth({ days, name, dates }: { days: number; name: string; dates: Set<string> }) {
  const p = usePalette();
  const i = STAGES.findLastIndex((s) => days >= s.at);
  const cur = STAGES[i];
  const next = STAGES[i + 1];
  const span = next ? next.at - cur.at : 1;
  const into = days - cur.at;
  const left = next ? next.at - days : 0;
  const week = [...dates].filter((d) => d >= weekAgo()).length;

  return (
    <Card style={{ gap: space.md }}>
      <View style={styles.top}>
        <View style={{ flex: 1 }}>
          <Text variant="label" tone="muted" style={styles.kicker}>
            {next ? `GROWING INTO A ${STAGE_NAME[next.stage].toUpperCase()}` : 'FULLY GROWN'}
          </Text>
          <Text variant="heading" style={{ fontSize: 22, lineHeight: 28 }}>
            {next ? `${left} more Brave ${left === 1 ? 'Day' : 'Days'}` : `${name} is a Trailblazer!`}
          </Text>
        </View>
        <View style={[styles.total, { backgroundColor: p.hutWall }]} accessible accessibilityLabel={`${days} Brave Days in total`}>
          <Flame size={18} color={p.primary} fill={p.primary} strokeWidth={2} />
          <Text variant="heading" style={{ lineHeight: 22 }}>
            {days}
          </Text>
        </View>
      </View>

      {next && (
        <View style={styles.path} accessible accessibilityLabel={`${into} of ${span} Brave Days toward ${STAGE_NAME[next.stage]}`}>
          <View style={[styles.face, { backgroundColor: p.hutWall, borderColor: p.primary }]}>
            <Jiko stage={cur.stage} size={52} label={STAGE_NAME[cur.stage]} decorative />
          </View>
          <View style={styles.track}>
            {span <= 10 ? (
              Array.from({ length: span }, (_, k) => <Pip key={k} state={k < into ? 'done' : k === into ? 'next' : 'todo'} index={k} />)
            ) : (
              <Bar value={into / span} />
            )}
          </View>
          <View style={[styles.face, { backgroundColor: p.hutWall, borderColor: p.line, borderStyle: 'dashed' }]}>
            <Jiko stage={next.stage} size={52} label="Next stage, a mystery" silhouette={p.muted} decorative />
          </View>
        </View>
      )}

      <View style={[styles.divider, { backgroundColor: p.line }]} />
      <View style={styles.weekHead}>
        <Text variant="label">This week</Text>
        <Text variant="caption" tone="muted">
          {week} of 7 days brave
        </Text>
      </View>
      <WeekStrip dates={dates} />
    </Card>
  );
}

function weekAgo() {
  const d = new Date();
  d.setDate(d.getDate() - 6);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function Pip({ state, index }: { state: 'done' | 'next' | 'todo'; index: number }) {
  const p = usePalette();
  const reduce = useReducedMotion();
  const glow = useSharedValue(1);
  useEffect(() => {
    if (state === 'next' && !reduce) glow.set(withRepeat(withTiming(0.35, { duration: 900 }), -1, true));
  }, [state, reduce, glow]);
  const pulse = useAnimatedStyle(() => ({ opacity: glow.value }));
  if (state === 'done')
    return (
      <Animated.View entering={ZoomIn.delay(index * 70)} style={[styles.pip, { backgroundColor: p.primary }]}>
        <Flame size={12} color={p.onPrimary} fill={p.onPrimary} strokeWidth={2} />
      </Animated.View>
    );
  return (
    <Animated.View
      style={[
        styles.pip,
        { backgroundColor: 'transparent', borderWidth: 2.5, borderColor: state === 'next' ? p.primary : p.line },
        state === 'next' && pulse,
      ]}
    />
  );
}

function Bar({ value }: { value: number }) {
  const p = usePalette();
  const v = useSharedValue(0);
  useEffect(() => v.set(withTiming(value, { duration: 900 })), [value, v]);
  const fill = useAnimatedStyle(() => ({ transform: [{ scaleX: v.value }] }));
  return (
    <View style={[styles.bar, { backgroundColor: p.line }]}>
      <Animated.View style={[StyleSheet.absoluteFill, styles.barFill, { backgroundColor: p.primary }, fill]} />
    </View>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'flex-start', gap: space.md },
  kicker: { fontSize: 12, letterSpacing: 1.1 },
  total: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 12 },
  path: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  face: { width: 60, height: 60, borderRadius: 18, borderWidth: 2.5, alignItems: 'center', justifyContent: 'flex-end', overflow: 'hidden' },
  track: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 3 },
  pip: { flex: 1, maxWidth: 28, aspectRatio: 1, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  bar: { flex: 1, height: 14, borderRadius: 7, overflow: 'hidden' },
  barFill: { transformOrigin: 'left', borderRadius: 7 },
  divider: { height: 2, borderRadius: 1 },
  weekHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: -space.xs },
});
