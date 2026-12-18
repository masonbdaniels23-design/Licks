// Step 5: a bot finds a man hidden in each room (crouched, still, silent), the outside doors shut as the rules have them (it opens
// them). BOTS_LONG=1 every room, three seeds, and step 5's bot beside it (doors open: it can't open one); the checks one room a floor.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { world, nav, posts, graph, LONG, DT } from './duelKit.js';
import { createSim } from '../../src/core/sim.js';
import { createBot, createBotRunner } from '../../src/bots/bot.js';
import { ROOMS, roomAt } from '../../src/bots/rooms.js';
import { sees } from '../../src/bots/senses.js';
import { openDoor } from '../../src/core/duel.js';
import * as STEP5 from './baseline/botStep5.js';

const LIMIT = 180;   // s

// a man's hiding spot in a room: the walk map's spot in it farthest from its post, on its own floor, that a man standing on one
// of the room's own spots could see (crouched, any way he faces): hidden from the doorway, not hidden from the room
const spots = new Map();
function hidingSpot(r) {
  if (!spots.has(r.name)) spots.set(r.name, findSpot(r));
  return spots.get(r.name);
}
function findSpot(r) {
  const post = posts.find(p => p.room === r.name), R = graph.rooms.find(x => x.name === r.name), seers = [post.id, ...R.spots].map(s => nav.pos(s));
  const cands = nav.around(post.at.x, post.at.y, post.at.z, 12).map(s => nav.pos(s))
    .filter(p => roomAt(p.x, p.y, p.z) === r && Math.abs(p.y - r.floor) < 0.3)
    .filter(p => { const w = nav.path(post.at, p); let d = 0; if (w) for (let i = 1; i < w.length; i++) d += Math.hypot(w[i].x - w[i - 1].x, w[i].z - w[i - 1].z); return w && d < 1.5 * Math.hypot(p.x - post.at.x, p.z - post.at.z) + 1; })   // inside it, not round the outside
    .sort((a, b) => Math.hypot(b.x - post.at.x, b.z - post.at.z) - Math.hypot(a.x - post.at.x, a.z - post.at.z));
  for (const p of cands) {
    const man = { ...p, yaw: 0, pitch: 0, crouch: 1, gun: { current: 'c9', hip: 1, sights: 0, reload: null } };
    if (seers.some(q => [0, 1.6, 3.1, -1.6].some(yaw => sees(world, { ...q, yaw, pitch: 0, crouch: 0 }, man).length))) return p;
  }
  return post.at;
}
// how long a bot (`brain` 'smart' or 'step5') takes to notice him, or null in LIMIT s
export function findTime(r, { brain = 'smart', doors = 'shut', seed = 4, level = 'regular' } = {}) {
  world.doors.reset(); if (doors === 'open') for (const d of world.doors.list) openDoor(world.doors, d);
  const hide = hidingSpot(r), sim = createSim(world);
  const start = r.box[0][0] + r.box[1][0] > 0 ? { x: -5.5, y: 0.5, z: -23 } : { x: 8.5, y: 0.1, z: -12.5 };   // the far end
  sim.addPlayer({ id: 'bot', ...start, team: 'b' });
  sim.addPlayer({ id: 'man', ...hide, team: 'm' });
  sim.command('man', { f: 0, s: 0, yaw: 0, pitch: 0, sprint: false, crouch: true, use: false, kick: false, fire: false, ads: false, reload: false, slot: 0 });
  const bot = brain === 'step5' ? Object.assign(STEP5.createBot({ id: 'bot', level, seed, nav, posts }), { think: STEP5.thinkBot })
    : createBot({ id: 'bot', level, seed, nav, posts, graph });
  const run = createBotRunner(sim, [bot]);
  for (let i = 0; i < 60 * LIMIT; i++) { run.step(DT); sim.events.length = 0; if (bot.mem.get('man')?.noticed) return sim.time; }
  return null;
}
const summary = ts => { const s = ts.map(t => t ?? LIMIT).sort((a, b) => a - b); return `found ${ts.filter(t => t != null).length}/${ts.length}, median ${s[s.length >> 1].toFixed(0)} s, mean ${(s.reduce((a, b) => a + b, 0) / s.length).toFixed(0)} s`; };

test('a bot finds a man hidden in each room (crouched, still, silent), the doors shut', () => {
  const rooms = LONG ? ROOMS : ROOMS.filter(r => ['KITCHEN', 'GALLERY'].includes(r.name));   // (the checks: a smoke, one a floor)
  const seeds = LONG ? [4, 5, 6] : [4];
  const smart = [], step5 = [], lines = [];
  for (const seed of seeds) for (const r of rooms) {
    const t = findTime(r, { seed });
    smart.push(t); lines.push(`${r.name} ${t == null ? '-' : t.toFixed(0)}`);
    if (LONG) step5.push(findTime(r, { brain: 'step5', doors: 'open', seed }));
  }
  console.log(`# smart, doors shut: ${summary(smart)} (${lines.join(', ')})`);
  if (LONG) console.log(`# step 5's bot, doors open: ${summary(step5)}`);
  assert.ok(smart.filter(t => t != null).length >= smart.length * (LONG ? 0.9 : 1), `found (${summary(smart)})`);
});
