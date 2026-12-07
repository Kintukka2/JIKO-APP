// The three Spark popups: the Fear Forecast after accepting, the real rating after doing it, and the celebration.
import { Check, Lock, Sparkles } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import Animated, { FadeIn, FadeInUp, useAnimatedStyle, useSharedValue, withDelay, withSpring, ZoomIn } from 'react-native-reanimated';

import { motion } from '@/lib/feel';
import type { LifeStage, Quest } from '@/lib/spark';
import { radius, space, usePalette } from '@/theme';

import { Button } from './button';
import { Confetti } from './confetti';
import { FearSlider } from './fear-slider';
import { Jiko } from './jiko';
import { fearColor } from './meta';
import { Sheet } from './sheet';
import { Text } from './text';

export const STAGE_NAME: Record<LifeStage, string> = {
  snowdrop: 'Snowdrop',
  scamp: 'Scamp',
  wanderer: 'Wanderer',
  trailblazer: 'Trailblazer',
};

function SheetHead({ stage, title, body }: { stage: LifeStage; title: string; body: string }) {
  return (
    <View style={styles.head}>
      <Jiko stage={stage} size={72} label="Jiko" />
      <View style={{ flex: 1, gap: 2 }}>
        <Text variant="title" accessibilityRole="header" style={{ lineHeight: 30 }}>
          {title}
        </Text>
        <Text tone="muted">{body}</Text>
      </View>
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
      <Button label={value ? 'Lock in my guess' : 'Slide to guess'} icon={Lock} disabled={!value} onPress={() => onDone(value)} />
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
      <SheetHead
        stage={stage}
        title="How scary was it, really?"
        body={forecast ? `You guessed ${forecast}. Be honest!` : 'Slide to rate it.'}
      />
      <FearSlider label="How scary it really was" value={actual} onChange={setActual} ghost={forecast} />
      <View style={{ gap: space.xs }}>
        <Text variant="label">{quest.reflection_prompt}</Text>
        <TextInput
          value={note}
          onChangeText={setNote}
          placeholder="One line, if you like (optional)"
          placeholderTextColor={p.muted}
          maxLength={200}
          accessibilityLabel="Reflection"
          style={[styles.input, { color: p.ink, borderColor: note ? p.primary : p.line, backgroundColor: p.surface }]}
        />
      </View>
      <Button
        label={actual ? 'Save my brave day' : 'Slide to rate it first'}
        icon={Check}
        disabled={!actual}
        onPress={() => actual && onSave(actual, note)}
      />
    </Sheet>
  );
}

/** +1 Brave Day, the forecast-vs-reality bars, and a new-stage moment. */
export function CelebrateSheet({
  open,
  onClose,
  days,
  stage,
  grewFrom,
  forecast,
  actual,
  name,
  quest,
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
  quest: Quest;
  reply: string;
}) {
  const p = usePalette();
  return (
    <Sheet open={open} onClose={onClose} label="Brave day saved" over={<Confetti fire={open ? 1 : 0} />}>
      <View style={styles.celebrateTop}>
        <Animated.View entering={ZoomIn.springify().damping(9).delay(150)}>
          <Jiko stage={stage} size={120} label={name} />
        </Animated.View>
        <Animated.View entering={ZoomIn.springify().damping(9).delay(260)} style={styles.plusOne}>
          <Sparkles size={24} color={p.primary} strokeWidth={2.4} />
          <Text variant="wrapped" style={{ color: p.primary }}>
            +1
          </Text>
          <Text variant="heading">Brave Day</Text>
        </Animated.View>
        <Animated.Text entering={FadeIn.delay(400)} style={[styles.sub, { color: p.muted }]}>
          {days} in total
        </Animated.Text>
      </View>

      {grewFrom && (
        <Animated.View entering={FadeInUp.delay(450)} style={[styles.grew, { backgroundColor: p.hutWall }]}>
          <Text variant="label" tone="primary">
            A NEW STAGE
          </Text>
          <Text variant="heading" style={styles.center}>
            {name} grew from {STAGE_NAME[grewFrom]} to {STAGE_NAME[stage]}!
          </Text>
        </Animated.View>
      )}

      {forecast != null && actual != null && (
        <Animated.View entering={FadeInUp.delay(500)} style={[styles.bars, { backgroundColor: p.surface, borderColor: p.line }]}>
          <Gap label="You guessed" value={forecast} delay={650} />
          <Gap label="It felt like" value={actual} delay={850} />
          <Text variant="label" style={{ color: forecast > actual ? p.secondary : p.muted }}>
            {forecast > actual
              ? `${forecast - actual} ${forecast - actual === 1 ? 'point' : 'points'} less scary than you feared.`
              : forecast === actual
                ? 'Spot on. You know yourself well.'
                : 'Scarier than you thought, and you still did it.'}
          </Text>
        </Animated.View>
      )}

      <Text tone="muted" style={styles.center}>
        “{reply}”
      </Text>
      <Button label="Yay!" onPress={onClose} />
    </Sheet>
  );
}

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
  head: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  input: {
    borderWidth: 2,
    borderRadius: radius.md,
    paddingHorizontal: space.md - 2,
    minHeight: 52,
    fontFamily: 'Beacon-Regular',
    fontSize: 16,
  },
  celebrateTop: { alignItems: 'center', gap: 2 },
  plusOne: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  sub: { fontFamily: 'Beacon-SemiBold', fontSize: 15 },
  grew: { borderRadius: radius.md, padding: space.md, alignItems: 'center', gap: 2 },
  bars: { borderWidth: 2, borderRadius: radius.md, padding: space.md, gap: space.sm },
  center: { textAlign: 'center' },
  gapRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  gapLabel: { width: 88 },
  gapTrack: { flex: 1, height: 14, borderRadius: 7, overflow: 'hidden' },
  gapFill: { transformOrigin: 'left', borderRadius: 7 },
  gapValue: { width: 26, textAlign: 'right' },
});
