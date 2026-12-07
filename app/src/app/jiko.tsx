import { StyleSheet, View } from 'react-native';

import { Jiko, type LifeStage, stageScale } from '@/components/jiko';
import { Screen } from '@/components/screen';
import { Text } from '@/components/text';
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
  return (
    <Screen title="Jiko">
      <Text tone="muted">
        Four life stages at their in-app heights, reached after 0, 7, 30 and 66 Brave Days. The editor with 12 item slots and 7 appearance
        parts arrives in M4.
      </Text>
      <View style={[styles.row, { backgroundColor: p.hutWall }]}>
        {STAGES.map((s) => (
          <View key={s.stage} style={styles.stage}>
            <Jiko stage={s.stage} size={full * stageScale[s.stage]} label={s.name} />
            <Text variant="label">{s.name}</Text>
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
