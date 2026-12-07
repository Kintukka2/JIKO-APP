// Quest shape shared by the app and the quest pipeline (spec §4.1, §16).
import { z } from 'zod';

export const STATS = ['courage', 'curiosity', 'connection', 'body', 'mind'] as const;
export const TIME_BANDS = ['5min', '30min', '2hr', 'half_day'] as const;
export const COST_BANDS = ['free', 'low', 'medium'] as const; // Free / £ / ££
export const SETTINGS = ['any', 'city', 'town', 'countryside'] as const;
export const MODES = ['anywhere', 'home', 'out', 'online'] as const;
export const CATEGORIES = ['dating', 'strenuous', 'solo_travel', 'spending'] as const; // opt-in only (§4.4)

export const QuestDraft = z.strictObject({
  title: z.string().min(3).max(48),
  flavour: z.string().min(10).max(100),
  action: z.string().min(10).max(160),
  stat: z.enum(STATS),
  bravery: z.number().int().min(1).max(10),
  time_band: z.enum(TIME_BANDS),
  cost_band: z.enum(COST_BANDS),
  setting_fit: z.array(z.enum(SETTINGS)).min(1),
  mode: z.enum(MODES),
  categories: z.array(z.enum(CATEGORIES)),
  reflection_prompt: z.string().min(10).max(160),
});
// eslint-disable-next-line @typescript-eslint/no-redeclare -- schema and its type share a name
export type QuestDraft = z.infer<typeof QuestDraft>;

export const QuestBatch = z.strictObject({ quests: z.array(QuestDraft) });

export const Review = z.strictObject({
  verdicts: z.array(
    z.strictObject({
      index: z.number().int(),
      pass: z.boolean(),
      reason: z.string(),
    }),
  ),
});

/** What the pool is short of. The pipeline writes quests for exactly this cell. */
export const QuestRequest = z.strictObject({
  stat: z.enum(STATS),
  bravery: z.number().int().min(1).max(10),
  setting: z.enum(SETTINGS),
  max_cost: z.enum(COST_BANDS),
  count: z.number().int().min(1).max(10),
});
// eslint-disable-next-line @typescript-eslint/no-redeclare -- schema and its type share a name
export type QuestRequest = z.infer<typeof QuestRequest>;

const COST_ORDER = { free: 0, low: 1, medium: 2 } as const;

/** Layer 1 of validation (§4.6): shape, plus the rules code can check without a model. */
export function checkDraft(q: unknown, req: QuestRequest): { ok: true; quest: QuestDraft } | { ok: false; reason: string } {
  const parsed = QuestDraft.safeParse(q);
  if (!parsed.success) return { ok: false, reason: parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ') };
  const quest = parsed.data;
  if (quest.stat !== req.stat) return { ok: false, reason: `stat ${quest.stat} ≠ ${req.stat}` };
  if (Math.abs(quest.bravery - req.bravery) > 1) return { ok: false, reason: `bravery ${quest.bravery} far from ${req.bravery}` };
  if (COST_ORDER[quest.cost_band] > COST_ORDER[req.max_cost]) return { ok: false, reason: 'over budget (hard limit 5)' };
  if (req.setting !== 'any' && !quest.setting_fit.includes(req.setting) && !quest.setting_fit.includes('any'))
    return { ok: false, reason: `does not fit ${req.setting}` };
  return { ok: true, quest };
}
