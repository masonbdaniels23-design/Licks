// What a round meets: rays against the DRAWN triangles of House 1 (a BVH, bvh.js), so what you see is exactly what you hit. Each
// triangle carries its piece's cover material (tools/house1/classify.js bulletCover: glass GLASS, small clutter SEE-THROUGH).
// The outside doors' leaves are tested as they stand (their own triangles turned about the hinge or lifted). The lot's edge
// walls are drawn, so they're here too. The walking boxes (colliders.js) are for movement only. No three.js.
//
//   shots.first(o, d, far, skip)   the nearest drawn surface: { t, x, y, z, nx, ny, nz, cover, item, door } or null
//   shots.trace(o, d, far)         every surface along the ray, nearest first (one per piece per surface)
//   shots.round(o, d, far)         what one round meets: the surfaces it passes (by cover) and the one that stops it, each with
//                                  its point; it stops at SOLID or once a third layer would count (cover.js MAX_LAYERS)
import { TriangleBVH } from './bvh.js';
import { COVER, MAX_LAYERS } from './cover.js';

export const EDGE_ITEM = -2;   // the lot's edge walls

export function createShots(header, buffer, doors, edgeWalls = []) {
  const covers = header.colliders.covers;
  // the static drawn triangles, gathered from the export's groups
  let n = 0;
  for (const g of header.groups) if (g.piece == null) n += g.indices / 3;
  n += edgeWalls.length * 12;
  const tris = new Float32Array(n * 9), triCover = new Uint8Array(n), triItem = new Int32Array(n);
  let t = 0;
  const doorTris = new Map();
  for (const g of header.groups) {
    const P = new Float32Array(buffer, g.pos, g.vertices * 3), I = new Uint32Array(buffer, g.index, g.indices);
    const items = new Uint16Array(buffer, g.items, g.indices / 3), cov = new Uint8Array(buffer, g.covers, g.indices / 3);
    if (g.piece != null) { // a door's leaf: kept apart, in its shut pose
      const list = doorTris.get(g.piece) || doorTris.set(g.piece, { tris: [], cover: [] }).get(g.piece);
      for (let k = 0; k < g.indices; k += 3) {
        for (let v = 0; v < 3; v++) list.tris.push(P[I[k + v] * 3], P[I[k + v] * 3 + 1], P[I[k + v] * 3 + 2]);
        list.cover.push(cov[k / 3]);
      }
      continue;
    }
    for (let k = 0; k < g.indices; k += 3, t++) {
      for (let v = 0; v < 3; v++) { const p = I[k + v] * 3; tris[t * 9 + v * 3] = P[p]; tris[t * 9 + v * 3 + 1] = P[p + 1]; tris[t * 9 + v * 3 + 2] = P[p + 2]; }
      triCover[t] = cov[k / 3]; triItem[t] = items[k / 3];
    }
  }
  // the lot's edge (and a mode's extra pieces): boxes { x0, y0, z0, x1, y1, z1, item?, cover? } as twelve triangles each
  const solid = covers.indexOf('SOLID');
  for (const b of edgeWalls) {
    const c = [[b.x0, b.y0, b.z0], [b.x1, b.y0, b.z0], [b.x1, b.y1, b.z0], [b.x0, b.y1, b.z0], [b.x0, b.y0, b.z1], [b.x1, b.y0, b.z1], [b.x1, b.y1, b.z1], [b.x0, b.y1, b.z1]];
    for (const [a, bb, cc] of [[0, 1, 2], [0, 2, 3], [4, 6, 5], [4, 7, 6], [0, 4, 5], [0, 5, 1], [3, 2, 6], [3, 6, 7], [0, 3, 7], [0, 7, 4], [1, 5, 6], [1, 6, 2]]) {
      tris.set([...c[a], ...c[bb], ...c[cc]], t * 9); triCover[t] = b.cover ? covers.indexOf(b.cover) : solid; triItem[t] = b.item ?? EDGE_ITEM; t++;
    }
  }
  const bvh = new TriangleBVH(tris, n);
  const doorSets = [];
  for (const d of doors.list) {
    const dt = doorTris.get(d.item);
    if (dt) doorSets.push({ door: d, bvh: new TriangleBVH(new Float32Array(dt.tris)), cover: Uint8Array.from(dt.cover), tris: new Float32Array(dt.tris) });
  }

  const normalOf = (T, i, out) => {
    const o = i * 9;
    const e1x = T[o + 3] - T[o], e1y = T[o + 4] - T[o + 1], e1z = T[o + 5] - T[o + 2];
    const e2x = T[o + 6] - T[o], e2y = T[o + 7] - T[o + 1], e2z = T[o + 8] - T[o + 2];
    let nx = e1y * e2z - e1z * e2y, ny = e1z * e2x - e1x * e2z, nz = e1x * e2y - e1y * e2x;
    const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    out.nx = nx; out.ny = ny; out.nz = nz;
  };
  // a ray into a door's shut frame (and back)
  const lo = { x: 0, y: 0, z: 0 }, ld = { x: 0, y: 0, z: 0 };
  function toShut(dr, o, d) {
    if (dr.kind === 'rollup') { lo.x = o.x; lo.y = o.y - dr.lift; lo.z = o.z; ld.x = d.x; ld.y = d.y; ld.z = d.z; return; }
    const c = Math.cos(-dr.angle), s = Math.sin(-dr.angle), px = o.x - dr.hingeX, pz = o.z - dr.hingeZ;
    lo.x = dr.hingeX + px * c + pz * s; lo.y = o.y; lo.z = dr.hingeZ - px * s + pz * c;
    ld.x = d.x * c + d.z * s; ld.y = d.y; ld.z = -d.x * s + d.z * c;
  }
  function doorNormal(dr, h) {
    if (dr.kind === 'rollup') return;
    const c = Math.cos(dr.angle), s = Math.sin(dr.angle), nx = h.nx, nz = h.nz;
    h.nx = nx * c + nz * s; h.nz = -nx * s + nz * c;
  }
  const finish = (h, o, d, faceToward = true) => {
    h.x = o.x + d.x * h.t; h.y = o.y + d.y * h.t; h.z = o.z + d.z * h.t;
    if (faceToward && h.nx * d.x + h.ny * d.y + h.nz * d.z > 0) { h.nx = -h.nx; h.ny = -h.ny; h.nz = -h.nz; }   // the face the round met
    return h;
  };

  const shots = {
    bvh, tris, triCover, triItem, triangles: n, doorSets,
    first(o, d, far, skip = null) {
      let best = null;
      const s = bvh.nearest(o, d, far, skip ? i => skip(triItem[i], covers[triCover[i]]) : null);
      if (s) { best = { t: s.t, cover: covers[triCover[s.tri]], item: triItem[s.tri], door: null }; normalOf(tris, s.tri, best); }
      for (const ds of doorSets) {
        toShut(ds.door, o, d);
        const h = ds.bvh.nearest(lo, ld, best ? best.t : far, skip ? i => skip(ds.door.item, covers[ds.cover[i]]) : null);
        if (h) { best = { t: h.t, cover: covers[ds.cover[h.tri]], item: ds.door.item, door: ds.door.id }; normalOf(ds.tris, h.tri, best); doorNormal(ds.door, best); }
      }
      return best && finish(best, o, d);
    },
    trace(o, d, far) {
      const raw = bvh.all(o, d, far, []).map(h => {
        const r = { t: h.t, cover: covers[triCover[h.tri]], item: triItem[h.tri], door: null }; normalOf(tris, h.tri, r); return r;
      });
      for (const ds of doorSets) {
        toShut(ds.door, o, d);
        for (const h of ds.bvh.all(lo, ld, far, [])) { const r = { t: h.t, cover: covers[ds.cover[h.tri]], item: ds.door.item, door: ds.door.id }; normalOf(ds.tris, h.tri, r); doorNormal(ds.door, r); raw.push(r); }
      }
      raw.sort((a, b) => a.t - b.t);
      // one hit per piece per surface: drop a repeat of the same piece within 1 mm (an edge shared by two triangles, a face drawn twice)
      const out = [];
      for (const h of raw) { const last = out[out.length - 1]; if (last && last.item === h.item && h.t - last.t < 0.001) continue; out.push(finish(h, o, d)); }
      return out;
    },
    round(o, d, far) {
      const hits = shots.trace(o, d, far), met = [];
      const layers = new Set();
      for (const h of hits) {
        const c = COVER[h.cover];
        if (c.layer && !layers.has(h.item)) {
          if (layers.size >= MAX_LAYERS) { met.push({ ...h, stops: true }); return met; }
          layers.add(h.item);
        }
        if (!c.passes) { met.push({ ...h, stops: true }); return met; }
        met.push({ ...h, stops: false });
      }
      return met;
    },
  };
  return shots;
}
