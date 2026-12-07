// Haptics and motion timings in one place, so every screen feels the same.
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

const native = Platform.OS !== 'web';
const run = (f: () => Promise<void>) => native && void f().catch(() => {});

export const feel = {
  /** A button press. */
  tap: () => run(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)),
  /** A slider notch or a selection change. */
  tick: () => run(() => Haptics.selectionAsync()),
  /** Something landed: a hold completed, a stage reached. */
  thud: () => run(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)),
  win: () => run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)),
};

/** Durations (ms) and springs. Exits are quicker than entrances. */
export const motion = {
  press: 70,
  quick: 160,
  base: 260,
  slow: 480,
  hold: 900,
  pop: { damping: 12, stiffness: 260 },
  settle: { damping: 18, stiffness: 320 },
} as const;
