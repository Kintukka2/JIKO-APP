import { Image } from 'expo-image';
import { useEffect } from 'react';
import { Pressable } from 'react-native';
import Animated, {
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
  Easing,
} from 'react-native-reanimated';

import { feel } from '@/lib/feel';
import type { LifeStage } from '@/lib/spark';

export type { LifeStage };

export const stageArt: Record<LifeStage | 'asleep', number> = {
  asleep: require('../../assets/jiko/snowdrop-sleep.png'),
  snowdrop: require('../../assets/jiko/snowdrop.png'),
  scamp: require('../../assets/jiko/scamp.png'),
  wanderer: require('../../assets/jiko/wanderer.png'),
  trailblazer: require('../../assets/jiko/trailblazer.png'),
};

/** In-app height relative to Trailblazer (BRAND §2). */
export const stageScale: Record<LifeStage, number> = {
  snowdrop: 0.38,
  scamp: 0.55,
  wanderer: 0.7,
  trailblazer: 1,
};

/** Jiko breathes gently and hops when tapped, like the season pass prototype. */
export function Jiko({
  stage,
  size,
  onPress,
  label,
  silhouette,
  decorative,
}: {
  stage: LifeStage | 'asleep';
  size: number;
  onPress?: () => void;
  label?: string;
  /** A stage not reached yet: a mystery outline in this colour. */
  silhouette?: string;
  /** Inside another control: no tap target of its own. */
  decorative?: boolean;
}) {
  const breathe = useSharedValue(1);
  const hop = useSharedValue(0);

  useEffect(() => {
    breathe.set(
      withRepeat(
        withTiming(1.025, {
          duration: 1800,
          easing: Easing.inOut(Easing.sin),
          reduceMotion: ReduceMotion.System,
        }),
        -1,
        true,
      ),
    );
  }, [breathe]);

  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: hop.value }, { scaleY: breathe.value }],
  }));

  const press = () => {
    hop.set(withSequence(withTiming(-size * 0.08, { duration: 140 }), withSpring(0, { damping: 9, stiffness: 220 })));
    feel.tap();
    onPress?.();
  };

  const art = (
    <Animated.View style={[{ width: size, height: size, transformOrigin: 'bottom' }, style]}>
      <Image source={stageArt[stage]} style={{ width: size, height: size }} contentFit="contain" tintColor={silhouette} />
    </Animated.View>
  );
  if (decorative) return art;
  return (
    <Pressable onPress={press} accessibilityRole="button" accessibilityLabel={label ?? 'Jiko'} hitSlop={8}>
      {art}
    </Pressable>
  );
}
