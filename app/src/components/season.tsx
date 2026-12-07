// Pieces of the season pass (BRAND §8): the sunrise sky, the reward tiles, the rarity gem and small art stacks.
import { Image } from 'expo-image';
import { Check, Lock } from 'lucide-react-native';
import { Pressable, StyleSheet, View, type ViewStyle } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';
import Svg, { Circle, Defs, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';

import type { Rarity, Reward, TileState } from '@/lib/season';
import { TIERS } from '@/lib/season';
import { usePalette } from '@/theme';

import { REWARD_ART } from './reward-art';
import { Text } from './text';

export const RARITY: Record<Rarity, { name: string; color: string; ink: string; gem: [string, string] }> = {
  common: { name: 'Common', color: '#8fa9a6', ink: '#5f7472', gem: ['#cfe0dd', '#6f8986'] },
  rare: { name: 'Rare', color: '#2ba8a0', ink: '#1b7f78', gem: ['#5cc9c0', '#1b7f78'] },
  epic: { name: 'Epic', color: '#ee7c8e', ink: '#c4466a', gem: ['#f59bb0', '#c4466a'] },
  legendary: { name: 'Legendary', color: '#f2b33d', ink: '#b06a00', gem: ['#ffd24d', '#b06a00'] },
};
const AFTERGLOW_GEM: [string, string] = ['#c9a6ff', '#6a4aa8'];
export const INK = '#2a1e1a';
export const CLAIM = '#f2803c';
export const GOLD = '#f6c445';

// ---------- sky ----------

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a: string, b: string, k: number) =>
  '#' +
  rgb(a)
    .map((v, i) =>
      Math.round(lerp(v, rgb(b)[i], k))
        .toString(16)
        .padStart(2, '0'),
    )
    .join('');
/** Night at tier 0, full sun at tier 60, a pink Afterglow after: sky top, middle, horizon, far hills, near hills. */
const SKY: [number, string[]][] = [
  [0, ['#0f1d2a', '#22344f', '#4b4466', '#2b4157', '#1b2d3a']],
  [0.33, ['#2c3f66', '#b7728d', '#f3a36f', '#8a6f8c', '#5b4a6c']],
  [0.66, ['#78b9d6', '#f4c3a4', '#ffe0b0', '#b9a7bf', '#8f8aa6']],
  [1, ['#8fd3f4', '#cdeaf5', '#fff1d6', '#b8d3df', '#93b3c4']],
];
const AFTERGLOW = ['#33264f', '#c95c7c', '#ffb35c', '#6e3f66', '#4a2c4a'];

export function skyFor(tier: number) {
  const p = Math.min(tier, TIERS) / TIERS;
  let c: string[];
  if (tier > TIERS) c = SKY[3][1].map((v, i) => mix(v, AFTERGLOW[i], 0.7 + (0.3 * (tier - TIERS)) / 6));
  else {
    let i = 0;
    while (i < SKY.length - 2 && p > SKY[i + 1][0]) i++;
    const [p0, a] = SKY[i];
    const [p1, b] = SKY[i + 1];
    const k = Math.min(1, (p - p0) / (p1 - p0));
    c = a.map((v, j) => mix(v, b[j], k));
  }
  return {
    colors: c,
    stars: tier > TIERS ? 0.35 : Math.max(0, 1 - p * 2.2),
    /** Sun height above the horizon, 0 to 1. */
    sun: tier > TIERS ? lerp(0.85, 0.4, (tier - TIERS) / 6) : lerp(0.2, 0.95, Math.pow(p, 0.8)),
    /** Header text is dark once the sky is bright. */
    light: p > 0.55 && tier <= TIERS,
  };
}

const STARS = Array.from({ length: 16 }, (_, i) => ({ x: (i * 61) % 100, y: (i * 37) % 55, r: 0.8 + (i % 3) * 0.5 }));

