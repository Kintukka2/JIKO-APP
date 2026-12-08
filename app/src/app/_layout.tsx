import { useFonts } from 'expo-font';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { ensureSpark, loadState } from '@/lib/store';
import { startSync } from '@/lib/sync';
import { fontFiles, usePalette } from '@/theme';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts(fontFiles);
  const [stateReady, setStateReady] = useState(false);
  const p = usePalette();

  useEffect(() => {
    loadState().then(() => {
      ensureSpark();
      setStateReady(true);
      startSync();
    });
    // A new local day brings a new Spark, even if the app stayed open overnight.
    const sub = AppState.addEventListener('change', (s) => s === 'active' && ensureSpark());
    return () => sub.remove();
  }, []);

  const ready = (loaded || error) && stateReady;
  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;

  const base = p.scheme === 'dark' ? DarkTheme : DefaultTheme;
  const theme = {
    ...base,
    colors: {
      ...base.colors,
      primary: p.primary,
      background: p.bg,
      card: p.surface,
      text: p.ink,
      border: p.line,
    },
  };

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider value={theme}>
        <StatusBar style={p.scheme === 'dark' ? 'light' : 'dark'} />
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="onboarding" options={{ gestureEnabled: false }} />
          <Stack.Screen name="spark" options={{ presentation: 'modal' }} />
        </Stack>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
