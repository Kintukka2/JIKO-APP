// Daily Spark and Brave Days (spec §4.2, §6.1, §6.2). Pure functions: the store and the tests share them.
import type { QuestDraft } from './quest.ts';

export type Quest = QuestDraft & { id: string };
export type Stat = Quest['stat'];
export type Budget = 'free' | 'some' | 'flexible';
export type Place = 'city' | 'town' | 'countryside';
export type LifeStage = 'snowdrop' | 'scamp' | 'wanderer' | 'trailblazer';

export type Profile = { jikoName: string; stats: Stat[]; setting: Place; budget: Budget; createdAt: string };
/** accepted: swiped right on the deck; until then the Spark waits as a new-Spark notification. passed: quests swiped left today. */
export type Spark = { date: string; questId: string; passed?: string[]; forecast: number | null; accepted?: boolean };

/** Swipe-left passes allowed per day (decision #46). */
export const PASSES = 3;
export const passesLeft = (s: Spark) => PASSES - (s.passed?.length ?? 0);
export type Completion = { questId: string; date: string; forecast: number | null; actual: number | null; reflection: string };

const COSTS: Record<Budget, Quest['cost_band'][]> = { free: ['free'], some: ['free', 'low'], flexible: ['free', 'low', 'medium'] };

/** Local calendar date, YYYY-MM-DD. */
export function localDate(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function hash(s: string) {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
}

/**
 * Picks the Spark for a day: bravery 1–3 (1 on the first day), fits the setting and budget, not done before.
 * Leans on the stats the user asked for. Same inputs, same quest, so it is stable all day.
 */
export function drawSpark(pool: Quest[], profile: Profile, date: string, exclude: string[], firstDay: boolean): Quest {
  const fits = (q: Quest) =>
    q.bravery <= (firstDay ? 1 : 3) &&
    COSTS[profile.budget].includes(q.cost_band) &&
    (q.setting_fit.includes('any') || q.setting_fit.includes(profile.setting)) &&
    !q.categories.length;
  const open = pool.filter((q) => fits(q) && !exclude.includes(q.id));
  const all = open.length ? open : pool.filter(fits); // ponytail: repeats once every Spark is done; the AI pool (M3) ends that
  const h = hash(date + exclude.length);
  const liked = all.filter((q) => profile.stats.includes(q.stat));
  const from = liked.length && h % 3 !== 0 ? liked : all; // two days in three from the chosen stats
  return from[h % from.length];
}

/** A Brave Day is any day with a completed Spark or quest. */
export function braveDays(completions: Completion[]) {
  return new Set(completions.map((c) => c.date)).size;
}

export function lifeStage(days: number): LifeStage {
  return days >= 66 ? 'trailblazer' : days >= 30 ? 'wanderer' : days >= 7 ? 'scamp' : 'snowdrop';
}

/** Lines that come up every day rotate so they never go stale (voice guide, spec §5.1). */
export const LINES = {
  newSpark: [
    'This one makes my tummy flutter a little. Want to try it together?',
    'Ooh, a new one! I think we could do this.',
    'I found us a Spark. It looks like a good one.',
  ],
  waiting: [
    'Our Spark is waiting. Hold the button once you’ve done it.',
    'No rush. I’ll be right here when you’re ready.',
    'Whenever you’re ready, I’m ready too.',
  ],
  lighter: ['See? Smaller than it looked from here.', 'You did it, and it was gentler than you feared.'],
  same: ['You read yourself so well.', 'Exactly right! You’re getting good at this.'],
} as const;

/** One line from a pool, steady for the whole day. */
export const daily = (pool: readonly string[], date = localDate()) => pool[hash(date) % pool.length];

/** Jiko's reply once a quest is rated (spec §5.1). */
export function jikoReply(forecast: number | null, actual: number | null, date = localDate()) {
  const a = (n: number) => (n === 8 ? 'an' : 'a');
  if (forecast && actual && forecast - actual >= 3)
    return `${forecast === 8 ? 'An' : 'A'} ${forecast} that turned into ${a(actual)} ${actual}! Our brains can be so dramatic.`;
  if (forecast && actual && actual < forecast) return daily(LINES.lighter, date);
  if (forecast && actual && actual === forecast) return daily(LINES.same, date);
  if (forecast && actual && actual > forecast) return 'That was a big one, and you still did it.';
  return 'You did it! I knew you could.';
}