export function Sky({ tier, height }: { tier: number; height: number }) {
  const s = skyFor(tier);
  const [top, mid, horizon, far, near] = s.colors;
  return (
    <View style={[StyleSheet.absoluteFill, { height }]} pointerEvents="none">
      <Svg width="100%" height="100%">
        <Defs>
          <LinearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={top} />
            <Stop offset="0.55" stopColor={mid} />
            <Stop offset="0.85" stopColor={horizon} />
          </LinearGradient>
          <RadialGradient id="glow" cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor="#fff4c9" stopOpacity={0.9} />
            <Stop offset="1" stopColor="#ffd36b" stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#sky)" />
        {STARS.map((st, i) => (
          <Circle key={i} cx={`${st.x}%`} cy={`${st.y}%`} r={st.r} fill="#fff" opacity={s.stars} />
        ))}
        <Circle cx="72%" cy={`${lerp(88, 18, s.sun)}%`} r={70} fill="url(#glow)" />
        <Circle cx="72%" cy={`${lerp(88, 18, s.sun)}%`} r={30} fill="#ffd877" />
      </Svg>
      <Svg style={[styles.mtn, { height: 120, bottom: 34 }]} viewBox="0 0 440 140" preserveAspectRatio="none">
        <Path d="M0 92 40 62 80 78 130 30 170 58 222 12 266 52 300 38 350 70 392 44 440 74V140H0Z" fill={far} />
      </Svg>
      <Svg style={[styles.mtn, { height: 100, bottom: 20 }]} viewBox="0 0 440 130" preserveAspectRatio="none">
        <Path d="M0 82 52 50 96 66 150 22 196 60 240 40 292 72 342 28 392 62 440 46V130H0Z" fill={near} />
        <Path
          d="M150 22 134 35 142 34 150 41 158 33 166 35Z M342 28 326 41 335 39 342 46 349 39 358 40Z M52 50 42 57 48 57 54 61 60 56Z M240 40 228 49 236 48 241 53 247 48 252 48Z"
          fill="#fff"
          opacity={0.9}
        />
      </Svg>
      <Svg style={[styles.mtn, { height: 50, bottom: 0 }]} viewBox="0 0 440 70" preserveAspectRatio="none">
        <Defs>
          <LinearGradient id="snow" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#ffffff" />
            <Stop offset="1" stopColor="#dfecee" />
          </LinearGradient>
        </Defs>
        <Path d="M0 30C60 14 110 22 170 28S300 18 360 24 420 30 440 28V70H0Z" fill="url(#snow)" />
      </Svg>
    </View>
  );
}

// ---------- rarity gem ----------

export function RarityGem({ reward, size = 24 }: { reward: Reward; size?: number }) {
  const [fill, edge] = reward.afterglow ? AFTERGLOW_GEM : RARITY[reward.rarity].gem;
  return (
    <Animated.View key={`${reward.rarity}${reward.afterglow}`} entering={ZoomIn.springify().damping(12)}>
      <Svg width={size} height={size} viewBox="0 0 24 24">
        <Path d="M6.2 3.5h11.6L22 9 12 21.5 2 9z" fill={fill} stroke={edge} strokeWidth={1.6} strokeLinejoin="round" />
        <Path d="M6.2 3.5h11.6L22 9H2z" fill="#fff" opacity={0.38} />
        <Path d="M2 9h5.2L12 21.5z" fill="#000" opacity={0.1} />
        <Path
          d="M8.6 3.5 7.2 9 12 21.5 16.8 9l-1.4-5.5M2 9h20"
          fill="none"
          stroke={edge}
          strokeWidth={1.1}
          strokeLinejoin="round"
          opacity={0.55}
        />
      </Svg>
    </Animated.View>
  );
}

export const rarityName = (r: Reward) => (r.afterglow ? 'Afterglow' : RARITY[r.rarity].name);

// ---------- lock badge ----------

