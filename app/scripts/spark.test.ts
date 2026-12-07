// Offline checks for the seed quests and the Daily Spark rules. Run: npm test
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { QuestDraft } from '../src/lib/quest.ts';
import { braveDays, daily, drawSpark, jikoReply, LINES, lifeStage, passesLeft, type Profile, type Quest } from '../src/lib/spark.ts';

const seeds: Quest[] = JSON.parse(readFileSync(new URL('../src/data/seed-quests.json', import.meta.url), 'utf8'));

// Every seed is a valid quest with a unique id; 20 per stat.
assert.equal(new Set(seeds.map((q) => q.id)).size, seeds.length, 'duplicate ids');
for (const { id, ...q } of seeds) assert.ok(QuestDraft.safeParse(q).success, `invalid seed ${id}`);
for (const stat of new Set(seeds.map((q) => q.stat))) assert.equal(seeds.filter((q) => q.stat === stat).length, 20, stat);

const profile: Profile = { jikoName: 'Pip', stats: ['connection'], setting: 'countryside', budget: 'free', createdAt: '2026-12-07' };

// Drawn Sparks respect bravery, budget and setting, and are stable for a day.
for (let d = 1; d <= 28; d++) {
  const date = `2026-12-${String(d).padStart(2, '0')}`;
  const q = drawSpark(seeds, profile, date, [], d === 1);
  assert.ok(q.bravery <= (d === 1 ? 1 : 3), `${date} bravery ${q.bravery}`);
  assert.equal(q.cost_band, 'free');
  assert.ok(q.setting_fit.includes('any') || q.setting_fit.includes('countryside'));
  assert.equal(drawSpark(seeds, profile, date, [], d === 1).id, q.id, 'not stable');
}

// Done quests are skipped while others fit.
const first = drawSpark(seeds, profile, '2026-12-07', [], false);
assert.notEqual(drawSpark(seeds, profile, '2026-12-07', [first.id], false).id, first.id);

// Three passes a day (decision #46); older saved Sparks have no passed list.
const spark = { date: '2026-12-07', questId: 'x', forecast: null };
assert.equal(passesLeft(spark), 3);
assert.equal(passesLeft({ ...spark, passed: ['a', 'b', 'c'] }), 0);

// Brave Days count dates, not quests; life stages at 7, 30 and 66.
const c = (date: string) => ({ questId: 'x', date, forecast: null, actual: null, reflection: '' });
assert.equal(braveDays([c('2026-12-01'), c('2026-12-01'), c('2026-12-02')]), 2);
assert.deepEqual([0, 6, 7, 29, 30, 65, 66].map(lifeStage), [
  'snowdrop',
  'snowdrop',
  'scamp',
  'scamp',
  'wanderer',
  'wanderer',
  'trailblazer',
]);

// Jiko calls out a dramatic forecast.
assert.match(jikoReply(8, 3), /dramatic/);
assert.match(jikoReply(3, 6), /still did it/);
assert.ok(LINES.same.includes(jikoReply(5, 5, '2026-01-01') as never));
assert.ok(LINES.lighter.includes(jikoReply(5, 4, '2026-01-01') as never));
assert.equal(daily(LINES.waiting, '2026-03-04'), daily(LINES.waiting, '2026-03-04'));
assert.match(jikoReply(null, null), /You did it/);

console.log(`spark: ${seeds.length} seeds valid, all checks passed`);
