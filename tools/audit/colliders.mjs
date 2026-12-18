// npm run audit:colliders [-- --fast] [--map <name>]: a map's colliders checked against what is drawn (House 1 by default; MAP=<name>
// works too).
// Rounds are traced against the drawn triangles themselves (src/world/shots.js), so for them what you see is what you hit by
// construction; this audit checks the rest:
//   walking: from a grid of standing spots on both floors, level rays at knee, waist and chest height compared between the
//            walking boxes and the drawn surfaces of the pieces that have boxes: an INVISIBLE WALL is a box with nothing drawn
//            there, a WALK-INTO is a drawn surface with no box (you'd walk into visible furniture); matched hits give the gap
//   rounds:  rays that go down from every spot must meet a drawn floor or ground (no hole a round falls through)
// Writes .verify/audit/{ground,upper}.png (plans from above: boxes grey, drawn walls at waist height green, invisible walls red,
// walk-intos blue) and report.json; prints a summary. --fast: a coarser grid; --check: the checks' pass/fail (below).
import fs from 'node:fs';
import { loadMapNode } from '../../src/world/mapNode.js';

import { FOOT } from '../../src/player/tuning.js';
import { LOT, EDGE_WALLS } from '../../src/world/map.js';
import { ColliderSet } from '../../src/world/colliders.js';
import { createDoors } from '../../src/world/doors.js';
import { createShots, EDGE_ITEM } from '../../src/world/shots.js';
import { png } from './png.mjs';

const FAST = process.argv.includes('--fast'), STRICT = process.argv.includes('--strict');
// STEP: the walk's grid, fine enough to thread House 1's narrowest way (0.79 m between the front wall and the stair rail's end,
// a body 0.6 m across); rays are cast from every other spot (0.5 m apart)
const STEP = 0.25, DIRS = FAST ? 8 : 32, HEIGHTS = FAST ? [0.6, 1.4] : [0.5, 1.0, 1.5], REACH = 3.0, TOL = 0.05;
const t0 = performance.now();
const MAP = process.argv.includes('--map') ? process.argv[process.argv.indexOf('--map') + 1] : process.env.MAP || 'house1';
const world = loadMapNode(MAP);
const OUT = MAP === 'house1' ? '.verify/audit' : `.verify/audit/${MAP}`;   // (House 1's where they always were)
if (process.env.BOXES_FROM) { // BOXES_FROM=<dir>: audit another export's walking boxes (e.g. an older commit's) against today's drawn triangles
  const base = fs.existsSync(`${process.env.BOXES_FROM}/geometry.json`) ? 'geometry' : 'house1';   // (an export from before the maps: house1.json)
  const h = JSON.parse(fs.readFileSync(`${process.env.BOXES_FROM}/${base}.json`, 'utf8')), raw = fs.readFileSync(`${process.env.BOXES_FROM}/${base}.bin`);
  const buf = raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength), set = new ColliderSet();
  const { count, offset, cover, covers } = h.colliders, C = new Float32Array(buf, offset, count * 8), K = new Uint8Array(buf, cover, count);
  for (let i = 0; i < count; i++) set.add({ cx: C[i * 8], cy: C[i * 8 + 1], cz: C[i * 8 + 2], hx: C[i * 8 + 3], hy: C[i * 8 + 4], hz: C[i * 8 + 5], yaw: C[i * 8 + 6], item: C[i * 8 + 7], cover: covers[K[i]] });
  for (const b of EDGE_WALLS) set.add({ cx: (b.x0 + b.x1) / 2, cy: (b.y0 + b.y1) / 2, cz: (b.z0 + b.z1) / 2, hx: (b.x1 - b.x0) / 2, hy: (b.y1 - b.y0) / 2, hz: (b.z1 - b.z0) / 2, cover: 'SOLID', item: EDGE_ITEM });
  set.build();
  const boxes = new Map();
  for (const d of world.doors.list) boxes.set(d.item, (() => { const b = { x0: Infinity, y0: Infinity, z0: Infinity, x1: -Infinity, y1: -Infinity, z1: -Infinity }; return b; })());
  for (const ds of world.shots.doorSets) { const T = ds.tris, b = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity]; for (let i = 0; i < T.length; i++) { const a = i % 3; b[a] = Math.min(b[a], T[i]); b[a + 3] = Math.max(b[a + 3], T[i]); } boxes.set(ds.door.item, b); }
  world.colliders = set; world.doors = createDoors(set, boxes);   // the old doors: one box each, from the leaf's bounds
  world.shots = createShots(world.header, world.buffer, world.doors, EDGE_WALLS);
}
const { colliders, shots, header } = world;
// the outside doors open (as in play once someone's through), so the walk reaches inside and rays meet the open leaves
for (const d of world.doors.list) { world.doors.open(d); d.t = 1; d.state = 'opening'; }
world.doors.update(0); world.doors.events.length = 0;
const walkItems = new Set(colliders.boxes.map(b => b.item));
for (const d of world.doors.list) walkItems.add(d.item);
walkItems.add(EDGE_ITEM);
const nameOf = item => item === EDGE_ITEM ? 'lot edge' : header.items[item]?.name ?? `#${item}`;

