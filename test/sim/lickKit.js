// THE LICK's headless kit, shared by its tests (lick.test.js, lickBots.test.js) and tools/lick/: the map with the vans in it,
// the walk map (built through the open doors; each round starts them shut), the rooms, the room graph and THE LICK's map.
import { loadMapNode } from '../../src/world/mapNode.js';
import { buildNavMap } from '../../src/bots/navmap.js';
import { buildPosts, buildRoomGraph } from '../../src/bots/rooms.js';
import { openDoor } from '../../src/core/duel.js';
import { vanPieces, buildLickMap, lickVans } from '../../src/lick/world.js';
import { createSim } from '../../src/core/sim.js';
import { createLick } from '../../src/lick/game.js';

export const DT = 1 / 60;
export const LONG = !!process.env.BOTS_LONG;
// MAP=<name> plays it on another map (tools/lick/balance.mjs passes it on); House 1 by default
export const MAP = process.env.MAP || 'house1';
// LICK_VANS=<id>,<id> plays those two of the map's van spots (else its lickVans, else its first two)
const PICK = process.env.LICK_VANS ? process.env.LICK_VANS.split(',') : undefined;
export const world = loadMapNode(MAP, () => vanPieces(lickVans(PICK)));
for (const d of world.doors.list) openDoor(world.doors, d);
export const nav = buildNavMap(world.colliders), posts = buildPosts(nav, world), graph = buildRoomGraph(nav, posts);
export const map = buildLickMap(nav, graph, world, lickVans(PICK));
world.doors.reset();

// a LICK game of players with these ids ([[crew 0], [crew 1]]), not started
export function lickGame(crews = [['a'], ['b']], seed = 1, rules = {}) {
  const sim = createSim(world);
  for (const ids of crews) for (const id of ids) sim.addPlayer({ id, infiniteSpare: false });
  const L = createLick(sim, map, nav, { crews, seed, rules });
  return { sim, L };
}
// a command for a player: standing, looking yaw / pitch, holding `keys`
export const cmdOf = (yaw = 0, pitch = 0, keys = {}) => ({ f: 0, s: 0, yaw, pitch, sprint: false, crouch: false, use: false, kick: false, fire: false, ads: false, reload: false, slot: 0, throw: false, ...keys });

// a match of bots: crews of ids, each bot its level and strategy; runs until the match ends (or `rounds` rounds, or `limit` s)
import { createBot, createBotRunner } from '../../src/bots/bot.js';
import { lickBrain } from '../../src/lick/bots.js';
export function lickMatch({ crews = [['a'], ['b']], levels = {}, strategies = {}, seed = 1, rounds = Infinity, limit = 1500, rules = {} } = {}) {
  const { sim, L } = lickGame(crews, seed, rules);
  const bots = crews.flat().map((id, k) => {
    const b = createBot({ id, level: levels[id] || 'regular', seed: seed * 31 + k, nav, posts, graph });
    lickBrain(b, L, nav, { strategy: strategies[id] || 'mixed' });
    return b;
  });
  const run = createBotRunner(sim, bots);
  L.start();
  const ms = [], deaths = [], ev = { banks: 0, grabs: 0, blasts: 0, snaps: 0 };
  while (!L.matchOver && L.rounds.length < rounds && sim.time < limit) {
    run.step(DT);
    for (const b of bots) ms.push(b.thinkMs);
    for (const e of sim.events) { if (e.type === 'lick-bank') ev.banks++; if (e.type === 'lick-grab') ev.grabs++; if (e.type === 'lick-blast') ev.blasts++; if (e.type === 'lick-died') deaths.push(e); }
    sim.events.length = 0;
  }
  return { sim, L, bots, ms, deaths, ev };
}
