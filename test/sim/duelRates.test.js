// Step 5: a bot's hit rate at each difficulty in a sane range and in order, in duels against a regular bot; its thinking well
// under a millisecond a step. BOTS_LONG=1: more duels.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { world, nav, posts, LONG, DT, botDuel } from './duelKit.js';
import { LEVELS } from '../../src/bots/tuning.js';

test('hit rates: each difficulty in a sane range against a regular bot, in order; its thinking well under 1 ms a step', () => {
  const rate = {}, ms = [];
  for (const lv of LEVELS) {
    let s = 0, h = 0;
    for (const seed of LONG ? [11, 12, 13, 14] : [11, 12]) {
      const r = botDuel([lv, 'regular'], seed, LONG ? 10 : 6);
      s += r.shots.a; h += r.hits.a; ms.push(...r.ms);
    }
    rate[lv] = h / s;
  }
  const mean = ms.reduce((a, b) => a + b, 0) / ms.length, sorted = ms.sort((a, b) => a - b), p99 = sorted[Math.floor(ms.length * 0.99)];
  console.log(`# share of rounds that land in a duel against a regular bot: ${LEVELS.map(l => `${l} ${(rate[l] * 100).toFixed(0)}%`).join(', ')}`);
  console.log(`# a bot's think: mean ${(mean * 1000).toFixed(0)} us, p99 ${(p99 * 1000).toFixed(0)} us, most ${sorted.at(-1).toFixed(2)} ms (${ms.length} thinks)`);
  assert.ok(rate.easy > 0.05 && rate.easy < 0.4, `easy ${rate.easy}`);
  assert.ok(rate.regular > 0.1 && rate.regular < 0.5, `regular ${rate.regular}`);
  assert.ok(rate.hard > 0.15 && rate.hard < 0.6, `hard ${rate.hard}`);
  assert.ok(rate.easy < rate.hard, 'easy lands fewer than hard');
  assert.ok(mean < 0.25 && p99 < 1, 'well under a millisecond');
});
