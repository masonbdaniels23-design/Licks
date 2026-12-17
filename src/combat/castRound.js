// The ONE hit test every round goes through: castRound(world, from, dir, maxDist) -> the surfaces along the line, nearest
// first, each { distance, out, point, exit, normal, exitNormal, material, door, item }. A material's layer is one entry even when
// the house's colliders build it from several boxes side by side (they are merged when one starts within MERGE m of where the
// last of the same material ended). The round's own rules (what passes, how much) are src/combat/fire.js's.
//
// Behind it for now: the House 1 collider boxes (src/world/colliders.js), walked cell by cell along the line. When the world
// gains its drawn-triangle BVH ray (claude/setup), only this function changes.
const STEP = 0.5;      // m between the cells looked up along the line
const MERGE = 0.05;    // m: boxes of one material closer than this are one layer

export function castRound(world, from, dir, maxDist, { stopAtSolid = true } = {}) {
  const C = world.colliders;
  const seen = new Set(), raw = [];
  let solid = Infinity;
  const test = b => {
    if (seen.has(b) || b.walkOnly) return false;
    seen.add(b);
    const h = rayBoxFull(b, from, dir, maxDist);
    if (h) {
      raw.push(h);
      if (b.cover === 'SOLID' && h.t0 < solid) solid = h.t0;
    }
    return false;
  };
  const steps = Math.ceil(maxDist / STEP);
  for (let s = 0; s <= steps; s++) {
    const t = Math.min(maxDist, s * STEP);
    if (stopAtSolid && solid < t - 1) break;
    const x = from.x + dir.x * t, z = from.z + dir.z * t;
    C.near(x - STEP, z - STEP, x + STEP, z + STEP, test);
  }
  raw.sort((a, b) => a.t0 - b.t0);
  const out = [];
  for (const h of raw) {
    if (stopAtSolid && h.t0 > solid + 1e-6) break;
    const last = out[out.length - 1];
    if (last && last.material === h.b.cover && h.t0 <= last.out + MERGE && last.door === (h.b.door ?? null)) {
      if (h.t1 > last.out) { last.out = h.t1; last.exitNormal = h.n1; }
      continue;
    }
    out.push({ distance: h.t0, out: h.t1, normal: h.n0, exitNormal: h.n1, material: h.b.cover, door: h.b.door ?? null, item: h.b.item, box: h.b });
  }
  for (const s of out) {
    s.point = at(from, dir, s.distance);
    s.exit = at(from, dir, s.out);
  }
  return out;
}

const at = (o, d, t) => ({ x: o.x + d.x * t, y: o.y + d.y * t, z: o.z + d.z * t });

// slab test in the box's frame: entry and exit distances with their world normals, or null
function rayBoxFull(b, o, d, far) {
  const dx = o.x - b.cx, dz = o.z - b.cz;
  const u = dx * b.cos - dz * b.sin, w = dx * b.sin + dz * b.cos;
  const du = d.x * b.cos - d.z * b.sin, dw = d.x * b.sin + d.z * b.cos;
  const O = [u, o.y - b.cy, w], D = [du, d.y, dw], H = [b.hx, b.hy, b.hz];
  let t0 = -Infinity, t1 = Infinity, a0 = -1, s0 = 0, a1 = -1, s1 = 0;
  for (let i = 0; i < 3; i++) {
    if (Math.abs(D[i]) < 1e-12) { if (O[i] < -H[i] || O[i] > H[i]) return null; continue; }
    let a = (-H[i] - O[i]) / D[i], c = (H[i] - O[i]) / D[i], sa = -1, sc = 1;
    if (a > c) { const t = a; a = c; c = t; sa = 1; sc = -1; }
    if (a > t0) { t0 = a; a0 = i; s0 = sa; }
    if (c < t1) { t1 = c; a1 = i; s1 = sc; }
    if (t0 > t1) return null;
  }
  if (t1 < 0 || t0 > far) return null;
  const n0 = t0 < 0 ? { x: -d.x, y: -d.y, z: -d.z } : normalOf(b, a0, s0);
  return { b, t0: Math.max(0, t0), t1: Math.min(far, t1), n0, n1: normalOf(b, a1, s1) };
}
function normalOf(b, axis, sign) {
  if (axis === 1) return { x: 0, y: sign, z: 0 };
  const u = axis === 0 ? sign : 0, w = axis === 2 ? sign : 0;
  return { x: u * b.cos + w * b.sin, y: 0, z: -u * b.sin + w * b.cos };
}
