import { router } from 'expo-router';
import { ArrowRight, CalendarDays, ChevronDown, CircleCheck, Hourglass, Lock, Trophy } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, LinearTransition, useAnimatedStyle, withSpring } from 'react-native-reanimated';

import { Card } from '@/components/card';
import { Jiko } from '@/components/jiko';
import { fearColor, STAT } from '@/components/meta';
import { Screen } from '@/components/screen';
import { Text } from '@/components/text';
import { feel, motion } from '@/lib/feel';
import type { Completion } from '@/lib/spark';
import { questById, sparkDone, useGame } from '@/lib/store';
import { radius, space, usePalette } from '@/theme';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export default function Quests() {
  const p = usePalette();
  const game = useGame();
  const spark = game.spark;
  const quest = spark && questById(spark.questId);
  const done = sparkDone(game);
  const history = [...game.completions].reverse();
  const status = done
    ? { Icon: CircleCheck, text: 'Done today', color: p.secondary, go: () => router.navigate('/') }
    : spark?.accepted
      ? { Icon: Hourglass, text: 'In progress: finish it from Home', color: p.primary, go: () => router.navigate('/') }
      : { Icon: ArrowRight, text: 'New! Tap to open', color: p.primary, go: () => router.push('/spark') };

  return (
    <Screen kicker="Small brave things" title="Quests">
      {quest && (
        <Pressable accessibilityRole="button" accessibilityLabel={`Today's Spark: ${quest.title}. ${status.text}`} onPress={status.go}>
          {({ pressed }) => (
            <Card style={{ ...styles.today, opacity: pressed ? 0.85 : 1 }}>
              <View style={[styles.todayIcon, { backgroundColor: STAT[quest.stat].color }]}>
                {(() => {
                  const I = STAT[quest.stat].Icon;
                  return <I size={24} color={STAT[quest.stat].on} strokeWidth={2.4} />;
                })()}
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <Text variant="caption" tone="muted" style={{ fontFamily: 'Beacon-Bold', letterSpacing: 0.8 }}>
                  TODAY’S SPARK
                </Text>
                <Text variant="heading">{quest.title}</Text>
                <View style={styles.status}>
                  <status.Icon size={14} color={status.color} strokeWidth={2.6} />
                  <Text variant="caption" style={{ color: status.color, fontFamily: 'Beacon-Bold' }}>
                    {status.text}
                  </Text>
                </View>
              </View>
            </Card>
          )}
        </Pressable>
      )}

      <View style={styles.row}>
        <Locked icon={CalendarDays} title="Weekly quests" body="Bigger adventures, three a week" />
        <Locked icon={Trophy} title="Monthly Trial" body="One proper challenge a month" />
      </View>

      <View style={[styles.rowBetween, { marginTop: space.sm }]}>
        <Text variant="heading">Brave journal</Text>
        {history.length > 0 && (
          <Text variant="caption" tone="muted">
            {history.length} {history.length === 1 ? 'entry' : 'entries'} · tap to open
          </Text>
        )}
      </View>
      {history.length === 0 ? (
        <Card style={styles.empty}>
          <Jiko stage="asleep" size={100} label="Jiko napping" />
          <Text tone="muted" style={{ textAlign: 'center' }}>
            Your brave days land here, with how scary you guessed and how it really felt.
          </Text>
        </Card>
      ) : (
        <View style={[styles.journal, { backgroundColor: p.surface, borderColor: p.line, boxShadow: `0 4px 0 ${p.line}` }]}>
          {history.map((c, i) => (
            <Entry key={c.date + c.questId} c={c} last={i === history.length - 1} />
          ))}
        </View>
      )}
    </Screen>
  );
}

