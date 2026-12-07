import { router } from 'expo-router';
import { ArrowRight, CircleCheck, Moon } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { Bubble } from '@/components/bubble';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Jiko } from '@/components/jiko';
import { Ring, WeekStrip } from '@/components/progress';
import { QuestTicket } from '@/components/quest-ticket';
import { Screen } from '@/components/screen';
import { Text } from '@/components/text';
import { braveDays, lifeStage } from '@/lib/spark';
import { questById, sparkDone, useGame } from '@/lib/store';
import { radius, space, usePalette } from '@/theme';

const PET = [
  'Hehe, that tickles!',
  'I’m so glad you’re here.',
  'Ready for a tiny adventure?',
  'My paws get shaky too, you know.',
  'Did you know snow monkeys love hot springs?',
];
const NEXT = [
  { at: 7, name: 'Scamp' },
  { at: 30, name: 'Wanderer' },
  { at: 66, name: 'Trailblazer' },
];

export default function Home() {
  const p = usePalette();
  const { width } = useWindowDimensions();
  const game = useGame();
  const [line, setLine] = useState(-1);
  const days = braveDays(game.completions);
  const done = sparkDone(game);
  const quest = game.spark && questById(game.spark.questId);
  const name = game.profile?.jikoName ?? 'Jiko';
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const next = NEXT.find((n) => days < n.at);
  const prevAt = [0, ...NEXT.map((n) => n.at)].filter((a) => a <= days).at(-1) ?? 0;
  const brave = new Set(game.completions.map((c) => c.date));
  const hoursLeft = 24 - hour;

  const says =
    line >= 0
      ? PET[line]
      : done
        ? 'We were so brave today! Rest up.'
        : `Today’s Spark is waiting, ${hour < 12 ? 'whenever you’re ready' : 'there’s still time'}.`;

  return (
    <Screen kicker={greeting} title={`${name}’s hut`}>
      <View style={[styles.hut, { backgroundColor: p.hutWall, height: Math.min(width * 0.78, 330) }]}>
        <View style={[styles.window, { backgroundColor: p.windowSky, borderColor: p.hutFloor }]}>
          <View style={[styles.mullionV, { backgroundColor: p.hutFloor }]} />
          <View style={[styles.mullionH, { backgroundColor: p.hutFloor }]} />
        </View>
        <View style={[styles.floor, { backgroundColor: p.hutFloor }]} />
        <View style={[styles.rug, { backgroundColor: p.hutRug }]} />
        <Bubble text={says} tail="down" style={styles.bubble} />
        <Jiko
          stage={lifeStage(days)}
          size={Math.min(width * 0.5, 210)}
          label={`${name}. Tap to say hello`}
          onPress={() => setLine((l) => (l + 1) % PET.length)}
        />
      </View>

      <Card style={styles.progress}>
        <View style={styles.progressTop}>
          <Ring value={next ? (days - prevAt) / (next.at - prevAt) : 1}>
            <Text variant="title" style={{ lineHeight: 30 }}>
              {days}
            </Text>
          </Ring>
          <View style={{ flex: 1, gap: 2 }}>
            <Text variant="heading">{days === 1 ? '1 Brave Day' : `${days} Brave Days`}</Text>
            <Text tone="muted">{next ? `${next.at - days} more until ${name} becomes a ${next.name}` : `${name} is a Trailblazer!`}</Text>
          </View>
        </View>
        <WeekStrip dates={brave} />
      </Card>

      {quest && !done && (
        <View style={{ gap: space.sm + 4 }}>
          <Text variant="heading">Today’s Spark</Text>
          <QuestTicket quest={quest} kicker="Daily Spark" compact />
          <Button
            label={game.spark?.forecast ? 'Carry on' : 'Start today’s Spark'}
            icon={ArrowRight}
            onPress={() => router.push('/spark')}
          />
        </View>
      )}
      {quest && done && (
        <Card style={styles.doneCard}>
          <CircleCheck size={28} color={p.secondary} strokeWidth={2.4} />
          <View style={{ flex: 1 }}>
            <Text variant="heading">{quest.title}</Text>
            <Text tone="muted">
              Done for today. A new Spark in about {hoursLeft} {hoursLeft === 1 ? 'hour' : 'hours'}.
            </Text>
          </View>
          <Moon size={22} color={p.muted} strokeWidth={2.2} />
        </Card>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  hut: { borderRadius: radius.lg, overflow: 'hidden', alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 18 },
  window: { position: 'absolute', top: 22, right: 22, width: 84, height: 70, borderRadius: 14, borderWidth: 5, overflow: 'hidden' },
  mullionV: { position: 'absolute', left: '50%', marginLeft: -2, top: 0, bottom: 0, width: 4 },
  mullionH: { position: 'absolute', top: '50%', marginTop: -2, left: 0, right: 0, height: 4 },
  floor: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 64 },
  rug: { position: 'absolute', bottom: 12, width: '62%', height: 40, borderRadius: 999, alignSelf: 'center' },
  bubble: { position: 'absolute', top: 18, left: 18, maxWidth: '58%' },
  progress: { gap: space.md },
  progressTop: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  doneCard: { flexDirection: 'row', alignItems: 'center', gap: space.md },
});
