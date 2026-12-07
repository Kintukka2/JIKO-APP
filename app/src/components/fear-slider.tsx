// The Fear Forecast dial: slide or tap along a calm-to-spicy track; it snaps to 1–10 with a haptic notch.
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { FadeIn, useAnimatedStyle, useSharedValue, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { feel, motion } from '@/lib/feel';
import { colors, space, usePalette } from '@/theme';

import { FEAR_WORDS, fearColor, fearInk, shade } from './meta';
import { Text } from './text';

const THUMB = 46;
const c = colors.shared;

export function FearSlider({
  value,
  onChange,
  ghost,
  label,
}: {
  value: number | null;
  onChange: (n: number) => void;
  /** An earlier rating to show as a marker (the forecast, when rating the real thing). */
  ghost?: number | null;
  label: string;
}) {
  const p = usePalette();
  const [w, setW] = useState(0);
  const x = useSharedValue(0);
  const pop = useSharedValue(1);
  const span = Math.max(w - THUMB, 1);
  const at = (n: number) => ((n - 1) / 9) * span;

  useEffect(() => {
    if (value == null) return;
    x.set(withSpring(at(value), motion.settle));
    pop.set(withSequence(withTiming(1.18, { duration: 90 }), withSpring(1, motion.pop)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, w]);

  const pick = (px: number) => {
    const n = Math.min(10, Math.max(1, Math.round(((px - THUMB / 2) / span) * 9) + 1));
    if (n !== value) {
      feel.tick();
      onChange(n);
    }
  };
  const pan = Gesture.Pan()
    .runOnJS(true)
    .activeOffsetX([-6, 6])
    .onUpdate((e) => pick(e.x));
  const tap = Gesture.Tap()
    .runOnJS(true)
    .onEnd((e) => pick(e.x));

  const thumb = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }, { scale: pop.value }] }));
  const tint = value ? fearColor(value) : p.muted;

  return (
    <View style={styles.wrap}>
      <View style={styles.readout} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Text variant="wrapped" style={{ color: value ? shade(tint, p.scheme === 'dark' ? 0.1 : -0.12) : p.line }}>
          {value ?? '?'}
        </Text>
        <Text variant="heading" style={{ color: value ? fearInk(value, p.scheme) : p.muted }}>
          {value ? FEAR_WORDS[value - 1] : 'Slide or tap the bar'}
        </Text>
      </View>

      <GestureDetector gesture={Gesture.Race(pan, tap)}>
        <View
          onLayout={(e) => setW(e.nativeEvent.layout.width)}
          style={styles.hit}
          accessible
          accessibilityRole="adjustable"
          accessibilityLabel={label}
          accessibilityValue={{ min: 1, max: 10, now: value ?? undefined, text: value ? `${value}, ${FEAR_WORDS[value - 1]}` : 'Not set' }}
          accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
          onAccessibilityAction={(e) =>
            onChange(Math.min(10, Math.max(1, (value ?? 5) + (e.nativeEvent.actionName === 'increment' ? 1 : -1))))
          }>
          <View style={styles.track}>
            <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
              <Defs>
                <LinearGradient id="fear" x1="0" y1="0" x2="1" y2="0">
                  <Stop offset="0" stopColor={c.fearCalm} />
                  <Stop offset="0.5" stopColor={c.fearMid} />
                  <Stop offset="1" stopColor={c.fearSpicy} />
                </LinearGradient>
              </Defs>
              <Rect width="100%" height="100%" rx={9} fill="url(#fear)" />
            </Svg>
            <View style={styles.notches}>
              {Array.from({ length: 10 }, (_, i) => (
                <View key={i} style={styles.notch} />
              ))}
            </View>
          </View>
          {/* The earlier guess appears only once the new rating is in, as a ring on the bar. */}
          {ghost != null && value != null && w > 0 && (
            <Animated.View
              entering={FadeIn.duration(motion.base)}
              pointerEvents="none"
              style={[styles.ghost, { left: at(ghost) + THUMB / 2 - 50 }]}>
              <View style={[styles.flag, { backgroundColor: p.surface, borderColor: fearColor(ghost) }]}>
                <Text style={[styles.flagText, { color: fearInk(ghost, p.scheme) }]}>your guess</Text>
              </View>
              <View style={[styles.flagTip, { backgroundColor: p.surface, borderColor: fearColor(ghost) }]} />
              <View style={[styles.tick, { backgroundColor: fearInk(ghost, p.scheme), borderColor: p.surface }]} />
            </Animated.View>
          )}
          {value != null && w > 0 && (
            <Animated.View style={[styles.thumb, { backgroundColor: tint, borderColor: p.surface }, thumb]}>
              <Text variant="heading" style={styles.thumbText}>
                {value}
              </Text>
            </Animated.View>
          )}
          {/* End labels sit right under the bar, lined up with its two ends. */}
          <View style={styles.ends} pointerEvents="none">
            <Text variant="caption" tone="muted">
              Easy
            </Text>
            <Text variant="caption" tone="muted">
              Terrifying
            </Text>
          </View>
        </View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: space.xs },
  readout: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'center', gap: space.sm + 4, minHeight: 60 },
  hit: { height: 92, justifyContent: 'center' },
  track: { height: 18, borderRadius: 9, marginHorizontal: THUMB / 2 - 9, justifyContent: 'center' },
  notches: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 5 },
  notch: { width: 4, height: 4, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.75)' },
  thumb: {
    position: 'absolute',
    left: 0,
    width: THUMB,
    height: THUMB,
    borderRadius: THUMB / 2,
    borderWidth: 4,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 3px 8px rgba(42,30,26,0.25)',
  },
  thumbText: { color: '#fff', fontSize: 18, lineHeight: 22 },
  // Flag sits above the bar; its tip and a slim tick point at the guessed notch (track spans y 37–55).
  ghost: { position: 'absolute', top: 4, width: 100, alignItems: 'center' },
  flag: { borderWidth: 2, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2 },
  flagText: { fontFamily: 'Beacon-SemiBold', fontSize: 12, lineHeight: 15 },
  flagTip: { width: 8, height: 8, marginTop: -5, borderRightWidth: 2, borderBottomWidth: 2, transform: [{ rotate: '45deg' }] },
  tick: { width: 6, height: 26, marginTop: 1, borderRadius: 3, borderWidth: 1.5 },
  ends: { position: 'absolute', top: 64, left: THUMB / 2 - 9, right: THUMB / 2 - 9, flexDirection: 'row', justifyContent: 'space-between' },
});
