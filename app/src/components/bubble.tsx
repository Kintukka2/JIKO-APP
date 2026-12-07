// Jiko's speech bubble. The tail points at Jiko; each new line drops in.
import { StyleSheet, View, type ViewStyle } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { radius, space, usePalette } from '@/theme';

export function Bubble({ text, tail = 'left', style }: { text: string; tail?: 'left' | 'down'; style?: ViewStyle }) {
  const p = usePalette();
  return (
    <View style={[styles.bubble, { backgroundColor: p.surface, borderColor: p.line }, style]} accessibilityLiveRegion="polite">
      <View style={[styles.tail, { backgroundColor: p.surface, borderColor: p.line }, tail === 'left' ? styles.left : styles.down]} />
      <Animated.Text key={text} entering={FadeInDown.duration(240)} style={[styles.text, { color: p.ink }]}>
        {text}
      </Animated.Text>
    </View>
  );
}

const styles = StyleSheet.create({
  bubble: { borderWidth: 2, borderRadius: radius.md, paddingVertical: space.sm + 4, paddingHorizontal: space.md },
  tail: { position: 'absolute', width: 14, height: 14, borderWidth: 2, transform: [{ rotate: '45deg' }] },
  left: { left: -8, bottom: 18, borderTopWidth: 0, borderRightWidth: 0 },
  down: { bottom: -8, left: 36, borderTopWidth: 0, borderLeftWidth: 0 },
  text: { fontFamily: 'Beacon-SemiBold', fontSize: 15, lineHeight: 21 },
});
