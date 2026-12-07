// Season 1 "First Light" preview (spec §8.4): one step per Brave Day. Claiming and the full 60-tier track arrive with M2.
import { Image } from 'expo-image';
import { Check, Lock } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { Jiko } from '@/components/jiko';
import { Screen } from '@/components/screen';
import { Text } from '@/components/text';
import { braveDays, lifeStage } from '@/lib/spark';
import { useGame } from '@/lib/store';
import { colors, radius, space, usePalette } from '@/theme';

const TIERS: { name: string; art: number; free?: boolean }[] = [
  { name: 'Dawn Scarf', art: require('../../../assets/rewards/scarf.png') },
  { name: '50 Spark Gems', art: require('../../../assets/rewards/gem.png') },
  { name: 'Lantern Shelf Item', art: require('../../../assets/rewards/paper-lantern.png') },
  { name: 'Firefly Lamp', art: require('../../../assets/rewards/firefly-lamp.png'), free: true },
  { name: 'Title: “Early Riser”', art: require('../../../assets/rewards/title.png') },
  { name: 'Quest Card Back: Dawn', art: require('../../../assets/rewards/card-back.png') },
  { name: '50 Spark Gems', art: require('../../../assets/rewards/gem.png') },
  { name: 'Emote: Happy Hop', art: require('../../../assets/rewards/emote.png'), free: true },
  { name: 'Sunbeam Rug', art: require('../../../assets/rewards/rug.png') },
  { name: 'Dawn Goggles', art: require('../../../assets/rewards/goggles.png') },
];

export default function Pass() {
  const p = usePalette();
  const game = useGame();
  const days = braveDays(game.completions);
  const stage = lifeStage(days);

  return (
    <Screen kicker="Season 1" title="First Light">
      <View style={styles.sky}>
        <Svg style={StyleSheet.absoluteFill} width="100%" height="100%">
          <Defs>
            <LinearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={p.scheme === 'dark' ? '#2e5866' : '#cbede8'} />
              <Stop offset="0.6" stopColor={p.scheme === 'dark' ? '#7a4a52' : '#fbe9da'} />
              <Stop offset="1" stopColor={colors.shared.gemTop} />
            </LinearGradient>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#sky)" />
          <Circle cx="78%" cy="112%" r="70" fill={colors.shared.gemTop} opacity={0.9} />
        </Svg>
        <View style={{ flex: 1, gap: 2 }}>
          <Text variant="label" style={styles.skyKicker}>
            YOUR STEP
          </Text>
          <Text variant="wrapped" style={{ color: '#2a1e1a' }}>
            {days}
          </Text>
          <Text variant="small" style={{ color: '#2a1e1a' }}>
            Every Brave Day is one step along the track. Rewards unlock as you reach them.
          </Text>
        </View>
      </View>

      <View>
        {TIERS.map((t, i) => {
          const tier = i + 1;
          const reached = tier <= days;
          const here = tier === days + 1;
          return (
            <View key={tier} style={styles.tier}>
              <View style={styles.rail}>
                {i > 0 && <View style={[styles.line, styles.lineTop, { backgroundColor: reached || here ? p.primary : p.line }]} />}
                {i < TIERS.length - 1 && (
                  <View style={[styles.line, styles.lineBottom, { backgroundColor: reached ? p.primary : p.line }]} />
                )}
                {here ? (
                  <View style={[styles.marker, { borderColor: p.primary, backgroundColor: p.surface }]}>
                    <View style={{ marginBottom: -14 }}>
                      <Jiko stage={stage} size={64} label="You are here" decorative />
                    </View>
                  </View>
                ) : (
                  <View
                    style={[styles.node, { backgroundColor: reached ? p.primary : p.surface, borderColor: reached ? p.primary : p.line }]}>
                    <Text variant="caption" style={{ color: reached ? p.onPrimary : p.muted, fontFamily: 'Beacon-Bold' }}>
                      {tier}
                    </Text>
                  </View>
                )}
              </View>
              <View style={[styles.card, { backgroundColor: p.surface, borderColor: here ? p.primary : p.line }]}>
                <View style={[styles.art, { backgroundColor: p.hutWall }]}>
                  <Image source={t.art} style={styles.artImg} contentFit="contain" accessibilityIgnoresInvertColors />
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text variant="label" style={{ fontSize: 15 }} numberOfLines={2}>
                    {t.name}
                  </Text>
                  <Text variant="caption" style={{ color: t.free ? p.secondary : p.muted, fontFamily: 'Beacon-Bold' }}>
                    {t.free ? 'FREE' : 'PLUS'}
                  </Text>
                </View>
                {reached ? (
                  <View style={[styles.state, { backgroundColor: p.secondary }]} accessibilityLabel="Reached">
                    <Check size={16} color={p.onSecondary} strokeWidth={3.2} />
                  </View>
                ) : here ? (
                  <Text variant="caption" tone="primary" style={{ fontFamily: 'Beacon-Bold' }}>
                    NEXT
                  </Text>
                ) : (
                  <Lock size={16} color={p.muted} strokeWidth={2.4} accessibilityLabel="Locked" />
                )}
              </View>
            </View>
          );
        })}
      </View>
      <Text variant="caption" tone="muted" style={{ textAlign: 'center' }}>
        60 tiers this season. Claiming rewards opens with the full season track.
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  sky: { borderRadius: radius.lg, overflow: 'hidden', padding: space.lg - 4, minHeight: 170, flexDirection: 'row' },
  skyKicker: { color: '#2a1e1a', letterSpacing: 1.2, fontSize: 12 },
  tier: { flexDirection: 'row', alignItems: 'center', minHeight: 80 },
  rail: { width: 44, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center' },
  line: { position: 'absolute', width: 4, borderRadius: 2 },
  lineTop: { top: 0, height: '50%' },
  lineBottom: { bottom: 0, height: '50%' },
  node: { width: 28, height: 28, borderRadius: 14, borderWidth: 2.5, alignItems: 'center', justifyContent: 'center' },
  marker: { width: 46, height: 46, borderRadius: 23, borderWidth: 3, alignItems: 'center', justifyContent: 'flex-end', overflow: 'hidden' },
  card: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    borderWidth: 2,
    borderRadius: radius.md,
    padding: 8,
    marginLeft: space.sm,
    marginVertical: 5,
  },
  art: { width: 56, height: 56, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  artImg: { width: 48, height: 48 },
  state: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
});
