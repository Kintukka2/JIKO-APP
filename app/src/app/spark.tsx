// The Daily Spark with the Fear Forecast (spec §3, §4.2, §5.1): guess, do it, feel it, celebrate.
import { router, useLocalSearchParams } from 'expo-router';
import { Check, Gauge, Hand, Heart, Lock, Sparkles, X } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import Animated, {
  FadeIn,
  FadeInDown,
  FadeInUp,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
  ZoomIn,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Bubble } from '@/components/bubble';
import { Button, IconButton } from '@/components/button';
import { Card } from '@/components/card';
import { Confetti } from '@/components/confetti';
import { FearSlider } from '@/components/fear-slider';
import { HoldButton } from '@/components/hold-button';
import { Jiko } from '@/components/jiko';
import { fearColor } from '@/components/meta';
import { QuestTicket } from '@/components/quest-ticket';
import { Text } from '@/components/text';
import { feel, motion } from '@/lib/feel';
import { braveDays, jikoReply, lifeStage } from '@/lib/spark';
import { completeSpark, questById, setForecast, sparkDone, swapSpark, useGame } from '@/lib/store';
import { radius, space, usePalette } from '@/theme';

type Phase = 'intro' | 'doing' | 'after' | 'done';
const STEPS: { phase: Phase; label: string; Icon: typeof Gauge }[] = [
  { phase: 'intro', label: 'Guess', Icon: Gauge },
  { phase: 'doing', label: 'Do it', Icon: Hand },
  { phase: 'after', label: 'Feel it', Icon: Heart },
];
const STAGE_NAME = { snowdrop: 'Snowdrop', scamp: 'Scamp', wanderer: 'Wanderer', trailblazer: 'Trailblazer' } as const;

