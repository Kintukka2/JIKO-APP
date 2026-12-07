// The Daily Spark with the Fear Forecast (spec §3, §4.2, §5.1).
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Choice, SCALE } from '@/components/choice';
import { Jiko } from '@/components/jiko';
import { Text } from '@/components/text';
import { braveDays, jikoReply, lifeStage } from '@/lib/spark';
import { completeSpark, questById, setForecast, sparkDone, swapSpark, useGame } from '@/lib/store';
import { radius, space, type, usePalette } from '@/theme';

const TIME = { '5min': 'Up to 5 min', '30min': 'Up to 30 min', '2hr': 'Up to 2 hours', half_day: 'Half a day' } as const;
const COST = { free: 'Free', low: '£', medium: '££' } as const;

export default function SparkScreen() {
  const p = usePalette();
  const game = useGame();
  const { first } = useLocalSearchParams<{ first?: string }>();
  const [phase, setPhase] = useState<'intro' | 'doing' | 'after' | 'done'>(
    sparkDone(game) ? 'done' : game.spark?.forecast ? 'doing' : 'intro',
  );
  const [forecast, setLocalForecast] = useState<number | null>(game.spark?.forecast ?? null);
  const [actual, setActual] = useState<number | null>(null);
  const [reflection, setReflection] = useState('');

  if (!game.spark) return null;
  const quest = questById(game.spark.questId);
  const stage = lifeStage(braveDays(game.completions));
  const last = game.completions.at(-1);
  const close = () => (router.canGoBack() ? router.back() : router.replace('/'));

  const says = {
    intro: first
      ? 'Our very first adventure! How scary do you think it’ll be? No wrong answers.'
      : 'This one makes my tummy flutter a little. Want to try it together?',
    doing: 'Go on, I’ll be right here. Tap done when you’ve tried it.',
    after: forecast ? `You did it! You guessed it’d be a ${forecast}… how did it actually feel?` : 'You did it! How scary was it, really?',
    done: last ? jikoReply(last.forecast, last.actual) : 'You did it!',
  }[phase];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: p.bg }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
          <View style={styles.jikoRow}>
            <Jiko stage={stage} size={110} label={game.profile?.jikoName ?? 'Jiko'} />
            <View style={[styles.bubble, { backgroundColor: p.surface, borderColor: p.line }]} accessibilityLiveRegion="polite">
              <Text variant="label">{says}</Text>
            </View>
          </View>

          <Card>
            <Text variant="label" tone="primary">
              Daily Spark
            </Text>
            <Text variant="title">{quest.title}</Text>
            <Text tone="muted">{quest.flavour}</Text>
            <Text variant="heading">{quest.action}</Text>
            <Text variant="caption" tone="muted">
              {TIME[quest.time_band]} · {COST[quest.cost_band]} · Bravery {quest.bravery}
            </Text>
          </Card>

          {phase === 'intro' && (
            <>
              <Text variant="heading">Fear Forecast</Text>
              <Text tone="muted">Guess how scary it will be from 1 to 10. After you’ve done it, you rate it again and see the gap.</Text>
              <Choice label="Forecast" options={SCALE} selected={forecast ? [forecast] : []} onToggle={setLocalForecast} />
              <Button
                label={forecast ? 'Lock in my guess' : 'Skip the guess'}
                onPress={() => {
                  setForecast(forecast);
                  setPhase('doing');
                }}
              />
              {!game.spark.swapped && <Button kind="quiet" label="Swap for another Spark" onPress={swapSpark} />}
            </>
          )}

          {phase === 'doing' && (
            <>
              <Button label="I did it!" onPress={() => setPhase('after')} />
              <Button kind="quiet" label="Not yet" onPress={close} />
            </>
          )}

          {phase === 'after' && (
            <>
              <Text variant="heading">How scary was it, really?</Text>
              <Choice label="Actual" options={SCALE} selected={actual ? [actual] : []} onToggle={setActual} />
              <Text variant="label">{quest.reflection_prompt}</Text>
              <TextInput
                value={reflection}
                onChangeText={setReflection}
                placeholder="One line, if you like"
                placeholderTextColor={p.muted}
                maxLength={200}
                accessibilityLabel="Reflection"
                style={[type.body, styles.input, { color: p.ink, borderColor: p.line, backgroundColor: p.surface }]}
              />
              <Button
                label="Done"
                onPress={() => {
                  completeSpark(actual, reflection);
                  setPhase('done');
                }}
              />
            </>
          )}

          {phase === 'done' && (
            <>
              <Text tone="muted">
                {first ? 'Open the app each day and you’ll climb the season track. ' : ''}A new Spark arrives tomorrow.
              </Text>
              <Button label="Back home" onPress={() => router.replace('/')} />
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  body: { padding: space.lg, gap: space.md, maxWidth: 560, width: '100%', alignSelf: 'center' },
  jikoRow: { flexDirection: 'row', alignItems: 'flex-end', gap: space.sm },
  bubble: { flex: 1, borderWidth: 1, borderRadius: radius.md, padding: space.md, marginBottom: space.lg },
  input: { borderWidth: 1.5, borderRadius: radius.md, paddingHorizontal: space.md, paddingVertical: space.sm, minHeight: 48 },
});
