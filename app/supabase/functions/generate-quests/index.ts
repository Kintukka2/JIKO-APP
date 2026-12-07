// Edge function: fills one cell of the quest pool (spec §4.6).
// Called by the pool-filling cron (M3) or by an admin, never by the app directly.
// Secrets: ANTHROPIC_API_KEY (set with `supabase secrets set`), plus the Supabase-provided service role key.
import Anthropic from '@anthropic-ai/sdk';
import { createClient } from '@supabase/supabase-js';

import { QuestDraft, QuestRequest } from '../../../src/lib/quest.ts';
import { fillCell } from '../_shared/pipeline.ts';

const anthropic = new Anthropic(); // reads ANTHROPIC_API_KEY
const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);

Deno.serve(async (req) => {
  if (req.headers.get('authorization') !== `Bearer ${Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')}`) {
    return new Response('forbidden', { status: 403 });
  }
  const parsed = QuestRequest.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: parsed.error.issues }, { status: 400 });
  const cell = parsed.data;

  // Style anchors: hand-written seeds plus the best-rated AI quests for this stat.
  const { data: seedRows, error } = await db
    .from('quest')
    .select('title, flavour, action, stat, bravery, time_band, cost_band, setting_fit, mode, categories, reflection_prompt')
    .eq('stat', cell.stat)
    .eq('status', 'active')
    .order('source', { ascending: false }) // 'seed' before 'ai'
    .order('rating_avg', { ascending: false, nullsFirst: false })
    .limit(8);
  if (error) return Response.json({ error: error.message }, { status: 500 });
  const seeds = (seedRows ?? []).flatMap((r) => {
    const q = QuestDraft.safeParse(r);
    return q.success ? [q.data] : [];
  });

  const { passed, rejected } = await fillCell(anthropic, cell, seeds);
  if (passed.length) {
    const { error: insertError } = await db.from('quest').insert(passed.map((q) => ({ ...q, source: 'ai' })));
    if (insertError) return Response.json({ error: insertError.message }, { status: 500 });
  }
  return Response.json({ added: passed.length, rejected });
});
