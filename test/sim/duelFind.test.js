// Step 5: a bot finds a man hidden in each room (BOTS_LONG=1 every room; the checks a set of eight on both floors and outside).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { world, nav, posts, LONG, DT, botDuel } from './duelKit.js';
import { createSim } from '../../src/core/sim.js';
import { createBot, createBotRunner } from '../../src/bots/bot.js';
import { ROOMS, roomAt } from '../../src/bots/rooms.js';

test('a bot finds a man hidden in each room (crouched, still, silent)', () => {
  const rooms = LONG ? ROOMS : ROOMS.filter(r => ['KITCHEN', 'GARAGE', 'GALLERY', 'WEST ROOM', 'KIDS', 'BACK YARD', 'LIVING', 'BEDROOM'].includes(r.name));
  const times = [];
  for (const r of rooms) {
    // the hiding spot: the walk map's spot in the room farthest from its post
    const post = posts.find(p => p.room === r.name);
    let hide = null, hd = -1;
    for (const s of nav.around(post.at.x, post.at.y, post.at.z, 12)) { const p = nav.pos(s); const d = Math.hypot(p.x - post.at.x, p.z - post.at.z); if (roomAt(p.x, p.y, p.z) === r && d > hd) { hd = d; hide = p; } }
    const sim = createSim(world);
    const start = r.box[0][0] + r.box[1][0] > 0 ? { x: -5.5, y: 0.5, z: -23 } : { x: 8.5, y: 0.1, z: -12.5 };   // the far end
    sim.addPlayer({ id: 'bot', ...start, team: 'b' });
    sim.addPlayer({ id: 'man', ...hide, team: 'm' });
    sim.command('man', { f: 0, s: 0, yaw: 0, pitch: 0, sprint: false, crouch: true, use: false, kick: false, fire: false, ads: false, reload: false, slot: 0 });
    const bot = createBot({ id: 'bot', level: 'regular', seed: 4, nav, posts }), run = createBotRunner(sim, [bot]);
    let found = null;
    for (let i = 0; i < 60 * 150 && found == null; i++) { run.step(DT); sim.events.length = 0; if (bot.mem.get('man')?.noticed) found = sim.time; }
    times.push(`${r.name} ${found == null ? 'NOT FOUND' : found.toFixed(0) + ' s'}`);
    assert.ok(found != null, `${r.name}: found (hidden at ${hide.x.toFixed(1)}, ${hide.y.toFixed(1)}, ${hide.z.toFixed(1)})`);
  }
  console.log(`# found: ${times.join(', ')}`);
});

