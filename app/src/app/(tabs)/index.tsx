import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Card } from '@/components/card';
import { Jiko } from '@/components/jiko';
import { Screen } from '@/components/screen';
import { Text } from '@/components/text';
import { braveDays, lifeStage } from '@/lib/spark';
import { questById, sparkDone, useGame } from '@/lib/store';
import { radius, space, usePalette } from '@/theme';

const PET = ['Hehe, that tickles!', "I'm so glad you're here.", 'Ready for a tiny adventure?', 'My paws get shaky too, you know.'];

export default function Home() {
  const p = usePalette();
  const game = useGame();
  const [line, setLine] = useState(0);
  const days = braveDays(game.completions);
  const done = sparkDone(game);
  const quest = game.spark && questById(game.spark.questId);
  const hour = new Date().getHours();

  return (
    <Screen title={hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'}>
      <View style={[styles.hut, { backgroundColor: p.hutWall }]}>
        <View style={[styles.bubble, { backgroundColor: p.surface, borderColor: p.line }]} accessibilityLiveRegion="polite">
          <Text variant="label">{done ? 'We were so brave today!' : PET[line]}</Text>
        </View>
        <View style={[styles.floor, { backgroundColor: p.hutRug }]} />
        <Jiko
          stage={lifeStage(days)}
          size={220}
          label={`${game.profile?.jikoName}. Tap to say hello`}
          onPress={() => setLine((l) => (l + 1) % PET.length)}
        />
      </View>
      <Text variant="heading">
        {game.profile?.jikoName} · {days} Brave {days === 1 ? 'Day' : 'Days'}
      </Text>
      {quest && (
        <Pressable accessibilityRole="button" onPress={() => router.push('/spark')}>
          <Card>
            <Text variant="label" tone="primary">
              {done ? 'Today’s Spark · done' : 'Today’s Spark'}
            </Text>
            <Text variant="heading">{quest.title}</Text>
            <Text tone="muted">{done ? 'A new one arrives tomorrow.' : quest.action}</Text>
          </Card>
        </Pressable>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  hut: {
    borderRadius: radius.lg,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingTop: space.xxl * 2,
    minHeight: 320,
  },
  floor: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 70 },
  bubble: {
    position: 'absolute',
    top: space.md,
    left: space.md,
    maxWidth: 200,
    borderWidth: 1,
    borderRadius: radius.md,
    paddingVertical: space.sm,
    paddingHorizontal: space.md,
  },
});
