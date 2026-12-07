// Fills one cell of the quest pool (spec §4.6): Claude writes, the schema and a Claude reviewer check, passes are stored.
// Run: npm run fill-pool -- --stat connection --bravery 3 --setting city --max-cost free --count 6
// Needs SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY and ANTHROPIC_API_KEY in the environment or app/.env.
// ponytail: one cell per run, live calls. Loop cells and move to the Batch API (half price) when filling the whole pool.
import Anthropic from '@anthropic-ai/sdk';
import { readFileSync } from 'node:fs';
import { parseArgs } from 'node:util';

import { type QuestDraft, QuestRequest } from '../src/lib/quest.ts';
import { fillCell } from './quest-pipeline.ts';

const { values } = parseArgs({
  options: {
    stat: { type: 'string' },
    bravery: { type: 'string' },
    setting: { type: 'string', default: 'any' },
    'max-cost': { type: 'string', default: 'free' },
    count: { type: 'string', default: '6' },
  },
});
const cell = QuestRequest.parse({
  stat: values.stat,
  bravery: Number(values.bravery),
  setting: values.setting,
  max_cost: values['max-cost'],
  count: Number(values.count),
});

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) throw new Error('Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY');

/** Supabase's REST API (PostgREST) with the service role key; no client library needed for one call. */
async function rest(path: string, init: RequestInit = {}) {
  const res = await fetch(`${url}/rest/v1/${path}`, {
    ...init,
    headers: { apikey: key!, authorization: `Bearer ${key}`, 'content-type': 'application/json', ...init.headers },
  });
  if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
  return res.status === 201 ? null : res.json();
}

// Style anchors: the hand-written seeds for this stat, closest bravery first.
const seeds = (JSON.parse(readFileSync(new URL('../src/data/seed-quests.json', import.meta.url), 'utf8')) as QuestDraft[])
  .filter((q) => q.stat === cell.stat)
  .sort((a, b) => Math.abs(a.bravery - cell.bravery) - Math.abs(b.bravery - cell.bravery))
  .slice(0, 8)
  .map(({ id: _id, ...q }: QuestDraft & { id?: string }) => q);

const { passed, rejected } = await fillCell(new Anthropic(), cell, seeds);
if (passed.length) await rest('quest', { method: 'POST', body: JSON.stringify(passed.map((q) => ({ ...q, source: 'ai' }))) });

console.log(
  `added ${passed.length}:`,
  passed.map((q) => q.title),
);
for (const r of rejected) console.log(`rejected "${r.title}": ${r.reason}`);
