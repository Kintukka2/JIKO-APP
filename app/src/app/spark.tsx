// The new-Spark deck: swipe right to accept, left to pass (one pass a day, spec §4.2). Accepting opens the Fear Forecast.
import { router } from 'expo-router';
import { Check, X } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  interpolate,
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
  ZoomIn,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { Bubble } from '@/components/bubble';
import { IconButton } from '@/components/button';
import { Jiko } from '@/components/jiko';
import { QuestTicket } from '@/components/quest-ticket';
import { ForecastSheet } from '@/components/spark-sheets';
import { Text } from '@/components/text';
import { feel, motion } from '@/lib/feel';
import { braveDays, lifeStage } from '@/lib/spark';
import { acceptSpark, questById, swapSpark, useGame } from '@/lib/store';
import { radius, space, usePalette } from '@/theme';

export default function SparkDeck() {
  const p = usePalette();
  const game = useGame();
  const { width } = useWindowDimensions();
  const [forecasting, setForecasting] = useState(false);
  const [line, setLine] = useState<string | null>(null);
  const x = useSharedValue(0);
  const y = useSharedValue(0);
  const nudge = useSharedValue(0);
  const away = Math.min(width, 600) * 1.4;
  const TH = Math.min(width, 600) * 0.28;

  // A notch of haptic feedback when the card crosses the accept or pass line.
  useAnimatedReaction(
    () => Math.sign(Math.trunc(x.value / TH)),
    (now, before) => {
      if (before !== null && now !== before && now !== 0) scheduleOnRN(feel.tick);
    },
  );

  const card = useAnimatedStyle(() => ({
    transform: [{ translateX: x.value + nudge.value }, { translateY: y.value }, { rotate: `${(x.value / away) * 18}deg` }],
  }));
  const yes = useAnimatedStyle(() => ({ opacity: interpolate(x.value, [0, TH], [0, 1], 'clamp') }));
  const no = useAnimatedStyle(() => ({ opacity: interpolate(x.value, [-TH, 0], [1, 0], 'clamp') }));
  const back = useAnimatedStyle(() => ({ transform: [{ scale: interpolate(Math.abs(x.value), [0, TH], [0.94, 1], 'clamp') }] }));

  if (!game.spark || !game.profile) return null;
  const quest = questById(game.spark.questId);
  const stage = lifeStage(braveDays(game.completions));
  const first = !game.completions.length;
  const canPass = !game.spark.swapped;
  const close = () => (router.canGoBack() ? router.back() : router.replace('/'));

  const accept = () => {
    feel.thud();
    setLine('Yes! Let’s do it together.');
    setForecasting(true);
  };
  const pass = () => {
    feel.tap();
    swapSpark();
    x.set(0);
    y.set(0);
    setLine('Okay! How about this one instead? That was your one pass today.');
  };
  const denied = () => {
    feel.thud();
    setLine('That was our one pass for today. This one’s ours. You can do it!');
  };

  const flyRight = () => x.set(withTiming(away, { duration: motion.base }, (f) => f && scheduleOnRN(accept)));
  const flyLeft = () => {
    if (!canPass) {
      nudge.set(withSequence(withTiming(-14, { duration: 60 }), withTiming(14, { duration: 60 }), withSpring(0, motion.pop)));
      denied();
      return;
    }
    x.set(withTiming(-away, { duration: motion.base }, (f) => f && scheduleOnRN(pass)));
  };

  const pan = Gesture.Pan()
    .onUpdate((e) => {
      x.set(e.translationX);
      y.set(e.translationY * 0.25);
    })
    .onEnd((e) => {
      if (e.translationX > TH || e.velocityX > 900) x.set(withTiming(away, { duration: motion.quick }, (f) => f && scheduleOnRN(accept)));
      else if ((e.translationX < -TH || e.velocityX < -900) && canPass)
        x.set(withTiming(-away, { duration: motion.quick }, (f) => f && scheduleOnRN(pass)));
      else {
        if (e.translationX < -TH) scheduleOnRN(denied);
        x.set(withSpring(0, motion.settle));
        y.set(withSpring(0, motion.settle));
      }
    });

  const says =
    line ??
    (first
      ? `I found our very first Spark! Swipe right if you’re in${canPass ? ', or left for a different one' : ''}.`
      : `A new Spark! Right to accept${canPass ? ', left to pass' : ''}.`);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: p.bg }}>
      <View style={styles.header}>
        <IconButton icon={X} label="Close, decide later" onPress={close} />
        <Text variant="label" tone="muted" style={styles.headerText}>
          {first ? 'YOUR FIRST SPARK' : 'TODAY’S SPARK'}
        </Text>
        <View style={{ width: 44 }} />
      </View>
      <View style={styles.body}>
        <View style={styles.jikoRow}>
          <Jiko stage={stage} size={92} label={game.profile.jikoName} />
          <Bubble text={says} style={styles.bubble} />
        </View>

        <View style={styles.deck}>
          <Animated.View style={[styles.backCard, styles.back2, { backgroundColor: p.surface, borderColor: p.line }]} />
          <Animated.View style={[styles.backCard, { backgroundColor: p.surface, borderColor: p.line }, back]} />
          <GestureDetector gesture={pan}>
            <Animated.View key={quest.id} entering={ZoomIn.springify().damping(14)}>
              <Animated.View style={card} accessibilityHint="Swipe right to accept, left to pass">
                <QuestTicket quest={quest} kicker={first ? 'First Spark' : 'Daily Spark'} />
                <Animated.View style={[styles.stamp, styles.stampYes, { borderColor: p.secondary, backgroundColor: p.surface }, yes]}>
                  <Text variant="title" style={{ color: p.secondary }}>
                    I’M IN
                  </Text>
                </Animated.View>
                <Animated.View style={[styles.stamp, styles.stampNo, { borderColor: p.muted, backgroundColor: p.surface }, no]}>
                  <Text variant="title" style={{ color: p.muted }}>
                    PASS
                  </Text>
                </Animated.View>
              </Animated.View>
            </Animated.View>
          </GestureDetector>
        </View>

        <View style={styles.actions}>
          <Round label={canPass ? 'Pass' : 'No passes left'} onPress={flyLeft} muted={!canPass}>
            <X size={30} color={canPass ? p.ink : p.muted} strokeWidth={3} />
          </Round>
          <Round label="I’m in" onPress={flyRight} accent={p.secondary} big>
            <Check size={38} color="#fff" strokeWidth={3.4} />
          </Round>
        </View>
        <Text variant="caption" tone="muted" style={styles.center}>
          {canPass ? 'One pass a day' : 'Pass used for today'}
        </Text>
      </View>

      <ForecastSheet
        open={forecasting}
        stage={stage}
        quest={quest}
        onDone={(n) => {
          acceptSpark(n);
          setForecasting(false);
          router.replace('/');
        }}
      />
    </SafeAreaView>
  );
}

