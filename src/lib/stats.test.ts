import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  DAY_MS,
  bestStreakMs,
  currentStreakMs,
  hourBucket,
  nextMilestone,
  splitDuration,
  successRate,
  triggerCounts,
  unlockedMilestones,
} from './stats.ts';

const NOW = Date.parse('2026-06-15T12:00:00Z');

test('splitDuration breaks milliseconds into days, hours, minutes and seconds', () => {
  assert.deepEqual(splitDuration(2 * DAY_MS + 3 * 3600_000 + 4 * 60_000 + 5_000), {
    days: 2,
    hours: 3,
    minutes: 4,
    seconds: 5,
  });
  assert.deepEqual(splitDuration(-1000), { days: 0, hours: 0, minutes: 0, seconds: 0 });
});

test('current streak never goes negative', () => {
  assert.equal(currentStreakMs({ streakStart: new Date(NOW + 5000).toISOString() }, NOW), 0);
  assert.equal(currentStreakMs({ streakStart: new Date(NOW - DAY_MS).toISOString() }, NOW), DAY_MS);
});

test('best streak is the larger of the saved best and the current one', () => {
  const start = new Date(NOW - 10 * DAY_MS).toISOString();
  assert.equal(bestStreakMs({ streakStart: start, bestStreakMs: 3 * DAY_MS }, NOW), 10 * DAY_MS);
  assert.equal(bestStreakMs({ streakStart: start, bestStreakMs: 40 * DAY_MS }, NOW), 40 * DAY_MS);
});

test('nextMilestone measures progress from the previous milestone', () => {
  assert.deepEqual(nextMilestone(0), { days: 1, progress: 0 });
  assert.deepEqual(nextMilestone(5 * DAY_MS), { days: 7, progress: 0.5 });
  assert.equal(nextMilestone(7 * DAY_MS)?.days, 14);
  assert.equal(nextMilestone(400 * DAY_MS), null);
});

test('unlockedMilestones lists every milestone the best streak reached', () => {
  assert.deepEqual(unlockedMilestones(0), []);
  assert.deepEqual(unlockedMilestones(8 * DAY_MS), [1, 3, 7]);
});

test('triggerCounts counts a relapse logged from the journal only once', () => {
  const counts = triggerCounts({
    urges: [
      { id: 'a', date: '', intensity: 3, triggers: ['stress', 'night'], note: '', outcome: 'relapsed' },
      { id: 'b', date: '', intensity: 2, triggers: ['stress'], note: '', outcome: 'resisted' },
    ],
    relapses: [
      { id: 'a', date: '', streakMs: 0, triggers: ['stress', 'night'], note: '' },
      { id: 'c', date: '', streakMs: 0, triggers: ['boredom'], note: '' },
    ],
  });
  assert.deepEqual(counts, [
    ['stress', 2],
    ['night', 1],
    ['boredom', 1],
  ]);
});

test('successRate is null without data, otherwise the share resisted', () => {
  assert.equal(successRate([]), null);
  assert.equal(
    successRate([
      { id: 'a', date: '', intensity: 1, triggers: [], note: '', outcome: 'resisted' },
      { id: 'b', date: '', intensity: 1, triggers: [], note: '', outcome: 'relapsed' },
    ]),
    0.5,
  );
});

test('hourBucket groups local hours', () => {
  const at = (h: number) => new Date(2026, 0, 1, h);
  assert.equal(hourBucket(at(3)), 'lateNight');
  assert.equal(hourBucket(at(9)), 'morning');
  assert.equal(hourBucket(at(15)), 'afternoon');
  assert.equal(hourBucket(at(22)), 'evening');
});
