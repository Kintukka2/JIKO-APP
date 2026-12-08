// Onboarding, about 90 seconds to the first Spark (spec §13): wake the snow monkey, three questions, a name.
// ponytail: the soft Premium mention (step 6) waits for purchases in M5; there is nothing to buy yet.
import { router } from 'expo-router';
import { ArrowRight, ChevronLeft, Sun } from 'lucide-react-native';
import { type ReactNode, useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, TextInput, useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  FadeInRight,
  FadeOut,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSpring,
  withTiming,
  ZoomIn,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button, IconButton } from '@/components/button';
import { Jiko } from '@/components/jiko';
import { RestoreSheet } from '@/components/keep-safe';
import { BUDGET, PLACE, STAT } from '@/components/meta';
import { Text } from '@/components/text';
import { Tile } from '@/components/tile';
import { feel, motion } from '@/lib/feel';
import type { Budget, Place, Stat } from '@/lib/spark';
import { startJourney } from '@/lib/store';
import { radius, space, usePalette } from '@/theme';

const NAMES = ['Jiko', 'Mochi', 'Yuki', 'Pip'];
const keys = <T extends string>(o: Record<T, unknown>) => Object.keys(o) as T[];

export default function Onboarding() {
  const p = usePalette();
  const { width, height } = useWindowDimensions();
  const [step, setStep] = useState(0);
  const [stats, setStats] = useState<Stat[]>([]);
  const [setting, setSetting] = useState<Place | null>(null);
  const [budget, setBudget] = useState<Budget | null>(null);
  const [name, setName] = useState('Jiko');
  const [restore, setRestore] = useState(false);
  const next = () => setStep((s) => s + 1);
  const wide = width >= 600;

  const toggleStat = (s: Stat) => setStats((cur) => (cur.includes(s) ? cur.filter((x) => x !== s) : [...cur, s].slice(-2)));
  const finish = () => {
    feel.win();
    startJourney({ jikoName: name.trim() || 'Jiko', stats, setting: setting!, budget: budget!, createdAt: new Date().toISOString() });
    router.replace('/');
  };

  const grid = (children: ReactNode) => <View style={[styles.grid, wide && styles.gridWide]}>{children}</View>;
  const cell = wide ? styles.cellWide : undefined;

  const steps: { title: string; body: string; control?: ReactNode; action: ReactNode }[] = [
    {
      title: 'Someone’s sleeping here…',
      body: 'A tiny snow monkey, curled up against the cold. They’ve been waiting for someone brave.',
      action: (
        <View style={{ gap: space.xs }}>
          <Button label="Wake them gently" icon={Sun} onPress={next} />
          <Button kind="ghost" label="I already have a Jiko" onPress={() => setRestore(true)} />
          <RestoreSheet open={restore} onClose={() => setRestore(false)} />
        </View>
      ),
    },
    {
      title: 'What would you love more of?',
      body: stats.length === 2 ? 'Two picked. Tap one to swap it.' : `Pick up to two · ${stats.length} of 2`,
      control: grid(
        keys(STAT).map((k) => (
          <Tile
            key={k}
            multi
            title={STAT[k].label}
            blurb={STAT[k].blurb}
            icon={STAT[k].Icon}
            color={STAT[k].color}
            selected={stats.includes(k)}
            onPress={() => toggleStat(k)}
            style={cell}
          />
        )),
      ),
      action: <Button label="Next" icon={ArrowRight} onPress={next} disabled={!stats.length} />,
    },
    {
      title: 'Where do you live?',
      body: 'So every quest fits right where you are.',
      control: grid(
        keys(PLACE).map((k) => (
          <Tile
            key={k}
            title={PLACE[k].label}
            blurb={PLACE[k].blurb}
            icon={PLACE[k].Icon}
            selected={setting === k}
            onPress={() => setSetting(k)}
            style={cell}
          />
        )),
      ),
      action: <Button label="Next" icon={ArrowRight} onPress={next} disabled={!setting} />,
    },
    {
      title: 'How much can a quest cost?',
      body: 'Most brave things are free anyway.',
      control: grid(
        keys(BUDGET).map((k) => (
          <Tile
            key={k}
            title={BUDGET[k].label}
            blurb={BUDGET[k].blurb}
            icon={BUDGET[k].Icon}
            color={p.secondary}
            selected={budget === k}
            onPress={() => setBudget(k)}
            style={cell}
          />
        )),
      ),
      action: <Button label="Next" icon={ArrowRight} onPress={next} disabled={!budget} />,
    },
    {
      title: 'They’re awake! What’s their name?',
      body: 'Your snow monkey grows every time you’re brave.',
      control: (
        <View style={{ gap: space.md }}>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Type a name"
            placeholderTextColor={p.muted}
            maxLength={20}
            returnKeyType="done"
            onSubmitEditing={() => name.trim() && finish()}
            accessibilityLabel="Your snow monkey's name"
            style={[styles.input, { color: p.ink, borderBottomColor: name ? p.primary : p.line }]}
          />
          <View style={styles.names}>
            {NAMES.map((n) => (
              <Pressable
                key={n}
                accessibilityRole="button"
                accessibilityLabel={`Name them ${n}`}
                onPress={() => {
                  feel.tick();
                  setName(n);
                }}
                style={({ pressed }) => [
                  styles.nameChip,
                  {
                    backgroundColor: name === n ? p.primary : p.surface,
                    borderColor: name === n ? p.primary : p.line,
                    opacity: pressed ? 0.7 : 1,
                  },
                ]}>
                <Text variant="label" style={{ color: name === n ? p.onPrimary : p.ink }}>
                  {n}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      ),
      action: <Button label="See your first Spark" icon={ArrowRight} onPress={finish} disabled={!name.trim()} />,
    },
  ];
  const s = steps[step];
  const awake = step === steps.length - 1;
  const sceneH = step === 0 ? Math.min(height * 0.42, 360) : awake ? 220 : 150;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: p.bg }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <View style={styles.top}>
            {step > 0 ? <IconButton icon={ChevronLeft} label="Back" onPress={() => setStep(step - 1)} /> : <View style={styles.spacer} />}
            <Progress step={step} of={steps.length} />
            <View style={styles.spacer} />
          </View>

          <View style={[styles.scene, { height: sceneH, backgroundColor: p.hutWall }]}>
            <View style={[styles.hill, { backgroundColor: p.surface }]} />
            {!awake && <Zzz />}
            {awake ? (
              <Animated.View key="awake" entering={ZoomIn.springify().damping(10)}>
                <Jiko stage="snowdrop" size={180} label={name || 'Your snow monkey'} />
              </Animated.View>
            ) : (
              <Jiko
                stage="asleep"
                size={Math.min(sceneH * 0.82, 250)}
                label="Sleeping snow monkey"
                onPress={step === 0 ? next : undefined}
              />
            )}
          </View>

          <Animated.View
            key={step}
            entering={FadeInRight.duration(motion.base)}
            exiting={FadeOut.duration(motion.quick)}
            style={styles.copy}>
            <Text variant="display" accessibilityRole="header">
              {s.title}
            </Text>
            <Text tone="muted" style={styles.lead}>
              {s.body}
            </Text>
            {s.control}
          </Animated.View>
          <View style={styles.action}>{s.action}</View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

/** Segmented progress; each segment fills with a spring as you advance. */
function Progress({ step, of }: { step: number; of: number }) {
  const p = usePalette();
  return (
    <View style={styles.progress} accessible accessibilityLabel={`Step ${step + 1} of ${of}`}>
      {Array.from({ length: of }, (_, i) => (
        <Segment key={i} on={i <= step} color={p.primary} track={p.line} />
      ))}
    </View>
  );
}

function Segment({ on, color, track }: { on: boolean; color: string; track: string }) {
  const v = useSharedValue(on ? 1 : 0);
  useEffect(() => v.set(withSpring(on ? 1 : 0, motion.settle)), [on, v]);
  const fill = useAnimatedStyle(() => ({ transform: [{ scaleX: v.value }] }));
  return (
    <View style={[styles.segment, { backgroundColor: track }]}>
      <Animated.View style={[StyleSheet.absoluteFill, styles.segmentFill, { backgroundColor: color }, fill]} />
    </View>
  );
}

/** Three Z's drifting up from a sleeping monkey. */
function Zzz() {
  const reduce = useReducedMotion();
  if (reduce) return null;
  return (
    <View pointerEvents="none" style={styles.zzz}>
      {[0, 1, 2].map((i) => (
        <Z key={i} delay={i * 700} size={18 + i * 6} />
      ))}
    </View>
  );
}

function Z({ delay, size }: { delay: number; size: number }) {
  const p = usePalette();
  const t = useSharedValue(0);
  useEffect(() => {
    t.set(withDelay(delay, withRepeat(withTiming(1, { duration: 2100, easing: Easing.out(Easing.quad) }), -1)));
  }, [delay, t]);
  const style = useAnimatedStyle(() => ({
    opacity: t.value < 0.2 ? t.value * 5 : 1 - (t.value - 0.2) / 0.8,
    transform: [{ translateY: -t.value * 70 }, { translateX: Math.sin(t.value * 6) * 8 }, { rotate: '-12deg' }],
  }));
  return (
    <Animated.Text
      entering={FadeIn}
      style={[{ position: 'absolute', fontFamily: 'Mallow-ExtraBold', fontSize: size, color: p.muted }, style]}>
      z
    </Animated.Text>
  );
}

const styles = StyleSheet.create({
  body: { padding: space.lg - 4, gap: space.md, flexGrow: 1, maxWidth: 640, width: '100%', alignSelf: 'center' },
  top: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  spacer: { width: 44, height: 44 },
  progress: { flex: 1, flexDirection: 'row', gap: 6 },
  segment: { flex: 1, height: 8, borderRadius: 4, overflow: 'hidden' },
  segmentFill: { transformOrigin: 'left', borderRadius: 4 },
  scene: { borderRadius: radius.lg, overflow: 'hidden', alignItems: 'center', justifyContent: 'flex-end' },
  hill: { position: 'absolute', left: -40, right: -40, bottom: -30, height: 90, borderRadius: 400 },
  zzz: { position: 'absolute', right: '30%', top: '42%' },
  copy: { gap: space.sm },
  lead: { fontSize: 17, lineHeight: 24, marginBottom: space.sm },
  grid: { gap: space.sm + 4 },
  gridWide: { flexDirection: 'row', flexWrap: 'wrap' },
  cellWide: { flexBasis: '48%', flexGrow: 1 },
  input: { fontFamily: 'Mallow-ExtraBold', fontSize: 34, textAlign: 'center', borderBottomWidth: 3, paddingVertical: space.sm },
  names: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, justifyContent: 'center' },
  nameChip: { borderWidth: 2, borderRadius: radius.sm, paddingHorizontal: 14, paddingVertical: 9, minHeight: 44, justifyContent: 'center' },
  action: { marginTop: 'auto', paddingTop: space.md },
});
