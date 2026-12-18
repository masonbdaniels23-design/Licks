// THE LICK's headless kit, shared by its tests (lick.test.js, lickBots.test.js) and tools/lick/: the map with the vans in it,
// the walk map (built through the open doors; each round starts them shut), the rooms, the room graph and THE LICK's map.
import { loadMapNode } from '../../src/world/mapNode.js';
import { buildNavMap } from '../../src/bots/navmap.js';
import { buildPosts, buildRoomGraph } from '../../src/bots/rooms.js';
import { openDoor } from '../../src/core/duel.js';
import { vanPieces, buildLickMap, vansFor } from '../../src/lick/world.js';
import { createSim } from '../../src/core/sim.js';
import { createLick } from '../../src/lick/game.js';

export const DT = 1 / 60;
export const LONG = !!process.env.BOTS_LONG;
// MAP=<name> plays it on another map (tools/lick/balance.mjs passes it on); House 1 by default. Each mode's world (its vans: the
// map's, moved by its vansByMode: src/lick/tuning.js vansFor), walk map and LICK map, built once when first asked for
export const MAP = process.env.MAP || 'house1';
// LICK_VANS=<id>,<id> plays those two of the map's van spots (else its lickVans, else its first two); each mode's world (those
// vans moved by the map's vansByMode: src/lick/world.js vansFor), walk map and LICK map, built once when first asked for
const PICK = process.env.LICK_VANS ? process.env.LICK_VANS.split(',') : undefined;
const kits = new Map();
export function kitFor(mode) {
  if (kits.has(mode)) return kits.get(mode);
  const world = loadMapNode(MAP, () => vanPieces(vansFor(mode, PICK)));
  for (const d of world.doors.list) openDoor(world.doors, d);
  const nav = buildNavMap(world.colliders), posts = buildPosts(nav, world), graph = buildRoomGraph(nav, posts);
  const map = buildLickMap(nav, graph, world, vansFor(mode, PICK));
  world.doors.reset();
  const kit = { world, nav, posts, graph, map };
  kits.set(mode, kit);
  return kit;
}
// (1v1's, for the tests that take one)
export const { world, nav, posts, graph, map } = kitFor('1v1');

// a LICK game of players with these ids ([[crew 0], [crew 1]]), not started (2v2's House 1 when the crews are of two)
export function lickGame(crews = [['a'], ['b']], seed = 1, rules = {}, tier = null) {
  const K = kitFor(crews[0].length > 1 ? '2v2' : '1v1');
  const sim = createSim(K.world);
  for (const ids of crews) for (const id of ids) sim.addPlayer({ id, infiniteSpare: false });
  const L = createLick(sim, K.map, K.nav, { crews, seed, rules, tier });
  return { sim, L, K };
}
// a command for a player: standing, looking yaw / pitch, holding `keys`
export const cmdOf = (yaw = 0, pitch = 0, keys = {}) => ({ f: 0, s: 0, yaw, pitch, sprint: false, crouch: false, use: false, kick: false, fire: false, ads: false, reload: false, slot: 0, throw: false, ...keys });

// a match of bots: crews of ids, each bot its level and strategy; runs until the match ends (or `rounds` rounds, or `limit` s)
import { createBot, createBotRunner } from '../../src/bots/bot.js';
import { lickBrain } from '../../src/lick/bots.js';
export function lickMatch({ crews = [['a'], ['b']], levels = {}, strategies = {}, seed = 1, rounds = Infinity, limit = 1500, rules = {}, tier = null } = {}) {
  const { sim, L, K } = lickGame(crews, seed, rules, tier);
  const bots = crews.flat().map((id, k) => {
    const b = createBot({ id, level: levels[id] || 'regular', seed: seed * 31 + k, nav: K.nav, posts: K.posts, graph: K.graph });
    lickBrain(b, L, K.nav, { strategy: strategies[id] || 'mixed', world: sim.world });
    return b;
  });
  const run = createBotRunner(sim, bots);
  L.start();
  const ms = [], deaths = [], ev = { banks: 0, grabs: 0, blasts: 0, snaps: 0, shots: 0, through: 0, blind: 0 };
  const botOf = new Map(bots.map(b => [b.id, b]));
  while (!L.matchOver && L.rounds.length < rounds && sim.time < limit) {
    run.step(DT);
    for (const b of bots) ms.push(b.thinkMs);
    for (const e of sim.events) {
      // a bot's rounds; a man hurt by a bot that never noticed him this life (must stay 0: THROUGH fires only at its memory)
      if (e.type === 'shot' && botOf.has(e.by) && !e.pellet) ev.shots++;
      if (e.type === 'hurt' && botOf.has(e.by) && !botOf.get(e.by).mem.get(e.id)?.wasNoticed) ev.blind++;
    }
    for (const e of sim.events) { if (e.type === 'lick-bank') ev.banks++; if (e.type === 'lick-grab') ev.grabs++; if (e.type === 'lick-blast') ev.blasts++; if (e.type === 'lick-died') deaths.push(e); }
    sim.events.length = 0;
  }
  ev.through = bots.reduce((a, b) => a + b.stats.through, 0);
  return { sim, L, bots, ms, deaths, ev };
}
