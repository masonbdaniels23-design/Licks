// Bot v1's senses and aim (src/bots/): it sees only what a player could, acts after its reaction time, turns no faster than its
// hand, and its tiers land different shares of the same rounds a player fires. On House 1's west sidewalk (x -13.5: an open 8 m
// lane from z -22 to -30) and through its walls.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadHouse1Node } from '../../src/world/house1Node.js';
import { createSim } from '../../src/core/sim.js';
import { createBot, createBotRunner } from '../../src/bots/bot.js';
import { sees, hears } from '../../src/bots/senses.js';
import { TIERS } from '../../src/bots/tuning.js';
import { HP } from '../../src/weapons/tuning.js';

const world = loadHouse1Node();
const DT = 1 / 60;

// a bot on the sidewalk, a dummy `dist` m down the lane (standing, facing it), the bot facing `yaw` (0: down the lane)
function range({ tier = 'CREW', seed = 1, dist = 8, yaw = 0, gun = 'c9' } = {}) {
  const sim = createSim(world);
  const me = sim.addPlayer({ id: 'bot', x: -13.5, y: 0.02, z: -22, yaw, guns: [gun] });
  const d = sim.addDummy({ id: 'd', x: -13.5, y: 0.02, z: -22 - dist, yaw: Math.PI, crouch: 0 });
  const bot = createBot({ id: 'bot', tier, seed, dummies: true });
  return { sim, me, d, bot, run: createBotRunner(sim, [bot]) };
}
const shotsBy = (sim, id) => sim.events.filter(e => e.type === 'shot' && e.by === id);

test('it sees a man in the open in front of it, not behind a wall, not behind its back (unless he is close)', () => {
  const { sim, me, d } = range();
  assert.ok(sees(world, me, d).includes('head'), 'down the lane');
  me.yaw = Math.PI; assert.equal(sees(world, me, d).length, 0, 'not behind its back at 8 m');
  d.z = me.z - 1.2; assert.ok(sees(world, me, d).length, 'but close behind, yes');
  // one inside the living room, one outside its west wall's plain siding: the wall hides them from each other
  const inside = sim.addPlayer({ id: 'in', x: -6.0, y: 0.5, z: -14.5, yaw: Math.PI / 2 });
  const outside = { id: 'out', x: -11.0, y: 0.02, z: -14.5, yaw: -Math.PI / 2, pitch: 0, crouch: 0, gun: { current: 'c9', hip: 1, sights: 0 } };
  assert.equal(sees(world, inside, outside).length, 0, 'through the wall: nothing');
});

test('it hears a kicked door far off and a running man close, each a little off; not a crouched one', () => {
  const { me, bot } = range();
  const kick = { type: 'kick', x: 1.27, y: 1.5, z: -10, radius: 40, by: 'x' };
  const heard = hears(me, [kick], [], bot.rng);
  assert.equal(heard.length, 1);
  assert.ok(Math.hypot(heard[0].x - kick.x, heard[0].z - kick.z) <= 4.01, 'within its error');
  const runner = { x: me.x + 6, z: me.z, y: 0, speed: 5, running: true, crouch: 0 };
  assert.equal(hears(me, [], [runner], bot.rng).length, 1, 'a runner 6 m off');
  assert.equal(hears(me, [], [{ ...runner, running: false, speed: 1.2, crouch: 1 }], bot.rng).length, 0, 'a crouched walker: silent');
});

test('it acts only after its reaction time: no shot before it has seen the man that long', () => {
  for (const tier of Object.keys(TIERS)) {
    const { sim, run, bot } = range({ tier, yaw: 0.5 });   // the man just inside its view, off to one side
    let first = null;
    for (let i = 0; i < 240 && first == null; i++) { run.step(DT); if (shotsBy(sim, 'bot').length) first = sim.time; }
    assert.ok(first != null, `${tier}: it fires`);
    const react = bot.mem.get('d').react;
    assert.ok(react >= 0.18 - 1e-9, `${tier}: never faster than 180 ms (${react.toFixed(3)})`);
    assert.ok(first >= react, `${tier}: first shot at ${first.toFixed(2)} s, this sighting's reaction ${react.toFixed(2)} s`);
  }
});

