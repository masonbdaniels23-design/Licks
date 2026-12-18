// The ONE hit test every round goes through: castRound(world, from, dir, maxDist) -> the layers along the line, nearest first,
// each { distance, out, point, exit, normal, exitNormal, material, door, item }: where the round goes into a piece and where it
// comes out (a thin pane: the same point). The round's own rules (what passes, how much it keeps) are src/combat/fire.js's.
//
// Behind it: the world's rounds API (world.castRound, src/world/house1Data.js: House 1's DRAWN triangles through a BVH, each
// carrying its piece's cover), which lists every surface met, the entry and exit faces of a piece apart. They're paired here,
// entry then exit, per piece. A world without it (a test's bare collider set) falls back to the boxes (castBoxes below).
import { stopsRound } from '../world/cover.js';

const STEP = 0.5;      // m between the cells looked up along the line (boxes)
const MERGE = 0.05;    // m: boxes of one material closer than this are one layer (boxes)

export function castRound(world, from, dir, maxDist) {
  if (!world.castRound) return castBoxes(world, from, dir, maxDist);
  const hits = world.castRound(from, dir, maxDist);
  const out = [];
  for (let i = 0; i < hits.length; i++) {
    const a = hits[i], b = hits[i + 1];
    const layer = { distance: a.distance, out: a.distance, point: a.point, exit: a.point, normal: a.normal, exitNormal: flip(a.normal),
      material: a.material, door: a.door ?? null, item: a.item, stops: !!a.stops };
    // the same piece's next surface is where the round leaves it (unless this one stopped it)
    if (!a.stops && b && b.item === a.item && b.door === a.door && b.material === a.material) {
      layer.out = b.distance; layer.exit = b.point; layer.exitNormal = flip(b.normal); layer.stops = !!b.stops; i++;
    }
    out.push(layer);
  }
  return out;
}
const flip = n => ({ x: -n.x, y: -n.y, z: -n.z });

// the walking boxes (src/world/colliders.js), walked cell by cell along the line: for a world with no drawn-triangle rounds
export function castBoxes(world, from, dir, maxDist) {
  const C = world.colliders;
  const seen = new Set(), raw = [];
  let solid = Infinity;
  const test = b => {
    if (seen.has(b) || b.walkOnly) return false;
    seen.add(b);
    const h = rayBoxFull(b, from, dir, maxDist);
    if (h) {
      raw.push(h);
      if (stopsRound(b.cover) && h.t0 < solid) solid = h.t0;
    }
    return false;
  };
  const steps = Math.ceil(maxDist / STEP);
  for (let s = 0; s <= steps; s++) {
    const t = Math.min(maxDist, s * STEP);
    if (solid < t - 1) break;
    const x = from.x + dir.x * t, z = from.z + dir.z * t;
    C.near(x - STEP, z - STEP, x + STEP, z + STEP, test);
  }
  raw.sort((a, b) => a.t0 - b.t0);
  const out = [];
  for (const h of raw) {
    if (h.t0 > solid + 1e-6) break;
    const last = out[out.length - 1];
    if (last && last.material === h.b.cover && h.t0 <= last.out + MERGE && last.door === (h.b.door ?? null)) {
      if (h.t1 > last.out) { last.out = h.t1; last.exitNormal = h.n1; }
      continue;
    }
    out.push({ distance: h.t0, out: h.t1, normal: h.n0, exitNormal: h.n1, material: h.b.cover, door: h.b.door ?? null, item: h.b.item });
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
