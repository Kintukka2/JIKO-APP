// The player's game state, kept on the device and backed up to Supabase by ./sync.ts (decision #52).
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';

import season1 from '../data/season-1.json';
import seeds from '../data/seed-quests.json';
import { canStep, newSeason, seasonDate as seasonDateOf, type Reward, type Season, TIERS, tileState } from './season';
import { type Completion, drawSpark, localDate, passesLeft, type Profile, type Quest, type Spark } from './spark';

export const QUESTS = seeds as Quest[];
export const questById = (id: string) => QUESTS.find((q) => q.id === id)!;
export const TRACK = season1 as Reward[];

/** savedAt: when the save last changed on this device; sync compares it with the server copy. */
export type State = {
  profile: Profile | null;
  spark: Spark | null;
  completions: Completion[];
  season: Season | null;
  savedAt: string | null;
};
const KEY = 'jiko/state/v1';
let state: State = { profile: null, spark: null, completions: [], season: null, savedAt: null };
const listeners = new Set<() => void>();

function commit(next: State) {
  state = next;
  listeners.forEach((l) => l());
  AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => {});
}

const set = (next: Partial<State>) => commit({ ...state, ...next, savedAt: new Date().toISOString() });

export const getState = () => state;
export const subscribe = (l: () => void) => (listeners.add(l), () => void listeners.delete(l));

/** A newer copy pulled from the server replaces the device save as is, keeping its savedAt. */
export const replaceState = (next: State) => commit({ ...state, ...next });

export async function loadState() {
  const saved = await AsyncStorage.getItem(KEY).catch(() => null);
  if (saved) state = { ...state, ...JSON.parse(saved) };
}

export function useGame() {
  return useSyncExternalStore(subscribe, getState);
}

function draw(profile: Profile, date: string, passed: string[] = []): Spark {
  const done = state.completions.map((c) => c.questId);
  const quest = drawSpark(QUESTS, profile, date, [...done, ...passed], !state.completions.length);
  return { date, questId: quest.id, passed, forecast: null, accepted: false };
}

/** Today's Spark, drawn once per local day. */
export function ensureSpark() {
  const { profile, spark } = state;
  if (profile && spark?.date !== localDate()) set({ spark: draw(profile, localDate()) });
}

export function startJourney(profile: Profile) {
  set({ profile, spark: null, completions: [], season: newSeason() });
  ensureSpark();
}

/** Swipe left: a different Spark, up to PASSES a day (decision #46). */
export function passSpark() {
  const { profile, spark } = state;
  if (profile && spark && passesLeft(spark) > 0) set({ spark: draw(profile, spark.date, [...(spark.passed ?? []), spark.questId]) });
}

/** Swiped right: the Spark moves onto Home with its forecast (null when skipped). */
export function acceptSpark(forecast: number | null) {
  if (state.spark) set({ spark: { ...state.spark, forecast, accepted: true } });
}

export function completeSpark(actual: number | null, reflection: string) {
  const { spark } = state;
  if (!spark) return;
  set({
    completions: [
      ...state.completions,
      { questId: spark.questId, date: spark.date, forecast: spark.forecast, actual, reflection: reflection.trim() },
    ],
  });
}

export const sparkDone = (s: State) => !!s.spark && s.completions.some((c) => c.date === s.spark!.date && c.questId === s.spark!.questId);

// Season pass (spec §8). ponytail: purchases are simulated in development until the store is set up.

/** Players from before M2 start their season the first time they open the pass. */
export function ensureSeason() {
  if (!state.season) set({ season: newSeason() });
}

const setSeason = (next: Partial<Season>) => state.season && set({ season: { ...state.season, ...next } });

/** One step a day (decision #42). Returns the reward stepped onto. */
export function stepForward(now = new Date()) {
  const s = state.season;
  if (!s || !canStep(s, now)) return null;
  setSeason({ tier: s.tier + 1, stepped: seasonDateOf(now) });
  return TRACK[s.tier];
}

/** Claims every tier given that is ready; gem tiers go into the pouch. */
export function claim(tiers: number[]) {
  const s = state.season;
  if (!s) return [];
  const got = TRACK.filter((r) => tiers.includes(r.tier) && tileState(r, s) === 'claimable');
  if (got.length)
    setSeason({ claimed: [...s.claimed, ...got.map((r) => r.tier)], gems: s.gems + got.reduce((n, r) => n + (r.gems ?? 0), 0) });
  return got;
}

export function skipAhead(steps: number) {
  const s = state.season;
  if (s) setSeason({ tier: Math.min(TIERS, s.tier + steps) });
}

export function unlockPlus() {
  setSeason({ plus: true });
}
