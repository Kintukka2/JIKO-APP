import { Redirect } from 'expo-router';

import AppTabs from '@/components/app-tabs';
import { useGame } from '@/lib/store';

export default function TabsLayout() {
  const { profile } = useGame();
  if (!profile) return <Redirect href="/onboarding" />;
  return <AppTabs />;
}
