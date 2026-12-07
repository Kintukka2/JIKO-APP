import { Image } from 'expo-image';
import { router } from 'expo-router';
import { CircleCheck, Moon } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';

import { Bubble } from '@/components/bubble';
import { Card } from '@/components/card';
import { Growth } from '@/components/growth';
import { HoldButton } from '@/components/hold-button';
import { Jiko } from '@/components/jiko';
import { FEAR_WORDS, fearColor } from '@/components/meta';
import { QuestTicket } from '@/components/quest-ticket';
import { Screen } from '@/components/screen';
import { CelebrateSheet, ReflectSheet, STAGE_NAME } from '@/components/spark-sheets';
import { Text } from '@/components/text';
import { feel } from '@/lib/feel';
import { braveDays, jikoReply, type LifeStage, lifeStage } from '@/lib/spark';
import { completeSpark, questById, sparkDone, useGame } from '@/lib/store';
import { radius, space, usePalette } from '@/theme';

const PET = [
  'Hehe, that tickles!',
  'I’m so glad you’re here.',
  'Ready for a tiny adventure?',
  'My paws get shaky too, you know.',
  'Did you know snow monkeys love hot springs?',
];

export default function Home() {
  const p = usePalette();
  const { width } = useWindowDimensions();
  const game = useGame();
  const [line, setLine] = useState(-1);
  const [rating, setRating] = useState(false);
  const [party, setParty] = useState<{ grewFrom: LifeStage | null } | null>(null);
  const days = braveDays(game.completions);
  const stage = lifeStage(days);
  const done = sparkDone(game);
  const spark = game.spark;
  const quest = spark && questById(spark.questId);
  const name = game.profile?.jikoName ?? 'Jiko';
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const waiting = !!spark && !spark.accepted && !done;
  const last = game.completions.at(-1);

  const says =
    line >= 0
      ? PET[line]
      : done
        ? 'We were so brave today! Rest up.'
        : waiting
          ? 'Ooh, I think a new Spark just arrived!'
          : 'Our Spark is waiting. Hold the button when you’ve done it!';

  const save = (actual: number, reflection: string) => {
    const before = lifeStage(days);
    completeSpark(actual, reflection);
    const after = lifeStage(days + 1);
    setRating(false);
    setParty({ grewFrom: after !== before ? before : null });
  };

  return (
    <Screen kicker={greeting} title={`${name}’s hut`}>
      {waiting && quest && <SparkNotice first={!game.completions.length} name={name} />}

      <View style={[styles.hut, { backgroundColor: p.hutWall, height: Math.min(width * 0.72, 300) }]}>
        <View style={[styles.window, { backgroundColor: p.windowSky, borderColor: p.hutFloor }]}>
          <View style={[styles.mullionV, { backgroundColor: p.hutFloor }]} />
          <View style={[styles.mullionH, { backgroundColor: p.hutFloor }]} />
        </View>
        <View style={[styles.floor, { backgroundColor: p.hutFloor }]} />
        <View style={[styles.rug, { backgroundColor: p.hutRug }]} />
        <Bubble text={says} tail="down" style={styles.bubble} />
        <Jiko
          stage={stage}
          size={Math.min(width * 0.46, 190)}
          label={`${name}. Tap to say hello`}
          onPress={() => setLine((l) => (l + 1) % PET.length)}
        />
      </View>

      {quest && spark?.accepted && !done && (
        <View style={{ gap: space.sm + 4 }}>
          <View style={styles.rowBetween}>
            <Text variant="heading">Today’s Spark</Text>
            <View style={[styles.guess, { borderColor: spark.forecast ? fearColor(spark.forecast) : p.line }]}>
              <View style={[styles.dot, { backgroundColor: spark.forecast ? fearColor(spark.forecast) : p.line }]} />
              <Text variant="caption" style={{ fontFamily: 'Beacon-Bold', color: p.ink }}>
                {spark.forecast ? `Guess: ${spark.forecast} · ${FEAR_WORDS[spark.forecast - 1]}` : 'No guess'}
              </Text>
            </View>
          </View>
          <QuestTicket quest={quest} kicker="In progress" compact />
          <HoldButton label="I did it!" onDone={() => setRating(true)} />
        </View>
      )}

      {quest && done && (
        <Card style={styles.doneCard}>
          <CircleCheck size={28} color={p.secondary} strokeWidth={2.4} />
          <View style={{ flex: 1 }}>
            <Text variant="heading">{quest.title}</Text>
            <Text tone="muted">Done for today. A new Spark arrives tomorrow.</Text>
          </View>
          <Moon size={22} color={p.muted} strokeWidth={2.2} />
        </Card>
      )}

      <Growth days={days} name={name} dates={new Set(game.completions.map((c) => c.date))} />

      {quest && (
        <ReflectSheet
          open={rating}
          stage={stage}
          quest={quest}
          forecast={spark?.forecast ?? null}
          onClose={() => setRating(false)}
          onSave={save}
        />
      )}
      {quest && party && (
        <CelebrateSheet
          open
          onClose={() => setParty(null)}
          days={days}
          stage={stage}
          grewFrom={party.grewFrom}
          forecast={last?.forecast ?? null}
          actual={last?.actual ?? null}
          name={name}
          quest={quest}
          reply={party.grewFrom ? `Look at me! I’m a ${STAGE_NAME[stage]} now!` : jikoReply(last?.forecast ?? null, last?.actual ?? null)}
        />
      )}
    </Screen>
  );
}