/** One line per brave day; tap to open the mission, the forecast gap and the reflection. */
function Entry({ c, last }: { c: Completion; last: boolean }) {
  const p = usePalette();
  const [open, setOpen] = useState(false);
  const q = questById(c.questId);
  const s = STAT[q.stat];
  const [, m, d] = c.date.split('-').map(Number);
  const chevron = useAnimatedStyle(() => ({ transform: [{ rotate: withSpring(open ? '180deg' : '0deg', motion.settle) }] }));
  const gap = c.forecast != null && c.actual != null ? c.forecast - c.actual : null;

  return (
    <Animated.View
      layout={LinearTransition.springify().damping(18)}
      style={[!last && { borderBottomWidth: 1.5, borderBottomColor: p.line }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel={`${q.title}, ${d} ${MONTHS[m - 1]}`}
        onPress={() => {
          feel.tick();
          setOpen(!open);
        }}
        style={({ pressed }) => [styles.entryRow, { backgroundColor: pressed ? p.bg : 'transparent' }]}>
        <View style={[styles.date, { backgroundColor: s.color }]}>
          <Text variant="label" style={{ color: s.on, lineHeight: 18, fontSize: 16 }}>
            {d}
          </Text>
          <Text variant="caption" style={{ color: s.on, fontSize: 10, lineHeight: 12, fontFamily: 'Beacon-Bold' }}>
            {MONTHS[m - 1].toUpperCase()}
          </Text>
        </View>
        <Text variant="label" style={styles.entryTitle} numberOfLines={1}>
          {q.title}
        </Text>
        {c.forecast != null && c.actual != null && (
          <View style={styles.mini}>
            <View style={[styles.miniDot, { backgroundColor: fearColor(c.forecast) }]} />
            <Text variant="caption" tone="muted" style={{ fontFamily: 'Beacon-Bold' }}>
              {c.forecast}→{c.actual}
            </Text>
            <View style={[styles.miniDot, { backgroundColor: fearColor(c.actual) }]} />
          </View>
        )}
        <Animated.View style={chevron}>
          <ChevronDown size={18} color={p.muted} strokeWidth={2.6} />
        </Animated.View>
      </Pressable>
      {open && (
        <Animated.View entering={FadeIn.duration(motion.base)} style={styles.details}>
          <View style={[styles.mission, { backgroundColor: p.hutRug, borderLeftColor: s.color }]}>
            <Text variant="small">{q.action}</Text>
          </View>
          <Text variant="caption" tone="muted">
            {s.label} · guessed {c.forecast ?? '–'}, felt {c.actual ?? '–'}
            {gap != null && gap > 0 ? ` · ${gap} less scary than feared` : ''}
          </Text>
          {!!c.reflection && <Text style={{ fontStyle: 'italic' }}>“{c.reflection}”</Text>}
        </Animated.View>
      )}
    </Animated.View>
  );
}

function Locked({ icon: Icon, title, body }: { icon: typeof Lock; title: string; body: string }) {
  const p = usePalette();
  return (
    <View style={[styles.locked, { borderColor: p.line }]} accessible accessibilityLabel={`${title}, coming soon. ${body}`}>
      <View style={styles.rowBetween}>
        <Icon size={22} color={p.muted} strokeWidth={2.2} />
        <View style={[styles.lockBadge, { backgroundColor: p.line }]}>
          <Lock size={12} color={p.muted} strokeWidth={2.8} />
          <Text variant="caption" tone="muted" style={{ fontFamily: 'Beacon-Bold' }}>
            Soon
          </Text>
        </View>
      </View>
      <Text variant="label">{title}</Text>
      <Text variant="caption" tone="muted">
        {body}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  today: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  todayIcon: { width: 52, height: 52, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  status: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  row: { flexDirection: 'row', gap: space.sm + 4 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  locked: { flex: 1, borderWidth: 2, borderStyle: 'dashed', borderRadius: radius.md, padding: space.md - 2, gap: 4 },
  lockBadge: { flexDirection: 'row', alignItems: 'center', gap: 3, paddingHorizontal: 7, paddingVertical: 3, borderRadius: 8 },
  empty: { alignItems: 'center', paddingVertical: space.lg },
  journal: { borderWidth: 2, borderRadius: radius.lg, overflow: 'hidden' },
  entryRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm + 4, paddingHorizontal: space.md - 4, minHeight: 60 },
  date: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  entryTitle: { flex: 1, fontSize: 15 },
  mini: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  miniDot: { width: 8, height: 8, borderRadius: 4 },
  details: { paddingHorizontal: space.md - 4, paddingBottom: space.md, paddingLeft: 64, gap: space.sm },
  mission: { borderLeftWidth: 3, borderRadius: 10, padding: 10 },
});
