// Season 1 "First Light" (spec §8, BRAND §8, decision #48): the sky and showcase up top, one Step forward a day, rewards to claim down the path.
import { Image } from 'expo-image';
import { Check, FastForward, PawPrint, Star, Timer } from 'lucide-react-native';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  Extrapolation,
  FadeIn,
  interpolate,
  useAnimatedRef,
  useAnimatedScrollHandler,
  FadeInUp,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
  ZoomIn,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Bubble } from '@/components/bubble';
import { Button } from '@/components/button';
import { Jiko } from '@/components/jiko';
import { REWARD_ART } from '@/components/reward-art';
import {
  ArtStack,
  CLAIM,
  GOLD,
  INK,
  LockBadge,
  RARITY,
  NIGHT,
  RewardRow,
  showcase,
  Sky,
  skyFor,
  Starfield,
  Tag,
} from '@/components/season';
import { PlusSheet, RevealSheet, SkipSheet } from '@/components/season-sheets';
import { useTabBarSpace } from '@/components/app-tabs';
import { Text } from '@/components/text';
import { feel } from '@/lib/feel';
import {
  afterglowWaiting,
  canStep,
  claimLine,
  daysLeft,
  lineFor,
  nextStepIn,
  PET,
  PLUS_TOTAL,
  plusEarned,
  restLine,
  type Reward,
  SEASON_DAYS,
  stepLine,
  TIERS,
  tileState,
} from '@/lib/season';
import { braveDays, lifeStage, type LifeStage } from '@/lib/spark';
import { claim, ensureSeason, skipAhead, stepForward, TRACK, unlockPlus, useGame } from '@/lib/store';
import { radius, space, usePalette } from '@/theme';

const FACE: Record<LifeStage, number> = {
  snowdrop: require('../../../assets/images/tabIcons/face-snowdrop.png'),
  scamp: require('../../../assets/images/tabIcons/face-scamp.png'),
  wanderer: require('../../../assets/images/tabIcons/face-wanderer.png'),
  trailblazer: require('../../../assets/images/tabIcons/face-trailblazer.png'),
};
const SKY_H = 330;
/** How far the sky shrinks once the path scrolls. */
const COLLAPSE = 130;
const CARD = '#1f3b41';

