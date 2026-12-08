import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { space, usePalette } from '@/theme';

import { useTabBarSpace } from './app-tabs';
import { Text } from './text';

/** A tab screen: a small kicker, a big title, then the content, centred and capped in width on big screens. */
export function Screen({ title, kicker, children }: { title: string; kicker?: string; children: ReactNode }) {
  const p = usePalette();
  const barSpace = useTabBarSpace();
  return (
    <SafeAreaView edges={['top']} style={{ ...styles.root, backgroundColor: p.bg }}>
      <ScrollView contentContainerStyle={[styles.body, { paddingBottom: barSpace }]} showsVerticalScrollIndicator={false}>
        <View>
          {kicker && (
            <Text variant="label" tone="muted" style={styles.kicker}>
              {kicker}
            </Text>
          )}
          <Text variant="display" accessibilityRole="header">
            {title}
          </Text>
        </View>
        <View style={styles.content}>{children}</View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  body: { padding: space.lg - 4, gap: space.md, maxWidth: 640, width: '100%', alignSelf: 'center' },
  kicker: { textTransform: 'uppercase', letterSpacing: 1.2, fontSize: 12 },
  content: { gap: space.md },
});
