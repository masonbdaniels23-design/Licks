// Rounds against House 1's drawn triangles: what you see is what you hit, and no shot disappears.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadHouse1Node } from '../../src/world/house1Node.js';

const world = loadHouse1Node();
const { shots, header } = world;
const items = header.items;
const unit = (x, y, z) => { const l = Math.hypot(x, y, z); return { x: x / l, y: y / l, z: z / l }; };
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// the nearest triangle of all, the slow way
function brute(o, d, far) {
  let best = Infinity;
  for (let i = 0; i < shots.bvh.count; i++) { const t = shots.bvh._hit(i, o.x, o.y, o.z, d.x, d.y, d.z, null); if (t >= 0 && t < best && t <= far) best = t; }
  return best;
}

test('the hierarchy finds exactly the nearest drawn triangle (random rays across the lot)', () => {
  for (let k = 0; k < 150; k++) {
    const o = { x: -14 + rnd() * 28, y: rnd() * 6.5, z: -39 + rnd() * 38 }, d = unit(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5);
    const a = shots.bvh.nearest(o, d, 60), b = brute(o, d, 60);
    assert.ok(Math.abs((a ? a.t : Infinity) - b) < 1e-6 || (!a && b === Infinity), `ray ${k}: ${a?.t} vs ${b}`);
  }
});

test('no disappearing shots: a round that meets anything reports a point on a drawn surface', () => {
  let met = 0;
  for (let k = 0; k < 400; k++) {
    const o = { x: -12 + rnd() * 24, y: 0.3 + rnd() * 5.5, z: -36 + rnd() * 32 }, d = unit(rnd() - 0.5, (rnd() - 0.5) * 0.5, rnd() - 0.5);
    const first = shots.first(o, d, 80), hits = shots.round(o, d, 80);
    if (!first) { assert.equal(hits.length, 0); continue; }
    met++;
    assert.ok(hits.length >= 1, 'the round reports what it met');
    for (const h of hits) {
      for (const v of [h.x, h.y, h.z, h.nx, h.ny, h.nz]) assert.ok(Number.isFinite(v), 'a point and a normal');
      assert.ok(Math.abs(Math.hypot(h.x - o.x, h.y - o.y, h.z - o.z) - h.t) < 1e-6, 'the point lies on the ray');
    }
    assert.ok(Math.abs(hits[0].t - first.t) < 1e-6, 'the round meets the nearest surface first');
    const last = hits[hits.length - 1];
    assert.ok(last.stops || hits.every(h => !h.stops), 'only the last surface stops it');
  }
  assert.ok(met > 300, `most rays meet something (${met})`);
});

test('a ray into every wall, floor and piece of furniture stops on its drawn face', () => {
  // from outside each piece's bounds toward its middle, from six sides: the first surface of that piece it meets is one of the
  // piece's own drawn triangles (the hit is on the triangle: within 2 cm by construction, checked here against the triangle itself)
  const tris = new Map();
  for (let i = 0; i < shots.triangles; i++) { const it = shots.triItem[i]; (tris.get(it) || tris.set(it, []).get(it)).push(i); }
  let checked = 0;
  items.forEach((it, idx) => {
    if (!it || !/Wall|Floor|Ceiling|Stairs|Prop_(Couch|Bed|Table|Desk|Dresser|Bookshelf|Kitchen|Fridge|Oven|Wardrobe|Cabinet|Chair|TVCabinet|Arcade|Workbench|Safe|Bath)/.test(it.name) || !tris.has(idx)) return;
    const [x0, y0, z0, x1, y1, z1] = it.box, c = [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2];
    for (const [dx, dy, dz] of [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, 1, 0], [0, -1, 0]]) {
      const o = { x: c[0] - dx * (x1 - x0 + 1), y: c[1] - dy * (y1 - y0 + 1), z: c[2] - dz * (z1 - z0 + 1) };
      const h = shots.first(o, { x: dx, y: dy, z: dz }, 40, item => item !== idx);
      if (!h) continue;   // a piece open along that line (a frame's middle)
      checked++;
      const T = shots.tris;
      // the point lies on a triangle of that piece: some triangle's plane through it, inside its edges (2 cm tolerance)
      const on = tris.get(idx).some(i => {
        const o9 = i * 9, a = [T[o9], T[o9 + 1], T[o9 + 2]], b = [T[o9 + 3], T[o9 + 4], T[o9 + 5]], cc = [T[o9 + 6], T[o9 + 7], T[o9 + 8]];
        const e1 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], e2 = [cc[0] - a[0], cc[1] - a[1], cc[2] - a[2]];
        const n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]], l = Math.hypot(...n);
        if (l < 1e-12) return false;
        const dist = ((h.x - a[0]) * n[0] + (h.y - a[1]) * n[1] + (h.z - a[2]) * n[2]) / l;
        if (Math.abs(dist) > 0.02) return false;
        const lo = [0, 1, 2].map(k => Math.min(a[k], b[k], cc[k]) - 0.02), hi = [0, 1, 2].map(k => Math.max(a[k], b[k], cc[k]) + 0.02);
        return h.x >= lo[0] && h.x <= hi[0] && h.y >= lo[1] && h.y <= hi[1] && h.z >= lo[2] && h.z <= hi[2];
      });
      assert.ok(on, `${it.name} #${idx}: the hit at ${[h.x, h.y, h.z].map(v => v.toFixed(3))} is on its drawn face`);
    }
  });
  assert.ok(checked > 500, `rays checked (${checked})`);
});