export function LockBadge({ size = 22 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M8 11V8.2a4 4 0 0 1 8 0V11" fill="none" stroke="#fff" strokeWidth={6.2} strokeLinecap="round" />
      <Rect x={3.5} y={9} width={17} height={13.5} rx={4.4} fill="#fff" />
      <Path d="M8 11V8.2a4 4 0 0 1 8 0V11" fill="none" stroke={INK} strokeWidth={2.6} strokeLinecap="round" />
      <Rect x={5.2} y={10.7} width={13.6} height={10.1} rx={3} fill={INK} />
      <Circle cx={12} cy={14.9} r={1.7} fill="#ffd877" />
      <Path d="M12 15.4v2.4" stroke="#ffd877" strokeWidth={1.9} strokeLinecap="round" />
    </Svg>
  );
}

// ---------- rows ----------

const BACKDROP: Record<Rarity | 'afterglow', string[]> = {
  common: ['#fffaf2', '#f4e5d1'],
  rare: ['#9fe3dc', '#3bb3aa'],
  epic: ['#ffd6de', '#ee7c8e'],
  legendary: ['#fff4c9', '#ffcf5c', '#f2a23a'],
  afterglow: ['#e6d8ff', '#9a78dd'],
};

function Backdrop({ reward, w, h, id }: { reward: Reward; w: number | string; h: number | string; id: string }) {
  const stops = BACKDROP[reward.afterglow ? 'afterglow' : reward.rarity];
  return (
    <Svg style={StyleSheet.absoluteFill} width={w} height={h}>
      <Defs>
        <RadialGradient id={id} cx="50%" cy="38%" r="75%">
          {stops.map((c, i) => (
            <Stop key={c} offset={i / (stops.length - 1)} stopColor={c} />
          ))}
        </RadialGradient>
      </Defs>
      <Rect width="100%" height="100%" fill={`url(#${id})`} />
      {reward.rarity === 'common' &&
        !reward.afterglow &&
        Array.from({ length: 30 }, (_, i) => (
          <Circle key={i} cx={`${8 + (i % 6) * 17}%`} cy={`${6 + Math.floor(i / 6) * 17}%`} r={1.4} fill="#e6d3bc" />
        ))}
    </Svg>
  );
}

/** One reward on the season path: art, name, and what you can do with it now. */
export function RewardRow({
  reward,
  state,
  next,
  selected,
  onPress,
}: {
  reward: Reward;
  state: TileState;
  /** The tier tomorrow's step reaches. */
  next: boolean;
  selected: boolean;
  onPress: () => void;
}) {
  const p = usePalette();
  const label = {
    future: 'not reached yet',
    futurelock: 'Plus, not reached yet',
    locked: 'Plus reward, locked',
    claimed: 'claimed',
    claimable: 'ready to claim',
  }[state];
  const tag = reward.afterglow
    ? { text: 'AFTERGLOW', color: '#8a63d2' }
    : reward.free
      ? { text: 'FREE', color: p.secondary }
      : { text: 'PLUS', color: p.muted };
  const future = state === 'future' || state === 'futurelock';
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={`Tier ${reward.tier}, ${reward.name}, ${label}`}
      style={({ pressed }) => [
        styles.row,
        { marginVertical: 5 },
        {
          backgroundColor: p.surface,
          borderColor: selected ? p.ink : next ? p.primary : reward.milestone ? '#f2b33d' : p.line,
          opacity: pressed ? 0.85 : 1,
        },
      ]}>
      <View style={[styles.rowArt, future && { opacity: 0.8 }]}>
        <Backdrop reward={reward} w={56} h={56} id={`r${reward.tier}`} />
        <Image source={REWARD_ART[reward.art]} style={{ width: 46, height: 46 }} contentFit="contain" />
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <Text variant="label" style={{ fontSize: 15 }} numberOfLines={2}>
          {reward.name}
        </Text>
        <View style={styles.tagRow}>
          <Text variant="caption" style={{ color: tag.color, fontFamily: 'Beacon-Bold' }}>
            {tag.text}
          </Text>
          <Text
            variant="caption"
            style={{ color: reward.afterglow ? '#a88ae6' : RARITY[reward.rarity][p.scheme === 'dark' ? 'color' : 'ink'] }}>
            · {rarityName(reward)}
          </Text>
        </View>
      </View>
      {state === 'claimable' ? (
        <View style={[styles.pill, { backgroundColor: CLAIM }]}>
          <Text style={styles.pillText}>Claim</Text>
        </View>
      ) : state === 'locked' ? (
        <View style={[styles.pill, styles.soft, { borderColor: GOLD }]}>
          <Lock size={13} color={p.scheme === 'dark' ? GOLD : '#9a6a00'} strokeWidth={2.8} />
          <Text style={[styles.pillText, { color: p.scheme === 'dark' ? GOLD : '#9a6a00' }]}>Plus</Text>
        </View>
      ) : state === 'claimed' ? (
        <Animated.View entering={ZoomIn.springify().damping(10)} style={styles.check}>
          <Check size={15} color="#fff" strokeWidth={3.4} />
        </Animated.View>
      ) : next ? (
        <Text variant="caption" tone="primary" style={{ fontFamily: 'Beacon-Bold' }}>
          NEXT
        </Text>
      ) : (
        <Lock size={16} color={p.muted} strokeWidth={2.4} accessibilityLabel={state === 'futurelock' ? 'Plus' : 'Not reached yet'} />
      )}
    </Pressable>
  );
}

