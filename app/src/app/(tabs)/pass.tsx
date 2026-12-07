// Season 1 "First Light" (spec §8, BRAND §8): one Step forward a day, rewards to claim along a 60-tier track.
import { Image } from 'expo-image';
import { Check, ChevronLeft, ChevronRight, FastForward, PawPrint, Star, Timer } from 'lucide-react-native';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, type ScrollViewInstance, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  FadeIn,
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
  RarityGem,
  rarityName,
  RewardTile,
  showcase,
  Sky,
  skyFor,
  TILE_GAP,
  TILE_W,
} from '@/components/season';
import { PlusSheet, RevealSheet, SkipSheet } from '@/components/season-sheets';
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
const PITCH = TILE_W + TILE_GAP;
const AFTERGLOW_GAP = 48;
const CARD = '#1f3b41';

export default function Pass() {
  const p = usePalette();
  const game = useGame();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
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

  // ---------- track geometry ----------
  const track = useRef<ScrollViewInstance>(null);
  const [trackW, setTrackW] = useState(width);
  const [scrollX, setScrollX] = useState(0);
  const pad = trackW / 2 - TILE_W / 2;
  const cx = (t: number) => pad + (t - 1) * PITCH + (t > TIERS ? AFTERGLOW_GAP : 0) + TILE_W / 2;
  const scrollTo = (t: number, animated = true) => track.current?.scrollTo({ x: cx(t) - trackW / 2, animated });
  const markerX = tier ? cx(tier) : cx(1) - PITCH / 2;
  const marker = useSharedValue(markerX);
  useEffect(() => marker.set(withSpring(markerX, { damping: 16, stiffness: 140 })), [markerX, marker]);
  const shake = useSharedValue(0);
  const markerStyle = useAnimatedStyle(() => ({ transform: [{ translateX: marker.value - 26 + shake.value }] }));
  const fillStyle = useAnimatedStyle(() => ({ width: Math.max(0, marker.value) }));

  const first = useRef(true);
  useEffect(() => {
    if (!season || !trackW) return;
    scrollTo(sel, !first.current);
    first.current = false;
    // Centre the selected tile when the track is measured.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trackW, !!season]);

  const states = useMemo(() => (season ? TRACK.map((r) => tileState(r, season)) : []), [season]);
  if (!season) return <View style={{ flex: 1, backgroundColor: p.bg }} />;

  const reward = TRACK[sel - 1];
  const selState = states[sel - 1];
  const claimable = TRACK.filter((_, i) => states[i] === 'claimable');
  const earned = plusEarned(TRACK, season);
  const sky = skyFor(tier);
  const head = sky.light ? INK : '#fff';
  const day = SEASON_DAYS - daysLeft(season, now);
  const left = daysLeft(season, now);
  const stepping = canStep(season, now);
  const afterglow = tier > TIERS || (tier >= TIERS && day > TIERS);
  const progress = afterglow ? (tier - TIERS) / 6 : tier / TIERS;
  const todayOff = tier > 0 && Math.abs(cx(tier) - scrollX - trackW / 2) > trackW / 2;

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
    scrollTo(r.tier);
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
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: space.lg }}>
        {/* ---------- sky ---------- */}
        <View style={{ height: SKY_H + insets.top }}>
          <Sky tier={tier} height={SKY_H + insets.top} />
          <View style={[styles.head, { paddingTop: insets.top + space.sm }]}>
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

          <View style={styles.stage}>
            <View style={styles.jiko}>
              {say && (
                <Animated.View entering={FadeIn.duration(160)} style={styles.say}>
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
          </View>
        </View>

        {/* ---------- panel ---------- */}
        <View style={[styles.panel, { backgroundColor: p.bg }]}>
          <View style={styles.inner}>
            <View style={styles.name} accessibilityLabel={`${reward.name}, ${rarityName(reward)}`}>
              <Text variant="title" numberOfLines={1} style={{ flexShrink: 1 }}>
                {reward.name}
              </Text>
              <RarityGem reward={reward} />
            </View>

            <View style={[styles.card, { backgroundColor: p.scheme === 'dark' ? p.surface : CARD }]}>
              {afterglow && (
                <Text variant="label" style={{ color: '#ffd877' }}>
                  {tier >= SEASON_DAYS ? 'Season complete' : `Afterglow ${tier - TIERS} of 6`}
                </Text>
              )}
              <View
                style={styles.bar}
                accessibilityRole="progressbar"
                accessibilityLabel="Season progress"
                accessibilityValue={{ min: 0, max: TIERS, now: Math.min(tier, TIERS) }}>
                <View style={[styles.barFill, { width: `${progress * 100}%`, backgroundColor: afterglow ? '#c9a6ff' : GOLD }]} />
                <Text style={styles.barText}>{afterglow ? `${tier - TIERS} / 6` : `${tier} / ${TIERS}`}</Text>
              </View>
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

          {/* ---------- track ---------- */}
          <View onLayout={(e) => setTrackW(e.nativeEvent.layout.width)}>
            <ScrollView
              ref={track}
              horizontal
              showsHorizontalScrollIndicator={false}
              onScroll={(e) => setScrollX(e.nativeEvent.contentOffset.x)}
              scrollEventThrottle={64}
              accessibilityLabel="Season rewards">
              <View style={{ paddingHorizontal: pad, paddingTop: 10 }}>
                <View style={styles.lane}>
                  {TRACK.map((r, i) => (
                    <View key={r.tier} style={{ flexDirection: 'row', alignItems: 'center' }}>
                      {r.tier === TIERS + 1 && (
                        <View style={styles.ag}>
                          <Text style={styles.agText}>AFTERGLOW</Text>
                        </View>
                      )}
                      <RewardTile reward={r} state={states[i]} selected={r.tier === sel} ring={p.ink} onPress={() => tapTile(r)} />
                    </View>
                  ))}
                </View>
                <View style={styles.rail}>
                  <View style={[styles.railLine, { backgroundColor: p.line, left: -pad, right: -pad }]} />
                  <Animated.View style={[styles.railLine, styles.railFill, { left: -pad }, fillStyle]} />
                  {TRACK.map((r, i) => {
                    const on = r.tier <= tier;
                    const done = states[i] === 'claimed';
                    return (
                      <View
                        key={r.tier}
                        style={[
                          styles.node,
                          { left: cx(r.tier) - pad - 12, backgroundColor: on ? CLAIM : p.surface, borderColor: on ? CLAIM : p.line },
                        ]}>
                        {done ? (
                          <Check size={12} color="#fff" strokeWidth={3.6} />
                        ) : (
                          <Text style={[styles.nodeText, { color: on ? '#fff' : p.muted }]}>{r.tier}</Text>
                        )}
                      </View>
                    );
                  })}
                  <Animated.View style={[styles.marker, { marginLeft: -pad }, markerStyle]}>
                    <Pressable
                      onPress={stepping ? step : rest}
                      accessibilityRole="button"
                      accessibilityLabel={stepping ? 'Step forward one tier' : 'Today’s step is done'}
                      style={[styles.face, { borderColor: stepping ? CLAIM : p.line, backgroundColor: p.surface }]}>
                      <Image source={FACE[stage]} style={{ width: 40, height: 40 }} contentFit="cover" />
                    </Pressable>
                  </Animated.View>
                </View>
              </View>
            </ScrollView>
            {todayOff && (
              <Pressable
                onPress={() => {
                  select(tier, true);
                  scrollTo(tier);
                }}
                accessibilityRole="button"
                accessibilityLabel="Back to today’s tier"
                style={[
                  styles.today,
                  cx(tier) < scrollX + trackW / 2 ? { left: 8 } : { right: 8 },
                  { backgroundColor: p.surface, borderColor: p.line },
                ]}>
                {cx(tier) < scrollX + trackW / 2 ? (
                  <ChevronLeft size={20} color={p.ink} strokeWidth={3} />
                ) : (
                  <ChevronRight size={20} color={p.ink} strokeWidth={3} />
                )}
              </Pressable>
            )}
          </View>

          {/* ---------- dock ---------- */}
          <View style={styles.inner}>
            {claimable.length >= 2 ? (
              <Pressable onPress={claimAll} accessibilityRole="button" style={[styles.dock, { backgroundColor: CLAIM }]}>
                <ArtStack rewards={claimable} size={32} />
                <Text variant="heading" style={{ color: INK, flex: 1 }}>
                  Claim all {claimable.length}
                </Text>
              </Pressable>
            ) : season.plus ? (
              <View style={[styles.dock, styles.plusBar]}>
                <View style={[styles.star, { backgroundColor: GOLD }]}>
                  <Star size={18} color={INK} fill={INK} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text variant="label" style={{ color: GOLD, fontSize: 16 }}>
                    First Light Plus
                  </Text>
                  <Text variant="caption" style={{ color: '#e7e3f3' }}>
                    {tier >= TIERS ? 'The whole track is yours' : `All ${TIERS} rewards are yours as you climb`}
                  </Text>
                </View>
              </View>
            ) : (
              <Pressable
                onPress={() => setSheet('plus')}
                accessibilityRole="button"
                accessibilityLabel="Unlock First Light Plus"
                style={[styles.dock, styles.plusBar]}>
                {earned.length > 0 && <ArtStack rewards={showcase(earned)} size={32} />}
                <View style={{ flex: 1 }}>
                  <Text variant="label" style={{ color: GOLD, fontSize: 15 }} numberOfLines={1}>
                    {earned.length ? `${earned.length} reward${earned.length > 1 ? 's' : ''} earned` : 'First Light Plus'}
                  </Text>
                  <Text variant="caption" style={{ color: '#e7e3f3' }} numberOfLines={1}>
                    {earned.length ? `Unlock them + ${PLUS_TOTAL - earned.length} more` : `Open all ${TIERS} tiers as you climb`}
                  </Text>
                </View>
                <View style={[styles.go, { backgroundColor: GOLD }]}>
                  <Text variant="label" style={{ color: INK }}>
                    Unlock
                  </Text>
                </View>
              </Pressable>
            )}
          </View>
        </View>
      </ScrollView>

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
          setTimeout(() => scrollTo(tier + n), 250);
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
    borderRadius: radius.pill,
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
  panel: { marginTop: -28, borderTopLeftRadius: 30, borderTopRightRadius: 30, paddingTop: space.lg - 4, gap: space.md },
  inner: { paddingHorizontal: space.lg - 4, gap: space.md, maxWidth: 640, width: '100%', alignSelf: 'center' },
  name: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  card: { borderRadius: radius.lg, padding: space.md - 2, gap: space.md - 4 },
  bar: { height: 26, borderRadius: 13, backgroundColor: 'rgba(255,255,255,0.12)', overflow: 'hidden', justifyContent: 'center' },
  barFill: { position: 'absolute', left: 0, top: 0, bottom: 0, borderRadius: 13 },
  barText: { textAlign: 'center', fontFamily: 'Beacon-Bold', fontSize: 14, color: '#fff' },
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
  lane: { flexDirection: 'row', gap: TILE_GAP, alignItems: 'center', height: 150 },
  ag: { width: AFTERGLOW_GAP - TILE_GAP, alignItems: 'center', justifyContent: 'center', alignSelf: 'stretch' },
  agText: {
    fontFamily: 'Beacon-Bold',
    fontSize: 11,
    letterSpacing: 1.4,
    color: '#8a63d2',
    transform: [{ rotate: '-90deg' }],
    width: 110,
    textAlign: 'center',
  },
  rail: { height: 56, justifyContent: 'center' },
  railLine: { position: 'absolute', height: 5, borderRadius: 3, top: 26 },
  railFill: { backgroundColor: CLAIM },
  node: {
    position: 'absolute',
    top: 16,
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nodeText: { fontFamily: 'Beacon-Bold', fontSize: 10 },
  marker: { position: 'absolute', top: 2, left: 0 },
  face: { width: 52, height: 52, borderRadius: 26, borderWidth: 3.5, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  today: {
    position: 'absolute',
    top: 60,
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dock: { flexDirection: 'row', alignItems: 'center', gap: space.sm + 4, borderRadius: radius.lg, padding: space.md - 4, minHeight: 64 },
  plusBar: { backgroundColor: '#22264a' },
  star: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  go: { borderRadius: radius.md, paddingHorizontal: space.md - 2, paddingVertical: space.sm + 2 },
});
