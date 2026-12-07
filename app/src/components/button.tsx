import { Pressable, StyleSheet } from 'react-native';

import { radius, space, usePalette } from '@/theme';

import { Text } from './text';

export function Button({
  label,
  onPress,
  kind = 'primary',
  disabled,
}: {
  label: string;
  onPress: () => void;
  kind?: 'primary' | 'quiet';
  disabled?: boolean;
}) {
  const p = usePalette();
  const primary = kind === 'primary';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        primary ? { backgroundColor: p.primary } : { borderColor: p.line, borderWidth: 1 },
        (pressed || disabled) && { opacity: disabled ? 0.4 : 0.75 },
      ]}>
      <Text variant="label" style={{ color: primary ? p.onPrimary : p.ink, fontSize: 16 }}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { minHeight: 52, borderRadius: radius.pill, paddingHorizontal: space.lg, alignItems: 'center', justifyContent: 'center' },
});