test('a ray through every inside doorway passes its frame', () => {
  let n = 0;
  items.forEach((it, idx) => {
    if (!it || !/InteriorWall_Door|InternalWall_Garage_Door/.test(it.name)) return;
    const [x0, y0, z0, x1, , z1] = it.box, alongX = x1 - x0 > z1 - z0, y = y0 + 1.6;
    // the doorway: the widest run along the wall where a ray across it meets nothing of this piece
    let run = 0, best = 0, end = 0;
    const len = alongX ? x1 - x0 : z1 - z0;
    for (let s = 0; s <= 100; s++) {
      const a = (alongX ? x0 : z0) + len * s / 100, mid = alongX ? (z0 + z1) / 2 : (x0 + x1) / 2;
      const o = alongX ? { x: a, y, z: mid - 1 } : { x: mid - 1, y, z: a }, d = alongX ? { x: 0, y: 0, z: 1 } : { x: 1, y: 0, z: 0 };
      const h = shots.first(o, d, 2, item => item !== idx);
      run = h ? 0 : run + len / 100; if (run > best) { best = run; end = a; }
    }
    assert.ok(best >= 0.7, `${it.name} #${idx}: doorway ${best.toFixed(2)} m wide`);
    // through its middle, the whole way across, nothing of the wall or its frame
    const a = end - best / 2, mid = alongX ? (z0 + z1) / 2 : (x0 + x1) / 2;
    const o = alongX ? { x: a, y, z: mid - 1 } : { x: mid - 1, y, z: a }, d = alongX ? { x: 0, y: 0, z: 1 } : { x: 1, y: 0, z: 0 };
    assert.ok(!shots.trace(o, d, 2).some(h => h.item === idx), `${it.name} #${idx}: a round through the doorway's middle passes`);
    n++;
  });
  assert.ok(n >= 6);
});

test('rounds pass a shut door\'s frame only through the leaf, and an open doorway clean', () => {
  const doors = world.doors;
  const through = [ // a round at chest height square through each outside doorway, from outside in
    ['front-door', { x: 1.27, y: 1.9, z: -8.5 }, { x: 0, y: 0, z: -1 }],
    ['back-door', { x: -6.27, y: 2.0, z: -26.2 }, { x: 0, y: 0, z: 1 }],
    ['garage-side', { x: 11.2, y: 1.6, z: -11.27 }, { x: -1, y: 0, z: 0 }],
    ['rollup', { x: 7.5, y: 1.4, z: -8.9 }, { x: 0, y: 0, z: -1 }],
  ];
  doors.reset();
  for (const [id, o, d] of through) {
    const h = shots.first(o, d, 4);
    assert.equal(h?.door, id, `${id} shut: the round meets the leaf`);
    assert.equal(h.cover, 'WOOD');
  }
  for (const dr of doors.list) { doors.open(dr); dr.t = 1; } doors.update(0); doors.events.length = 0;
  for (const [id, o, d] of through) {
    const h = shots.first(o, d, 3);
    const dr = doors.byId(id);
    assert.ok(!h || (h.door !== id && h.item !== dr.item && Math.hypot(h.x - o.x, h.z - o.z) > 2.5), `${id} open: the round goes through (met ${h && items[h.item]?.name} at ${h?.t.toFixed(2)})`);
  }
  doors.reset();
});

test('a round through every window meets glass (or its curtain), never the wall', () => {
  let n = 0;
  items.forEach((it, idx) => {
    if (!it || !/Window_Glass/.test(it.name)) return;
    const [x0, y0, z0, x1, y1, z1] = it.box, c = [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], acrossX = x1 - x0 < z1 - z0;
    const o = acrossX ? { x: c[0] - 1, y: c[1], z: c[2] } : { x: c[0], y: c[1], z: c[2] - 1 }, d = acrossX ? { x: 1, y: 0, z: 0 } : { x: 0, y: 0, z: 1 };
    const hits = shots.trace(o, d, 2);
    assert.ok(hits.some(h => h.item === idx && h.cover === 'GLASS'), `${it.name} #${idx}: the pane is met`);
    assert.ok(!hits.some(h => h.item !== idx && /ExteriorWall/.test(items[h.item]?.name ?? '') && Math.abs(h.t - 1) < 0.3), `${it.name} #${idx}: no wall in the opening`);
    n++;
  });
  assert.ok(n >= 10, `${n} windows`);
});

