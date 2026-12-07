// A big selectable answer: icon blob, title, one line, and a check that springs in when picked.
import { Check, type LucideIcon } from 'lucide-react-native';
import { useEffect } from 'react';
import { Pressable, StyleSheet, View, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';

import { feel, motion } from '@/lib/feel';
import { radius, space, usePalette } from '@/theme';

import { LIP } from './button';
import { shade } from './meta';
import { Text } from './text';

export function Tile({
  title,
  blurb,
  icon: Icon,
  color,
  selected,
  onPress,
  multi,
  style,
}: {
  title: string;
  blurb: string;
  icon: LucideIcon;
  color?: string;
  selected: boolean;
  onPress: () => void;
  /** Checkbox (pick several) rather than radio (pick one). */
  multi?: boolean;
  style?: ViewStyle;
}) {
  const p = usePalette();
  const accent = color ?? p.primary;
  const down = useSharedValue(0);
  const on = useSharedValue(selected ? 1 : 0);
  useEffect(() => on.set(withSpring(selected ? 1 : 0, motion.pop)), [selected, on]);

  const face = useAnimatedStyle(() => ({ transform: [{ translateY: down.value * (LIP - 1) }] }));
  const tick = useAnimatedStyle(() => ({ transform: [{ scale: on.value }], opacity: on.value }));

  return (
    <Pressable
      accessibilityRole={multi ? 'checkbox' : 'radio'}
      accessibilityState={{ checked: selected }}
      accessibilityLabel={`${title}. ${blurb}`}
      onPressIn={() => down.set(withTiming(1, { duration: motion.press }))}
      onPressOut={() => down.set(withSpring(0, motion.settle))}
      onPress={() => {
        feel.tick();
        onPress();
      }}
      style={style}>
      <View style={[styles.lip, { backgroundColor: selected ? shade(accent, -0.2) : p.line }]}>
        <Animated.View
          style={[
            styles.face,
            { backgroundColor: selected ? shade(accent, 0.86) : p.surface, borderColor: selected ? accent : p.line },
            face,
          ]}>
          <View style={[styles.blob, { backgroundColor: selected ? accent : shade(accent, 0.8) }]}>
            <Icon size={24} color={selected ? '#fff' : shade(accent, -0.35)} strokeWidth={2.4} />
          </View>
          <View style={styles.words}>
            <Text variant="heading" style={styles.title} numberOfLines={1}>
              {title}
            </Text>
            <Text variant="small" style={{ color: selected ? '#4a3a33' : p.muted }} numberOfLines={2}>
              {blurb}
            </Text>
          </View>
          <Animated.View style={[styles.check, { backgroundColor: accent }, tick]}>
            <Check size={16} color="#fff" strokeWidth={3.5} />
          </Animated.View>
        </Animated.View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  lip: { borderRadius: radius.md, paddingBottom: LIP - 1 },
  face: { flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.md - 2, borderRadius: radius.md, borderWidth: 2 },
  blob: { width: 48, height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  words: { flex: 1, gap: 2 },
  title: { fontSize: 18, lineHeight: 22 },
  check: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
});