// the true size of a mismatch: from the box's hit point to the piece's nearest drawn triangle, or from the drawn hit point to
// the piece's nearest box (an along-the-ray gap is huge for a ray that just clips a box's corner)
const trisOf = new Map();
for (let i = 0; i < shots.triangles; i++) { const it = shots.triItem[i]; (trisOf.get(it) || trisOf.set(it, []).get(it)).push([shots.tris, i]); }
for (const ds of shots.doorSets) { // each door's leaf as it stands now (open): its shut triangles turned about the hinge or lifted
  const d = ds.door, T = Float32Array.from(ds.tris), c = Math.cos(d.angle), sn = Math.sin(d.angle);
  for (let v = 0; v < T.length; v += 3) {
    if (d.kind === 'rollup') { T[v + 1] += d.lift; continue; }
    const dx = T[v] - d.hingeX, dz = T[v + 2] - d.hingeZ;
    T[v] = d.hingeX + dx * c + dz * sn; T[v + 2] = d.hingeZ - dx * sn + dz * c;
  }
  const l = []; for (let i = 0; i < T.length / 9; i++) l.push([T, i]); trisOf.set(d.item, l);
}
const boxesOf = new Map();
for (const b of [...colliders.boxes, ...colliders.moving]) (boxesOf.get(b.item) || boxesOf.set(b.item, []).get(b.item)).push(b);
function toTri(p, [T, i]) {   // point-triangle distance (Ericson, Real-Time Collision Detection 5.1.5)
  const o = i * 9, a = [T[o], T[o + 1], T[o + 2]], b = [T[o + 3], T[o + 4], T[o + 5]], c = [T[o + 6], T[o + 7], T[o + 8]];
  const sub = (u, v) => [u[0] - v[0], u[1] - v[1], u[2] - v[2]], dot = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
  const ab = sub(b, a), ac = sub(c, a), ap = sub(p, a), d1 = dot(ab, ap), d2 = dot(ac, ap);
  const at = (u, v, w) => Math.hypot(p[0] - (a[0] * u + b[0] * v + c[0] * w), p[1] - (a[1] * u + b[1] * v + c[1] * w), p[2] - (a[2] * u + b[2] * v + c[2] * w));
  if (d1 <= 0 && d2 <= 0) return at(1, 0, 0);
  const bp = sub(p, b), d3 = dot(ab, bp), d4 = dot(ac, bp);
  if (d3 >= 0 && d4 <= d3) return at(0, 1, 0);
  const vc = d1 * d4 - d3 * d2;
  if (vc <= 0 && d1 >= 0 && d3 <= 0) { const v = d1 / (d1 - d3); return at(1 - v, v, 0); }
  const cp = sub(p, c), d5 = dot(ab, cp), d6 = dot(ac, cp);
  if (d6 >= 0 && d5 <= d6) return at(0, 0, 1);
  const vb = d5 * d2 - d1 * d6;
  if (vb <= 0 && d2 >= 0 && d6 <= 0) { const w = d2 / (d2 - d6); return at(1 - w, 0, w); }
  const va = d3 * d6 - d5 * d4;
  if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) { const w = (d4 - d3) / ((d4 - d3) + (d5 - d6)); return at(0, 1 - w, w); }
  const den = 1 / (va + vb + vc), v = vb * den, w = vc * den;
  return at(1 - v - w, v, w);
}
const toDrawn = (p, item) => { let m = Infinity; for (const ti of trisOf.get(item) || []) m = Math.min(m, toTri(p, ti)); return m; };
const toBox = (p, item) => {
  let m = Infinity;
  for (const b of boxesOf.get(item) || []) {
    const dx = p[0] - b.cx, dz = p[2] - b.cz, u = dx * b.cos - dz * b.sin, w = dx * b.sin + dz * b.cos;
    m = Math.min(m, Math.hypot(Math.max(0, Math.abs(u) - b.hx), Math.max(0, Math.abs(p[1] - b.cy) - b.hy), Math.max(0, Math.abs(w) - b.hz)));
  }
  return m;
};

