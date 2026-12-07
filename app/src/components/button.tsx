// A chunky button with a lip under it: the face sinks onto the lip when pressed, with a light haptic.
import type { LucideIcon } from 'lucide-react-native';
import { Pressable, StyleSheet, View, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';

import { feel, motion } from '@/lib/feel';
import { radius, space, usePalette } from '@/theme';

import { shade } from './meta';
import { Text } from './text';

export const LIP = 5;

export function Button({
  label,
  onPress,
  kind = 'primary',
  icon: Icon,
  disabled,
  color,
  style,
}: {
  label: string;
  onPress: () => void;
  kind?: 'primary' | 'secondary' | 'ghost';
  icon?: LucideIcon;
  disabled?: boolean;
  /** Face colour for a primary button; defaults to the brand orange. */
  color?: string;
  style?: ViewStyle;
}) {
  const p = usePalette();
  const down = useSharedValue(0);
  const face = useAnimatedStyle(() => ({ transform: [{ translateY: down.value * LIP }] }));

  if (kind === 'ghost') {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled }}
        disabled={disabled}
        onPress={onPress}
        hitSlop={8}
        style={({ pressed }) => [styles.ghost, { opacity: pressed ? 0.55 : 1 }, style]}>
        {Icon && <Icon size={18} color={p.muted} strokeWidth={2.25} />}
        <Text variant="label" tone="muted" style={styles.ghostText}>
          {label}
        </Text>
      </Pressable>
    );
  }

  const primary = kind === 'primary';
  const base = color ?? p.primary;
  const bg = disabled ? p.line : primary ? base : p.surface;
  const lip = disabled ? shade(p.line, -0.12) : primary ? shade(base, -0.28) : p.line;
  const ink = disabled ? p.muted : primary ? p.onPrimary : p.ink;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPressIn={() => {
        down.set(withTiming(1, { duration: motion.press }));
        feel.tap();
      }}
      onPressOut={() => down.set(withSpring(0, motion.settle))}
      onPress={onPress}
      style={style}>
      <View style={[styles.lip, { backgroundColor: lip }]}>
        <Animated.View style={[styles.face, { backgroundColor: bg, borderColor: primary || disabled ? bg : p.line }, face]}>
          {Icon && <Icon size={20} color={ink} strokeWidth={2.5} />}
          <Text variant="label" style={[styles.text, { color: ink }]}>
            {label}
          </Text>
        </Animated.View>
      </View>
    </Pressable>
  );
}

/** A round, icon-only button (close, back) with a 44pt target. */
export function IconButton({ icon: Icon, label, onPress }: { icon: LucideIcon; label: string; onPress: () => void }) {
  const p = usePalette();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={() => {
        feel.tap();
        onPress();
      }}
      hitSlop={6}
      style={({ pressed }) => [styles.icon, { backgroundColor: p.surface, borderColor: p.line, opacity: pressed ? 0.6 : 1 }]}>
      <Icon size={22} color={p.ink} strokeWidth={2.5} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  lip: { borderRadius: radius.md, paddingBottom: LIP },
  face: {
    minHeight: 54,
    borderRadius: radius.md,
    borderWidth: 2,
    paddingHorizontal: space.lg,
    flexDirection: 'row',
    gap: space.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { fontSize: 17, letterSpacing: 0.2 },
  ghost: { minHeight: 44, flexDirection: 'row', gap: 6, alignItems: 'center', justifyContent: 'center', alignSelf: 'center' },
  ghostText: { fontSize: 15 },
  icon: { width: 44, height: 44, borderRadius: 14, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
});