export default function SparkScreen() {
  const p = usePalette();
  const game = useGame();
  const { first } = useLocalSearchParams<{ first?: string }>();
  const [phase, setPhase] = useState<Phase>(sparkDone(game) ? 'done' : game.spark?.forecast ? 'doing' : 'intro');
  const [forecast, setLocalForecast] = useState<number | null>(game.spark?.forecast ?? null);
  const [actual, setActual] = useState<number | null>(null);
  const [reflection, setReflection] = useState('');
  const [burst, setBurst] = useState(0);
  const [grewFrom, setGrewFrom] = useState<string | null>(null);

  if (!game.spark || !game.profile) return null;
  const quest = questById(game.spark.questId);
  const days = braveDays(game.completions);
  const stage = lifeStage(days);
  const last = game.completions.at(-1);
  const name = game.profile.jikoName;
  const close = () => (router.canGoBack() ? router.back() : router.replace('/'));

  const finish = () => {
    const before = lifeStage(days);
    completeSpark(actual, reflection);
    const after = lifeStage(braveDays(game.completions) + 1);
    if (after !== before) setGrewFrom(STAGE_NAME[before]);
    setPhase('done');
    setBurst((b) => b + 1);
    feel.win();
  };

  const says = {
    intro: first
      ? 'Our very first adventure! How scary do you think it’ll be? There are no wrong answers.'
      : 'This one makes my tummy flutter a little. Guess how scary it’ll be?',
    doing: forecast
      ? `You guessed ${forecast}. Go on, I’ll be right here.`
      : 'Go on, I’ll be right here. Hold the button when you’ve tried it.',
    after: forecast ? `You did it! You guessed ${forecast}… how did it actually feel?` : 'You did it! How scary was it, really?',
    done: grewFrom ? `Look at me! I grew into a ${STAGE_NAME[stage]}!` : last ? jikoReply(last.forecast, last.actual) : 'You did it!',
  }[phase];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: p.bg }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.header}>
          <IconButton icon={X} label="Close" onPress={close} />
          {phase !== 'done' ? <Stepper phase={phase} /> : <View style={{ flex: 1 }} />}
          <View style={{ width: 44 }} />
        </View>
        <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <View style={styles.jikoRow}>
            <Jiko stage={stage} size={phase === 'done' ? 150 : 104} label={name} />
            <Bubble text={says} style={styles.bubble} />
          </View>

          {phase !== 'done' && (
            <QuestTicket
              quest={quest}
              kicker={first ? 'First Spark' : 'Daily Spark'}
              compact={phase === 'after'}
              onSwap={phase === 'intro' && !game.spark.swapped ? () => (feel.tick(), swapSpark()) : undefined}
            />
          )}

          {phase === 'intro' && (
            <Animated.View entering={FadeInDown.duration(motion.base)} style={styles.panel}>
              <View>
                <Text variant="heading">Fear Forecast</Text>
                <Text tone="muted">Guess now, rate it after. The gap is usually smaller than you think.</Text>
              </View>
              <FearSlider label="Fear Forecast" value={forecast} onChange={setLocalForecast} />
              <Button
                label={forecast ? 'Lock in my guess' : 'Slide to guess first'}
                icon={Lock}
                disabled={!forecast}
                onPress={() => {
                  setForecast(forecast);
                  setPhase('doing');
                }}
              />
              <Button
                kind="ghost"
                label="Skip the guess"
                onPress={() => {
                  setForecast(null);
                  setLocalForecast(null);
                  setPhase('doing');
                }}
              />
            </Animated.View>
          )}

          {phase === 'doing' && (
            <Animated.View entering={FadeInDown.duration(motion.base)} style={styles.panel}>
              <HoldButton label="I did it!" onDone={() => setPhase('after')} />
              <Button kind="ghost" label="Not yet, I’ll come back later" onPress={close} />
            </Animated.View>
          )}

          {phase === 'after' && (
            <Animated.View entering={FadeInDown.duration(motion.base)} style={styles.panel}>
              <Text variant="heading">How scary was it, really?</Text>
              <FearSlider label="How scary it really was" value={actual} onChange={setActual} ghost={forecast} />
              <View style={{ gap: space.xs }}>
                <Text variant="label">{quest.reflection_prompt}</Text>
                <TextInput
                  value={reflection}
                  onChangeText={setReflection}
                  placeholder="One line, if you like (optional)"
                  placeholderTextColor={p.muted}
                  maxLength={200}
                  multiline
                  accessibilityLabel="Reflection"
                  style={[styles.input, { color: p.ink, borderColor: reflection ? p.primary : p.line, backgroundColor: p.surface }]}
                />
              </View>
              <Button label="Save my brave day" icon={Check} onPress={finish} disabled={!actual} />
              {!actual && (
                <Text variant="caption" tone="muted" style={styles.center}>
                  Slide to rate it first
                </Text>
              )}
            </Animated.View>
          )}

          {phase === 'done' && (
            <Done
              days={days}
              forecast={last?.forecast ?? null}
              actual={last?.actual ?? null}
              grewFrom={grewFrom}
              stageName={STAGE_NAME[stage]}
              first={!!first}
              name={name}
            />
          )}
        </ScrollView>
        <Confetti fire={burst} />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