// the map's floors (House 1: ground y 0.5, upper 3.5); a spot is on the highest floor it stands no more than 1 m under
const LEVELS = world.map.levels.slice().sort((a, b) => a.y - b.y);
const levelOf = y => LEVELS.reduce((best, lv) => (y >= lv.y - 1 ? lv : best), LEVELS[0]).name;
const flags = { invisible: [], walkInto: [], hole: [] };
const gaps = [0, 0, 0, 0];   // matched hits: <= 2 cm, <= 5 cm, <= 10 cm, more
let spots = 0, rays = 0;
const spotsBy = Object.fromEntries(LEVELS.map(lv => [lv.name, []]));
const fits = (x, y, z) => colliders.pushOut({ x, z }, FOOT.radius, y + FOOT.step, y + FOOT.height, 1) === 0;   // as the walk's own test (player.js)
// every candidate spot on a grid, on each floor
const cand = new Map(), key = (i, j, l) => `${i},${j},${l}`;
const NX = Math.round((LOT.x[1] - LOT.x[0]) / STEP), NZ = Math.round((LOT.z[1] - LOT.z[0]) / STEP);
for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) { // every surface a body fits on in this cell, top down (stairs included)
  const x = LOT.x[0] + (i + 0.5) * STEP, z = LOT.z[0] + (j + 0.5) * STEP;
  let below = LOT.top ?? 7, l = 0;
  for (;;) {
    const y = colliders.floorAt(x, z, FOOT.radius * 0.6, below);
    if (y === -Infinity || y < (LOT.bottom ?? -1)) break;
    if (fits(x, y, z)) cand.set(key(i, j, l++), { i, j, l: l - 1, x, y, z, level: levelOf(y) });
    below = y - 0.5;
  }
}
// only spots a player can walk to from the spawn: a walk between neighbours in 0.1 m steps, never stepping up more than the step
function walks(a, b) {
  const n = Math.ceil(STEP / 0.1);
  let y = a.y;
  for (let k = 1; k <= n; k++) {
    const x = a.x + (b.x - a.x) * k / n, z = a.z + (b.z - a.z) * k / n;
    const f = colliders.floorAt(x, z, FOOT.radius * 0.6, y + FOOT.step);
    if (f === -Infinity || !fits(x, f, z)) return false;
    y = f;
  }
  return Math.abs(y - b.y) < 0.05;
}
const SPAWN = world.map.audit?.spawn || world.map.spawn;   // (House 1's: the sidewalk, x 4.5 z -1.5)
let seed = null, bestD = Infinity;
for (const c of cand.values()) { const dd = Math.hypot(c.x - SPAWN.x, c.z - SPAWN.z) + Math.abs(c.y); if (dd < bestD) { bestD = dd; seed = c; } }
const reached = new Set([key(seed.i, seed.j, seed.l)]), queue = [seed];
while (queue.length) {
  const a = queue.shift();
  for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (let l = 0; l < 6; l++) {
    const k = key(a.i + di, a.j + dj, l), b = cand.get(k);
    if (b && !reached.has(k) && walks(a, b)) { reached.add(k); queue.push(b); }
  }
}
const unreached = cand.size - reached.size;
// where a player can and can't walk, for a plan of the reach (.verify/audit/reach.json: [x, y, z, reached])
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(`${OUT}/reach.json`, JSON.stringify([...cand].map(([k, c]) => [+c.x.toFixed(2), +c.y.toFixed(2), +c.z.toFixed(2), reached.has(k) ? 1 : 0])));
for (const k of reached) {
  const { x, y, z, level, i: ci, j: cj } = cand.get(k), lv = { name: level };
  if (ci % 2 === 0 && cj % 2 === 0) {
    spots++; spotsBy[lv.name].push([x, z]);
    for (const h of HEIGHTS) for (let k = 0; k < DIRS; k++) {
      const a = (k + 0.5) / DIRS * Math.PI * 2, o = { x, y: y + h, z }, d = { x: Math.cos(a), y: 0, z: Math.sin(a) };
      rays++;
      // each looked for a little past the reach, so a hit just beyond it still counts as a match
      const box = colliders.raycast(o.x, o.y, o.z, d.x, d.y, d.z, REACH + 0.6);
      const drawn = shots.first(o, d, REACH + 0.6, item => !walkItems.has(item));
      const tb = box ? box.t : Infinity, td = drawn ? drawn.t : Infinity;
      if (Math.min(tb, td) > REACH) continue;
      if (tb < td - TOL) {
        const at = [o.x + d.x * tb, o.y, o.z + d.z * tb], gap = toDrawn(at, box.box.item);
        if (gap > TOL) flags.invisible.push({ level: lv.name, at, item: box.box.item, gap, o, d, box: box.box });
      } else if (td < tb - TOL) {
        // a walk-into only where a body could stand against the drawn surface (one already blocked short of it never touches it)
        const at = [drawn.x, drawn.y, drawn.z], gap = toBox(at, drawn.item), back = td - FOOT.radius - 0.01;
        if (gap > TOL && back > 0 && fits(o.x + d.x * back, y, o.z + d.z * back)) flags.walkInto.push({ level: lv.name, at, item: drawn.item, gap, o, d });
      }
      else if (box && drawn) { const g = Math.abs(tb - td); gaps[g <= 0.02 ? 0 : g <= 0.05 ? 1 : g <= 0.1 ? 2 : 3]++; }
    }
    // rounds going down meet the floor
    for (let k = 0; k < 8; k++) {
      const a = k / 8 * Math.PI * 2, o = { x, y: y + 1.6, z }, d = { x: Math.cos(a) * 0.5, y: -0.866, z: Math.sin(a) * 0.5 };
      rays++;
      if (!shots.first(o, d, 30)) flags.hole.push({ level: lv.name, at: [x, y, z] });
    }
  }
}

