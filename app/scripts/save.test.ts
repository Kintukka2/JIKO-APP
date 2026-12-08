// Offline checks for the save sync rules (decision #52). Run: npm test
import assert from 'node:assert/strict';

import { isSave, mirrorOf, needsPush, pickCopy, type SaveInfo } from '../src/lib/save.ts';
import type { Completion, Profile } from '../src/lib/spark.ts';

const profile: Profile = { jikoName: 'Miso', stats: ['connection'], setting: 'city', budget: 'some', createdAt: '2026-12-01' };
const done = (date: string): Completion => ({ questId: 'q' + date, date, forecast: 5, actual: 3, reflection: '' });
const local = (savedAt: string | null, p: Profile | null = profile): SaveInfo => ({ savedAt, profile: p, completions: [] });

// Which copy wins on connect.
assert.equal(pickCopy(local(null, null), null), 'none', 'fresh device, nothing on the server');
assert.equal(pickCopy(local('2026-12-08T10:00:00Z'), null), 'push', 'first backup');
assert.equal(pickCopy(local(null, null), { updatedAt: '2026-12-08T10:00:00Z' }), 'pull', 'new phone takes the server copy');
assert.equal(pickCopy(local('2026-12-08T10:00:00Z'), { updatedAt: '2026-12-08T11:00:00+00:00' }), 'pull', 'server newer');
assert.equal(pickCopy(local('2026-12-08T12:00:00Z'), { updatedAt: '2026-12-08T11:00:00+00:00' }), 'push', 'device newer');
assert.equal(pickCopy(local('2026-12-08T11:00:00.000Z'), { updatedAt: '2026-12-08T11:00:00+00:00' }), 'none', 'same moment, two formats');

// Unsent changes.
assert.equal(needsPush(null, null), false);
assert.equal(needsPush('2026-12-08T10:00:00Z', null), true);
assert.equal(needsPush('2026-12-08T10:00:00Z', '2026-12-08T10:00:00Z'), false);
assert.equal(needsPush('2026-12-08T10:00:01Z', '2026-12-08T10:00:00Z'), true);

// Shape check on pulled saves.
assert.equal(isSave({ savedAt: '2026-12-08T10:00:00Z', completions: [], profile }), true);
assert.equal(isSave({ completions: [] }), false);
assert.equal(isSave(null), false);
assert.equal(isSave('nope'), false);

// Mirror columns.
const m = mirrorOf(
  {
    ...local('x'),
    completions: ['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05', '2026-12-06', '2026-12-07'].map(done),
  },
  'Australia/Sydney',
);
assert.deepEqual(m, { timezone: 'Australia/Sydney', setting: 'city', budget: 'some', name: 'Miso', brave_days: 7, life_stage: 'scamp' });
assert.equal(mirrorOf({ ...local('x'), profile: { ...profile, jikoName: '' } }, '').name, 'Jiko', 'blank name falls back');
assert.equal(mirrorOf({ ...local('x'), profile: { ...profile, jikoName: 'x'.repeat(30) } }).name.length, 20, 'name fits the column');
assert.equal(mirrorOf({ ...local('x'), profile: { ...profile } }, '').timezone, 'UTC');

console.log('save ok');
