// The player's game state, kept on the device. ponytail: local only; sync to Supabase once the project exists.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';

import seeds from '../data/seed-quests.json';
import { type Completion, drawSpark, localDate, passesLeft, type Profile, type Quest, type Spark } from './spark';

export const QUESTS = seeds as Quest[];
export const questById = (id: string) => QUESTS.find((q) => q.id === id)!;

type State = { profile: Profile | null; spark: Spark | null; completions: Completion[] };
const KEY = 'jiko/state/v1';
let state: State = { profile: null, spark: null, completions: [] };
const listeners = new Set<() => void>();

function set(next: Partial<State>) {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
  AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => {});
}

export async function loadState() {
  const saved = await AsyncStorage.getItem(KEY).catch(() => null);
  if (saved) state = { ...state, ...JSON.parse(saved) };
}

export function useGame() {
  return useSyncExternalStore(
    (l) => (listeners.add(l), () => listeners.delete(l)),
    () => state,
  );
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
  set({ profile, spark: null, completions: [] });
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
