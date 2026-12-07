// A one-shot burst of confetti in the stat colours. Skipped when the system asks for reduced motion.
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  type SharedValue,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { colors } from '@/theme';

const c = colors.shared;
const PALETTE = [c.statCourage, c.statCuriosity, c.statConnection, c.statBody, c.statMind, c.gemTop];
const PIECES = Array.from({ length: 36 }, (_, i) => {
  const angle = -Math.PI / 2 + ((i * 2.399) % 2.6) - 1.3; // golden-angle scatter, a wide fan upwards
  const speed = 260 + ((i * 97) % 220);
  return {
    vx: Math.cos(angle) * speed * 1.3,
    vy: Math.sin(angle) * speed,
    spin: ((i % 5) - 2) * 360,
    color: PALETTE[i % PALETTE.length],
    w: 6 + (i % 3) * 3,
  };
});

function Piece({ t, vx, vy, spin, color, w }: (typeof PIECES)[number] & { t: SharedValue<number> }) {
  const style = useAnimatedStyle(() => {
    const s = t.value * 1.6;
    return {
      opacity: 1 - Math.max(0, t.value - 0.7) / 0.3,
      transform: [{ translateX: vx * s }, { translateY: vy * s + 520 * s * s }, { rotate: `${spin * t.value}deg` }],
    };
  });
  return <Animated.View style={[styles.piece, { backgroundColor: color, width: w, height: w * 1.6 }, style]} />;
}

export function Confetti({ fire }: { fire: number }) {
  const t = useSharedValue(1);
  const reduce = useReducedMotion();
  useEffect(() => {
    if (!fire || reduce) return;
    t.set(0);
    t.set(withTiming(1, { duration: 1600, easing: Easing.out(Easing.quad) }));
  }, [fire, reduce, t]);
  if (reduce) return null;
  return (
    <View pointerEvents="none" style={styles.origin}>
      {PIECES.map((piece, i) => (
        <Piece key={i} t={t} {...piece} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  origin: { position: 'absolute', left: '50%', top: '40%', width: 0, height: 0 },
  piece: { position: 'absolute', borderRadius: 2 },
});