test('long sightlines: a pistol round along each meets nothing that stops it, then the wall it should', () => {
  const doors = world.doors;
  for (const dr of doors.list) { doors.open(dr); dr.t = 1; } doors.update(0); doors.events.length = 0;
  // [from x, z], [to x, z], eye height, the far surface that stops it (a name pattern) and how far
  const LINES = [   // House 1 as Synty built it (12-18)
    ['the living room to the kitchen', [-6.5, -13.5], [1.0, -23.5], 2.1, /ExteriorWall_GroundFloor_01/, 14.375],
    ['the dining room out the front door', [-6.75, -23.75], [1.25, -10.75], 2.1, /House_Door_02|ExteriorWall_GroundFloor_Door_02/, 16.302],
    ['the hall, end to end', [1.25, -10.6], [1.25, -24.0], 2.1, /ExteriorWall_GroundFloor_01/, 14.4],
    ['the gallery into the west room', [4.3, -16.3], [-2.4, -16.3], 5.1, /ExteriorWall_UpperFloor_01/, 11.8],
    ['the west room, end to end', [-5.0, -13.0], [-5.0, -22.0], 5.1, /InteriorWall_03/, 9.25],
  ];
  for (const [name, a, b, y, far, at] of LINES) {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), d = { x: (b[0] - a[0]) / L, y: 0, z: (b[1] - a[1]) / L };
    const met = shots.round({ x: a[0], y, z: a[1] }, d, 40);
    assert.ok(!met.some(h => h.t <= L && (h.stops || h.cover === 'WOOD' || h.cover === 'SOLID' || h.cover === 'WALL')), `${name}: clear for ${L.toFixed(1)} m`);
    const end = met.find(h => h.t > L && h.cover !== 'SEE-THROUGH');
    assert.ok(end && far.test(items[end.item].name), `${name}: ends on ${end && items[end.item].name}`);
    assert.ok(Math.abs(end.t - at) < 0.05, `${name}: at ${end.t.toFixed(2)} m (expected ${at})`);
  }
  doors.reset();
});

test('the cost of a shot', () => {
  const rays = [];
  for (let k = 0; k < 4000; k++) rays.push([{ x: -10 + rnd() * 20, y: 0.6 + rnd() * 4.5, z: -26 + rnd() * 17 }, unit(rnd() - 0.5, (rnd() - 0.5) * 0.2, rnd() - 0.5)]);
  const t0 = performance.now();
  for (const [o, d] of rays) shots.round(o, d, 80);
  const us = (performance.now() - t0) / rays.length * 1000;
  assert.ok(us < 500, `${us.toFixed(1)} us a round`);
});

test('world.castRound: the rounds API the gun calls', () => {
  // from the street, square into the front wall beside the front door: the wall stops it on its drawn face
  const hits = world.castRound({ x: 3.2, y: 1.6, z: -5 }, { x: 0, y: 0, z: -2 }, 50);
  assert.ok(hits.length >= 1);
  const last = hits[hits.length - 1];
  assert.equal(last.stops, true);
  assert.equal(last.material, 'SOLID');
  for (const h of hits) {
    for (const k of ['x', 'y', 'z']) { assert.ok(Number.isFinite(h.point[k])); assert.ok(Number.isFinite(h.normal[k])); }
    assert.ok(Math.abs(h.point.z - (-5 - h.distance)) < 1e-6, 'distance along the normalised direction');
    assert.ok('door' in h && 'item' in h);
  }
  assert.ok(last.normal.z > 0.9, 'the normal faces the round');
  // the shut front door: met as WOOD, reported as that door
  const door = world.castRound({ x: 1.27, y: 1.9, z: -8.5 }, { x: 0, y: 0, z: -1 }, 4);
  assert.equal(door[0].door, 'front-door'); assert.equal(door[0].material, 'WOOD');
  assert.deepEqual(world.castRound({ x: 0, y: 3, z: -5 }, { x: 0, y: 1, z: 0 }, 50), [], 'into the sky: no hits');
});

test('inside walls stop rounds (the owner, 12-18): the hall into the dining room, the west room upstairs', () => {
  for (const [o, d] of [[{ x: 1.2, y: 1.5, z: -16 }, { x: -1, y: 0, z: 0 }], [{ x: -5, y: 5, z: -20 }, { x: 1, y: 0, z: 0 }]]) {
    const hits = world.castRound(o, d, 20), last = hits[hits.length - 1];
    assert.equal(last.material, 'WALL'); assert.equal(last.stops, true, 'the wall stops it');
  }
});