function Round({
  children,
  label,
  onPress,
  accent,
  big,
  muted,
}: {
  children: React.ReactNode;
  label: string;
  onPress: () => void;
  accent?: string;
  big?: boolean;
  muted?: boolean;
}) {
  const p = usePalette();
  const size = big ? 80 : 64;
  return (
    <View style={styles.roundWrap}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        onPress={onPress}
        style={({ pressed }) => [
          styles.round,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: accent ?? p.surface,
            borderColor: accent ?? p.line,
            opacity: muted ? 0.55 : 1,
            transform: [{ scale: pressed ? 0.92 : 1 }],
            boxShadow: `0 5px 0 ${accent ? 'rgba(13,38,36,0.35)' : p.line}`,
          },
        ]}>
        {children}
      </Pressable>
      <Text variant="caption" tone="muted" style={{ fontFamily: 'Beacon-Bold' }}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: space.lg - 4, paddingVertical: space.sm },
  headerText: { flex: 1, textAlign: 'center', letterSpacing: 1.2, fontSize: 12 },
  body: { flex: 1, padding: space.lg - 4, paddingTop: 0, gap: space.md, maxWidth: 560, width: '100%', alignSelf: 'center' },
  jikoRow: { flexDirection: 'row', alignItems: 'flex-end', gap: space.md },
  bubble: { flex: 1, marginBottom: space.md },
  deck: { marginTop: space.sm },
  backCard: { position: 'absolute', left: 10, right: 10, top: 10, bottom: -10, borderWidth: 2, borderRadius: radius.lg },
  back2: { left: 22, right: 22, top: 22, bottom: -20, opacity: 0.6 },
  stamp: { position: 'absolute', top: 64, borderWidth: 4, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 2 },
  stampYes: { left: 18, transform: [{ rotate: '-14deg' }] },
  stampNo: { right: 18, transform: [{ rotate: '14deg' }] },
  actions: { flexDirection: 'row', justifyContent: 'center', alignItems: 'flex-end', gap: space.xxl, marginTop: 'auto' },
  roundWrap: { alignItems: 'center', gap: 6 },
  round: { borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  center: { textAlign: 'center' },
});
