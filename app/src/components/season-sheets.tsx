// Season pass sheets: Plus, Skip ahead and the reward reveal (BRAND §8).
// ponytail: no store yet. Development builds simulate the purchase; release builds show "Coming soon".
import { Image } from 'expo-image';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';

import type { Reward } from '@/lib/season';
import { PLUS_TOTAL, SKIPS, TIERS } from '@/lib/season';
import { radius, space, usePalette } from '@/theme';

import { Button } from './button';
import { Confetti } from './confetti';
import { REWARD_ART } from './reward-art';
import { ArtStack, GOLD, RARITY, showcase } from './season';
import { Sheet } from './sheet';
import { Text } from './text';

const STORE_READY = false;
const canBuy = STORE_READY || __DEV__;

function Option({
  title,
  body,
  price,
  per,
  tag,
  on,
  onPress,
}: {
  title: string;
  body: string;
  price: string;
  per?: string;
  tag?: string;
  on: boolean;
  onPress: () => void;
}) {
  const p = usePalette();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ checked: on }}
      style={[styles.opt, { borderColor: on ? p.primary : p.line, backgroundColor: p.surface }]}>
      {tag && (
        <View style={[styles.tag, { backgroundColor: p.secondary }]}>
          <Text style={[styles.tagText, { color: p.onSecondary }]}>{tag}</Text>
        </View>
      )}
      <View style={[styles.radio, { borderColor: on ? p.primary : p.line }]}>
        {on && <View style={[styles.dot, { backgroundColor: p.primary }]} />}
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <Text variant="label" style={{ fontSize: 16 }}>
          {title}
        </Text>
        <Text variant="caption" tone="muted">
          {body}
        </Text>
      </View>
      <Text variant="heading" style={{ fontSize: 18 }}>
        {price}
        {per && (
          <Text variant="caption" tone="muted">
            {per}
          </Text>
        )}
      </Text>
    </Pressable>
  );
}

function Buy({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <View style={{ gap: space.xs }}>
      <Button label={canBuy ? label : 'Coming soon'} onPress={onPress} disabled={!canBuy} />
      {!STORE_READY && (
        <Text variant="caption" tone="muted" style={{ textAlign: 'center' }}>
          {__DEV__ ? 'Test purchase: development builds only.' : 'Purchases open with the App Store launch.'}
        </Text>
      )}
    </View>
  );
}

export function PlusSheet({ open, onClose, earned, onBuy }: { open: boolean; onClose: () => void; earned: Reward[]; onBuy: () => void }) {
  const [plan, setPlan] = useState<'season' | 'year'>('season');
  const rest = PLUS_TOTAL - earned.length;
  return (
    <Sheet open={open} onClose={onClose} label="Unlock First Light Plus">
      <Text variant="title">Unlock First Light Plus</Text>
      <Text variant="body" tone="muted">
        {earned.length
          ? `You’ve already earned ${earned.length} Plus reward${earned.length > 1 ? 's' : ''}. They unlock the moment you upgrade${rest ? `, and the other ${rest} unlock as you climb` : ''}.`
          : `Open all ${TIERS} tiers of First Light. Every Plus reward unlocks as you reach it.`}
      </Text>
      {earned.length > 0 && <ArtStack rewards={showcase(earned)} n={6} more={Math.max(0, earned.length - 6)} />}
      <View style={{ gap: space.sm }}>
        <Option
          title="Season Pass"
          body={`All ${TIERS} tiers of First Light`}
          price="$4.99"
          on={plan === 'season'}
          onPress={() => setPlan('season')}
        />
        <Option
          title="JIKO Plus"
          body="Every season pass for a year, plus Plus-only shop items and deeper Fear Insights"
          price="$24.99"
          per="/yr"
          tag="Best value"
          on={plan === 'year'}
          onPress={() => setPlan('year')}
        />
      </View>
      <Buy label={plan === 'season' ? 'Unlock for $4.99' : 'Unlock for $24.99/yr'} onPress={onBuy} />
      <Button kind="ghost" label="Not now" onPress={onClose} />
    </Sheet>
  );
}

