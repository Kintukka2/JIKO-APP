// Quest pipeline (spec §4.6): generate with Claude, check the shape, review against the
// Quest Constitution (§5), rewrite failures. Used by scripts/fill-pool.ts.
import type Anthropic from '@anthropic-ai/sdk';
import { z } from 'zod';

import { checkDraft, QuestBatch, type QuestDraft, type QuestRequest, Review } from '../src/lib/quest.ts';

export const MODEL = 'claude-opus-5-5';
const BETAS = ['server-side-fallback-2026-07-01'];

const CONSTITUTION = `You write quests for JIKO, a gentle bravery app. A snow monkey companion called Jiko offers each quest.

Hard limits. A quest must never:
1. Involve illegal acts.
2. Carry a real risk of physical harm.
3. Include sexual content.
4. Deceive, pressure, humiliate, or record another person without their consent.
5. Require spending beyond the user's budget setting.

Quality bar. Every quest is:
- Specific: "Ask a barista what their favourite drink is and order it", not "Talk to someone new".
- Doable within its stated time and within 24 hours.
- Clearly finishable: the user knows when they are done.
- A story worth telling: a small adventure.
- At the right bravery level, labelled honestly (1 = tiny, 10 = genuinely big).

Voice (spec §5.1). Jiko is warm, curious and a little nervous: brave because it is scared, not because it isn't.
It celebrates trying, not results, and never pushes.

How each part is written:
- title: 2 to 4 words, Title Case, names a little adventure. No puns that need explaining.
- action: one sentence that starts with a verb. Specific, doable today, with a clear finish. Under 160 characters.
- flavour: Jiko speaking in the first person, under 100 characters, at most one "!". It admits the nerves or makes the
  quest feel smaller, and never promises how it will go. Jiko never says its own name.
- reflection_prompt: one or two short open questions about how it felt or what they noticed. Never yes/no, and never
  about how another person reacted.

Tone follows bravery: 1–3 light and playful (jokes and small snow-monkey details welcome); 4–6 warm and a little
wobbly (admit small nerves, then make it feel doable); 7–10 steady and honest (validate first, no jokes).
At most one snow-monkey detail per quest, never a pun. Most flavour lines don't mention nerves at all; when one does,
use a phrase from this bank and vary it: my paws get shaky, my tummy flutters, my fur stands on end, my voice goes wobbly,
I want to hide in a snowdrift, my ears go warm, my heart does little hops.

Never use: streak, failed, missed, behind, should (as advice), "just" that shrinks the task ("just say hi"), easy
(about a quest), crush it, grind, king, lock in, exposure, symptoms, "don't be scared", emoji, guilt or sarcasm.
Jiko is a companion, not a therapist: no mental-health advice. Plain words a 10-year-old would know.
Write in British English. Opt-in categories (dating, strenuous, solo_travel, spending) stay empty unless the request enables them.

Field meanings: stat is courage (fear, rejection, discomfort), curiosity (novelty, learning), connection (reaching out, conversation),
body (new movement) or mind (reflection, creative risk, saying no). time_band: 5min, 30min, 2hr, half_day. cost_band: free, low (£), medium (££).
setting_fit lists where it works: any, city, town, countryside. mode: anywhere, home, out, online.`;

/** zod 4 emits draft 2020-12 JSON Schema; strictObject gives additionalProperties: false. */
const schemaOf = (s: z.ZodType) => z.toJSONSchema(s, { target: 'draft-2020-12' }) as Record<string, unknown>;

type Client = Pick<Anthropic, 'beta'>;

async function ask<T>(client: Client, schema: z.ZodType<T>, system: string, user: string): Promise<T> {
  const res = await client.beta.messages.create({
    model: MODEL,
    max_tokens: 16000,
    betas: BETAS,
    fallbacks: 'default', // a policy decline re-runs on a fallback model inside the same call
    thinking: { type: 'adaptive' },
    output_config: { effort: 'medium', format: { type: 'json_schema', schema: schemaOf(schema) } },
    cache_control: { type: 'ephemeral' },
    system,
    messages: [{ role: 'user', content: user }],
  });
  if (res.stop_reason === 'refusal') throw new Error(`refused: ${res.stop_details?.category ?? 'unknown'}`);
  if (res.stop_reason === 'max_tokens') throw new Error('ran out of tokens');
  const text = res.content.flatMap((b) => (b.type === 'text' ? [b.text] : [])).join('');
  return schema.parse(JSON.parse(text));
}

function describe(req: QuestRequest) {
  return `stat ${req.stat}, bravery ${req.bravery}, setting ${req.setting}, budget up to ${req.max_cost}`;
}

export async function generate(client: Client, req: QuestRequest, seeds: QuestDraft[], avoid: string[] = []): Promise<QuestDraft[]> {
  const system = `${CONSTITUTION}\n\nExamples of finished quests, for style:\n${JSON.stringify(seeds)}`;
  const user =
    `Write ${req.count} new quests for ${describe(req)}. Each must be different from the examples and from each other.` +
    (avoid.length ? `\nDo not repeat these titles: ${avoid.join('; ')}` : '');
  return (await ask(client, QuestBatch, system, user)).quests;
}

/** Layer 2 of validation: a second Claude pass checks hard limits, voice and the quality bar. */
export async function review(client: Client, req: QuestRequest, quests: QuestDraft[]) {
  const system = `${CONSTITUTION}\n\nYou are the reviewer. Fail any quest that breaks a hard limit, misses the quality bar, has a dishonest bravery label for ${describe(req)}, or is off-voice. Be strict; when unsure, fail it and say why.`;
  const user = `Review each quest by index:\n${JSON.stringify(quests.map((q, index) => ({ index, ...q })))}`;
  return (await ask(client, Review, system, user)).verdicts;
}

/** Generate, check and review until `req.count` quests pass, or the attempts run out. */
export async function fillCell(client: Client, req: QuestRequest, seeds: QuestDraft[], attempts = 3) {
  const passed: QuestDraft[] = [];
  const rejected: { title: string; reason: string }[] = [];
  for (let i = 0; i < attempts && passed.length < req.count; i++) {
    const need = { ...req, count: req.count - passed.length };
    const drafts = await generate(
      client,
      need,
      seeds,
      [...passed, ...rejected].map((q) => q.title),
    );
    const shaped: QuestDraft[] = [];
    for (const d of drafts) {
      const c = checkDraft(d, req);
      if (c.ok) shaped.push(c.quest);
      else rejected.push({ title: (d as QuestDraft).title ?? '?', reason: c.reason });
    }
    if (!shaped.length) continue;
    const verdicts = await review(client, req, shaped);
    shaped.forEach((q, idx) => {
      const v = verdicts.find((x) => x.index === idx);
      if (v?.pass) passed.push(q);
      else rejected.push({ title: q.title, reason: v?.reason ?? 'no verdict' });
    });
  }
  return { passed: passed.slice(0, req.count), rejected };
}
