import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { space, usePalette } from '@/theme';

import { Text } from './text';

export function Screen({ title, children }: { title: string; children: ReactNode }) {
  const p = usePalette();
  return (
    <SafeAreaView edges={['top']} style={{ ...styles.root, backgroundColor: p.bg }}>
      <ScrollView contentContainerStyle={styles.body}>
        <Text variant="display" accessibilityRole="header">
          {title}
        </Text>
        <View style={styles.content}>{children}</View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  body: {
    padding: space.lg,
    paddingBottom: space.xxl * 2,
    gap: space.md,
    maxWidth: 720,
    width: '100%',
    alignSelf: 'center',
  },
  content: { gap: space.md },
});
