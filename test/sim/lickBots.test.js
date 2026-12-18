// THE LICK's bots, headless (src/lick/bots.js): they loot, bank, hunt carriers, keep out of the enemy wheelman's range, and pass
// in 2v2. BOTS_LONG=1: the balance runs (the looter beats the camper 60/40 or better, few deaths right after a respawn, the
// vans close); the full numbers come from tools/lick/balance.mjs (docs/LICKS_LICK.md).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lickMatch, LONG } from './lickKit.js';

test('bots play a round of THE LICK: they grab, bank, and stay out of the enemy wheelman\'s range', () => {
  // (two rounds: with about 2.5 bags' worth on the map a single round can end 0 - 800, so the counts are over both)
  const r = lickMatch({ seed: 3, rounds: 2 });
  const L = r.L, round = L.rounds[0];
  const byWheelman = r.deaths.filter(d => d.wheelman).length, banked = [0, 1].map(i => L.rounds.reduce((t, x) => t + x.banked[i], 0));
  console.log(`# 1v1, 2 rounds: banked ${L.rounds.map(x => x.banked.join(' - ')).join(', ')}, ${r.ev.grabs} grabs, ${r.ev.banks} banks, ${r.deaths.length} deaths (${byWheelman} to a wheelman)`);
  assert.ok(round && L.rounds.length === 2, 'the rounds end');
  assert.ok(r.ev.banks >= 4, 'they bank');
  assert.ok(banked[0] > 0 && banked[1] > 0, 'both crews score');
  assert.ok(byWheelman <= 1, 'they keep out of the wheelman\'s range');
  assert.ok(r.bots.every(b => b.stuck.total < 3), 'nobody sticks');
});

test('2v2 bots: crews share the work; passes, interceptions, a teammate never shot', () => {
  const r = lickMatch({ crews: [['a1', 'a2'], ['b1', 'b2']], seed: 4, rounds: 1 });
  const L = r.L, round = L.rounds[0];
  console.log(`# 2v2 round: banked ${round.banked.join(' - ')}, ${r.ev.banks} banks, ${L.stats.throws} throws, ${L.stats.intercepted} bags intercepted, ${r.deaths.length} deaths`);
  assert.ok(round.banked[0] > 0 && round.banked[1] > 0, 'both crews score');
  for (const d of r.deaths) if (d.by && !String(d.by).startsWith('wheelman')) assert.notEqual(L.crewOf(d.by), d.crew, 'no teammate kills');
});

test('balance (BOTS_LONG): the looter beats the camper; few deaths right after a respawn', { skip: !LONG }, () => {
  let looter = 0, camper = 0, deaths = 0, quick = 0;
  const vans = [0, 0];
  for (let k = 0; k < 8; k++) {
    const strategies = k % 2 ? { a: 'camper', b: 'looter' } : { a: 'looter', b: 'camper' };
    const r = lickMatch({ seed: 500 + k, strategies });
    const lc = k % 2 ? 1 : 0;
    for (const x of r.L.rounds) if (x.winner != null) { if (x.winner === lc) looter++; else camper++; vans[x.vans[x.winner]]++; }
    deaths += r.L.stats.deaths; quick += r.L.stats.quickDeaths;
  }
  console.log(`# looter v camper rounds ${looter}-${camper}; deaths ${deaths}, ${quick} within 5 s of a respawn; rounds won by van ${vans.join(' / ')}`);
  assert.ok(looter / (looter + camper) >= 0.6, 'the looter wins 60% or more');
  assert.ok(quick / Math.max(1, deaths) < 0.05, 'under 5% of deaths within 5 s of a respawn');
});

// THROUGH COVER (step 8): bots fire through thin cover at a man they lost behind it, a moment ago; never at one they never saw
test('bots fire through thin cover at a man they just lost there, and never hurt a man they never saw', () => {
  let through = 0, shots = 0, blind = 0;
  for (const seed of [21, 22]) {
    const { ev } = lickMatch({ seed, rounds: 2, strategies: { a: 'looter', b: 'camper' } });
    through += ev.through; shots += ev.shots; blind += ev.blind;
  }
  console.log(`# through cover: ${through} of ${shots} bot rounds; hurt by a bot that never saw them: ${blind}`);
  assert.ok(through > 0, 'some rounds through cover');
  assert.ok(through < shots * 0.1, 'a small share');
  assert.equal(blind, 0);
});