// group the flags by piece
const big = list => byItem(list.filter(f => f.gap > 0.2));
const mid = list => byItem(list.filter(f => f.gap > 0.1 && f.gap <= 0.2));
const byItem = list => {
  const m = new Map();
  for (const f of list) { const k = `${nameOf(f.item)} #${f.item}`; const e = m.get(k) || { piece: k, rays: 0, at: f.at.map(v => +v.toFixed(2)), worst: 0 }; e.rays++; e.worst = Math.max(e.worst, +f.gap.toFixed(3)); m.set(k, e); }
  return [...m.values()].sort((a, b) => b.rays - a.rays);
};
const hist = list => { const h = { '5-10cm': 0, '10-20cm': 0, '20-50cm': 0, 'over 50cm': 0 }; for (const f of list) h[f.gap <= 0.1 ? '5-10cm' : f.gap <= 0.2 ? '10-20cm' : f.gap <= 0.5 ? '20-50cm' : 'over 50cm']++; return h; };
const report = {
  when: new Date().toISOString(), fast: FAST, spots, unreachable: unreached, rays, ms: Math.round(performance.now() - t0),
  invisibleWalls: { rays: flags.invisible.length, by: hist(flags.invisible), pieces: byItem(flags.invisible) },
  walkInto: { rays: flags.walkInto.length, by: hist(flags.walkInto), pieces: byItem(flags.walkInto) },
  over20cm: { invisible: big(flags.invisible), walkInto: big(flags.walkInto) },
  from10to20cm: { invisible: mid(flags.invisible), walkInto: mid(flags.walkInto) },
  holes: flags.hole.length,
  matchedGaps: { le2cm: gaps[0], le5cm: gaps[1], le10cm: gaps[2], more: gaps[3] },
  rounds: { triangles: shots.triangles, note: 'traced against the drawn triangles: what you see is what you hit' },
};
fs.writeFileSync(`${OUT}/report.json`, JSON.stringify(report, null, 1));

