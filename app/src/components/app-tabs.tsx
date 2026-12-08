// The tab bar: a full-width bar along the bottom with four tabs and a sliding highlight.
// Built on Expo Router's headless tabs (expo-router/ui) so it looks the same on iOS, Android and web.
import { Image } from 'expo-image';
import { usePathname } from 'expo-router';
import { TabList, TabSlot, Tabs, TabTrigger, type TabTriggerSlotProps } from 'expo-router/ui';
import { House, type LucideIcon, Mountain, Sparkles } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { feel } from '@/lib/feel';
import { braveDays, lifeStage, type LifeStage } from '@/lib/spark';
import { useGame } from '@/lib/store';
import { usePalette } from '@/theme';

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

/** Room at the bottom of a tab screen's scroll so its last content clears the bar. */
export function useTabBarSpace() {
  return Math.max(useSafeAreaInsets().bottom, GAP) + BAR_H + GAP * 3;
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
    <View style={[styles.wrap, { backgroundColor: p.surface, borderColor: p.line, paddingBottom: Math.max(insets.bottom, GAP) }]}>
      <View style={styles.bar} accessibilityRole="tablist" onLayout={(e) => setW(e.nativeEvent.layout.width)}>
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
    </View>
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
  wrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    borderTopWidth: 1.5,
    paddingTop: 6,
    paddingHorizontal: 8,
    boxShadow: '0 -6px 18px rgba(42, 30, 26, 0.08)',
  },
  bar: { height: BAR_H - 6, flexDirection: 'row', maxWidth: 560, width: '100%', alignSelf: 'center' },
  pill: { position: 'absolute', top: 0, bottom: 0, left: 0, borderRadius: 16 },
  tab: { flex: 1 },
  tabInner: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 2 },
  label: { fontSize: 11, lineHeight: 14 },
  face: { width: 30, height: 30, borderRadius: 15, borderWidth: 2, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
});
