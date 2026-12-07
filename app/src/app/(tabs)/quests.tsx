import { router } from 'expo-router';
import { ArrowRight, CalendarDays, CircleCheck, Lock, Trophy } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import { Card } from '@/components/card';
import { Jiko } from '@/components/jiko';
import { fearColor, STAT } from '@/components/meta';
import { QuestTicket } from '@/components/quest-ticket';
import { Screen } from '@/components/screen';
import { Text } from '@/components/text';
import { questById, sparkDone, useGame } from '@/lib/store';
import { radius, space, usePalette } from '@/theme';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export default function Quests() {
  const p = usePalette();
  const game = useGame();
  const quest = game.spark && questById(game.spark.questId);
  const done = sparkDone(game);
  const history = [...game.completions].reverse();

  return (
    <Screen kicker="Small brave things" title="Quests">
      {quest && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Today's Spark: ${quest.title}`}
          onPress={() => router.push('/spark')}
          style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}>
          <QuestTicket quest={quest} kicker={done ? 'Done today' : 'Today'} compact />
          <View style={[styles.cta, { backgroundColor: done ? p.secondary : p.primary }]}>
            {done ? (
              <CircleCheck size={16} color={p.onSecondary} strokeWidth={2.6} />
            ) : (
              <ArrowRight size={16} color={p.onPrimary} strokeWidth={2.6} />
            )}
            <Text variant="label" style={{ color: done ? p.onSecondary : p.onPrimary }}>
              {done ? 'Done' : 'Open'}
            </Text>
          </View>
        </Pressable>
      )}

      <View style={styles.row}>
        <Locked icon={CalendarDays} title="Weekly quests" body="Bigger adventures, three a week" />
        <Locked icon={Trophy} title="Monthly Trial" body="One proper challenge a month" />
      </View>

      <Text variant="heading" style={{ marginTop: space.sm }}>
        Brave journal
      </Text>
      {history.length === 0 && (
        <Card style={styles.empty}>
          <Jiko stage="asleep" size={110} label="Jiko napping" />
          <Text tone="muted" style={{ textAlign: 'center' }}>
            Your first brave day will land here, with how scary you guessed it would be and how it really felt.
          </Text>
        </Card>
      )}
      {history.map((c) => {
        const q = questById(c.questId);
        const s = STAT[q.stat];
        const [, m, d] = c.date.split('-').map(Number);
        return (
          <Card key={c.date + c.questId} style={styles.entry}>
            <View style={[styles.date, { backgroundColor: s.color }]}>
              <Text variant="title" style={{ color: s.on, lineHeight: 28 }}>
                {d}
              </Text>
              <Text variant="caption" style={{ color: s.on, fontFamily: 'Beacon-Bold' }}>
                {MONTHS[m - 1]}
              </Text>
            </View>
            <View style={{ flex: 1, gap: 6 }}>
              <Text variant="heading" style={{ fontSize: 18 }}>
                {q.title}
              </Text>
              {(c.forecast != null || c.actual != null) && (
                <View style={styles.fear}>
                  <Score label="Guess" value={c.forecast} />
                  <ArrowRight size={14} color={p.muted} strokeWidth={2.4} />
                  <Score label="Felt" value={c.actual} />
                </View>
              )}
              {!!c.reflection && (
                <Text tone="muted" style={{ fontStyle: 'italic' }}>
                  “{c.reflection}”
                </Text>
              )}
            </View>
          </Card>
        );
      })}
    </Screen>
  );
}

function Score({ label, value }: { label: string; value: number | null }) {
  const p = usePalette();
  return (
    <View style={styles.score}>
      <View style={[styles.scoreDot, { backgroundColor: value ? fearColor(value) : p.line }]} />
      <Text variant="small" tone="muted">
        {label}{' '}
        <Text variant="small" style={{ fontFamily: 'Beacon-Bold', color: p.ink }}>
          {value ?? '–'}
        </Text>
      </Text>
    </View>
  );
}

function Locked({ icon: Icon, title, body }: { icon: typeof Lock; title: string; body: string }) {
  const p = usePalette();
  return (
    <View style={[styles.locked, { borderColor: p.line }]} accessible accessibilityLabel={`${title}, coming soon. ${body}`}>
      <View style={styles.lockedTop}>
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
  cta: {
    position: 'absolute',
    right: 14,
    bottom: -12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
  },
  row: { flexDirection: 'row', gap: space.sm + 4, marginTop: space.sm },
  locked: { flex: 1, borderWidth: 2, borderStyle: 'dashed', borderRadius: radius.md, padding: space.md - 2, gap: 4 },
  lockedTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  lockBadge: { flexDirection: 'row', alignItems: 'center', gap: 3, paddingHorizontal: 7, paddingVertical: 3, borderRadius: 8 },
  empty: { alignItems: 'center', paddingVertical: space.lg },
  entry: { flexDirection: 'row', gap: space.md, alignItems: 'flex-start' },
  date: { width: 52, borderRadius: 14, alignItems: 'center', paddingVertical: 6 },
  fear: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  score: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  scoreDot: { width: 10, height: 10, borderRadius: 5 },
});
