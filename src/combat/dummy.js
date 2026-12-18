// A practice dummy: a tracksuit man (standing or crouched, DUMMIES) with the C9 up at the hip (step 3's body: src/body/), 200 HP (HP). His
// zones are the body's hit capsules from his state (src/body/hitbox.js: head on the eye, chest and belly, arms, legs). He drops
// when he's out of HP and stands back up DUMMY.reset s later. Pure, headless.
import { HP } from '../weapons/tuning.js';
import { rayBody } from '../body/hitbox.js';

export const DUMMY = { reset: 3, radius: 0.3, height: 1.8 };
// what he holds: the C9 at the hip (his capsules and his drawn pose both follow it)
export const DUMMY_GUN = { current: 'c9', hip: 1, sights: 0, reload: null };

// the three in House 1, before the duels (y: the floor under each, found at load). Yaw 0 faces -z, PI faces +z.
// (House 1 as Synty built it, 12-18; yaw -PI/2 faces +x.)
//   stairs:  crouched on a middle step of the staircase (x 3.5..5, foot z -11, top z -15), against its right-hand wall (the
//            garage's), facing down: you walk up and down past him (no walking box: test/sim/dummies.test.js)
//   kitchen: standing behind the counter (the peninsula, z -21..-20), facing the way in from the hall
//   living:  crouched behind the coffee table tipped on its end (x -3.3..-2.77, its top to the hall), facing the doorway from
//            the hall (x 0, z -14.7..-12.5)
export const DUMMIES = [
  { id: 'stairs', x: 4.65, z: -12.5, yaw: Math.PI, crouch: 1 },
  { id: 'dummy', x: 1.0, z: -21.6, yaw: Math.PI, crouch: 0 },
  { id: 'living', x: -3.75, z: -14.18, yaw: -Math.PI / 2, crouch: 1 },
];
// the floor under a dummy's spot (the step or floor his feet are on)
export const dummyFloor = (colliders, at) => colliders.floorAt(at.x, at.z, 0.05, 2.5);

export function createDummy({ id = 'dummy', x = 0, y = 0, z = 0, yaw = 0, crouch = 0 } = {}) {
  return { id, kind: 'dummy', x, y, z, yaw, pitch: 0, crouch, gun: { ...DUMMY_GUN }, hp: HP, alive: true, down: 0, hits: 0, lastHit: null, home: { x, y, z, yaw, crouch } };
}

export function stepDummy(d, dt, events) {
  if (d.alive) return;
  d.down += dt;
  if (d.down >= DUMMY.reset) { resetDummy(d); events.push({ type: 'dummy-up', id: d.id }); }
}
export function resetDummy(d) { Object.assign(d, d.home); d.hp = HP; d.alive = true; d.down = 0; }

// a hit: damage applied; returns true if it dropped it
export function damageDummy(d, amount, info, events) {
  if (!d.alive) return false;
  d.hp = Math.max(0, d.hp - amount); d.hits++; d.lastHit = info;
  if (d.hp <= 0) { d.alive = false; d.down = 0; events.push({ type: 'dummy-down', id: d.id, by: info.by }); return true; }
  return false;
}

// the nearest zone a ray hits within `far`: { distance, zone, part, point, normal } or null (a dropped dummy takes no rounds)
export function rayDummy(d, o, dir, far) {
  if (!d.alive) return null;
  return rayBody(d, o, dir, far);
}
