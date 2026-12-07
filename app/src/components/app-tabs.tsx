import { NativeTabs } from 'expo-router/native-tabs';

import { braveDays, lifeStage, type LifeStage } from '@/lib/spark';
import { useGame } from '@/lib/store';
import { usePalette } from '@/theme';

// Round face of the monkey at its current life stage, cropped from the stage art; kept in full colour.
const FACE: Record<LifeStage, number> = {
  snowdrop: require('../../assets/images/tabIcons/face-snowdrop.png'),
  scamp: require('../../assets/images/tabIcons/face-scamp.png'),
  wanderer: require('../../assets/images/tabIcons/face-wanderer.png'),
  trailblazer: require('../../assets/images/tabIcons/face-trailblazer.png'),
};

export default function AppTabs() {
  const p = usePalette();
  // The Jiko tab carries the name they chose; long names are clipped so the tab bar stays tidy.
  const game = useGame();
  const name = game.profile?.jikoName || 'Jiko';
  const stage = lifeStage(braveDays(game.completions));
  const tab = name.length > 10 ? `${name.slice(0, 9)}…` : name;
  return (
    <NativeTabs
      backgroundColor={p.surface}
      indicatorColor={p.line}
      iconColor={{ default: p.muted, selected: p.primary }}
      labelStyle={{
        default: { color: p.muted, fontFamily: 'Beacon-SemiBold' },
        selected: { color: p.ink, fontFamily: 'Beacon-Bold' },
      }}>
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>Home</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'house', selected: 'house.fill' }} md="home" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="pass">
        <NativeTabs.Trigger.Label>Season</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'mountain.2', selected: 'mountain.2.fill' }} md="landscape" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="quests">
        <NativeTabs.Trigger.Label>Quests</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'sparkles', selected: 'sparkles' }} md="auto_awesome" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="jiko">
        <NativeTabs.Trigger.Label>{tab}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon src={FACE[stage]} renderingMode="original" />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
