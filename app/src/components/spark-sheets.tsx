// The three Spark popups: the Fear Forecast after accepting, the real rating after doing it, and the celebration.
import { Check, Flame, Heart } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import Animated, {
  FadeInUp,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { feel, motion } from '@/lib/feel';
import type { LifeStage, Quest } from '@/lib/spark';
import { radius, space, usePalette } from '@/theme';

import { Button } from './button';
import { Confetti } from './confetti';
import { FearSlider } from './fear-slider';
import { Jiko } from './jiko';
import { Bubble } from './bubble';
import { FEAR_WORDS, fearColor, shade } from './meta';
import { Sheet } from './sheet';
import { Text } from './text';

export const STAGE_NAME: Record<LifeStage, string> = {
  snowdrop: 'Snowdrop',
  scamp: 'Scamp',
  wanderer: 'Wanderer',
  trailblazer: 'Trailblazer',
};

function SheetHead({ stage, title, body, say }: { stage: LifeStage; title: string; body?: string; say?: string }) {
  return (
    <View style={styles.sheetHead}>
      {!say && <Jiko stage={stage} size={64} label="Jiko" />}
      <Text variant="title" accessibilityRole="header" style={styles.centerText}>
        {title}
      </Text>
      {body && (
        <Text tone="muted" style={styles.centerText}>
          {body}
        </Text>
      )}
      {say && (
        <View style={styles.saying}>
          <Jiko stage={stage} size={56} label="Jiko" />
          <Bubble text={say} style={styles.sayBubble} />
        </View>
      )}
    </View>
  );
}

/** Straight after swiping right: guess how scary it will be, or skip. */
export function ForecastSheet({
  open,
  stage,
  quest,
  onDone,
}: {
  open: boolean;
  stage: LifeStage;
  quest: Quest;
  onDone: (n: number | null) => void;
}) {
  const [value, setValue] = useState<number | null>(null);
  return (
    <Sheet open={open} label="Fear Forecast">
      <SheetHead stage={stage} title="Fear Forecast" body={`How scary will “${quest.title}” be? Guess now, and see the gap after.`} />
      <FearSlider label="Fear Forecast" value={value} onChange={setValue} />
      <Button label={value ? 'Log Spark' : 'Slide to guess'} icon={Check} disabled={!value} onPress={() => onDone(value)} />
      <Button kind="ghost" label="Skip the guess" onPress={() => onDone(null)} />
    </Sheet>
  );
}

/** After "I did it!": how it really felt, and one optional line. */
export function ReflectSheet({
  open,
  stage,
  quest,
  forecast,
  onClose,
  onSave,
}: {
  open: boolean;
  stage: LifeStage;
  quest: Quest;
  forecast: number | null;
  onClose: () => void;
  onSave: (actual: number, reflection: string) => void;
}) {
  const p = usePalette();
  const [actual, setActual] = useState<number | null>(null);
  const [note, setNote] = useState('');
  return (
    <Sheet open={open} onClose={onClose} label="How scary was it, really?">
      <SheetHead stage={stage} title="How scary was it, really?" say={'Be honest.\nThere’s no wrong answer.'} />
      <FearSlider label="How scary it really was" value={actual} onChange={setActual} ghost={forecast} />
      <View style={styles.note}>
        <Text variant="label" tone="muted">
          {quest.reflection_prompt}
        </Text>
        <TextInput
          value={note}
          onChangeText={setNote}
          placeholder="A line, if you like. Optional."
          placeholderTextColor={p.muted}
          maxLength={200}
          accessibilityLabel="Reflection"
          style={[styles.input, { color: p.ink, borderColor: note ? p.primary : p.line, backgroundColor: p.surface }]}
        />
      </View>
      <Button label="Continue" disabled={!actual} onPress={() => actual && onSave(actual, note)} />
    </Sheet>
  );
}

type Mood = 'lighter' | 'heavier' | 'same' | 'none';

/**
 * The guess appears, then counts to how it really felt.
 * Lighter than feared: quick, bouncy ticks, confetti. Heavier: slow, soft steps and a warm, supportive landing.
 */
export function CelebrateSheet({
  open,
  onClose,
  days,
  stage,
  grewFrom,
  forecast,
  actual,
  name,
  reply,
}: {
  open: boolean;
  onClose: () => void;
  days: number;
  stage: LifeStage;
  grewFrom: LifeStage | null;
  forecast: number | null;
  actual: number | null;
  name: string;
  reply: string;
}) {
  const p = usePalette();
  const reduce = useReducedMotion();
  const mood: Mood = forecast == null || actual == null ? 'none' : actual < forecast ? 'lighter' : actual > forecast ? 'heavier' : 'same';
  const instant = reduce || mood === 'none' || mood === 'same';
  const [shown, setShown] = useState(instant ? actual : forecast);
  const [landed, setLanded] = useState(instant);
  const pop = useSharedValue(1);
  const halo = useSharedValue(0);

  useEffect(() => {
    if (instant || forecast == null || actual == null) return;
    const soft = mood === 'heavier';
    let n = forecast;
    let t: ReturnType<typeof setTimeout>;
    const tick = () => {
      n += soft ? 1 : -1;
      setShown(n);
      if (soft) pop.set(withSequence(withTiming(1.05, { duration: 220 }), withTiming(1, { duration: 260 })));
      else {
        feel.tick();
        pop.set(withSequence(withTiming(1.14, { duration: 70 }), withSpring(1, motion.pop)));
      }
      if (n === actual) {
        t = setTimeout(
          () => {
            setLanded(true);
            if (soft) {
              feel.tap();
              halo.set(withRepeat(withTiming(1, { duration: 1600 }), -1, true));
            } else {
              feel.win();
              pop.set(withSequence(withTiming(1.28, { duration: 120 }), withSpring(1, { damping: 7, stiffness: 260 })));
            }
          },
          soft ? 300 : 120,
        );
      } else t = setTimeout(tick, soft ? 520 : 190); // a slow, even walk up; a quick, bouncy count down
    };
    t = setTimeout(tick, 1000); // let the guess sit for a beat first
    return () => clearTimeout(t);
  }, [instant, forecast, actual, mood, pop, halo]);

  const num = useAnimatedStyle(() => ({ transform: [{ scale: pop.value }] }));
  const glow = useAnimatedStyle(() => ({ opacity: 0.25 + halo.value * 0.35, transform: [{ scale: 1 + halo.value * 0.08 }] }));
  const value = shown ?? 0;
  const tint = value ? fearColor(value) : p.primary;
  const head = {
    lighter: ['Less scary than you feared!', 'The worry was bigger than the real thing. Let’s remember that next time.'],
    heavier: ['Tougher than you thought', 'And you still did it. That’s what brave really is, and it gets easier each time.'],
    same: ['Spot on!', 'You know yourself well. That’s a superpower.'],
    none: ['You did it!', 'Every brave day counts.'],
  }[mood];

  return (
    <Sheet
      open={open}
      onClose={landed ? onClose : undefined}
      label="Brave day saved"
      over={<Confetti fire={landed && mood !== 'heavier' ? 1 : 0} />}>
      <View style={styles.head}>
        <Jiko stage={stage} size={80} label={name} />
        <Bubble
          text={landed ? reply : forecast != null ? `You guessed ${forecast}… let’s see!` : 'Let’s see…'}
          style={{ flex: 1, marginBottom: space.md }}
        />
      </View>

      {shown != null && (
        <View style={styles.center}>
          <Text variant="label" tone="muted" style={styles.kicker}>
            {landed || mood === 'none' ? 'IT FELT LIKE' : 'YOU GUESSED'}
          </Text>
          <View style={styles.dial}>
            {mood === 'heavier' && <Animated.View style={[StyleSheet.absoluteFill, styles.halo, { backgroundColor: tint }, glow]} />}
            <Animated.View style={[styles.disc, { backgroundColor: shade(tint, 0.78), borderColor: tint }, num]}>
              <Text variant="wrapped" style={{ fontSize: 76, lineHeight: 80, color: shade(tint, -0.35) }}>
                {shown}
              </Text>
            </Animated.View>
          </View>
          <Text variant="heading">{FEAR_WORDS[value - 1]}</Text>
          {forecast != null && <Scale forecast={forecast} shown={value} />}
        </View>
      )}

      {landed && (
        <Animated.View entering={FadeInUp.duration(mood === 'heavier' ? 600 : 300)} style={styles.message}>
          <View style={styles.titleRow}>
            {mood === 'heavier' && <Heart size={22} color={p.primary} fill={p.primary} strokeWidth={2} />}
            <Text variant="title" style={[styles.centerText, { lineHeight: 30 }]}>
              {head[0]}
            </Text>
          </View>
          <Text tone="muted" style={styles.centerText}>
            {head[1]}
          </Text>
          {grewFrom && (
            <View style={[styles.grew, { backgroundColor: p.hutWall }]}>
              <Text variant="label" tone="primary">
                A NEW STAGE
              </Text>
              <Text variant="heading" style={styles.centerText}>
                {name} grew from {STAGE_NAME[grewFrom]} to {STAGE_NAME[stage]}!
              </Text>
            </View>
          )}
          <View style={[styles.brave, { backgroundColor: p.hutWall }]}>
            <Flame size={18} color={p.primary} fill={p.primary} strokeWidth={2} />
            <Text variant="label">+1 Brave Day</Text>
            <Text variant="label" tone="muted">
              · {days} in total
            </Text>
          </View>
          <Button label={mood === 'heavier' ? `Thanks, ${name}` : 'Yay!'} onPress={onClose} />
        </Animated.View>
      )}
    </Sheet>
  );
}

/** 1–10 dots: the guess stays as a ring, the count moves the filled dot and leaves a soft trail. */
function Scale({ forecast, shown }: { forecast: number; shown: number }) {
  const p = usePalette();
  const lo = Math.min(forecast, shown);
  const hi = Math.max(forecast, shown);
  return (
    <View style={styles.scale} accessible accessibilityLabel={`Guessed ${forecast}, felt ${shown} out of 10`}>
      {Array.from({ length: 10 }, (_, i) => {
        const n = i + 1;
        const now = n === shown;
        const guess = n === forecast && !now;
        const trail = n > lo && n < hi;
        return (
          <View
            key={n}
            style={[
              styles.scaleDot,
              now && { width: 18, height: 18, borderRadius: 9, backgroundColor: fearColor(n) },
              guess && { borderWidth: 2.5, borderColor: p.ink, backgroundColor: 'transparent', width: 16, height: 16, borderRadius: 8 },
              !now && !guess && { backgroundColor: trail ? shade(fearColor(n), 0.45) : p.line },
            ]}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  sheetHead: { alignItems: 'center', gap: 2 },
  saying: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.md, marginTop: space.sm },
  sayBubble: { flexShrink: 1 },
  note: { gap: space.xs + 2 },
  input: {
    borderWidth: 2,
    borderRadius: radius.md,
    paddingHorizontal: space.md - 2,
    minHeight: 52,
    fontFamily: 'Beacon-Regular',
    fontSize: 16,
  },
  center: { alignItems: 'center', gap: space.xs },
  centerText: { textAlign: 'center' },
  kicker: { fontSize: 12, letterSpacing: 1.2 },
  dial: { width: 150, height: 150, alignItems: 'center', justifyContent: 'center', marginVertical: space.xs },
  halo: { borderRadius: 75 },
  disc: { width: 132, height: 132, borderRadius: 66, borderWidth: 5, alignItems: 'center', justifyContent: 'center' },
  scale: { flexDirection: 'row', alignItems: 'center', gap: 10, height: 22, marginTop: space.xs },
  scaleDot: { width: 10, height: 10, borderRadius: 5 },
  message: { gap: space.sm + 4 },
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.sm, flexWrap: 'wrap' },
  grew: { borderRadius: radius.md, padding: space.md, alignItems: 'center', gap: 2 },
  brave: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    alignSelf: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
  },
});
