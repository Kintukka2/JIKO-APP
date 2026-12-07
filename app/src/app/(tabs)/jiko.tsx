import { StyleSheet, View } from 'react-native';

import { Jiko, type LifeStage, stageScale } from '@/components/jiko';
import { Screen } from '@/components/screen';
import { Text } from '@/components/text';
import { braveDays, lifeStage } from '@/lib/spark';
import { useGame } from '@/lib/store';
import { radius, space, usePalette } from '@/theme';

const STAGES: { stage: LifeStage; name: string; days: string }[] = [
  { stage: 'snowdrop', name: 'Snowdrop', days: 'Day 0' },
  { stage: 'scamp', name: 'Scamp', days: 'Day 7' },
  { stage: 'wanderer', name: 'Wanderer', days: 'Day 30' },
  { stage: 'trailblazer', name: 'Trailblazer', days: 'Day 66' },
];

export default function JikoScreen() {
  const p = usePalette();
  const full = 112;
  const days = braveDays(useGame().completions);
  const now = lifeStage(days);
  return (
    <Screen title="Jiko">
      <Text tone="muted">
        {days} Brave {days === 1 ? 'Day' : 'Days'} so far. Jiko grows at 7, 30 and 66. The editor with 12 item slots and 7 appearance parts
        arrives in M4.
      </Text>
      <View style={[styles.row, { backgroundColor: p.hutWall }]}>
        {STAGES.map((s, i) => (
          <View key={s.stage} style={[styles.stage, { opacity: i > STAGES.findIndex((x) => x.stage === now) ? 0.45 : 1 }]}>
            <Jiko stage={s.stage} size={full * stageScale[s.stage]} label={s.name} />
            <Text variant="label" tone={s.stage === now ? 'primary' : 'ink'}>
              {s.stage === now ? `${s.name} · now` : s.name}
            </Text>
            <Text variant="caption" tone="muted">
              {s.days}
            </Text>
          </View>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-around',
    borderRadius: radius.lg,
    padding: space.md,
  },
  stage: { flex: 1, alignItems: 'center', gap: 2 },
});
