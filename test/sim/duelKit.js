// Step 5's headless duel, shared by the duel tests (duel, duelFind, duelRates): House 1 with its doors open, the bots' walk map
// and rooms, and a duel between two bots with what the tests look at. BOTS_LONG=1: the long runs.
import { loadHouse1Node } from '../../src/world/house1Node.js';
import { buildNavMap } from '../../src/bots/navmap.js';
import { buildPosts } from '../../src/bots/rooms.js';
import { createSim } from '../../src/core/sim.js';
import { createBot, createBotRunner } from '../../src/bots/bot.js';
import { createDuel, openDoor } from '../../src/core/duel.js';
import { clearLine, partPoints, eyeOf } from '../../src/bots/senses.js';
import { stopsRound } from '../../src/world/cover.js';

export const LONG = !!process.env.BOTS_LONG;
export const DT = 1 / 60;
export const world = loadHouse1Node();
for (const d of world.doors.list) openDoor(world.doors, d);
export const nav = buildNavMap(world.colliders), posts = buildPosts(nav, world);
export const floorOf = at => world.colliders.floorAt(at.x, at.z, 0.2, at.y + 0.5);

// a duel between two bots: rounds of it, with what the tests look at
export function botDuel(levels, seed, rounds) {
  const sim = createSim(world);
  const ids = ['a', 'b'];
  ids.forEach(id => sim.addPlayer({ id, team: id, infiniteSpare: false }));
  const bots = ids.map((id, k) => createBot({ id, level: levels[k], seed: seed * 7 + k, nav, posts }));
  const run = createBotRunner(sim, bots);
  const duel = createDuel(sim, ids, { seed, floorOf });
  duel.start();
  const out = { duel, bots, shots: { a: 0, b: 0 }, hits: { a: 0, b: 0 }, through: [], blind: 0, ms: [], sim };
  while (duel.rounds.length < rounds && sim.time < rounds * 200) {
    run.step(DT); duel.step(DT);
    for (const b of bots) out.ms.push(b.thinkMs);
    for (const e of sim.events) {
      if (e.type !== 'shot') continue;
      out.shots[e.by]++; if (e.hits.length) out.hits[e.by]++;
      // nothing that stops a round was passed, and nothing that stops one lies between the muzzle and a hit
      if (e.surfaces.some(s => s.passed && stopsRound(s.material))) out.through.push(e);
      for (const h of e.hits) if (world.castRound(e.from, e.dir, h.point ? Math.hypot(h.point.x - e.from.x, h.point.y - e.from.y, h.point.z - e.from.z) - 0.02 : 0).some(s => stopsRound(s.material))) out.through.push(e);
      // it fired at a man it could see: some part of its enemy in a clear line from its eye
      const me = sim.player(e.by), foe = sim.player(e.by === 'a' ? 'b' : 'a');
      if (foe.alive && !Object.values(partPoints(foe)).some(p => clearLine(world, eyeOf(me), p))) out.blind++;
    }
    sim.events.length = 0;
  }
  return out;
}

