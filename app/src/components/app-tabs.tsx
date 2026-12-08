// The tab bar: a floating capsule with a sliding highlight, and the Spark Gem balance docked to its right.
// Built on Expo Router's headless tabs (expo-router/ui) so it looks the same on iOS, Android and web.
import { Image } from 'expo-image';
import { usePathname } from 'expo-router';
import { TabList, TabSlot, Tabs, TabTrigger, type TabTriggerSlotProps } from 'expo-router/ui';
import { House, type LucideIcon, Mountain, Sparkles } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeInUp, useAnimatedStyle, useSharedValue, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { feel } from '@/lib/feel';
import { braveDays, lifeStage, type LifeStage } from '@/lib/spark';
import { useGame } from '@/lib/store';
import { usePalette } from '@/theme';

import { REWARD_ART } from './reward-art';
import { Text } from './text';

// Round face of the monkey at its current life stage, kept in full colour.
const FACE: Record<LifeStage, number> = {
  snowdrop: require('../../assets/images/tabIcons/face-snowdrop.png'),
  scamp: require('../../assets/images/tabIcons/face-scamp.png'),
  wanderer: require('../../assets/images/tabIcons/face-wanderer.png'),
  trailblazer: require('../../assets/images/tabIcons/face-trailblazer.png'),
};

const ROUTES = ['/', '/pass', '/quests', '/jiko'] as const;
export const BAR_H = 62;
const GAP = 8;

/** Room to leave at the bottom of a tab screen so its last content clears the floating bar. */
export function useTabBarSpace() {
  return useSafeAreaInsets().bottom + BAR_H + GAP * 3;
}

type SlotProps = Omit<TabTriggerSlotProps, 'ref'>;
type ButtonProps = SlotProps & { label: string; icon?: LucideIcon; face?: number };

function TabButton({ label, icon: Icon, face, isFocused, ...props }: ButtonProps) {
  const p = usePalette();
  const press = useSharedValue(1);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: press.value }] }));
  return (
    <Pressable
      {...props}
      onPressIn={() => press.set(withTiming(0.9, { duration: 70 }))}
      onPressOut={() => press.set(withSpring(1, { damping: 9, stiffness: 260 }))}
      onPress={(e) => {
        if (!isFocused) feel.tick();
        props.onPress?.(e);
      }}
      accessibilityRole="tab"
      accessibilityState={{ selected: isFocused }}
      accessibilityLabel={label}
      style={styles.tab}>
      <Animated.View style={[styles.tabInner, style]}>
        {face ? (
          <View style={[styles.face, { borderColor: isFocused ? p.primary : 'transparent' }]}>
            <Image source={face} style={{ width: 26, height: 26 }} contentFit="cover" />
          </View>
        ) : (
          Icon && <Icon size={23} color={isFocused ? p.primary : p.muted} strokeWidth={isFocused ? 2.6 : 2.2} />
        )}
        <Text
          numberOfLines={1}
          style={[styles.label, { color: isFocused ? p.ink : p.muted, fontFamily: isFocused ? 'Beacon-Bold' : 'Beacon-SemiBold' }]}>
          {label}
        </Text>
      </Animated.View>
    </Pressable>
  );
}

/** The Spark Gem balance, docked to the bar. Tapping it opens the Season, where gems are earned. */
function GemDock({ isFocused, ...props }: SlotProps) {
  const p = usePalette();
  const gems = useGame().season?.gems ?? 0;
  const bump = useSharedValue(1);
  const last = useRef(gems);
  useEffect(() => {
    if (gems === last.current) return;
    last.current = gems;
    bump.set(withSequence(withTiming(1.18, { duration: 120 }), withSpring(1, { damping: 7, stiffness: 240 })));
  }, [gems, bump]);
  const gemStyle = useAnimatedStyle(() => ({ transform: [{ scale: bump.value }] }));
  return (
    <Pressable
      {...props}
      onPress={(e) => {
        feel.tap();
        props.onPress?.(e);
      }}
      accessibilityRole="button"
      accessibilityLabel={`${gems} Spark Gems`}
      accessibilityHint="Opens the Season"
      style={({ pressed }) => [
        styles.capsule,
        styles.dock,
        { backgroundColor: p.surface, borderColor: p.line, transform: [{ scale: pressed ? 0.94 : 1 }] },
      ]}>
      <Animated.View style={gemStyle}>
        <Image source={REWARD_ART.gem} style={{ width: 26, height: 26 }} contentFit="contain" />
      </Animated.View>
      <Animated.Text key={gems} entering={FadeInUp.duration(220)} style={[styles.gemText, { color: p.ink }]}>
        {gems}
      </Animated.Text>
    </Pressable>
  );
}