test('its look never turns faster than its hand, even onto a man 80 degrees off', () => {
  for (const tier of Object.keys(TIERS)) {
    const { run, bot } = range({ tier, yaw: -0.75, dist: 1.4 });   // close, so it notices him off to the side
    for (let i = 0; i < 180; i++) run.step(DT);
    assert.ok(bot.maxTurn > 0, `${tier}: it turned`);
    assert.ok(bot.maxTurn <= bot.T.turn * Math.PI / 180 + 1e-6, `${tier}: ${(bot.maxTurn * 180 / Math.PI).toFixed(0)} deg/s <= ${bot.T.turn.toFixed(0)}`);
  }
});

// the share of its rounds that land on a standing man 8 m off, over `n` seeds of `secs` s each (the C9 or the Draco)
function landed(tier, gun, n = 10, secs = 4) {
  let shots = 0, hits = 0, heads = 0;
  for (let seed = 1; seed <= n; seed++) {
    const { sim, run, d } = range({ tier, seed, gun });
    d.hp = 1e9;   // he stays up: we count, not kill
    for (let i = 0; i < secs * 60; i++) run.step(DT);
    for (const s of shotsBy(sim, 'bot')) { shots++; if (s.hits.length) { hits++; if (s.hits[0].zone === 'head') heads++; } }
  }
  return { shots, rate: hits / shots, head: heads / Math.max(1, hits) };
}

test('the tiers: the same rounds, more of them land the better the bot (C9 and Draco, 8 m)', () => {
  for (const gun of ['c9', 'draco']) {
    const r = Object.fromEntries(Object.keys(TIERS).map(t => [t, landed(t, gun)]));
    const line = Object.entries(r).map(([t, v]) => `${t} ${(v.rate * 100).toFixed(0)}% of ${v.shots} (head ${(v.head * 100).toFixed(0)}%)`).join(', ');
    console.log(`# ${gun} at 8 m: ${line}`);
    assert.ok(r.LOOKOUT.rate < r.CREW.rate && r.CREW.rate < r.OG.rate, `${gun}: LOOKOUT < CREW < OG (${line})`);
    assert.ok(r.OG.rate < 0.85, `${gun}: even OG misses plenty (${line})`);
    assert.ok(r.LOOKOUT.rate > 0.03, `${gun}: LOOKOUT lands some (${line})`);
  }
});

// the same, the man strafing side to side across the lane (2.4 m/s, turning back every 0.6-1.0 s)
function landedStrafer(tier, n = 10, secs = 4) {
  let shots = 0, hits = 0;
  for (let seed = 1; seed <= n; seed++) {
    const { sim, run, d } = range({ tier, seed });
    d.hp = 1e9;
    let dir = 1, flip = 0.8;
    for (let i = 0; i < secs * 60; i++) {
      d.x += dir * 2.4 * DT; if ((flip -= DT) <= 0 || Math.abs(d.x + 13.5) > 1.2) { dir = -dir; flip = 0.6 + ((i * 37 + seed * 11) % 40) / 100; }
      run.step(DT);
    }
    for (const s of shotsBy(sim, 'bot')) { shots++; if (s.hits.length) hits++; }
  }
  return hits / shots;
}

test('a strafing man is harder to hit than a standing one, for every tier, and the tiers keep their order', () => {
  const r = Object.fromEntries(Object.keys(TIERS).map(t => [t, { stand: landed(t, 'c9').rate, strafe: landedStrafer(t) }]));
  const line = Object.entries(r).map(([t, v]) => `${t} ${(v.stand * 100).toFixed(0)}% standing, ${(v.strafe * 100).toFixed(0)}% strafing`).join('; ');
  console.log(`# c9 at 8 m: ${line}`);
  for (const [t, v] of Object.entries(r)) assert.ok(v.strafe < v.stand, `${t}: ${line}`);
  assert.ok(r.LOOKOUT.strafe < r.OG.strafe, line);
});

test('a bot round does what a player round does: the same damage table', () => {
  const { sim, run, d } = range({ tier: 'OG' });
  for (let i = 0; i < 600 && d.hits === 0; i++) run.step(DT);
  const hit = shotsBy(sim, 'bot').flatMap(s => s.hits)[0];
  assert.ok(hit, 'it hit him');
  assert.equal(d.hp, HP - hit.damage);
});

