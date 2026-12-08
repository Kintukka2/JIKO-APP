import { Check, Lock, Shirt } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated';

import { Card } from '@/components/card';
import { KeepSafe } from '@/components/keep-safe';
import { Jiko, type LifeStage, stageScale } from '@/components/jiko';
import { Screen } from '@/components/screen';
import { Text } from '@/components/text';
import { feel } from '@/lib/feel';
import { braveDays, lifeStage } from '@/lib/spark';
import { useGame } from '@/lib/store';
import { radius, space, usePalette } from '@/theme';

const STAGES: { stage: LifeStage; name: string; at: number; blurb: string }[] = [
  { stage: 'snowdrop', name: 'Snowdrop', at: 0, blurb: 'Tiny, fluffy, a little unsure.' },
  { stage: 'scamp', name: 'Scamp', at: 7, blurb: 'Bouncy and curious about everything.' },
  { stage: 'wanderer', name: 'Wanderer', at: 30, blurb: 'Ready for the long trail.' },
  { stage: 'trailblazer', name: 'Trailblazer', at: 66, blurb: 'Brave enough to go first.' },
];

export default function JikoScreen() {
  const p = usePalette();
  const game = useGame();
  const days = braveDays(game.completions);
  const now = lifeStage(days);
  const nowIdx = STAGES.findIndex((s) => s.stage === now);
  const [picked, setPicked] = useState(nowIdx);
  const shown = STAGES[picked];
  const reached = picked <= nowIdx;
  const name = game.profile?.jikoName ?? 'Jiko';

  return (
    <Screen kicker={`${days} Brave ${days === 1 ? 'Day' : 'Days'}`} title={name}>
      <View style={[styles.hero, { backgroundColor: p.hutWall }]}>
        <Animated.View key={picked} entering={ZoomIn.springify().damping(12)}>
          <Jiko
            stage={shown.stage}
            size={200 * Math.max(stageScale[shown.stage], 0.62)}
            label={shown.name}
            silhouette={reached ? undefined : p.muted}
          />
        </Animated.View>
        <Animated.View key={`t${picked}`} entering={FadeIn} style={styles.heroText}>
          <Text variant="title">{reached ? shown.name : 'Mystery stage'}</Text>
          <Text tone="muted">
            {reached ? shown.blurb : `Unlocks in ${shown.at - days} more Brave ${shown.at - days === 1 ? 'Day' : 'Days'}.`}
          </Text>
        </Animated.View>
      </View>

      <Text variant="heading">Life stages</Text>
      <View style={styles.path}>
        {STAGES.map((s, i) => {
          const isNow = i === nowIdx;
          const past = i < nowIdx;
          const future = i > nowIdx;
          return (
            <Pressable
              key={s.stage}
              accessibilityRole="button"
              accessibilityState={{ selected: picked === i }}
              accessibilityLabel={`${future ? 'Locked stage' : s.name}${isNow ? ', current' : ''}. ${future ? `${s.at - days} Brave Days to go` : ''}`}
              onPress={() => {
                feel.tick();
                setPicked(i);
              }}
              style={styles.stageRow}>
              <View style={styles.rail}>
                {i > 0 && <View style={[styles.railLine, styles.railTop, { backgroundColor: i <= nowIdx ? p.primary : p.line }]} />}
                {i < STAGES.length - 1 && (
                  <View style={[styles.railLine, styles.railBottom, { backgroundColor: i < nowIdx ? p.primary : p.line }]} />
                )}
                <View style={[styles.node, { backgroundColor: future ? p.surface : p.primary, borderColor: future ? p.line : p.primary }]}>
                  {past && <Check size={14} color={p.onPrimary} strokeWidth={3.5} />}
                  {isNow && <View style={[styles.nowDot, { backgroundColor: p.onPrimary }]} />}
                  {future && <Lock size={12} color={p.muted} strokeWidth={2.8} />}
                </View>
              </View>
              <View
                style={[
                  styles.stageCard,
                  {
                    backgroundColor: picked === i ? p.surface : 'transparent',
                    borderColor: picked === i ? (isNow ? p.primary : p.line) : 'transparent',
                  },
                ]}>
                <View style={[styles.thumb, { backgroundColor: p.hutWall }]}>
                  <Jiko stage={s.stage} size={52} label={s.name} silhouette={future ? p.muted : undefined} decorative />
                </View>
                <View style={{ flex: 1 }}>
                  <Text variant="label" style={{ fontSize: 16 }}>
                    {future ? 'Mystery stage' : s.name}
                  </Text>
                  <Text variant="caption" style={{ color: isNow ? p.primary : p.muted, fontFamily: isNow ? 'Beacon-Bold' : undefined }}>
                    {isNow ? 'Now' : past ? `Reached at ${s.at} Brave Days` : `At ${s.at} Brave Days`}
                  </Text>
                </View>
              </View>
            </Pressable>
          );
        })}
      </View>

      <KeepSafe />

      <Card style={styles.wardrobe}>
        <View style={[styles.wardrobeIcon, { backgroundColor: p.hutWall }]}>
          <Shirt size={24} color={p.primary} strokeWidth={2.3} />
        </View>
        <View style={{ flex: 1 }}>
          <Text variant="label" style={{ fontSize: 16 }}>
            Wardrobe
          </Text>
          <Text variant="small" tone="muted">
            Hats, scarves and cosy looks for {name}. Coming soon.
          </Text>
        </View>
        <Lock size={18} color={p.muted} strokeWidth={2.4} />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    borderRadius: radius.lg,
    alignItems: 'center',
    paddingTop: space.lg,
    paddingBottom: space.md,
    gap: space.sm,
    minHeight: 300,
    justifyContent: 'flex-end',
  },
  heroText: { alignItems: 'center', paddingHorizontal: space.md },
  path: { gap: 0 },
  stageRow: { flexDirection: 'row', alignItems: 'center', minHeight: 76 },
  rail: { width: 36, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center' },
  railLine: { position: 'absolute', width: 4, left: 16, borderRadius: 2 },
  railTop: { top: 0, height: '50%' },
  railBottom: { bottom: 0, height: '50%' },
  node: { width: 26, height: 26, borderRadius: 13, borderWidth: 2.5, alignItems: 'center', justifyContent: 'center' },
  nowDot: { width: 9, height: 9, borderRadius: 5 },
  stageCard: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    borderWidth: 2,
    borderRadius: radius.md,
    padding: 8,
    marginLeft: space.sm,
  },
  thumb: { width: 60, height: 60, borderRadius: 16, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  wardrobe: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  wardrobeIcon: { width: 48, height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
});
