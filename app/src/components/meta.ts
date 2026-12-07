// How stats, settings and budgets look: label, colour and icon.
import {
  Brain,
  Building2,
  Coins,
  Compass,
  Flame,
  Footprints,
  HeartHandshake,
  House,
  type LucideIcon,
  PiggyBank,
  Trees,
  Wallet,
} from 'lucide-react-native';

import type { Budget, Place, Stat } from '@/lib/spark';
import { colors } from '@/theme';

const c = colors.shared;

export const STAT: Record<Stat, { label: string; blurb: string; color: string; on: string; Icon: LucideIcon }> = {
  courage: { label: 'Courage', blurb: 'Say the brave thing', color: c.statCourage, on: c.onStat, Icon: Flame },
  curiosity: { label: 'Curiosity', blurb: 'Try something new', color: c.statCuriosity, on: c.onStat, Icon: Compass },
  connection: { label: 'Connection', blurb: 'Reach out to people', color: c.statConnection, on: c.onStat, Icon: HeartHandshake },
  body: { label: 'Body', blurb: 'Move and get outside', color: c.statBody, on: c.onStat, Icon: Footprints },
  mind: { label: 'Mind', blurb: 'Calm, learn, reflect', color: c.statMind, on: c.onStatMind, Icon: Brain },
};

export const PLACE: Record<Place, { label: string; blurb: string; Icon: LucideIcon }> = {
  city: { label: 'Big city', blurb: 'Busy streets, cafés, transport', Icon: Building2 },
  town: { label: 'Town', blurb: 'A high street and some green', Icon: House },
  countryside: { label: 'Countryside', blurb: 'Fields, paths, quiet lanes', Icon: Trees },
};

export const BUDGET: Record<Budget, { label: string; blurb: string; Icon: LucideIcon }> = {
  free: { label: 'Free only', blurb: 'Bravery costs nothing', Icon: PiggyBank },
  some: { label: 'A little', blurb: 'The odd coffee or ticket', Icon: Coins },
  flexible: { label: 'Flexible', blurb: 'Happy to spend on a good one', Icon: Wallet },
};

/** 1–10 in words, for the Fear Forecast. */
export const FEAR_WORDS = [
  'Easy',
  'Pretty easy',
  'Mild',
  'A bit wobbly',
  'Wobbly',
  'Butterflies',
  'Nervy',
  'Scary',
  'Very scary',
  'Terrifying',
];

export const fearColor = (n: number) => (n <= 3 ? c.fearCalm : n <= 6 ? c.fearMid : c.fearSpicy);

/** Lighter or darker version of a hex colour; amount from -1 to 1. */
export function shade(hex: string, amount: number) {
  const n = parseInt(hex.slice(1), 16);
  const ch = (v: number) => Math.round(amount < 0 ? v * (1 + amount) : v + (255 - v) * amount);
  const [r, g, b] = [ch(n >> 16), ch((n >> 8) & 255), ch(n & 255)];
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

/** A fear colour as text: darker on light backgrounds, lighter on dark, so it stays readable. */
export const fearInk = (n: number, scheme: 'light' | 'dark') => shade(fearColor(n), scheme === 'dark' ? 0.25 : -0.38);
