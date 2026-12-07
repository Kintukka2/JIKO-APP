import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { Card } from '@/components/card';
import { Screen } from '@/components/screen';
import { Text } from '@/components/text';
import { questById, sparkDone, useGame } from '@/lib/store';
import { space } from '@/theme';

export default function Quests() {
  const game = useGame();
  const quest = game.spark && questById(game.spark.questId);
  const history = [...game.completions].reverse();

  return (
    <Screen title="Quests">
      {quest && (
        <Pressable accessibilityRole="button" onPress={() => router.push('/spark')}>
          <Card>
            <Text variant="label" tone="primary">
              {sparkDone(game) ? 'Today’s Spark · done' : 'Today’s Spark'}
            </Text>
            <Text variant="heading">{quest.title}</Text>
            <Text tone="muted">{quest.action}</Text>
          </Card>
        </Pressable>
      )}
      <Text tone="muted">Weekly quest cards and the Monthly Trial arrive in M3.</Text>
      {history.length > 0 && <Text variant="heading">Your brave days</Text>}
      {history.map((c) => (
        <Card key={c.date + c.questId}>
          <View style={styles.row}>
            <Text variant="label" style={{ flex: 1 }}>
              {questById(c.questId).title}
            </Text>
            <Text variant="caption" tone="muted">
              {c.date}
            </Text>
          </View>
          {(c.forecast || c.actual) && (
            <Text variant="caption" tone="muted">
              Guessed {c.forecast ?? '–'} · felt {c.actual ?? '–'}
            </Text>
          )}
          {!!c.reflection && <Text>“{c.reflection}”</Text>}
        </Card>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({ row: { flexDirection: 'row', gap: space.sm } });