function TabBar() {
  const p = usePalette();
  const insets = useSafeAreaInsets();
  const game = useGame();
  const pathname = usePathname();
  const name = game.profile?.jikoName || 'Jiko';
  const stage = lifeStage(braveDays(game.completions));
  const active = Math.max(
    0,
    ROUTES.findIndex((r) => (r === '/' ? pathname === '/' : pathname.startsWith(r))),
  );

  // The highlight slides to the active tab.
  const [w, setW] = useState(0);
  const slot = w / ROUTES.length;
  const x = useSharedValue(0);
  useEffect(() => x.set(withSpring(active * slot, { damping: 18, stiffness: 220 })), [active, slot, x]);
  const pill = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));

  return (
    <>
      {/* Content fades out under the bar instead of showing through the gap beside it. */}
      <Svg pointerEvents="none" style={[styles.fade, { height: insets.bottom + BAR_H + GAP * 4 }]}>
        <Defs>
          <LinearGradient id="tabfade" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={p.bg} stopOpacity={0} />
            <Stop offset="0.55" stopColor={p.bg} stopOpacity={0.9} />
            <Stop offset="1" stopColor={p.bg} stopOpacity={1} />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#tabfade)" />
      </Svg>
      <View style={[styles.wrap, { bottom: insets.bottom + GAP }]} pointerEvents="box-none">
        <View
          style={[styles.capsule, styles.bar, { backgroundColor: p.surface, borderColor: p.line }]}
          accessibilityRole="tablist"
          onLayout={(e) => setW(e.nativeEvent.layout.width - 12)}>
          {w > 0 && (
            <Animated.View style={[styles.pill, { width: slot, backgroundColor: p.primary + (p.scheme === 'dark' ? '33' : '1f') }, pill]} />
          )}
          <TabTrigger name="index" asChild>
            <TabButton label="Home" icon={House} />
          </TabTrigger>
          <TabTrigger name="pass" asChild>
            <TabButton label="Season" icon={Mountain} />
          </TabTrigger>
          <TabTrigger name="quests" asChild>
            <TabButton label="Quests" icon={Sparkles} />
          </TabTrigger>
          <TabTrigger name="jiko" asChild>
            <TabButton label={name.length > 8 ? `${name.slice(0, 7)}…` : name} face={FACE[stage]} />
          </TabTrigger>
        </View>
        <TabTrigger name="pass" asChild>
          <GemDock />
        </TabTrigger>
      </View>
    </>
  );
}

export default function AppTabs() {
  return (
    <Tabs style={{ flex: 1 }}>
      <TabSlot />
      <TabList style={{ display: 'none' }}>
        <TabTrigger name="index" href="/" />
        <TabTrigger name="pass" href="/pass" />
        <TabTrigger name="quests" href="/quests" />
        <TabTrigger name="jiko" href="/jiko" />
      </TabList>
      <TabBar />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  fade: { position: 'absolute', left: 0, right: 0, bottom: 0, width: '100%' },
  wrap: {
    position: 'absolute',
    left: 12,
    right: 12,
    flexDirection: 'row',
    gap: GAP,
    maxWidth: 540,
    alignSelf: 'center',
  },
  capsule: {
    height: BAR_H,
    borderRadius: 24,
    borderWidth: 1.5,
    boxShadow: '0 8px 24px rgba(42, 30, 26, 0.16)',
  },
  bar: { flex: 1, flexDirection: 'row', padding: 6 },
  pill: { position: 'absolute', top: 6, bottom: 6, left: 6, borderRadius: 18 },
  tab: { flex: 1 },
  tabInner: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 2 },
  label: { fontSize: 11, lineHeight: 14 },
  face: { width: 30, height: 30, borderRadius: 15, borderWidth: 2, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  dock: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingLeft: 12, paddingRight: 16 },
  gemText: { fontFamily: 'Mallow-ExtraBold', fontSize: 19 },
});