test('seeded: the same seed plays the same fight', () => {
  const a = range({ seed: 7 }), b = range({ seed: 7 });
  for (let i = 0; i < 120; i++) { a.run.step(DT); b.run.step(DT); }
  assert.deepEqual(shotsBy(a.sim, 'bot').map(s => s.dir), shotsBy(b.sim, 'bot').map(s => s.dir));
});

// a bot and a player down the lane: the player stands (no command), the bot shoots him
function duel({ tier = 'OG', seed = 3, dist = 8 } = {}) {
  const sim = createSim(world);
  sim.addPlayer({ id: 'bot', x: -13.5, y: 0.02, z: -22, yaw: 0, guns: ['c9'] });
  const you = sim.addPlayer({ id: 'you', x: -13.5, y: 0.02, z: -22 - dist, yaw: Math.PI, guns: ['c9'] });
  const bot = createBot({ id: 'bot', tier, seed });
  return { sim, you, bot, run: createBotRunner(sim, [bot]) };
}

test('a bot\'s rounds hurt a player by the same table as a dummy\'s, and drop him at 0 HP', () => {
  const { sim, you, run } = duel();
  for (let i = 0; i < 1200 && you.alive; i++) run.step(DT);
  const hits = sim.events.filter(e => e.type === 'player-hit' && e.id === 'you');
  assert.ok(hits.length, 'he was hit');
  assert.equal(you.alive, false, 'and dropped');
  assert.ok(Math.abs(hits.reduce((a, h) => a + h.damage, 0) - HP) < 60, 'HP spent in the hits');
  assert.equal(sim.events.filter(e => e.type === 'player-down' && e.id === 'you').length, 1);
  for (const h of hits) assert.equal(h.by, 'bot');
});

test('a downed player lies still and fires nothing; a respawn puts him back up full', () => {
  const { sim, you, run } = duel();
  for (let i = 0; i < 1200 && you.alive; i++) run.step(DT);
  const at = { x: you.x, z: you.z }, shots = sim.shots;
  sim.command('you', { ...sim.commands.get('you'), f: 1, fire: true });
  for (let i = 0; i < 60; i++) run.step(DT);
  assert.ok(Math.hypot(you.x - at.x, you.z - at.z) < 0.01, 'he does not move');
  assert.ok(!sim.events.slice(-200).some(e => e.type === 'shot' && e.by === 'you'), 'nor shoot');
  sim.respawn(you, { x: -13.5, y: 0.02, z: -30, yaw: Math.PI });
  assert.ok(you.alive && you.hp === HP);
});

test('a player\'s rounds drop a bot; a downed bot stops shooting', () => {
  const { sim, you, run } = duel({ tier: 'LOOKOUT' });
  const me = sim.player('bot');
  // the player aims at the bot's chest and holds the trigger (a scripted hand: straight down the lane)
  for (let i = 0; i < 900 && me.alive; i++) {
    sim.command('you', { ...sim.commands.get('you'), yaw: Math.PI, pitch: -0.02, ads: true, fire: i % 12 < 2 });
    run.step(DT);
  }
  assert.equal(me.alive, false, 'the bot is down');
  const n = sim.events.filter(e => e.type === 'shot' && e.by === 'bot').length;
  for (let i = 0; i < 120; i++) run.step(DT);
  assert.equal(sim.events.filter(e => e.type === 'shot' && e.by === 'bot').length, n, 'no shot from a downed bot');
});

test('bots never shoot their own team: three bots and a player, only the player is hit', () => {
  const sim = createSim(world);
  sim.addPlayer({ id: 'you', x: 1.0, y: 0.5, z: -17.2, yaw: 0 });
  const spots = [['a', 4.65, 1.8, -12.5, Math.PI, 'LOOKOUT'], ['b', 1.0, 0.5, -21.6, Math.PI, 'CREW'], ['c', -3.75, 0.53, -14.18, -Math.PI / 2, 'OG']];
  const bots = spots.map(([id, x, y, z, yaw, tier], k) => { sim.addPlayer({ id, x, y, z, yaw }); return createBot({ id, tier, seed: k + 1 }); });
  const run = createBotRunner(sim, bots);
  for (let i = 0; i < 600; i++) run.step(DT);
  const hit = sim.events.filter(e => e.type === 'player-hit');
  assert.ok(hit.length, 'someone was hit');
  assert.deepEqual([...new Set(hit.map(e => e.id))], ['you'], 'only the player');
});
