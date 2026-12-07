import { TabList, type TabListProps, TabSlot, TabTrigger, Tabs, type TabTriggerSlotProps } from 'expo-router/ui';
import { Pressable, StyleSheet, View } from 'react-native';

import { radius, space, usePalette } from '@/theme';

import { Text } from './text';

const TABS = [
  { name: 'index', href: '/', label: 'Home' },
  { name: 'pass', href: '/pass', label: 'Season' },
  { name: 'quests', href: '/quests', label: 'Quests' },
  { name: 'jiko', href: '/jiko', label: 'Jiko' },
] as const;

/** Web preview tabs. Phones use the native tab bar in app-tabs.tsx. */
export default function AppTabs() {
  return (
    <Tabs>
      <TabSlot style={{ flex: 1 }} />
      <TabList asChild>
        <TabBar>
          {TABS.map((t) => (
            <TabTrigger key={t.name} name={t.name} href={t.href} asChild>
              <TabButton>{t.label}</TabButton>
            </TabTrigger>
          ))}
        </TabBar>
      </TabList>
    </Tabs>
  );
}

// Slot children must take a single style object, not an array.
function TabBar(props: TabListProps) {
  const p = usePalette();
  return (
    <View
      {...props}
      style={{
        ...styles.bar,
        backgroundColor: p.surface,
        borderTopColor: p.line,
      }}
    />
  );
}

// The slot ref type from expo-router/ui does not match Pressable's in SDK 58; the trigger works without it.
function TabButton({ children, isFocused, ref: _ref, ...props }: TabTriggerSlotProps) {
  const p = usePalette();
  return (
    <Pressable {...props} style={({ pressed }) => (pressed ? styles.pressed : undefined)}>
      <View
        style={{
          ...styles.tab,
          backgroundColor: isFocused ? p.bg : 'transparent',
        }}>
        <Text variant="label" tone={isFocused ? 'ink' : 'muted'}>
          {children}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: space.sm,
    padding: space.sm,
    borderTopWidth: 1,
  },
  tab: {
    minHeight: 44,
    minWidth: 72,
    paddingHorizontal: space.md,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.7 },
});
