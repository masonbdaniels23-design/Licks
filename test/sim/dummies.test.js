// The three practice dummies in House 1 (src/combat/dummy.js DUMMIES): each stands (or crouches) on the floor, clear of the
// furniture and walls; each is hittable from where you'd first see him; the counter covers the kitchen one's legs; and you can
// still walk up and down the stairs past the one crouched there.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadHouse1Node } from '../../src/world/house1Node.js';
import { createSim } from '../../src/core/sim.js';
import { fireRound } from '../../src/combat/fire.js';
import { DUMMIES, dummyFloor } from '../../src/combat/dummy.js';
import { hitCapsules } from '../../src/body/hitbox.js';

const world = loadHouse1Node();
const C = world.colliders;
const place = (sim) => DUMMIES.map(at => sim.addDummy({ ...at, y: dummyFloor(C, at) }));

test('each dummy stands on the floor (or a step), not inside furniture or a wall', () => {
  for (const at of DUMMIES) {
    const y = dummyFloor(C, at);
    assert.ok(Number.isFinite(y) && y >= 0.49, `${at.id}: a floor under him (${y})`);
    // nothing he could stand on is above his feet by more than a stair's rise, right under him
    assert.ok(C.floorAt(at.x, at.z, 0.05, y + 1.8) - y < 0.01, `${at.id}: no box over his feet`);
    // his body (above the knees: the next stair is under his crouched shins) clears every walking box by 0.25 m
    const p = { x: at.x, z: at.z };
    assert.equal(C.pushOut(p, 0.25, y + 0.45, y + (at.crouch ? 1.2 : 1.75)), 0, `${at.id}: clear of the furniture and walls`);
    // and of the drawn triangles: rounds from his chest outward travel at least 0.25 m
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4, dir = { x: Math.sin(a), y: 0, z: Math.cos(a) };
      const s = world.castRound({ x: at.x, y: y + (at.crouch ? 0.8 : 1.2), z: at.z }, dir, 2);
      assert.ok(!s.length || s[0].distance > 0.25, `${at.id}: a drawn face ${s[0]?.distance.toFixed(2)} m off at ${k * 45} deg`);
    }
  }
});

// where you'd first see each: the stairs' foot, the hall's end of the kitchen, the living room's doorway from the hall
const SPOTS = {
  stairs: { x: 4.25, z: -10.35 },
  dummy: { x: 0.5, z: -18.3 },
  living: { x: 0.6, z: -13.6 },
};
// at the middle of one of his capsules (from his state: crouched, they're lower and forward), or `h` m over his feet
const shoot = (d, from, part, h) => {
  const c = part && hitCapsules(d).find(k => k.part === part), m = c && [0, 1, 2].map(i => (c.a[i] + c.b[i]) / 2);
  const to = c ? { x: m[0], y: m[1], z: m[2] } : { x: d.x, y: d.y + h, z: d.z };
  const dx = to.x - from.x, dy = to.y - from.y, dz = to.z - from.z, l = Math.hypot(dx, dy, dz);
  return fireRound(world, [d], 'c9', from, { x: dx / l, y: dy / l, z: dz / l }).hits.find(t => t.target === d);
};

test("each dummy is hittable from where you first see him: the head in the open, the body too (the living room's is behind the tipped table)", () => {
  const sim = createSim(world), dummies = place(sim);
  for (const d of dummies) {
    const s = SPOTS[d.id], from = { x: s.x, y: C.floorAt(s.x, s.z, 0.3, 1.2) + 1.62, z: s.z };
    const head = shoot(d, from, 'head'), body = shoot(d, from, 'chest');
    assert.ok(head && head.zone === 'head' && !head.through, `${d.id}: the head (${head?.zone}${head?.through ? ', through' : ''})`);
    if (d.id !== 'living') assert.ok(body && body.zone !== 'head' && !body.through, `${d.id}: the body (${body?.zone}${body?.through ? ', through' : ''})`);
  }
});

test('the kitchen counter covers the kitchen dummy\'s legs', () => {
  const sim = createSim(world), d = place(sim).find(t => t.id === 'dummy');
  const s = SPOTS.dummy, from = { x: s.x, y: 0.5 + 1.62, z: s.z };
  const legs = shoot(d, from, null, 0.5);
  assert.ok(!legs || legs.through, `the legs through the counter (${legs ? `${legs.zone}, through` : 'stopped'})`);
});

// a walker from the foot of the stairs to the top and back down, with the dummy crouched on the middle step
test('you walk up the stairs past the crouched dummy and back down', () => {
  const sim = createSim(world), dummies = place(sim), d = dummies.find(t => t.id === 'stairs');
  const p = sim.addPlayer({ id: 'me', x: 4.25, y: 0.5, z: -10.35, yaw: 0 });
  let t = 0, near = Infinity, top = -Infinity;
  const walk = (yaw, done) => {
    for (let i = 0; i < 60 * 8 && !done(); i++) {
      sim.command('me', { yaw, pitch: 0, f: 1, s: 0 }); sim.step(1 / 60); t += 1 / 60;
      near = Math.min(near, Math.hypot(p.x - d.x, p.z - d.z)); top = Math.max(top, p.y);
    }
  };
  walk(0, () => p.z < -15.2);   // up: forward is -z at yaw 0
  const up = { x: p.x, y: p.y, z: p.z, t };
  assert.ok(p.z < -15.2 && Math.abs(p.y - 3.5) < 0.05, `at the top (${p.x.toFixed(2)}, ${p.y.toFixed(2)}, ${p.z.toFixed(2)})`);
  walk(Math.PI, () => p.z > -10.4);   // down (the foot: a wall at z -10, the way in from the side)
  assert.ok(p.z > -10.4 && Math.abs(p.y - 0.5) < 0.05, `back at the foot (${p.y.toFixed(2)}, ${p.z.toFixed(2)})`);
  assert.ok(d.alive && d.crouch === 1 && near < 0.6, `past him (${near.toFixed(2)} m at the closest)`);
  console.log(`  stairs: up in ${up.t.toFixed(2)} s to y ${up.y.toFixed(2)}, down in ${(t - up.t).toFixed(2)} s; ${near.toFixed(2)} m from the dummy at the closest`);
});

test('the tipped coffee table covers the living-room dummy\'s belly and legs; his head shows over it', () => {
  const sim = createSim(world), d = place(sim).find(t => t.id === 'living');
  const s = SPOTS.living, from = { x: s.x, y: 0.5 + 1.62, z: s.z };
  for (const part of ['belly', 'thighR', 'shinR']) {
    const h = shoot(d, from, part);
    assert.ok(!h || h.through, `the ${part} through the table (${h ? `${h.zone}, clean` : 'stopped'})`);
  }
  assert.equal(shoot(d, from, 'head')?.zone, 'head', 'the head over it');
});