/** Up to `n` small art squares in a fanned stack, with a "+N" chip for the rest. */
export function ArtStack({
  rewards,
  n = 3,
  more = 0,
  size = 36,
  style,
}: {
  rewards: Reward[];
  n?: number;
  more?: number;
  size?: number;
  style?: ViewStyle;
}) {
  return (
    <View style={[styles.stack, style]}>
      {rewards.slice(0, n).map((r, i) => (
        <View
          key={r.tier}
          style={[styles.sq, { width: size, height: size, marginLeft: i ? -size / 2.6 : 0, transform: [{ rotate: `${(i - 1) * 6}deg` }] }]}>
          <Backdrop reward={r} w={size} h={size} id={`s${r.tier}`} />
          <Image source={REWARD_ART[r.art]} style={{ width: size * 0.78, height: size * 0.78 }} contentFit="contain" />
        </View>
      ))}
      {more > 0 && (
        <View style={[styles.sq, styles.more, { marginLeft: -12 }]}>
          <Text style={styles.moreText}>+{more}</Text>
        </View>
      )}
    </View>
  );
}

/** Best rewards first, for previews: legendary to common, newest first, gems left out. */
export const showcase = (list: Reward[]) => {
  const rank = { legendary: 0, epic: 1, rare: 2, common: 3 };
  return list.filter((r) => !r.gems).sort((a, b) => rank[a.rarity] - rank[b.rarity] || b.tier - a.tier);
};

const styles = StyleSheet.create({
  mtn: { position: 'absolute', left: 0, right: 0, width: '100%' },
  row: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 14, borderWidth: 2, borderRadius: 18, padding: 8, paddingRight: 14 },
  rowArt: { width: 56, height: 56, borderRadius: 14, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  tagRow: { flexDirection: 'row', gap: 4, alignItems: 'center' },
  pill: { borderRadius: 999, paddingHorizontal: 14, paddingVertical: 7, flexDirection: 'row', alignItems: 'center', gap: 4 },
  soft: { borderWidth: 2, paddingHorizontal: 10, paddingVertical: 5 },
  pillText: { fontFamily: 'Beacon-Bold', fontSize: 14, color: INK },
  check: { width: 26, height: 26, borderRadius: 13, backgroundColor: '#2ba8a0', alignItems: 'center', justifyContent: 'center' },
  stack: { flexDirection: 'row', alignItems: 'center' },
  sq: {
    width: 36,
    height: 36,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#fff',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fffaf2',
  },
  more: { backgroundColor: '#3b3f63' },
  moreText: { fontFamily: 'Beacon-Bold', fontSize: 12, color: '#fff' },
});
