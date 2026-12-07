import { Card } from '@/components/card';
import { Screen } from '@/components/screen';
import { Text } from '@/components/text';

export default function Pass() {
  return (
    <Screen title="Season pass">
      <Card>
        <Text variant="heading">Arrives in M2</Text>
        <Text tone="muted">
          The signed-off v2 screen (product/brand/prototypes/season-pass-v2.html) is ported here: one track of 60 tiers, Step forward once a
          day, free and premium rewards.
        </Text>
      </Card>
    </Screen>
  );
}
