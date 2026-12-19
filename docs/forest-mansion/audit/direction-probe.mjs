// Run from the Licks repo root. node <path>/direction-probe.mjs [map] [number-of-seeds] [--cars]
// Optional env: LICK_VANS=id,id (as in lickKit), MODE=2v2 TIER=heist LEVEL=regular, DETAIL=1.
// Each seed plays the first two rounds of a fresh match with a side swap. No project files change.
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { readFileSync } from 'node:fs';

const env = process.env;
const args = process.argv.slice(2).filter(a => a !== '--cars');
const map = env.MAP = args[0] || env.MAP || 'forest-mansion';
const count = Number(args[1] ?? 10);
if (!Number.isSafeInteger(count) || count < 1) throw Error('Pass a positive integer number of seeds.');
const tests = [
  ['1v1', 'broke', 'easy'], ['1v1', 'broke', 'regular'], ['1v1', 'heist', 'regular'],
  ['2v2', 'heist', 'regular'], ['2v2', 'broke', 'regular'],
].filter(([m, t, l]) => (!env.MODE || env.MODE === m) && (!env.TIER || env.TIER === t) && (!env.LEVEL || env.LEVEL === l));
if (!tests.length) throw Error('No matching configuration in the five-case sample.');
const load = path => import(pathToFileURL(resolve(path)).href);
const { lickGame, DT, cars = 0 } = process.argv.includes('--cars')
  ? await parkedKit() : await load('test/sim/lickKit.js');
const { createBot, createBotRunner } = await load('src/bots/bot.js');
const { roomAt } = await load('src/bots/rooms.js');
const { lickBrain } = await load('src/lick/bots.js');

// Same sequence as test/sim/lickKit.js, adding the parked car envelopes before navigation is built.
async function parkedKit() {
  const { parkedCars } = JSON.parse(readFileSync(resolve('assets/maps', map, 'map.json'), 'utf8'));
  if (!Array.isArray(parkedCars) || !parkedCars.length) throw Error('--cars requires parkedCars in the map manifest.');
  const { withCars } = await import('../rotation.mjs');
  const { loadMapNode } = await load('src/world/mapNode.js');
  const { buildNavMap } = await load('src/bots/navmap.js');
  const { buildPosts, buildRoomGraph } = await load('src/bots/rooms.js');
  const { openDoor } = await load('src/core/duel.js');
  const { vanPieces, vansFor, buildLickMap } = await load('src/lick/world.js');
  const { createSim } = await load('src/core/sim.js');
  const { createLick } = await load('src/lick/game.js');
  const kits = new Map(), ids = env.LICK_VANS?.split(',');
  return { DT: 1 / 60, cars: parkedCars.length, lickGame(crews, seed, rules, tier) {
    const mode = crews[0].length === 2 ? '2v2' : '1v1';
    if (!kits.has(mode)) {
      const world = loadMapNode(map, () => withCars(vanPieces(vansFor(mode, ids)), parkedCars));
      for (const d of world.doors.list) openDoor(world.doors, d);
      const nav = buildNavMap(world.colliders), posts = buildPosts(nav, world), graph = buildRoomGraph(nav, posts);
      const arena = buildLickMap(nav, graph, world, vansFor(mode, ids));
      world.doors.reset();
      kits.set(mode, { world, nav, posts, graph, arena });
    }
    const K = kits.get(mode), sim = createSim(K.world);
    for (const id of crews.flat()) sim.addPlayer({ id, infiniteSpare: false });
    return { K, sim, L: createLick(sim, K.arena, K.nav, { crews, seed, rules, tier }) };
  } };
}

function sample(mode, tier, level, seed) {
  const crews = mode === '2v2' ? [['me', 'mate'], ['bot1', 'bot2']] : [['me'], ['bot']];
  const { sim, L, K } = lickGame(crews, seed, {}, tier);
  const bots = crews.flat().map((id, i) => {
    const b = createBot({ id, level, seed: seed * 31 + i, nav: K.nav, posts: K.posts, graph: K.graph });
    lickBrain(b, L, K.nav, { strategy: 'mixed', world: sim.world });
    return b;
  });
  const runner = createBotRunner(sim, bots), rounds = [];
  L.start();
  let r;
  const rivals = (a, b) => L.players.has(a) && L.players.has(b) && L.crewOf(a) !== L.crewOf(b);
  while (L.rounds.length < 2 && sim.time < 450) {
    runner.step(DT);
    if (r?.round !== L.round) {
      r = { seed, round: L.round, vans: L.crews.map(c => L.vans[c.van].id), loads: null, grab: null,
        noticed: null, hit: null, metres: null, bank: null, throws: 0, swaps: 0 };
      rounds.push(r);
    }
    if (L.state === 'live' || L.state === 'overtime') {
      r.loads ??= sim.players.map(p => p.loadout.join('+'));
      // Bot visual recognition after its reaction delay. Excludes hearing, HUD markers and the wheelmen.
      if (r.noticed == null && bots.some(b => bots.some(q => rivals(b.id, q.id) && b.mem.get(q.id)?.noticed))) r.noticed = L.t;
    }
    for (const e of sim.events) {
      if (e.type === 'hurt' && r.hit == null && rivals(e.by, e.id)) {
        const a = sim.player(e.by), b = sim.player(e.id);
        r.hit = L.t;
        const loc = p => ({room:roomAt(p.x,p.y,p.z)?.name || 'between', xyz:[p.x,p.y,p.z].map(v=>+v.toFixed(2))});
        r.shooter = loc(a);
        r.target = loc(b);
        r.metres = Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
      }
      if (e.type === 'lick-grab' && e.value > 0) r.grab ??= L.t;
      if (e.type === 'lick-bank') r.bank ??= L.t;
      if (e.type === 'lick-onehand' && e.swapped) r.swaps++;
      if (e.type === 'lick-throw') r.throws++;
    }
    sim.events.length = 0;
  }
  if (L.rounds.length !== 2 || rounds.some(x => !x.loads)) throw Error('Incomplete sample at seed ' + seed);
  return rounds;
}

for (const [mode, tier, level] of tests) {
  const rows = [];
  for (let k = 0; k < count; k++) rows.push(...sample(mode, tier, level, 116037 + 19021 * k));
  const n = f => rows.filter(f).length;
  const buys = {};
  for (const r of rows) for (const guns of r.loads) buys[guns] = (buys[guns] || 0) + 1;
  // Bank-first includes non-damaging rounds with a bank. No-bank and simultaneous events do not count.
  console.log(JSON.stringify({ map, cars, mode, tier, level, vans: rows[0].vans, seeds: count, rounds: rows.length,
    noticedBy30: n(r => r.noticed != null && r.noticed <= 30), hitBy30: n(r => r.hit != null && r.hit <= 30),
    noHit: n(r => r.hit == null), bankBeforeHit: n(r => r.bank != null && r.bank < (r.hit ?? Infinity)),
    firstHitAtLeast15m: n(r => r.metres != null && r.metres >= 15),
    roundsWithThrow: n(r => r.throws > 0), roundsWithAutoSwap: n(r => r.swaps > 0), buys,
    ...(env.DETAIL === '1' ? { rows } : {}) }));
}
