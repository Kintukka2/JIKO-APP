// Season pass rules (spec §8, decisions #40–43). Pure: no React, so the tests can run it directly.
import { localDate } from './spark.ts';

export type Rarity = 'common' | 'rare' | 'epic' | 'legendary';
export type Reward = {
  tier: number;
  name: string;
  kind: string;
  art: string;
  rarity: Rarity;
  gems?: number;
  free?: boolean;
  afterglow?: boolean;
  milestone?: boolean;
};
/** The player's place in the season. `stepped` is the season date of the last Step forward. */
export type Season = { start: string; tier: number; stepped: string | null; claimed: number[]; gems: number; plus: boolean };
export type TileState = 'claimable' | 'claimed' | 'locked' | 'future' | 'futurelock';

export const SEASON_DAYS = 66;
export const TIERS = 60;
export const ROLLOVER_HOUR = 4;
export const SKIPS = [
  { steps: 5, price: '$2.99' },
  { steps: 10, price: '$4.99' },
] as const;

/** The season's calendar day: a new one starts at 4am, so a late night still counts as the same day. */
export const seasonDate = (now = new Date()) => localDate(new Date(now.getTime() - ROLLOVER_HOUR * 3600_000));

const dayNumber = (date: string) => Math.round(Date.UTC(+date.slice(0, 4), +date.slice(5, 7) - 1, +date.slice(8, 10)) / 86400_000);

/** Day 1 to 66 of the season. */
export const seasonDay = (s: Season, now = new Date()) =>
  Math.min(SEASON_DAYS, Math.max(1, dayNumber(seasonDate(now)) - dayNumber(s.start) + 1));

export const daysLeft = (s: Season, now = new Date()) => SEASON_DAYS - seasonDay(s, now);

export const newSeason = (now = new Date()): Season => ({
  start: seasonDate(now),
  tier: 0,
  stepped: null,
  claimed: [],
  gems: 0,
  plus: false,
});

export const isOpen = (r: Reward, plus: boolean) => !!(r.free || r.afterglow || plus);

/** Afterglow tiers open only once the season has run 60 days (§8.3). */
export const afterglowWaiting = (s: Season, now = new Date()) => s.tier >= TIERS && seasonDay(s, now) <= TIERS;

export const canStep = (s: Season, now = new Date()) => s.stepped !== seasonDate(now) && s.tier < SEASON_DAYS && !afterglowWaiting(s, now);

export function tileState(r: Reward, s: Season): TileState {
  if (r.tier > s.tier) return isOpen(r, s.plus) ? 'future' : 'futurelock';
  if (!isOpen(r, s.plus)) return 'locked';
  return s.claimed.includes(r.tier) ? 'claimed' : 'claimable';
}

/** Time until the next step, e.g. "13h 05m" or "42m". */
export function nextStepIn(now = new Date()) {
  const next = new Date(now);
  next.setHours(ROLLOVER_HOUR, 0, 0, 0);
  if (next <= now) next.setDate(next.getDate() + 1);
  const mins = Math.ceil((next.getTime() - now.getTime()) / 60000);
  const h = Math.floor(mins / 60);
  return h ? `${h}h ${String(mins % 60).padStart(2, '0')}m` : `${mins}m`;
}

/** Plus rewards on tiers already reached: what upgrading would open right away. */
export const plusEarned = (track: Reward[], s: Season) => track.filter((r) => !r.free && !r.afterglow && r.tier <= s.tier);
export const PLUS_TOTAL = 45;

// Jiko's lines (voice guide, spec §5.1): at most one "!", "we" for the doing, no emoji.
const KIND_LINE: Record<string, string> = {
  Outfit: 'Ooh, how do I look?',
  'Held item': 'I’ll carry it everywhere.',
  Pal: 'A new friend! Hello, little one.',
  Title: 'Say it with me…',
  Emote: 'Watch this!',
  'Animated pose': 'Watch this!',
  'Profile frame': 'Fancy!',
  'Quest card back': 'Our quests will look so good.',
  'Wrapped theme': 'For our season story!',
  Plant: 'I’ll water it every day.',
  'Window view': 'What a view.',
  Home: 'It’ll look perfect in the hut.',
  'Onsen Garden': 'For the garden!',
  'Signature set': 'The whole set. We did it!',
};
export const claimLine = (r: Reward) =>
  r.gems
    ? r.afterglow
      ? 'Afterglow gems! Still here together.'
      : 'Shiny! Into the pouch they go.'
    : (KIND_LINE[r.kind] ?? 'Ooh, look what we got!');

/** What Jiko says about a tile you tap. */
export function lineFor(r: Reward, s: Season) {
  const state = tileState(r, s);
  if (state === 'claimed') {
    if (r.gems) return r.afterglow ? 'Afterglow gems, already in the pouch.' : 'Those gems are safe in our pouch.';
    return KIND_LINE[r.kind] ?? 'One of our favourites.';
  }
  if (state === 'claimable') return r.gems ? 'Gems! Tap it, quick.' : 'Ooh, that one’s ready for us!';
  if (state === 'locked') return 'Plus would open that one up.';
  if (r.afterglow && s.tier < TIERS) return 'Afterglow comes after tier 60.';
  const left = r.tier - s.tier;
  return left === 1 ? 'That one’s tomorrow!' : `${left} more steps to that one.`;
}

/** What Jiko says after a Step forward lands on `r`. */
export function stepLine(r: Reward, s: Season) {
  if (r.tier === TIERS) return 'Tier 60! The sun’s all the way up.';
  if (r.afterglow) return `Afterglow day ${r.tier - TIERS}. Bonus gems!`;
  const state = tileState(r, s);
  if (state === 'claimable') return `Tier ${r.tier}! Something for us.`;
  if (state === 'locked') {
    const kind = r.kind.toLowerCase();
    return `Tier ${r.tier}. Plus has ${/^[aeiou]/.test(kind) ? 'an' : 'a'} ${kind} here.`;
  }
  return `Tier ${r.tier}. Nice to see you!`;
}

/** What Jiko says when there is no step to take. */
export function restLine(s: Season, now = new Date()) {
  if (s.tier >= SEASON_DAYS) return 'We made it to the very top!';
  if (afterglowWaiting(s, now)) return 'Afterglow opens after day 60.';
  return `We’ve stepped today. Next step in ${nextStepIn(now)}.`;
}

export const PET = [
  'Hi! Ready for today?',
  'Hehe, that tickles!',
  'Every step counts.',
  'Look how high we are!',
  'We’re a good team, you and me.',
  'I like it up here.',
];
