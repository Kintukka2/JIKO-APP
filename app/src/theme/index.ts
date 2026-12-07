import { useColorScheme } from 'react-native';

import { colors, type } from './tokens';

export { colors, type };

export type Palette = { [K in keyof typeof colors.light]: string };
export type TypeVariant = keyof typeof type;

/** Font files loaded at startup. Keys are the fontFamily names used in styles. */
export const fontFiles = {
  'Mallow-Bold': require('../../assets/fonts/Mallow-Bold.ttf'),
  'Mallow-ExtraBold': require('../../assets/fonts/Mallow-ExtraBold.ttf'),
  'Beacon-Regular': require('../../assets/fonts/Beacon-Regular.ttf'),
  'Beacon-SemiBold': require('../../assets/fonts/Beacon-SemiBold.ttf'),
  'Beacon-Bold': require('../../assets/fonts/Beacon-Bold.ttf'),
};

export const space = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 } as const;
export const radius = { sm: 12, md: 18, lg: 24, pill: 999 } as const;

/** Onsen Dawn in the day, onsen night after dark. */
export function usePalette(): Palette & { scheme: 'light' | 'dark' } {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  return { ...colors[scheme], scheme };
}