// plans
const S = 16, W = (LOT.x[1] - LOT.x[0]) * S, H = (LOT.z[1] - LOT.z[0]) * S;
for (const lv of LEVELS) {
  const img = new Uint8Array(W * H * 3).fill(250);
  const put = (x, z, c) => { const px = Math.floor((x - LOT.x[0]) * S), pz = Math.floor((z - LOT.z[0]) * S); if (px >= 0 && pz >= 0 && px < W && pz < H) img.set(c, (pz * W + px) * 3); };
  const band = [lv.y + 0.4, lv.y + 1.8];   // above the floor and the step (House 1: 0.9-2.3, 3.9-5.3)
  for (const b of colliders.boxes) {   // boxes' footprints in the body band
    if (b.cy + b.hy < band[0] || b.cy - b.hy > band[1]) continue;
    for (let u = -b.hx; u <= b.hx; u += 0.5 / S) for (let w = -b.hz; w <= b.hz; w += 0.5 / S) put(b.cx + u * b.cos + w * b.sin, b.cz - u * b.sin + w * b.cos, [195, 195, 195]);
  }
  // drawn surfaces cut at waist height
  const T = shots.bvh.tris, cy = (band[0] + band[1]) / 2 - 0.4;
  for (let i = 0; i < shots.bvh.count; i++) {
    const o = i * 9, pts = [];
    for (const [a, b] of [[0, 3], [3, 6], [6, 0]]) {
      const ya = T[o + a + 1], yb = T[o + b + 1];
      if ((ya - cy) * (yb - cy) < 0) { const s = (cy - ya) / (yb - ya); pts.push([T[o + a] + (T[o + b] - T[o + a]) * s, T[o + a + 2] + (T[o + b + 2] - T[o + a + 2]) * s]); }
    }
    if (pts.length === 2) { const n = Math.ceil(Math.hypot(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]) * S * 2) + 1; for (let k = 0; k <= n; k++) put(pts[0][0] + (pts[1][0] - pts[0][0]) * k / n, pts[0][1] + (pts[1][1] - pts[0][1]) * k / n, [40, 130, 60]); }
  }
  for (const [x, z] of spotsBy[lv.name]) put(x, z, [150, 150, 230]);
  const mark = (f, c) => { for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) put(f.at[0] + dx / S, f.at[2] + dz / S, c); };
  flags.invisible.filter(f => f.level === lv.name).forEach(f => mark(f, [230, 30, 30]));
  flags.walkInto.filter(f => f.level === lv.name).forEach(f => mark(f, [30, 60, 230]));
  fs.writeFileSync(`${OUT}/${lv.name}.png`, png(W, H, img));
}

