// A practice dummy: a tracksuit man standing in the kitchen with the C9 up at the hip (step 3's body: src/body/), 150 HP (HP). His
// zones are the body's hit capsules from his state (src/body/hitbox.js: head on the eye, chest and belly, arms, legs). He drops
// when he's out of HP and stands back up DUMMY.reset s later. Pure, headless.
import { HP } from '../weapons/tuning.js';
import { rayBody } from '../body/hitbox.js';

export const DUMMY = { reset: 3, radius: 0.3, height: 1.8 };
// what he holds: the C9 at the hip (his capsules and his drawn pose both follow it)
export const DUMMY_GUN = { current: 'c9', hip: 1, sights: 0, reload: null };

export function createDummy({ id = 'dummy', x = 0, y = 0, z = 0, yaw = 0 } = {}) {
  return { id, kind: 'dummy', x, y, z, yaw, pitch: 0, crouch: 0, gun: { ...DUMMY_GUN }, hp: HP, alive: true, down: 0, hits: 0, lastHit: null, home: { x, y, z, yaw } };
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
