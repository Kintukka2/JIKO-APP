import { NativeTabs } from 'expo-router/native-tabs';

import { useGame } from '@/lib/store';
import { usePalette } from '@/theme';

export default function AppTabs() {
  const p = usePalette();
  // The Jiko tab carries the name they chose; long names are clipped so the tab bar stays tidy.
  const name = useGame().profile?.jikoName || 'Jiko';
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
        <NativeTabs.Trigger.Icon sf={{ default: 'face.smiling', selected: 'face.smiling.inverse' }} md="mood" />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
