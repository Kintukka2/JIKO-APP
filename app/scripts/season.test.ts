// Offline checks for the season pass rules (spec §8). Run: npm test
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import {
  canStep,
  daysLeft,
  lineFor,
  newSeason,
  nextStepIn,
  type Reward,
  type Season,
  seasonDate,
  seasonDay,
  stepLine,
  tileState,
} from '../src/lib/season.ts';

const track: Reward[] = JSON.parse(readFileSync(new URL('../src/data/season-1.json', import.meta.url), 'utf8'));
const at = (iso: string) => new Date(iso);

// 60 tiers plus 6 Afterglow tiers; every fourth tier is free; milestones at 15/30/45/60 are legendary.
assert.equal(track.length, 66);
assert.deepEqual(
  track.filter((r) => r.free).map((r) => r.tier),
  Array.from({ length: 15 }, (_, i) => (i + 1) * 4),
);
assert.deepEqual(
  track.filter((r) => r.milestone).map((r) => r.rarity),
  ['legendary', 'legendary', 'legendary', 'legendary'],
);
assert.deepEqual(
  track.filter((r) => r.afterglow).map((r) => r.gems),
  [20, 30, 40, 60, 80, 120],
);
assert.equal(track.filter((r) => !r.free && !r.afterglow).length, 45);
for (const r of track) assert.ok(r.name && r.art, `tier ${r.tier}`);

// The day turns over at 4am, not midnight.
assert.equal(seasonDate(at('2026-12-07T03:59:00')), '2026-12-06');
assert.equal(seasonDate(at('2026-12-07T04:00:00')), '2026-12-07');
assert.equal(nextStepIn(at('2026-12-07T03:18:00')), '42m');
assert.equal(nextStepIn(at('2026-12-07T14:07:00')), '13h 53m');

// One step per day, not banked.
const s: Season = { ...newSeason(at('2026-12-01T10:00:00')), tier: 3 };
assert.equal(seasonDay(s, at('2026-12-01T23:00:00')), 1);
assert.equal(daysLeft(s, at('2026-12-21T10:00:00')), 45);
assert.ok(canStep(s, at('2026-12-02T09:00:00')));
assert.ok(!canStep({ ...s, stepped: '2026-12-02' }, at('2026-12-03T02:00:00')));
assert.ok(canStep({ ...s, stepped: '2026-12-02' }, at('2026-12-03T05:00:00')));

// Afterglow waits for day 61.
const top: Season = { ...s, tier: 60 };
assert.ok(!canStep(top, at('2027-01-29T10:00:00')));
assert.ok(canStep(top, at('2027-01-30T10:00:00')));

// Tile states: free tiers are claimable for everyone, Plus tiers are locked until Plus.
assert.equal(tileState(track[3], { ...s, tier: 4 }), 'claimable');
assert.equal(tileState(track[0], s), 'locked');
assert.equal(tileState(track[0], { ...s, plus: true }), 'claimable');
assert.equal(tileState(track[0], { ...s, plus: true, claimed: [1] }), 'claimed');
assert.equal(tileState(track[9], s), 'futurelock');
assert.equal(tileState(track[7], s), 'future');

// Jiko's lines keep to one "!" each.
const lines = track.flatMap((r) => [lineFor(r, s), lineFor(r, { ...s, tier: 66, plus: true }), stepLine(r, s)]);
for (const l of lines) assert.ok((l.match(/!/g) ?? []).length <= 1, l);
assert.equal(lineFor(track[3], s), 'That one’s tomorrow!');
assert.equal(stepLine(track[0], { ...s, tier: 1 }), 'Tier 1. Plus has an outfit here.');

console.log(`season: ${track.length} tiers valid, all checks passed`);
