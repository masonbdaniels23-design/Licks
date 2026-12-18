// Step 5, the duel against a bot, headless: the walk map reaches every room on both floors; bots fight bots for many rounds
// (every round ends, nobody sticks, no round goes through a wall, a bot fires only at a man it can see). BOTS_LONG=1: more rounds.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { world, nav, posts, graph, LONG, DT, botDuel } from './duelKit.js';
import { createSim } from '../../src/core/sim.js';
import { createBot, createBotRunner } from '../../src/bots/bot.js';
import { ROOMS } from '../../src/bots/rooms.js';

test('the walk map: both floors, the stairs, every room reached from every other', () => {
  let upper = 0; for (let k = 0; k < nav.count; k++) if (nav.Y[k] > 2.5) upper++;
  console.log(`# walk map: ${nav.count} spots (${upper} upstairs), ${nav.adj.length} links, built in ${nav.buildMs.toFixed(0)} ms`);
  assert.ok(upper > 500 && nav.count - upper > 5000, 'both floors');
  assert.equal(posts.length, ROOMS.length, 'a post in every room');
  // up the stairs from the entry (the 0.79 m foot between the front wall and the rail's end) to the gallery
  const up = nav.path({ x: 2.4, y: 0.5, z: -11.4 }, { x: 1.1, y: 3.5, z: -16.4 });
  assert.ok(up && up.at(-1).y > 3.4, 'the stairs');
  for (const a of posts) for (const b of posts) if (a !== b) assert.ok(nav.path(a.at, b.at), `${a.room} to ${b.room}`);
});

test('bot against bot: every round ends, nobody sticks, no round through a wall, it fires only at what it sees', () => {
  const t0 = performance.now();
  const runs = LONG ? [[['regular', 'regular'], 1], [['hard', 'easy'], 2], [['easy', 'regular'], 3]] : [[['regular', 'regular'], 1], [['hard', 'easy'], 2]];
  const n = LONG ? 30 : 4;
  let rounds = 0, kills = 0, shots = 0, blind = 0, stuck = 0, worstStuck = 0;
  const ms = [];
  for (const [levels, seed] of runs) {
    const r = botDuel(levels, seed, n);
    rounds += r.duel.rounds.length; kills += r.duel.rounds.filter(x => x.winner).length;
    shots += r.shots.a + r.shots.b; blind += r.blind; ms.push(...r.ms);
    for (const b of r.bots) { stuck += b.stuck.total; worstStuck = Math.max(worstStuck, b.stuck.most); }
    assert.equal(r.duel.rounds.length, n, `${levels}: ${n} rounds played (${r.duel.rounds.length} in ${r.sim.time.toFixed(0)} s)`);
    assert.equal(r.through.length, 0, `${levels}: no round through anything that stops one`);
    console.log(`# ${levels.join(' v ')}: ${r.duel.score.a}-${r.duel.score.b} (${r.duel.draws} drawn) in ${r.sim.time.toFixed(0)} s; rounds ${r.duel.rounds.map(x => x.time.toFixed(0)).join(' ')} s`);
  }
  console.log(`# ${rounds} rounds, ${kills} ended on a death, ${shots} shots, ${blind} fired with no line to the man, stuck ${stuck} times; ${((performance.now() - t0) / 1000).toFixed(1)} s`);
  assert.ok(kills >= rounds * 0.9, `rounds end on a death (${kills} of ${rounds})`);
  assert.ok(worstStuck < 4, 'no bot stuck for good');
  const mean = ms.reduce((a, b) => a + b, 0) / ms.length;
  console.log(`# a bot's think: mean ${(mean * 1000).toFixed(0)} us over ${ms.length} thinks`);
  assert.ok(mean < 0.25, 'its thinking well under a millisecond a step');
  assert.ok(blind <= shots * 0.02, `it fires at what it sees (${blind} of ${shots} without a line: the man moved behind cover that step)`);
});


test('2v2: teammates (the player objects\' team) never shoot each other; the other side gets shot', () => {
  const sim = createSim(world);
  // two red bots and two blue bots in the hall and the kitchen, in each other's view
  const at = { r1: [1.2, -14.5], r2: [1.6, -15.5], b1: [1.2, -21.0], b2: [0.4, -21.5] };
  for (const [id, [x, z]] of Object.entries(at)) sim.addPlayer({ id, team: id[0] === 'r' ? 'red' : 'blue', x, y: 0.5, z, yaw: id[0] === 'r' ? 0 : Math.PI, infiniteSpare: false });
  const bots = Object.keys(at).map((id, k) => createBot({ id, level: 'hard', seed: 50 + k, nav, posts, graph }));
  const run = createBotRunner(sim, bots);
  let friendly = 0, foe = 0;
  for (let i = 0; i < 60 * 8; i++) {
    run.step(DT);
    for (const b of bots) assert.ok(!b.target || b.target[0] !== b.id[0], `${b.id} never aims at its teammate ${b.target}`);
    for (const e of sim.events) if (e.type === 'shot') for (const h of e.hits) { if (h.target[0] === e.by[0]) friendly++; else foe++; }
    sim.events.length = 0;
  }
  assert.ok(foe > 0, `the other side gets shot (${foe} hits, ${friendly} on teammates in the crossfire)`);
});