export default function Pass() {
  const p = usePalette();
  const game = useGame();
  const insets = useSafeAreaInsets();
  useEffect(ensureSeason, []);

  const season = game.season;
  const stage = lifeStage(braveDays(game.completions));
  const name = game.profile?.jikoName || 'Jiko';
  const tier = season?.tier ?? 0;

  const [sel, setSel] = useState(Math.max(1, tier));
  const [say, setSay] = useState<string | null>(() =>
    !game.season
      ? null
      : canStep(game.season) && tier
        ? 'Ready for today’s step?'
        : tier
          ? 'Look how high we’ve climbed.'
          : 'Our first season! Let’s take a step together.',
  );
  const [sheet, setSheet] = useState<'plus' | 'skip' | null>(null);
  const [got, setGot] = useState<Reward[] | null>(null);
  const [now, setNow] = useState(() => new Date());
  const pet = useRef(0);

  // Countdown and the 4am rollover.
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(id);
  }, []);

  // Jiko's bubble rests after a while so the scene stays calm.
  useEffect(() => {
    if (!say) return;
    const id = setTimeout(() => setSay(null), Math.max(4500, say.length * 110));
    return () => clearTimeout(id);
  }, [say]);

  const list = useAnimatedRef<Animated.ScrollView>();
  // The sky and showcase shrink as the path scrolls up, and grow back at the top.
  const scrollY = useSharedValue(0);
  /** Where the path opened (today's tier): shrinking starts from there, so the sky opens full size. */
  const base = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((e) => scrollY.set(e.contentOffset.y));
  const top = insets.top;
  const barSpace = useTabBarSpace();
  const full = SKY_H + top;
  const skyStyle = useAnimatedStyle(() => ({
    height: interpolate(scrollY.value - base.value, [0, COLLAPSE], [full, full - COLLAPSE], Extrapolation.CLAMP),
  }));
  const stageStyle = useAnimatedStyle(() => ({
    transform: [{ scale: interpolate(scrollY.value - base.value, [0, COLLAPSE], [1, 0.56], Extrapolation.CLAMP) }],
  }));
  const bubbleStyle = useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.value - base.value, [0, COLLAPSE / 2], [1, 0], Extrapolation.CLAMP),
  }));
  const scrolled = useRef(false);
  const shake = useSharedValue(0);
  const faceStyle = useAnimatedStyle(() => ({ transform: [{ translateX: shake.value }] }));

  const states = useMemo(() => (season ? TRACK.map((r) => tileState(r, season)) : []), [season]);
  if (!season) return <View style={{ flex: 1, backgroundColor: p.bg }} />;

  const reward = TRACK[sel - 1];
  const selState = states[sel - 1];
  const claimable = TRACK.filter((_, i) => states[i] === 'claimable');
  const earned = plusEarned(TRACK, season);
  const sky = skyFor(tier);
  const head = sky.light ? INK : '#fff';
  const left = daysLeft(season, now);
  const stepping = canStep(season, now);

  const select = (t: number, quiet?: boolean) => {
    setSel(t);
    feel.tick();
    if (!quiet) setSay(lineFor(TRACK[t - 1], season));
  };

  const step = () => {
    const r = stepForward(now);
    if (!r) return;
    feel.thud();
    setSel(r.tier);
    setSay(stepLine(r, { ...season, tier: r.tier }));
  };

  const rest = () => {
    shake.set(withSequence(withTiming(-6, { duration: 60 }), withTiming(6, { duration: 80 }), withSpring(0, { damping: 6 })));
    feel.tap();
    setSay(restLine(season, now));
  };

  const tapTile = (r: Reward) => {
    const s = states[r.tier - 1];
    select(r.tier, s === 'claimable');
    if (s === 'claimable') {
      const [c] = claim([r.tier]);
      if (!c) return;
      feel.win();
      setSay(claimLine(c));
      if (!c.gems) setGot([c]);
    } else if (s === 'locked') setSheet('plus');
  };

  const claimAll = () => {
    const all = claim(claimable.map((r) => r.tier));
    feel.win();
    setSay('A whole pile of treasure!');
    setGot(all);
  };

  return (
    <View style={{ flex: 1, backgroundColor: p.bg }}>
      {/* ---------- sky: stays pinned while the path scrolls ---------- */}
      <Animated.View style={[{ overflow: 'hidden' }, skyStyle]}>
        <Sky tier={tier} />
        <View style={[styles.head, { paddingTop: top + space.sm }]}>
          <View style={{ flex: 1 }}>
            <Text variant="label" style={[styles.kicker, { color: head }]}>
              SEASON 1
            </Text>
            <Text variant="display" style={{ color: head }} accessibilityRole="header">
              First Light
            </Text>
            <View style={styles.days}>
              <Timer size={15} color={head} strokeWidth={2.6} />
              <Text variant="label" style={{ color: head }}>
                {left > 0 ? `${left} day${left > 1 ? 's' : ''} left` : 'Last day'}
              </Text>
            </View>
          </View>
          <View style={styles.gems} accessibilityLabel={`${season.gems} Spark Gems`}>
            <Image source={REWARD_ART.gem} style={{ width: 26, height: 26 }} contentFit="contain" />
            <Animated.Text key={season.gems} entering={FadeInUp.duration(220)} style={styles.gemText}>
              {season.gems}
            </Animated.Text>
          </View>
        </View>

        <Animated.View style={[styles.stage, stageStyle]}>
          <View style={styles.jiko}>
            {say && (
              <Animated.View entering={FadeIn.duration(160)} style={[styles.say, bubbleStyle]}>
                <Pressable onPress={() => setSay(null)} accessibilityHint="Hides the speech bubble">
                  <Bubble text={say} tail="down" />
                </Pressable>
              </Animated.View>
            )}
            <Jiko
              stage={stage}
              size={stage === 'snowdrop' ? 110 : 140}
              label={`Say hi to ${name}`}
              onPress={() => setSay(PET[pet.current++ % PET.length])}
            />
          </View>
          <View style={styles.show}>
            <View style={[styles.halo, { backgroundColor: (reward.afterglow ? '#c9a6ff' : RARITY[reward.rarity].color) + '55' }]} />
            <View style={styles.plinth} />
            <Animated.View key={sel} entering={ZoomIn.springify().damping(13)} style={styles.item}>
              <Image
                source={REWARD_ART[reward.art]}
                style={{ width: 150, height: 150, opacity: selState === 'futurelock' ? 0.75 : 1 }}
                contentFit="contain"
                accessibilityLabel={reward.name}
              />
              {reward.gems ? <Text style={styles.amtBig}>×{reward.gems}</Text> : null}
            </Animated.View>
            {(selState === 'locked' || selState === 'futurelock') && (
              <View style={styles.bigLock}>
                <LockBadge size={34} />
              </View>
            )}
          </View>
        </Animated.View>
      </Animated.View>

      {/* ---------- panel ---------- */}
      <View style={[styles.panel, { backgroundColor: p.bg }]}>
        <View style={styles.pinned}>
          <View style={styles.inner}>
            <View style={[styles.card, { backgroundColor: p.scheme === 'dark' ? p.surface : CARD }]}>
              <View style={styles.actions}>
                {stepping ? (
                  <Button label="Step forward" icon={PawPrint} onPress={step} style={{ flex: 1 }} />
                ) : (
                  <View style={styles.wait} accessibilityLabel={`Today’s step is done. ${restLine(season, now)}`}>
                    <View style={styles.done}>
                      <Check size={13} color={INK} strokeWidth={3.6} />
                    </View>
                    <Text variant="label" style={{ color: '#fff' }} numberOfLines={1}>
                      {tier >= SEASON_DAYS
                        ? 'See you in Season 2'
                        : afterglowWaiting(season, now)
                          ? 'Afterglow after day 60'
                          : `Next step in ${nextStepIn(now)}`}
                    </Text>
                  </View>
                )}
                {tier < TIERS && <Button label="Skip" icon={FastForward} color={GOLD} onPress={() => setSheet('skip')} />}
              </View>
            </View>
          </View>
        </View>
        <Animated.ScrollView
          ref={list}
          onScroll={onScroll}
          scrollEventThrottle={16}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[styles.scroll, { paddingBottom: barSpace }]}>
          {/* ---------- Claim all, or Plus ---------- */}
          <View style={styles.inner}>
            {claimable.length >= 2 ? (
              <Pressable onPress={claimAll} accessibilityRole="button" style={styles.claimLip}>
                <View style={[styles.dock, { backgroundColor: CLAIM }]}>
                  <ArtStack rewards={claimable} size={32} />
                  <Text variant="heading" style={{ color: INK, flex: 1 }}>
                    Claim all {claimable.length}
                  </Text>
                </View>
              </Pressable>
            ) : (
              <Pressable
                onPress={season.plus ? undefined : () => setSheet('plus')}
                disabled={season.plus}
                accessibilityRole={season.plus ? undefined : 'button'}
                accessibilityLabel={season.plus ? 'First Light Plus is on' : 'Unlock First Light Plus'}
                style={styles.plusCard}>
                <Starfield id="plusCard" />
                {earned.length > 0 && !season.plus ? (
                  <ArtStack rewards={showcase(earned)} size={32} />
                ) : (
                  <View style={styles.medal}>
                    <Star size={18} color={INK} fill={INK} />
                  </View>
                )}
                <View style={{ flex: 1 }}>
                  <Text variant="heading" style={{ color: GOLD, fontSize: 17, lineHeight: 21 }} numberOfLines={1}>
                    {season.plus
                      ? 'First Light Plus'
                      : earned.length
                        ? `${earned.length} reward${earned.length > 1 ? 's' : ''} earned`
                        : 'First Light Plus'}
                  </Text>
                  <Text variant="caption" style={{ color: NIGHT.soft }} numberOfLines={1}>
                    {season.plus
                      ? tier >= TIERS
                        ? 'The whole track is yours'
                        : `All ${TIERS} rewards are yours as you climb`
                      : earned.length
                        ? `Unlock them + ${PLUS_TOTAL - earned.length} more`
                        : 'Every reward in the stars, as you climb'}
                  </Text>
                </View>
                {!season.plus && <Tag label="Unlock" color={GOLD} />}
              </Pressable>
            )}
          </View>
          {/* ---------- the path ---------- */}
          <View style={[styles.inner, { gap: 0 }]} accessibilityLabel="Season rewards">
            {TRACK.map((r, i) => {
              const reached = r.tier <= tier;
              const isHere = r.tier === Math.max(1, tier);
              const done = states[i] === 'claimed';
              return (
                <View
                  key={r.tier}
                  onLayout={
                    isHere
                      ? (e) => {
                          if (scrolled.current) return;
                          scrolled.current = true;
                          // Claim all sits above the path; keep it in view when there's a pile waiting.
                          if (claimable.length >= 2) return;
                          const y = Math.max(0, e.nativeEvent.layout.y - 60);
                          base.set(y);
                          list.current?.scrollTo({ y, animated: false });
                        }
                      : undefined
                  }>
                  {r.tier === TIERS + 1 && (
                    <View style={styles.agHead}>
                      <Text variant="label" style={{ color: '#8a63d2', letterSpacing: 1.2 }}>
                        AFTERGLOW
                      </Text>
                      <Text variant="caption" tone="muted">
                        Bonus gems for everyone, from day 61
                      </Text>
                    </View>
                  )}
                  <View style={styles.tier}>
                    <View style={styles.rail}>
                      {i > 0 && <View style={[styles.line, styles.lineTop, { backgroundColor: reached ? p.primary : p.line }]} />}
                      {i < TRACK.length - 1 && (
                        <View style={[styles.line, styles.lineBottom, { backgroundColor: r.tier < tier ? p.primary : p.line }]} />
                      )}
                      {isHere ? (
                        <Animated.View style={faceStyle}>
                          <Pressable
                            onPress={stepping ? step : rest}
                            accessibilityRole="button"
                            accessibilityLabel={stepping ? 'Step forward one tier' : 'Today’s step is done'}
                            style={[styles.face, { borderColor: stepping ? p.primary : p.line, backgroundColor: p.surface }]}>
                            <Image source={FACE[stage]} style={{ width: 38, height: 38 }} contentFit="cover" />
                          </Pressable>
                        </Animated.View>
                      ) : (
                        <View
                          style={[
                            styles.node,
                            { backgroundColor: reached ? p.primary : p.surface, borderColor: reached ? p.primary : p.line },
                          ]}>
                          {done ? (
                            <Check size={13} color={p.onPrimary} strokeWidth={3.4} />
                          ) : (
                            <Text style={[styles.nodeText, { color: reached ? p.onPrimary : p.muted }]}>{r.tier}</Text>
                          )}
                        </View>
                      )}
                    </View>
                    <RewardRow
                      reward={r}
                      state={states[i]}
                      next={r.tier === tier + 1}
                      selected={r.tier === sel}
                      onPress={() => tapTile(r)}
                    />
                  </View>
                </View>
              );
            })}
          </View>
        </Animated.ScrollView>
      </View>

      <PlusSheet
        open={sheet === 'plus'}
        onClose={() => setSheet(null)}
        earned={earned}
        onBuy={() => {
          setSheet(null);
          unlockPlus();
          feel.win();
          setSay('Everything we’ve reached just opened up!');
        }}
      />
      <SkipSheet
        open={sheet === 'skip'}
        onClose={() => setSheet(null)}
        tier={tier}
        track={TRACK}
        plus={season.plus}
        name={name}
        onBuy={(n) => {
          setSheet(null);
          skipAhead(n);
          feel.win();
          setSel(tier + n);
          setSay(n >= 10 ? 'Summit dash! Look how far we came.' : 'Whoosh! A shortcut.');
        }}
      />
      <RevealSheet got={got} onClose={() => setGot(null)} />
    </View>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'flex-start', paddingHorizontal: space.lg - 4, gap: space.md },
  kicker: { letterSpacing: 1.4, fontSize: 12 },
  days: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 },
  gems: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderRadius: 14,
    borderBottomWidth: 3,
    borderBottomColor: 'rgba(43,44,114,0.25)',
    paddingLeft: 8,
    paddingRight: 14,
    paddingVertical: 6,
    marginTop: space.sm,
  },
  gemText: { fontFamily: 'Mallow-ExtraBold', fontSize: 20, color: INK },
  stage: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 34,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingHorizontal: space.md,
    maxWidth: 560,
    alignSelf: 'center',
    width: '100%',
    transformOrigin: 'bottom',
  },
  jiko: { alignItems: 'flex-start', width: 150 },
  say: { position: 'absolute', bottom: '100%', left: 0, width: 210, marginBottom: 4, zIndex: 2 },
  show: { width: 190, height: 190, alignItems: 'center', justifyContent: 'center' },
  halo: { position: 'absolute', width: 170, height: 170, borderRadius: 85 },
  plinth: { position: 'absolute', bottom: 12, width: 120, height: 22, borderRadius: 60, backgroundColor: 'rgba(42,30,26,0.18)' },
  item: { alignItems: 'center' },
  amtBig: {
    position: 'absolute',
    bottom: 6,
    right: -4,
    fontFamily: 'Mallow-ExtraBold',
    fontSize: 30,
    color: '#fff',
    textShadowColor: 'rgba(42,30,26,0.6)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  bigLock: { position: 'absolute', top: 14, right: 14 },
  panel: { flex: 1, marginTop: -28, borderTopLeftRadius: 30, borderTopRightRadius: 30, overflow: 'hidden' },
  pinned: { paddingTop: space.lg - 4, paddingBottom: space.sm },
  scroll: { paddingTop: space.sm, gap: space.md },
  inner: { paddingHorizontal: space.lg - 4, gap: space.md, maxWidth: 640, width: '100%', alignSelf: 'center' },
  card: { borderRadius: radius.lg, padding: space.md - 2, gap: space.md - 4 },
  actions: { flexDirection: 'row', gap: space.sm, alignItems: 'center' },
  wait: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.sm,
    height: 52,
    borderRadius: radius.md,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: 'rgba(255,255,255,0.35)',
  },
  done: { width: 20, height: 20, borderRadius: 10, backgroundColor: '#7fd0c8', alignItems: 'center', justifyContent: 'center' },
  agHead: { paddingLeft: 52, paddingTop: space.md, paddingBottom: space.xs, gap: 2 },
  tier: { flexDirection: 'row', alignItems: 'center', minHeight: 84 },
  rail: { width: 44, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center', marginRight: space.sm },
  line: { position: 'absolute', width: 4, borderRadius: 2 },
  lineTop: { top: 0, bottom: '50%' },
  lineBottom: { top: '50%', bottom: 0 },
  node: { width: 28, height: 28, borderRadius: 14, borderWidth: 2.5, alignItems: 'center', justifyContent: 'center' },
  nodeText: { fontFamily: 'Beacon-Bold', fontSize: 12 },
  face: { width: 46, height: 46, borderRadius: 23, borderWidth: 3, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  dock: { flexDirection: 'row', alignItems: 'center', gap: space.sm + 4, borderRadius: radius.lg, padding: space.md - 4, minHeight: 64 },
  plusCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm + 4,
    borderRadius: radius.lg,
    padding: space.md - 4,
    minHeight: 68,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: NIGHT.edge,
    backgroundColor: NIGHT.bottom,
  },
  medal: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: GOLD,
    borderWidth: 2,
    borderColor: '#ffe7a3',
    alignItems: 'center',
    justifyContent: 'center',
  },
  claimLip: { borderRadius: radius.lg, backgroundColor: '#b85a22', paddingBottom: 4 },
});