console.log(`colliders audit, ${MAP} (${FAST ? 'fast' : 'full'}): ${spots} standing spots a player can walk to (${unreached} more can't be reached), ${rays} rays, ${report.ms} ms`);
console.log(`  invisible walls: ${flags.invisible.length} rays on ${report.invisibleWalls.pieces.length} pieces ${JSON.stringify(report.invisibleWalls.by)}`);
for (const p of report.invisibleWalls.pieces.slice(0, 12)) console.log(`    ${p.piece}: ${p.rays} rays, up to ${p.worst} m, e.g. at ${p.at.join(', ')}`);
console.log(`  walk into drawn (no box): ${flags.walkInto.length} rays on ${report.walkInto.pieces.length} pieces ${JSON.stringify(report.walkInto.by)}`);
for (const p of report.walkInto.pieces.slice(0, 12)) console.log(`    ${p.piece}: ${p.rays} rays, up to ${p.worst} m, e.g. at ${p.at.join(', ')}`);
console.log('  over 20 cm, invisible walls by piece: ' + report.over20cm.invisible.slice(0, 25).map(p => `${p.piece} ${p.rays}`).join('; '));
console.log('  10-20 cm, invisible walls by piece: ' + report.from10to20cm.invisible.slice(0, 25).map(p => `${p.piece} ${p.rays}`).join('; '));
console.log('  over 20 cm, walk-intos by piece: ' + report.over20cm.walkInto.slice(0, 15).map(p => `${p.piece} ${p.rays}`).join('; '));
console.log(`  holes under a round: ${flags.hole.length}`);
console.log(`  box vs drawn where both: <=2 cm ${gaps[0]}, <=5 cm ${gaps[1]}, <=10 cm ${gaps[2]}, more ${gaps[3]}`);
console.log(`  plans and report: ${OUT}/`);
console.log('  spots by floor: ' + Object.entries(spotsBy).map(([k, v]) => `${k} ${v.length}`).join(', '));
// --check (npm run checks): fail on any walk-into, any hole a round falls through, any invisible wall over 20 cm, or a floor
// nobody can reach (the stairs broken)
if (process.argv.includes('--check')) {
  const bad = [];
  if (flags.walkInto.length) bad.push(`${flags.walkInto.length} walk-into rays`);
  if (flags.hole.length) bad.push(`${flags.hole.length} holes`);
  const over = flags.invisible.filter(f => f.gap > 0.2).length;
  if (over) bad.push(`${over} invisible-wall rays over 20 cm`);
  for (const [lv, s] of Object.entries(spotsBy)) if (s.length < 50) bad.push(`only ${s.length} spots reached on the ${lv} floor`);
  console.log(bad.length ? `FAIL colliders audit: ${bad.join(', ')}` : 'ok   colliders audit: no walk-intos, no holes, no invisible wall over 20 cm, every floor reached');
  if (bad.length) process.exit(1);
}
if (STRICT && (flags.invisible.length || flags.walkInto.length || flags.hole.length)) process.exit(1);
if (process.env.SHOW) { // SHOW=<item>: a few of that piece's invisible-wall rays
  for (const f of flags.invisible.filter(f => f.item === Number(process.env.SHOW) && f.gap > 0.2).slice(0, 6)) {
    const b = f.box;
    console.log('ray', [f.o.x, f.o.y, f.o.z].map(v => v.toFixed(2)).join(','), 'dir', f.d.x.toFixed(2), f.d.z.toFixed(2), 'gap', f.gap.toFixed(2),
      'box', [b.cx, b.cy - b.hy, b.cy + b.hy, b.cz, b.hx, b.hz].map(v => v.toFixed(2)).join(' '));
  }
}
if (process.env.SHOWW) for (const f of flags.walkInto.filter(f => f.item === Number(process.env.SHOWW)).slice(0, 5)) console.log('walk', [f.o.x, f.o.y, f.o.z].map(v => v.toFixed(2)).join(','), 'dir', f.d.x.toFixed(2), f.d.z.toFixed(2), 'at', f.at.map(v => v.toFixed(2)).join(','), 'gap', f.gap.toFixed(2));
