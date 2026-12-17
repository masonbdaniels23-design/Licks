// A practice dummy (step 2's target; the real third-person body is step 3): a standing man of spheres and capsules with head,
// body and limb zones, 100 HP. It drops when it's out of HP and stands back up DUMMY.reset s later. Pure, headless.
import { HP } from '../weapons/tuning.js';

export const DUMMY = { reset: 3, radius: 0.3, height: 1.8 };
// zones, in the dummy's own frame (feet at 0, facing -z, x to its right): spheres [x, y, z, r] and capsules [ax, ay, az, bx, by, bz, r]
export const PARTS = [
  { zone: 'head', name: 'head', sphere: [0, 1.63, 0, 0.12] },
  { zone: 'body', name: 'chest', capsule: [0, 1.0, 0, 0, 1.38, 0, 0.19] },
  { zone: 'limb', name: 'arm.R', capsule: [0.27, 1.40, 0, 0.30, 0.95, -0.02, 0.055] },
  { zone: 'limb', name: 'arm.L', capsule: [-0.27, 1.40, 0, -0.30, 0.95, -0.02, 0.055] },
  { zone: 'limb', name: 'leg.R', capsule: [0.1, 0.86, 0, 0.12, 0.08, 0, 0.075] },
  { zone: 'limb', name: 'leg.L', capsule: [-0.1, 0.86, 0, -0.12, 0.08, 0, 0.075] },
];

export function createDummy({ id = 'dummy', x = 0, y = 0, z = 0, yaw = 0 } = {}) {
  return { id, kind: 'dummy', x, y, z, yaw, hp: HP, alive: true, down: 0, hits: 0, lastHit: null, home: { x, y, z, yaw } };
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
  // into its frame
  const c = Math.cos(d.yaw), s = Math.sin(d.yaw);
  const lx = (o.x - d.x) * c - (o.z - d.z) * s, lz = (o.x - d.x) * s + (o.z - d.z) * c, ly = o.y - d.y;
  const dx = dir.x * c - dir.z * s, dz = dir.x * s + dir.z * c, dy = dir.y;
  // quick reject: its bounding cylinder
  if (!hitsCylinder(lx, lz, dx, dz, 0.5)) return null;
  let best = null;
  for (const P of PARTS) {
    const t = P.sphere ? raySphere(lx, ly, lz, dx, dy, dz, ...P.sphere) : rayCapsule(lx, ly, lz, dx, dy, dz, P.capsule);
    if (t !== null && t <= far && (!best || t < best.t)) best = { t, P };
  }
  if (!best) return null;
  const t = best.t;
  const point = { x: o.x + dir.x * t, y: o.y + dir.y * t, z: o.z + dir.z * t };
  return { distance: t, zone: best.P.zone, part: best.P.name, point, normal: { x: -dir.x, y: -dir.y, z: -dir.z } };
}

function hitsCylinder(x, z, dx, dz, r) {
  const a = dx * dx + dz * dz;
  if (a < 1e-12) return x * x + z * z <= r * r;
  const t = Math.max(0, -(x * dx + z * dz) / a), px = x + dx * t, pz = z + dz * t;
  return px * px + pz * pz <= r * r;
}
function raySphere(ox, oy, oz, dx, dy, dz, cx, cy, cz, r) {
  const mx = ox - cx, my = oy - cy, mz = oz - cz;
  const b = mx * dx + my * dy + mz * dz, c = mx * mx + my * my + mz * mz - r * r;
  if (c > 0 && b > 0) return null;
  const disc = b * b - c;
  if (disc < 0) return null;
  return Math.max(0, -b - Math.sqrt(disc));
}
function rayCapsule(ox, oy, oz, dx, dy, dz, [ax, ay, az, bx, by, bz, r]) {
  // nearest of: the infinite cylinder clipped to the segment, and the two end spheres
  let best = null;
  const take = t => { if (t !== null && t >= 0 && (best === null || t < best)) best = t; };
  const ux = bx - ax, uy = by - ay, uz = bz - az, L = Math.hypot(ux, uy, uz), nx = ux / L, ny = uy / L, nz = uz / L;
  const mx = ox - ax, my = oy - ay, mz = oz - az;
  const dd = dx * nx + dy * ny + dz * nz, md = mx * nx + my * ny + mz * nz;
  const px = dx - dd * nx, py = dy - dd * ny, pz = dz - dd * nz, qx = mx - md * nx, qy = my - md * ny, qz = mz - md * nz;
  const a = px * px + py * py + pz * pz, b = px * qx + py * qy + pz * qz, c = qx * qx + qy * qy + qz * qz - r * r;
  if (a > 1e-12) {
    const disc = b * b - a * c;
    if (disc >= 0) {
      const t = (-b - Math.sqrt(disc)) / a, h = md + t * dd;
      if (h >= 0 && h <= L) take(t);
    }
  }
  take(raySphere(ox, oy, oz, dx, dy, dz, ax, ay, az, r));
  take(raySphere(ox, oy, oz, dx, dy, dz, bx, by, bz, r));
  return best;
}
