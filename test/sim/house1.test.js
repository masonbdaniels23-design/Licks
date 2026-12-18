// House 1 played headless: the real exported colliders and doors, players driven by commands.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadHouse1Node } from '../../src/world/house1Node.js';
import { createSim } from '../../src/core/sim.js';
import { COVERS } from '../../src/world/cover.js';
import { ACTS } from '../../src/body/acts.js';
import { DOOR } from '../../src/world/doors.js';

const world = loadHouse1Node();
const sim = createSim(world);

// drive a player for `s` seconds with a command; `toward` [x, z] steers the look there each step
function drive(p, s, cmd = {}, toward = null) {
  for (let i = 0; i < Math.round(s * 60); i++) {
    const yaw = toward ? Math.atan2(-(toward[0] - p.x), -(toward[1] - p.z)) : p.yaw;
    sim.command(p.id, { f: 0, s: 0, yaw, pitch: 0, sprint: false, crouch: false, use: false, kick: false, ...cmd, ...(toward ? { yaw } : {}) });
    sim.step(1 / 60);
  }
}
let n = 0;
const spawn = (x, y, z, yaw = 0) => sim.addPlayer({ id: `p${n++}`, x, y, z, yaw });
const drain = () => sim.events.splice(0);

test('every collider carries a cover material', () => {
  for (const b of world.colliders.boxes) assert.ok(COVERS.includes(b.cover), `${b.item}: ${b.cover}`);
  const seen = new Set(world.colliders.boxes.map(b => b.cover));
  for (const c of ['SOLID', 'WALL', 'WOOD', 'SOFT', 'GLASS']) assert.ok(seen.has(c), `some ${c}`);
});

test('the four outside doors start shut', () => {
  assert.deepEqual(world.doors.list.map(d => d.id).sort(), ['back-door', 'front-door', 'garage-side', 'rollup']);
  for (const d of world.doors.list) assert.equal(d.state, 'shut');
});

test('a shut front door blocks; F kicks: the door flies open, loudly, when the foot lands, and you walk in', () => {
  sim.resetRound(); drain();
  const p = spawn(1.27, 0, -5);
  drive(p, 4, { f: 1 }, [1.27, -20]);
  assert.ok(p.z > -10, `stopped at the door (z ${p.z.toFixed(2)})`);
  assert.equal(p.prompt?.door, 'front-door');
  drive(p, 1 / 60, { kick: true });
  const door = world.doors.byId('front-door');
  assert.equal(p.act?.name, 'kick', 'the body kicks');
  assert.equal(drain().find(e => e.type === 'kick-start')?.by, p.id);
  drive(p, ACTS.kick.contact - 0.05, { kick: true });
  assert.equal(door.state, 'shut', 'still shut until the foot lands');
  drive(p, 0.1 + DOOR.kick);
  assert.equal(door.state, 'open');
  const ev = drain().find(e => e.door === 'front-door' && e.type !== 'kick-start');
  assert.equal(ev.type, 'kick');
  assert.ok(ev.radius >= 30, 'a kick is heard across the house');
  drive(p, 3, { f: 1 }, [1.27, -16]);
  assert.ok(p.z < -12, `inside (z ${p.z.toFixed(2)})`);
});

test('holding use about half a second opens a door slowly, with a creak heard only nearby', () => {
  sim.resetRound(); drain();
  const p = spawn(-6.27, 0.5, -26.0, Math.PI);   // on the deck, facing the back door
  drive(p, 0.3);
  assert.equal(p.prompt?.door, 'back-door');
  const door = world.doors.byId('back-door');
  drive(p, 0.3, { use: true });
  assert.equal(door.state, 'shut', 'not yet at 0.3 s');
  drive(p, 0.25, { use: true });
  assert.equal(door.state, 'opening');
  assert.ok(door.t < 0.5, 'slowly');
  const ev = drain().find(e => e.door === 'back-door');
  assert.equal(ev.type, 'creak');
  assert.ok(ev.radius <= 6, 'a creak carries a few metres');
  drive(p, DOOR.slow);
  assert.equal(door.state, 'open');
  drive(p, 1, { use: true, kick: true });
  assert.equal(door.state, 'open', 'nobody closes it');
  sim.resetRound();
  assert.equal(door.state, 'shut', 'shut again at the next round');
});

