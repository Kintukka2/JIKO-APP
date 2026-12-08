// Rules for syncing the save (decision #52). Pure: no React or network, so the tests can run it directly.
import { braveDays, type Completion, lifeStage, type Profile } from './spark.ts';

/** The bits of the save that sync looks at. `savedAt` is when the save last changed on this device. */
export type SaveInfo = { savedAt: string | null; profile: Profile | null; completions: Completion[] };

const time = (iso: string | null | undefined) => (iso ? Date.parse(iso) : 0);

/**
 * When the app connects: keep the device copy and send it up ("push"), take the server copy ("pull"), or nothing.
 * The newer copy wins. A device that hasn't finished onboarding always takes a server copy.
 */
export function pickCopy(local: SaveInfo, server: { updatedAt: string } | null): 'push' | 'pull' | 'none' {
  if (!server) return local.profile ? 'push' : 'none';
  if (!local.profile) return 'pull';
  const l = time(local.savedAt);
  const s = time(server.updatedAt);
  return s > l ? 'pull' : l > s ? 'push' : 'none';
}

/** True when this device has changes the server hasn't seen. */
export const needsPush = (savedAt: string | null, pushedAt: string | null) => !!savedAt && time(savedAt) > time(pushedAt);

/** A pulled save is used only if it has the shape the app expects. */
export const isSave = (v: unknown): v is SaveInfo =>
  !!v && typeof v === 'object' && Array.isArray((v as SaveInfo).completions) && typeof (v as SaveInfo).savedAt === 'string';

/** Columns copied into the profile and jiko tables, so the quest pipeline can read them without opening the save. */
export function mirrorOf(s: SaveInfo, timezone = Intl.DateTimeFormat().resolvedOptions().timeZone) {
  const days = braveDays(s.completions);
  return {
    timezone: timezone || 'UTC',
    setting: s.profile?.setting ?? null,
    budget: s.profile?.budget ?? 'free',
    name: (s.profile?.jikoName || 'Jiko').slice(0, 20),
    brave_days: days,
    life_stage: lifeStage(days),
  };
}
