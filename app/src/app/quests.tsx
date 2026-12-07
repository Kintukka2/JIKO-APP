import { Card } from '@/components/card';
import { Screen } from '@/components/screen';
import { Text } from '@/components/text';

export default function Quests() {
  return (
    <Screen title="Quests">
      <Card>
        <Text variant="heading">Arrives in M1 and M3</Text>
        <Text tone="muted">
          The Daily Spark first, then the weekly 3-card draw and the Monthly Trial, all drawn from the validated quest pool.
        </Text>
      </Card>
    </Screen>
  );
}
