// A quest as a ticket: stat band, title, the mission, and time / cost / bravery at a glance.
import { Clock, Coins, Shuffle } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import type { Quest } from '@/lib/spark';
import { radius, space, usePalette } from '@/theme';

import { shade, STAT } from './meta';
import { Text } from './text';

const TIME = { '5min': '5 min', '30min': '30 min', '2hr': '2 hours', half_day: 'Half a day' } as const;
const COST = { free: 'Free', low: 'Cheap', medium: 'Some cost' } as const;

export function QuestTicket({ quest, kicker, onSwap, compact }: { quest: Quest; kicker: string; onSwap?: () => void; compact?: boolean }) {
  const p = usePalette();
  const s = STAT[quest.stat];
  return (
    <View style={[styles.ticket, { backgroundColor: p.surface, borderColor: p.line }]}>
      <View style={[styles.band, { backgroundColor: s.color }]}>
        <s.Icon size={18} color={s.on} strokeWidth={2.6} />
        <Text variant="label" style={{ color: s.on, flex: 1 }}>
          {s.label} · {kicker}
        </Text>
        {onSwap && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Swap for another Spark (once a day)"
            onPress={onSwap}
            hitSlop={10}
            style={({ pressed }) => [styles.swap, { backgroundColor: shade(s.color, 0.35), opacity: pressed ? 0.6 : 1 }]}>
            <Shuffle size={15} color={s.on} strokeWidth={2.6} />
            <Text variant="caption" style={{ color: s.on, fontFamily: 'Beacon-Bold' }}>
              Swap
            </Text>
          </Pressable>
        )}
      </View>
      {/* ticket notches */}
      <View style={[styles.notch, styles.notchL, { backgroundColor: p.bg, borderColor: p.line }]} />
      <View style={[styles.notch, styles.notchR, { backgroundColor: p.bg, borderColor: p.line }]} />

      <View style={styles.body}>
        <Text variant="title" style={styles.title}>
          {quest.title}
        </Text>
        {!compact && (
          <Text tone="muted" style={styles.flavour}>
            {quest.flavour}
          </Text>
        )}
        <View style={[styles.mission, { backgroundColor: p.hutRug, borderLeftColor: s.color }]}>
          <Text variant={compact ? 'body' : 'heading'} style={compact ? { fontFamily: 'Beacon-SemiBold' } : styles.missionText}>
            {quest.action}
          </Text>
        </View>
        <View style={styles.meta}>
          <Meta icon={<Clock size={16} color={p.muted} strokeWidth={2.4} />} text={TIME[quest.time_band]} />
          <Meta icon={<Coins size={16} color={p.muted} strokeWidth={2.4} />} text={COST[quest.cost_band]} />
          <View style={styles.bravery} accessible accessibilityLabel={`Bravery ${quest.bravery} of 10`}>
            {Array.from({ length: 10 }, (_, i) => (
              <View key={i} style={[styles.bar, { height: 5 + i * 1.3, backgroundColor: i < quest.bravery ? s.color : p.line }]} />
            ))}
          </View>
        </View>
      </View>
    </View>
  );
}

function Meta({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <View style={styles.metaItem}>
      {icon}
      <Text variant="small" tone="muted">
        {text}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  ticket: { borderRadius: radius.lg, borderWidth: 2, overflow: 'hidden', boxShadow: '0 6px 0 rgba(42,30,26,0.06)' },
  band: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    paddingHorizontal: space.md,
    paddingVertical: space.sm + 2,
    minHeight: 48,
  },
  swap: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10 },
  notch: { position: 'absolute', top: 38, width: 20, height: 20, borderRadius: 10, borderWidth: 2 },
  notchL: { left: -12 },
  notchR: { right: -12 },
  body: { padding: space.md, paddingTop: space.md + 2, gap: space.sm + 2 },
  title: { lineHeight: 30 },
  flavour: { fontStyle: 'italic' },
  mission: { borderLeftWidth: 4, borderRadius: radius.sm, padding: space.md - 4 },
  missionText: { fontSize: 18, lineHeight: 24 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: space.md, flexWrap: 'wrap' },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  bravery: { flexDirection: 'row', alignItems: 'flex-end', gap: 2, marginLeft: 'auto' },
  bar: { width: 4, borderRadius: 2 },
});
