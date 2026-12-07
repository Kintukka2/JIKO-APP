import { Text as RNText, type TextProps } from 'react-native';

import { type TypeVariant, type, usePalette } from '@/theme';

export type JTextProps = TextProps & {
  variant?: TypeVariant;
  tone?: 'ink' | 'muted' | 'primary' | 'onPrimary';
};

export function Text({ variant = 'body', tone = 'ink', style, ...rest }: JTextProps) {
  const p = usePalette();
  return <RNText style={[type[variant], { color: p[tone] }, style]} {...rest} />;
}