/** A new Spark lands like a phone notification: it drops in with a buzz; tap to open the deck. */
function SparkNotice({ first, name }: { first: boolean; name: string }) {
  const p = usePalette();
  useEffect(() => {
    const t = setTimeout(feel.thud, 450);
    return () => clearTimeout(t);
  }, []);
  return (
    <Animated.View entering={FadeInUp.delay(350).springify().damping(14)}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="New Spark. Open it"
        onPress={() => router.push('/spark')}
        style={({ pressed }) => [
          styles.notice,
          {
            backgroundColor: p.surface,
            borderColor: p.line,
            transform: [{ scale: pressed ? 0.98 : 1 }],
            boxShadow: '0 10px 24px rgba(42,30,26,0.14)',
          },
        ]}>
        <Image source={require('../../../assets/images/icon.png')} style={styles.appIcon} />
        <View style={{ flex: 1, gap: 1 }}>
          <View style={styles.rowBetween}>
            <Text variant="caption" tone="muted" style={{ fontFamily: 'Beacon-Bold', letterSpacing: 0.6 }}>
              JIKO
            </Text>
            <Text variant="caption" tone="muted">
              now
            </Text>
          </View>
          <Text variant="label" style={{ fontSize: 16 }}>
            {first ? `${name} found your first Spark!` : 'A new Spark has arrived'}
          </Text>
          <Text variant="small" tone="muted">
            Tap to take a look. Swipe right if you’re in.
          </Text>
        </View>
        <View style={[styles.badge, { backgroundColor: p.primary }]} />
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  hut: { borderRadius: radius.lg, overflow: 'hidden', alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 16 },
  window: { position: 'absolute', top: 22, right: 22, width: 80, height: 66, borderRadius: 14, borderWidth: 5, overflow: 'hidden' },
  mullionV: { position: 'absolute', left: '50%', marginLeft: -2, top: 0, bottom: 0, width: 4 },
  mullionH: { position: 'absolute', top: '50%', marginTop: -2, left: 0, right: 0, height: 4 },
  floor: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 60 },
  rug: { position: 'absolute', bottom: 12, width: '62%', height: 38, borderRadius: 999, alignSelf: 'center' },
  bubble: { position: 'absolute', top: 18, left: 18, maxWidth: '58%' },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  guess: { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 2, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 4 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  doneCard: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  notice: { flexDirection: 'row', alignItems: 'center', gap: space.sm + 4, borderWidth: 1.5, borderRadius: 22, padding: space.sm + 4 },
  appIcon: { width: 44, height: 44, borderRadius: 11 },
  badge: { width: 10, height: 10, borderRadius: 5, alignSelf: 'flex-start', marginTop: 4 },
});
