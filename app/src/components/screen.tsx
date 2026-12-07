import type { ReactNode } from 'react';
import { Platform, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { space, usePalette } from '@/theme';

import { Text } from './text';

/** On web the tabs render as a bar along the top; leave room for it. On phones the tabs are at the bottom. */
export const TOP_BAR = Platform.OS === 'web' ? 64 : 0;

/** A tab screen: a small kicker, a big title, then the content, centred and capped in width on big screens. */
export function Screen({ title, kicker, children }: { title: string; kicker?: string; children: ReactNode }) {
  const p = usePalette();
  return (
    <SafeAreaView edges={['top']} style={{ ...styles.root, backgroundColor: p.bg, paddingTop: TOP_BAR }}>
      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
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
  body: { padding: space.lg - 4, paddingBottom: space.xxl * 2, gap: space.md, maxWidth: 640, width: '100%', alignSelf: 'center' },
  kicker: { textTransform: 'uppercase', letterSpacing: 1.2, fontSize: 12 },
  content: { gap: space.md },
});