test('a tap of use is not an open', () => {
  sim.resetRound(); drain();
  const p = spawn(10.9, 0, -11.27, Math.PI / 2);   // outside the garage's side door, facing it
  drive(p, 0.2);
  assert.equal(p.prompt?.door, 'garage-side');
  drive(p, 0.15, { use: true }); drive(p, 1);
  assert.equal(world.doors.byId('garage-side').state, 'shut');
});

test('the roll-up rises slowly and loudly and can not be kicked', () => {
  sim.resetRound(); drain();
  const p = spawn(9.0, 0, -9.1);   // beside the pickup parked on the drive
  drive(p, 0.2, { pitch: -0.1 });
  assert.equal(p.prompt?.door, 'rollup');
  const door = world.doors.byId('rollup');
  drive(p, 1 / 60, { kick: true }); drive(p, ACTS.kick.contact + 0.05);
  assert.equal(door.state, 'shut');
  assert.equal(drain().find(e => e.door === 'rollup' && e.type !== 'kick-start')?.type, 'thud');
  drive(p, ACTS.kick.duration);   // the kick over
  drive(p, DOOR.hold + 0.05, { use: true });
  assert.equal(door.state, 'opening');
  const ev = drain().find(e => e.door === 'rollup');
  assert.equal(ev.type, 'rollup'); assert.ok(ev.radius >= 20);
  drive(p, 1);
  assert.notEqual(door.state, 'open', 'still rising after a second');
  drive(p, DOOR.rollup);
  assert.equal(door.state, 'open');
  drive(p, 3, { f: 1 }, [9.0, -14]);
  assert.ok(p.z < -11, `under it into the garage (z ${p.z.toFixed(2)})`);
});

test('the staircase climbs to the upper floor, from the hall round the rail\'s end', () => {
  // the foot (x 3.5..5, z -11) is reached between the front wall (z -10) and the stair rail's end (z -10.79): 0.79 m for a body 0.6 across
  const p = spawn(2.0, 0.6, -10.45);
  drive(p, 1.2, { f: 1 }, [4.3, -10.45]);
  assert.ok(p.x > 4.0, `round the rail's end to the foot (x ${p.x.toFixed(2)})`);
  drive(p, 4, { f: 1 }, [4.25, -15.5]);
  assert.ok(Math.abs(p.y - 3.5) < 0.1, `upstairs (y ${p.y.toFixed(2)})`);
});

test('inside door frames are empty: every inside doorway has a gap a body passes', () => {
  const H = world.header;
  const frames = H.items.map((it, i) => it && /InteriorWall_Door|InternalWall_Garage_Door/.test(it.name) ? i : -1).filter(i => i >= 0);
  assert.ok(frames.length >= 5);
  for (const i of frames) {
    const [x0, y0, z0, x1, , z1] = H.items[i].box, alongX = x1 - x0 > z1 - z0;
    let run = 0, best = 0;
    for (let s = 0; s <= 50; s++) {
      const a = (alongX ? x0 : z0) + (s / 50) * (alongX ? x1 - x0 : z1 - z0);
      const mid = alongX ? (z0 + z1) / 2 : (x0 + x1) / 2;
      const [ox, oz, dx, dz] = alongX ? [a, mid - 1, 0, 1] : [mid - 1, a, 1, 0];
      const hit = world.colliders.raycast(ox, y0 + 1.6, oz, dx, 0, dz, 2, b => b.item === i);
      run = hit ? 0 : run + (alongX ? x1 - x0 : z1 - z0) / 50; best = Math.max(best, run);
    }
    assert.ok(best >= 0.7, `${H.items[i].name} #${i}: widest gap ${best.toFixed(2)} m`);
  }
});

test('the lot is walled off', () => {
  const p = spawn(0, 0, -2);
  drive(p, 4, { f: 1 }, [0, 10]);
  assert.ok(p.z < 0, `held inside the lot (z ${p.z.toFixed(2)})`);
});

test('the spawn stands clear, and a push out of a wall never adds speed', () => {
  const p = spawn(1.25, 0, -3.0, 0);   // src/main.js SPAWN
  drive(p, 1 / 60);
  assert.ok(Math.hypot(p.x - 1.25, p.z + 3.0) < 0.01, 'nothing to push the spawn out of');
  const q = spawn(0.97, 0, -1.98);         // inside the framed tree on the sidewalk strip
  drive(q, 1 / 60);
  assert.ok(q.speed < 0.5, `pushed out, not flung (${q.speed.toFixed(2)} m/s)`);
});