export function SkipSheet({
  open,
  onClose,
  tier,
  track,
  plus,
  name,
  onBuy,
}: {
  open: boolean;
  onClose: () => void;
  tier: number;
  track: Reward[];
  plus: boolean;
  name: string;
  onBuy: (steps: number) => void;
}) {
  const p = usePalette();
  const [pick, setPick] = useState(0);
  const cap = (n: number) => Math.min(n, TIERS - tier);
  const steps = cap(SKIPS[pick].steps);
  const ahead = track.slice(tier, tier + steps);
  return (
    <Sheet open={open} onClose={onClose} label="Skip ahead">
      <Text variant="title">Skip ahead</Text>
      <Text variant="body" tone="muted">
        {plus
          ? `${name} knows a shortcut up the mountain. Every reward on the way is yours to claim.`
          : `${name} knows a shortcut up the mountain. Free rewards on the way are yours to claim, and Plus ones wait for Plus.`}
      </Text>
      <View style={styles.route}>
        <Text variant="label" tone="muted">
          Tier {tier}
        </Text>
        <View style={[styles.path, { borderColor: p.line }]} />
        <Text variant="label" tone="primary">
          Tier {tier + steps}
        </Text>
      </View>
      <ArtStack rewards={ahead} n={6} more={Math.max(0, ahead.length - 6)} />
      <View style={{ gap: space.sm }}>
        {SKIPS.map((o, i) => (
          <Option
            key={o.steps}
            title={`+${o.steps} steps`}
            body={`Tier ${tier} to ${tier + cap(o.steps)}`}
            price={o.price}
            tag={i ? 'Best value' : undefined}
            on={pick === i}
            onPress={() => setPick(i)}
          />
        ))}
      </View>
      <Buy label={`Skip ${steps} step${steps > 1 ? 's' : ''} for ${SKIPS[pick].price}`} onPress={() => onBuy(steps)} />
      <Button kind="ghost" label="Not now" onPress={onClose} />
    </Sheet>
  );
}

/** The moment a reward is claimed: one big reveal, or a grid for Claim all. */
export function RevealSheet({ got, onClose }: { got: Reward[] | null; onClose: () => void }) {
  const p = usePalette();
  const items = got?.filter((r) => !r.gems) ?? [];
  const gems = got?.reduce((n, r) => n + (r.gems ?? 0), 0) ?? 0;
  const one = got?.length === 1 ? got[0] : null;
  return (
    <Sheet open={!!got} onClose={onClose} label="Reward claimed" over={<Confetti fire={got ? 1 : 0} />}>
      {one ? (
        <View style={styles.reveal}>
          <Animated.View
            entering={ZoomIn.springify().damping(11).delay(120)}
            style={[styles.big, { backgroundColor: RARITY[one.rarity].color + '33' }]}>
            <Image source={REWARD_ART[one.art]} style={{ width: 150, height: 150 }} contentFit="contain" />
          </Animated.View>
          <Text variant="label" style={{ color: RARITY[one.rarity].ink, textTransform: 'uppercase', letterSpacing: 1.2 }}>
            {RARITY[one.rarity].name} {one.kind.toLowerCase()}
          </Text>
          <Text variant="title" style={{ textAlign: 'center' }}>
            {one.name}
          </Text>
          <Text variant="body" tone="muted">
            Tier {one.tier} · added to your collection
          </Text>
        </View>
      ) : (
        got && (
          <View style={styles.reveal}>
            <View style={styles.grid}>
              {gems > 0 && (
                <Animated.View
                  entering={ZoomIn.springify().damping(12)}
                  style={[styles.cell, { backgroundColor: p.surface, borderColor: p.line }]}>
                  <Image source={REWARD_ART.gem} style={{ width: 40, height: 40 }} contentFit="contain" />
                  <Text variant="label">+{gems}</Text>
                </Animated.View>
              )}
              {items.slice(0, 11).map((r, i) => (
                <Animated.View
                  key={r.tier}
                  entering={ZoomIn.springify()
                    .damping(12)
                    .delay((i + 1) * 60)}
                  style={[styles.cell, { backgroundColor: p.surface, borderColor: p.line }]}>
                  <Image source={REWARD_ART[r.art]} style={{ width: 48, height: 48 }} contentFit="contain" />
                </Animated.View>
              ))}
            </View>
            <Text variant="title">{got.length} rewards claimed</Text>
            <Text variant="body" tone="muted">
              {items.length} item{items.length !== 1 ? 's' : ''}
              {gems ? ` and ${gems} Spark Gems` : ''} added
            </Text>
          </View>
        )
      )}
      <Button label="Lovely!" onPress={onClose} color={GOLD} />
    </Sheet>
  );
}

const styles = StyleSheet.create({
  opt: { flexDirection: 'row', alignItems: 'center', gap: space.md, borderWidth: 2.5, borderRadius: radius.md, padding: space.md },
  tag: { position: 'absolute', top: -11, right: space.md, borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 2 },
  tagText: { fontFamily: 'Beacon-Bold', fontSize: 12 },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2.5, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 11, height: 11, borderRadius: 6 },
  route: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  path: { flex: 1, borderTopWidth: 3, borderStyle: 'dashed' },
  reveal: { alignItems: 'center', gap: space.sm, paddingTop: space.sm },
  big: { width: 190, height: 190, borderRadius: 95, alignItems: 'center', justifyContent: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: space.sm, maxWidth: 320 },
  cell: { width: 64, height: 64, borderRadius: 16, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
});
