// A bottom-sheet popup: dimmed backdrop, panel springs up from the bottom.
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, { FadeIn, SlideInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { radius, space, usePalette } from '@/theme';

export function Sheet({
  open,
  onClose,
  children,
  label,
  over,
}: {
  open: boolean;
  /** Leave out to make the sheet stay until a button inside closes it. */
  onClose?: () => void;
  children: ReactNode;
  label: string;
  /** Drawn above everything, e.g. confetti. */
  over?: ReactNode;
}) {
  const p = usePalette();
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={open} transparent animationType="none" onRequestClose={onClose ?? (() => {})} statusBarTranslucent>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <Animated.View entering={FadeIn.duration(180)} style={[StyleSheet.absoluteFill, styles.dim]}>
          <Pressable style={{ flex: 1 }} onPress={onClose} accessibilityLabel="Close" disabled={!onClose} />
        </Animated.View>
        <KeyboardAvoidingView style={styles.wrap} behavior={Platform.OS === 'ios' ? 'padding' : undefined} pointerEvents="box-none">
          <Animated.View
            entering={SlideInDown.springify().damping(20).stiffness(200)}
            accessibilityViewIsModal
            accessibilityLabel={label}
            style={[styles.panel, { backgroundColor: p.bg, paddingBottom: insets.bottom + space.md }]}>
            <View style={[styles.handle, { backgroundColor: p.line }]} />
            {children}
          </Animated.View>
        </KeyboardAvoidingView>
        {over}
      </GestureHandlerRootView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  dim: { backgroundColor: 'rgba(20,14,12,0.5)' },
  wrap: { flex: 1, justifyContent: 'flex-end' },
  panel: {
    borderTopLeftRadius: radius.lg + 8,
    borderTopRightRadius: radius.lg + 8,
    paddingHorizontal: space.lg - 4,
    paddingTop: space.sm,
    gap: space.md,
    maxWidth: 600,
    width: '100%',
    alignSelf: 'center',
  },
  handle: { width: 44, height: 5, borderRadius: 3, alignSelf: 'center', marginBottom: space.xs },
});