/** Guess → Do it → Feel it, with the current step lit. */
function Stepper({ phase }: { phase: Phase }) {
  const p = usePalette();
  const at = STEPS.findIndex((s) => s.phase === phase);
  return (
    <View style={styles.stepper} accessible accessibilityLabel={`Step ${at + 1} of 3: ${STEPS[at].label}`}>
      {STEPS.map((s, i) => {
        const done = i < at;
        const now = i === at;
        return (
          <View key={s.phase} style={styles.step}>
            {i > 0 && <View style={[styles.stepLine, { backgroundColor: i <= at ? p.primary : p.line }]} />}
            <View
              style={[
                styles.stepDot,
                { backgroundColor: done || now ? p.primary : p.surface, borderColor: done || now ? p.primary : p.line },
              ]}>
              {done ? (
                <Check size={14} color={p.onPrimary} strokeWidth={3.5} />
              ) : (
                <s.Icon size={14} color={now ? p.onPrimary : p.muted} strokeWidth={2.6} />
              )}
            </View>
            <Text variant="caption" style={{ color: now ? p.ink : p.muted, fontFamily: now ? 'Beacon-Bold' : 'Beacon-Regular' }}>
              {s.label}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

function Done({
  days,
  forecast,
  actual,
  grewFrom,
  stageName,
  first,
  name,
}: {
  days: number;
  forecast: number | null;
  actual: number | null;
  grewFrom: string | null;
  stageName: string;
  first: boolean;
  name: string;
}) {
  const p = usePalette();
  return (
    <View style={styles.panel}>
      <Animated.View entering={ZoomIn.springify().damping(9).delay(120)} style={styles.plusOne}>
        <Sparkles size={26} color={p.primary} strokeWidth={2.4} />
        <Text variant="wrapped" style={{ color: p.primary }}>
          +1
        </Text>
        <Text variant="heading">Brave Day</Text>
      </Animated.View>
      <Animated.Text entering={FadeIn.delay(300)} style={[styles.total, { color: p.muted }]}>
        {days} in total
      </Animated.Text>

      {grewFrom && (
        <Animated.View entering={FadeInUp.delay(450)}>
          <Card style={{ alignItems: 'center', backgroundColor: p.hutWall }}>
            <Text variant="label" tone="primary">
              A NEW STAGE
            </Text>
            <Text variant="title" style={styles.center}>
              {name} grew from {grewFrom} to {stageName}!
            </Text>
          </Card>
        </Animated.View>
      )}

      {forecast != null && actual != null && (
        <Animated.View entering={FadeInUp.delay(550)}>
          <Card>
            <Text variant="label" tone="muted">
              YOUR FEAR FORECAST
            </Text>
            <Gap label="You guessed" value={forecast} delay={700} />
            <Gap label="It felt like" value={actual} delay={950} />
            {forecast > actual && (
              <Text variant="label" style={{ color: p.secondary }}>
                {forecast - actual} {forecast - actual === 1 ? 'point' : 'points'} less scary than you feared.
              </Text>
            )}
          </Card>
        </Animated.View>
      )}

      <Animated.View entering={FadeInUp.delay(800)} style={{ gap: space.sm }}>
        <Text tone="muted" style={styles.center}>
          {first ? 'Come back each day: every Brave Day moves you along the season track. ' : ''}A new Spark arrives tomorrow.
        </Text>
        <Button label="Back home" onPress={() => router.replace('/')} />
      </Animated.View>
    </View>
  );
}

/** One bar of the forecast-vs-reality comparison; grows in after a delay. */
function Gap({ label, value, delay }: { label: string; value: number; delay: number }) {
  const p = usePalette();
  const v = useSharedValue(0);
  useEffect(() => v.set(withDelay(delay, withSpring(value / 10, motion.settle))), [delay, value, v]);
  const bar = useAnimatedStyle(() => ({ transform: [{ scaleX: v.value }] }));
  return (
    <View style={styles.gapRow}>
      <Text variant="small" tone="muted" style={styles.gapLabel}>
        {label}
      </Text>
      <View style={[styles.gapTrack, { backgroundColor: p.line }]}>
        <Animated.View style={[StyleSheet.absoluteFill, styles.gapFill, { backgroundColor: fearColor(value) }, bar]} />
      </View>
      <Text variant="heading" style={styles.gapValue}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: space.lg - 4, paddingVertical: space.sm, gap: space.md },
  body: {
    padding: space.lg - 4,
    paddingTop: space.sm,
    gap: space.md,
    maxWidth: 600,
    width: '100%',
    alignSelf: 'center',
    paddingBottom: space.xxl,
  },
  jikoRow: { flexDirection: 'row', alignItems: 'flex-end', gap: space.md },
  bubble: { flex: 1, marginBottom: space.lg },
  panel: { gap: space.md },
  input: { borderWidth: 2, borderRadius: radius.md, padding: space.md - 2, minHeight: 56, fontFamily: 'Beacon-Regular', fontSize: 16 },
  center: { textAlign: 'center' },
  stepper: { flex: 1, flexDirection: 'row', justifyContent: 'center' },
  step: { flex: 1, alignItems: 'center', gap: 4 },
  stepLine: { position: 'absolute', top: 14, right: '50%', width: '100%', height: 3, borderRadius: 2 },
  stepDot: { width: 30, height: 30, borderRadius: 15, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  plusOne: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.sm },
  total: { textAlign: 'center', fontFamily: 'Beacon-SemiBold', fontSize: 15, marginTop: -space.sm },
  gapRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  gapLabel: { width: 88 },
  gapTrack: { flex: 1, height: 14, borderRadius: 7, overflow: 'hidden' },
  gapFill: { transformOrigin: 'left', borderRadius: 7 },
  gapValue: { width: 26, textAlign: 'right' },
});
