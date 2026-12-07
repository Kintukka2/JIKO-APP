// Offline check of the pipeline with a scripted stand-in for Claude. Run: npm run test:pipeline
import assert from 'node:assert/strict';

import { QuestDraft } from '../src/lib/quest.ts';
import { fillCell } from './quest-pipeline.ts';

const good = (title: string, bravery = 3) => ({
  title,
  flavour: 'Somewhere out there, someone would love to hear from you.',
  action: "Message a friend you haven't spoken to in over a year.",
  stat: 'connection',
  bravery,
  time_band: '5min',
  cost_band: 'free',
  setting_fit: ['any'],
  mode: 'anywhere',
  categories: [],
  reflection_prompt: 'What did they say? How did it feel to hit send?',
});

const replies = [
  { quests: [good('The Long-Lost Text'), good('Too Brave Too Soon', 9), good('The Sneaky One')] }, // writer, round 1
  {
    verdicts: [
      { index: 0, pass: true, reason: 'ok' },
      { index: 1, pass: false, reason: 'pressures a stranger' },
    ],
  }, // reviewer sees 2 shaped
  { quests: [good('The Thank-You Voice Note')] }, // writer, round 2
  { verdicts: [{ index: 0, pass: true, reason: 'ok' }] },
];
const requests: any[] = [];
const fake = {
  beta: {
    messages: {
      create: async (body: any) => {
        requests.push(body);
        return { stop_reason: 'end_turn', content: [{ type: 'text', text: JSON.stringify(replies.shift()) }] };
      },
    },
  },
} as any;

const out = await fillCell(fake, { stat: 'connection', bravery: 3, setting: 'city', max_cost: 'free', count: 2 }, [
  QuestDraft.parse(good('Seed')),
]);
assert.deepEqual(
  out.passed.map((q) => q.title),
  ['The Long-Lost Text', 'The Thank-You Voice Note'],
);
assert.equal(out.rejected.length, 2); // bravery 9 caught by the schema layer, one by the reviewer
assert.equal(requests[0].model, 'claude-opus-5-5');
assert.equal(requests[0].output_config.format.schema.additionalProperties, false);
assert.match(requests[2].messages[0].content, /Do not repeat these titles: .*Too Brave Too Soon/);
console.log('pipeline ok:', out.passed.length, 'passed,', out.rejected.length, 'rejected');
