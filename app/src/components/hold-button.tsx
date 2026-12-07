// "Hold when you've done it": a fill sweeps across while held, so finishing feels earned, not tapped by accident.
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { feel, motion } from '@/lib/feel';
import { radius, space } from '@/theme';

import { LIP } from './button';
import { shade } from './meta';
import { Text } from './text';

export function HoldButton({ label, onDone }: { label: string; onDone: () => void }) {
  const fill = useSharedValue(0);
  const down = useSharedValue(0);
  const [hint, setHint] = useState(false);

  const done = () => {
    feel.win();
    onDone();
  };
  const start = () => {
    feel.tap();
    setHint(false);
    down.set(withTiming(1, { duration: motion.press }));
    fill.set(
      withTiming(1, { duration: motion.hold, easing: Easing.in(Easing.quad) }, (finished) => {
        if (finished) scheduleOnRN(done);
      }),
    );
  };
  const stop = () => {
    down.set(withSpring(0, motion.settle));
    if (fill.value < 1) {
      cancelAnimation(fill);
      fill.set(withTiming(0, { duration: motion.quick }));
      setHint(true);
    }
  };

  const face = useAnimatedStyle(() => ({ transform: [{ translateY: down.value * LIP }] }));
  const sweep = useAnimatedStyle(() => ({ transform: [{ scaleX: fill.value }] }));
  const green = '#2f9e6b';

  return (
    <View style={{ gap: space.xs }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityHint="Press and hold to finish"
        accessibilityActions={[{ name: 'activate' }]}
        onAccessibilityAction={done}
        onPressIn={start}
        onPressOut={stop}>
        <View style={[styles.lip, { backgroundColor: shade(green, -0.3) }]}>
          <Animated.View style={[styles.face, { backgroundColor: shade(green, 0.25) }, face]}>
            <Animated.View style={[StyleSheet.absoluteFill, styles.sweep, { backgroundColor: green }, sweep]} />
            <Text variant="label" style={styles.text}>
              {label}
            </Text>
          </Animated.View>
        </View>
      </Pressable>
      <Text variant="caption" tone="muted" style={styles.hint}>
        {hint ? 'Keep holding until it fills up' : 'Press and hold'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  lip: { borderRadius: radius.md, paddingBottom: LIP },
  face: { minHeight: 60, borderRadius: radius.md, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  sweep: { transformOrigin: 'left' },
  text: { color: '#fff', fontSize: 18 },
  hint: { textAlign: 'center' },
});
