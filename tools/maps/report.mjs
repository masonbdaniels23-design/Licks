// node tools/maps/report.mjs [map, house1] [out dir, .verify/maps/<map>]: what any map is like to play, headless, from its walk
// map (src/bots/navmap.js, the bots' own) and its drawn triangles (world.castRound, as a round or a bot's eye sees):
//   VAN FAIRNESS  each van spot's walk to the loot spots (THE LICK's, src/lick/world.js), to what a round stocks (100 seeded
//                 stockings) and to THE SAFE's four spots, its ways into the house; the spread between the vans
//   ROOM EXITS    every room's ways out (doorways, arches, the stairs; through the outside doors open); a room with one is a DEAD END
//   SIGHTLINES    the longest clear lines at eye height between places a player can stand (glass and see-through clutter don't
//                 block), and how many run over 25 m
//   COVERAGE      floors a body fits on that the walk map never reaches from inside the house (a room nobody can get into)
// Writes report.md, report.json and plan-<level>.png (rooms in their tints, walls, cover, glass, the stairs, loot spots, the
// safes, the vans and their walks to them, the longest sightlines, unreachable floor in red) to the out dir; prints the summary.
// --check: exit 1 on an unreachable room or a van spread over 15% (the checks run it on the sample).
import fs from 'node:fs';
import { loadMapNode } from '../../src/world/mapNode.js';
import { buildNavMap, NAV } from '../../src/bots/navmap.js';
import { buildPosts, buildRoomGraph, roomAt } from '../../src/bots/rooms.js';
import { vanPieces, buildLickMap, vanDistance, lickVans } from '../../src/lick/world.js';
import { createSim } from '../../src/core/sim.js';
import { createLick } from '../../src/lick/game.js';
import { openDoor } from '../../src/core/duel.js';
import { FOOT } from '../../src/player/tuning.js';
import { png } from '../audit/png.mjs';
import { prettyJSON } from './json.mjs';

// the 3x5 font
const FONT = Object.fromEntries(Object.entries({
  A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110', E: '111100110100111', F: '111100110100100',
  G: '011100101101011', H: '101101111101101', I: '111010010010111', J: '001001001101010', K: '101101110101101', L: '100100100100111',
  M: '101111111101101', N: '110101101101101', O: '010101101101010', P: '110101110100100', Q: '010101101110011', R: '110101110101101',
  S: '011100010001110', T: '111010010010010', U: '101101101101111', V: '101101101101010', W: '101101111111101', X: '101101010101101',
  Y: '101101010010010', Z: '111001010100111', 0: '111101101101111', 1: '010110010010111', 2: '110001010100111', 3: '110001010001110',
  4: '101101111001001', 5: '111100110001110', 6: '011100111101111', 7: '111001010010010', 8: '111101111101111', 9: '111101111001110',
  '-': '000000111000000', '.': '000000000000010', "'": '010010000000000', ' ': '000000000000000', '?': '110001010000010', '(': '010100100100010', ')': '010001001001010',
}));

const args = process.argv.slice(2).filter(a => !a.startsWith('--'));
const MAP = args[0] || process.env.MAP || 'house1', OUT = args[1] || `.verify/maps/${MAP}`, CHECK = process.argv.includes('--check');
const t0 = performance.now();
const world = loadMapNode(MAP, m => vanPieces(m.vans));   // every van spot stands in the world (a third one too)
const map = world.map, vans = map.vans;
for (const d of world.doors.list) openDoor(world.doors, d);   // (as the walk map is built: through the open doors)
const nav = buildNavMap(world.colliders), posts = buildPosts(nav, world), graph = buildRoomGraph(nav, posts);
const lick = buildLickMap(nav, graph, world, vans);
const rooms = graph.rooms, R = i => rooms[i].name;
const round1 = v => Math.round(v * 10) / 10;
const stats = a => { const s = a.filter(Number.isFinite).sort((x, y) => x - y); return s.length ? { mean: s.reduce((x, y) => x + y, 0) / s.length, median: s[s.length >> 1], min: s[0], max: s[s.length - 1], n: s.length } : { mean: NaN, median: NaN, min: NaN, max: NaN, n: 0 }; };

// ---- van fairness ----
// THE SAFE's spots (map.json safes), and what a round stocks: 100 seeded stockings by the game itself (src/lick/game.js), each van's
// value-weighted walk to them
const safes = lick.safes || [];
const lick2 = buildLickMap(nav, graph, world, lickVans());
const stocked = (() => {
  const sim = createSim(world);
  for (const id of ['a', 'b']) sim.addPlayer({ id, infiniteSpare: false });
  const w = [0, 0], walk = [0, 0];
  for (let seed = 1; seed <= 100; seed++) {
    const L = createLick(sim, lick2, nav, { crews: [['a'], ['b']], seed });
    L.start();
    for (const l of L.loot) { const s = nav.nearest(l.foot.x, l.foot.y, l.foot.z); for (const i of [0, 1]) { walk[i] += lick2.fields[i][s] * l.value; w[i] += l.value; } }
    sim.mods.length = 0; sim.targets.length = 0;
  }
  return { van: lick2.vans.map(v => v.id), walk: walk.map((x, i) => round1(x / w[i])), perRound: round1(w[0] / 100) };
})();
// the ways into the house: openings between an outside room and an inside one
const entrances = graph.openings.filter(o => !!rooms[o.a].room.outside !== !!rooms[o.b].room.outside).map(o => ({ ...o, inside: rooms[o.a].room.outside ? o.b : o.a, s: nav.nearest(o.at.x, o.at.y, o.at.z, 1.5) }));
const floorsOf = (map.levels.length ? map.levels : [{ name: 'ground', y: 0 }]).slice().sort((a, b) => a.y - b.y);
const levelName = y => floorsOf.reduce((best, l) => (y >= l.y - 1 ? l : best), floorsOf[0]).name;
const fair = vans.map((v, i) => {
  const F = lick.fields[i], loot = stats(lick.spots.map(s => s.d[i]));
  const ways = entrances.map(e => ({ via: `${R(e.inside)} (${round1(e.at.x)}, ${round1(e.at.z)})`, to: F[e.s] }))
    .filter(w => Number.isFinite(w.to)).sort((a, b) => a.to - b.to);
  return {
    van: v.id, side: v.side || (v.house > 0 ? 'N' : 'S'), at: [v.x, v.z], zone: lick.zones[i].length, lick: i < 2,
    loot: { mean: round1(loot.mean), median: round1(loot.median), min: round1(loot.min), max: round1(loot.max), spots: loot.n },
    // by floor: equal means can hide one van near the ground floor's loot and the other near the basement's (the bots go for
    // worth over walk, and upstairs items are worth more: src/lick/tuning.js LOOT)
    byFloor: Object.fromEntries(floorsOf.map(lv => [lv.name, round1(stats(lick.spots.filter(s => levelName(s.y) === lv.name).map(s => s.d[i])).mean)]).filter(([, m]) => Number.isFinite(m))),
    safes: safes.map(sf => ({ room: sf.room, walk: round1(sf.d[i]) })),
    safe: safes.length ? round1(safes.reduce((a, sf) => a + sf.d[i], 0) / safes.length) : null,   // (the mean: one of the four is live)
    stocked: stocked.van.indexOf(v.id) >= 0 ? stocked.walk[stocked.van.indexOf(v.id)] : null,
    nearestDoor: ways[0] ? { via: ways[0].via, walk: round1(ways[0].to) } : null,
    doorsWithin10m: ways.filter(w => w.to <= ways[0].to + 10).length,
  };
});
const spread = k => { const a = fair.filter(f => f.lick).map(f => (k === 'safe' ? f.safe : k === 'stocked' ? f.stocked : f.loot.mean)).filter(Number.isFinite); return a.length > 1 ? { m: round1(Math.max(...a) - Math.min(...a)), pct: round1(100 * (Math.max(...a) - Math.min(...a)) / (a.reduce((x, y) => x + y, 0) / a.length)) } : { m: 0, pct: 0 }; };
const fairness = { loot: spread('loot'), stocked: spread('stocked'), safe: spread('safe') };
// floor by floor: equal means can hide one van nearer the ground floor's loot and the other the upstairs' (the bots go for worth over
// walk, and upstairs items are dearer): flag a floor where THE LICK's two vans' walks differ by over 3 m and 12%
const pair = fair.filter(f => f.lick);
fairness.floors = pair.length === 2 ? Object.keys(pair[0].byFloor).filter(k => k in pair[1].byFloor).map(k => {
  const a = pair[0].byFloor[k], b = pair[1].byFloor[k], d = round1(Math.abs(a - b)), uneven = d > 3 && d > 0.12 * (a + b) / 2;
  return { floor: k, [pair[0].van]: a, [pair[1].van]: b, diff: d, nearer: a < b ? pair[0].van : pair[1].van, uneven, spots: lick.spots.filter(s => levelName(s.y) === k).length };
}) : [];
const unevenFloors = fairness.floors.filter(f => f.uneven);
const flags = [];
if (fairness.stocked.pct > 5) flags.push(`a round's stocked loot ${fairness.stocked.m} m (${fairness.stocked.pct}%) apart`);
if (fairness.loot.pct > 10) flags.push(`the set spots ${fairness.loot.m} m (${fairness.loot.pct}%) apart (the stock evens it per round)`);
if (fairness.safe.pct > 15) flags.push(`the safes ${fairness.safe.m} m (${fairness.safe.pct}%) apart on average`);
if (unevenFloors.length) flags.push(`uneven by floor${fairness.loot.pct <= 10 ? ' though the means match' : ''}: ${unevenFloors.map(f => `${f.floor} nearer ${f.nearer} by ${f.diff} m`).join(', ')}`);
fairness.verdict = pair.length < 2 ? 'fewer than two vans' : flags.length ? `CHECK THE BOTS' ROUNDS: ${flags.join('; ')}` : 'even: the walks match overall and floor by floor';

// ---- room exits ----
const roomList = rooms.map(r => {
  const ways = r.exits.map(e => ({ to: R(e.to), at: [round1(e.at.x), round1(e.at.y), round1(e.at.z)], stairs: Math.abs(e.at.y - r.room.floor) > 0.6 || rooms[e.to].room.floor !== r.room.floor }));
  return { room: r.name, floor: r.room.floor, outside: !!r.room.outside, exits: ways.length, to: [...new Set(ways.map(w => w.to))], deadEnd: ways.length < 2, reached: !!r.post };
});

// ---- sightlines: from a 2 m sample of standing spots, 48 headings at eye height; a line's far end must be near a spot too ----
const sights = [];
const step = Math.max(1, Math.round(2 / NAV.step)), cellI = s => Math.round((nav.X[s] - map.lot.x[0]) / NAV.step - 0.5), cellJ = s => Math.round((nav.Z[s] - map.lot.z[0]) / NAV.step - 0.5);
const see = h => h.material !== 'GLASS' && h.material !== 'SEE-THROUGH';
for (let s = 0; s < nav.count; s++) {
  if (cellI(s) % step || cellJ(s) % step) continue;
  const eye = { x: nav.X[s], y: nav.Y[s] + FOOT.eye, z: nav.Z[s] };
  for (let k = 0; k < 48; k++) {
    const a = k / 48 * Math.PI * 2, d = { x: Math.cos(a), y: 0, z: Math.sin(a) };
    const hit = world.castRound(eye, d, 80).find(see), far = hit ? hit.distance : 80;
    // walk back from the far end to where a player could stand (a spot within 0.8 m, its eye about level)
    for (let t = far - 0.4; t > 8; t -= 0.5) {
      const px = eye.x + d.x * t, pz = eye.z + d.z * t;
      if (px < map.lot.x[0] || px > map.lot.x[1] || pz < map.lot.z[0] || pz > map.lot.z[1]) continue;   // (nav.nearest's cells alias outside the lot)
      const q = nav.nearest(px, nav.Y[s], pz, 0.8);
      if (q >= 0 && Math.hypot(nav.X[q] - px, nav.Z[q] - pz) < 0.8 && Math.abs(nav.Y[q] - nav.Y[s]) < 0.6) { sights.push({ a: [eye.x, nav.Y[s], eye.z], b: [nav.X[q], nav.Y[q], nav.Z[q]], len: t }); break; }
    }
  }
}
sights.sort((x, y) => y.len - x.len);
const inRoom = p => { const r = roomAt(p[0], p[1], p[2]); return !!r && !r.outside; };
const distinct = (list, n) => {
  const out = [];
  for (const l of list) {
    const same = out.find(o => (Math.hypot(o.a[0] - l.a[0], o.a[2] - l.a[2]) < 4 && Math.hypot(o.b[0] - l.b[0], o.b[2] - l.b[2]) < 4) || (Math.hypot(o.a[0] - l.b[0], o.a[2] - l.b[2]) < 4 && Math.hypot(o.b[0] - l.a[0], o.b[2] - l.a[2]) < 4));
    if (!same) out.push(l);
    if (out.length >= n) break;
  }
  return out;
};
const longest = distinct(sights, 5), longestIn = distinct(sights.filter(l => inRoom(l.a) && inRoom(l.b)), 5), longestMixed = distinct(sights.filter(l => inRoom(l.a) !== inRoom(l.b)), 3);
const where = p => { const r = roomAt(p[0], p[1], p[2]); return r ? r.name : 'between rooms'; };
const describe = kind => l => ({ kind, length: round1(l.len), from: `${where(l.a)} (${round1(l.a[0])}, ${round1(l.a[2])})`, to: `${where(l.b)} (${round1(l.b[0])}, ${round1(l.b[2])})`, a: l.a, b: l.b });
const sightList = [...longestIn.map(describe('inside')), ...longestMixed.map(describe('in to out')), ...longest.map(describe('anywhere'))];
const over25 = sights.filter(l => l.len > 25).length, over25in = sights.filter(l => l.len > 25 && inRoom(l.a) && inRoom(l.b)).length;
// ---- high ground (elevation): outside spots raised over the ground floor (0.3 m+) that see into the house: an eye (1.6 m) to an
// eye on the ground floor, clear (glass and clutter see-through), within 40 m; 2 m samples of both ----
const pad = map.navSeed?.y ?? 0, sampled = s => cellI(s) % step === 0 && cellJ(s) % step === 0;
const highSpots = [], inSpots = [];
for (let s = 0; s < nav.count; s++) {
  if (!sampled(s)) continue;
  const p = [nav.X[s], nav.Y[s], nav.Z[s]];
  if (roomAt(p[0], p[1], p[2])?.outside && nav.Y[s] - pad > 0.3) highSpots.push(s);   // (outside: an outside room's, not a stair's)
  else if (inRoom(p) && Math.abs(nav.Y[s] - pad) < 0.3) inSpots.push(s);
}
const high = { spots: highSpots.length, seeIn: 0, lines: 0, longest: 0, from: null, to: null, rise: 0 };
for (const s of highSpots) {
  const eye = { x: nav.X[s], y: nav.Y[s] + FOOT.eye, z: nav.Z[s] };
  let any = false;
  for (const q of inSpots) {
    const to = { x: nav.X[q], y: nav.Y[q] + FOOT.eye, z: nav.Z[q] }, L = Math.hypot(to.x - eye.x, to.y - eye.y, to.z - eye.z);
    if (L > 40 || L < 1) continue;
    const d = { x: (to.x - eye.x) / L, y: (to.y - eye.y) / L, z: (to.z - eye.z) / L };
    if (world.castRound(eye, d, L - 0.3).some(see)) continue;
    any = true; high.lines++;
    if (L > high.longest) Object.assign(high, { longest: round1(L), from: `${where([eye.x, nav.Y[s], eye.z])} (${round1(eye.x)}, ${round1(eye.z)}, +${round1(nav.Y[s] - pad)} m)`, to: `${where([to.x, nav.Y[q], to.z])} (${round1(to.x)}, ${round1(to.z)})` });
  }
  if (any) { high.seeIn++; high.rise = Math.max(high.rise, round1(nav.Y[s] - pad)); }
}

// ---- coverage: every surface a body fits on, on a 0.5 m grid, against the walk map ----
const lot = map.lot, C = 0.5, unreached = new Map();
let floorCells = 0;
const fits = (x, y, z) => world.colliders.pushOut({ x, z }, FOOT.radius, y + FOOT.step, y + FOOT.height, 1) === 0;
for (let x = lot.x[0] + C / 2; x < lot.x[1]; x += C) for (let z = lot.z[0] + C / 2; z < lot.z[1]; z += C) {
  let below = lot.top ?? 7;
  for (let l = 0; l < 12; l++) {
    const y = world.colliders.floorAt(x, z, FOOT.radius * 0.6, below);
    if (y === -Infinity || y < (lot.bottom ?? -1)) break;
    below = y - 0.5;
    const r = roomAt(x, y, z);
    if (!r || Math.abs(y - r.floor) > 0.3 || !fits(x, y, z)) continue;   // a roof, a table top, the stairs: not a room's floor
    floorCells++;
    const q = nav.nearest(x, y, z, 0.6);
    if (q < 0 || Math.abs(nav.Y[q] - y) > 0.45) { const u = unreached.get(r.name) || unreached.set(r.name, { room: r.name, cells: 0, at: [], level: r.floor }).get(r.name); u.cells++; u.at.push([x, y, z]); }
  }
}
const lost = [...unreached.values()].map(u => ({ room: u.room, area: u.cells * C * C, e: u.at[0].map(round1) })).filter(u => u.area >= 2).sort((a, b) => b.area - a.area);
const roomsUnreached = roomList.filter(r => !r.reached).map(r => r.room);
const lootZonesEmpty = (map.loot || []).filter(z => !lick.spots.some(s => Math.abs(s.x - z.x) <= z.hx && Math.abs(s.z - z.z) <= z.hz && Math.abs(s.y - z.y) < 1.5));

// ---- the plans: a picture per level ----
const S = 12, W = Math.ceil((lot.x[1] - lot.x[0]) * S), H = Math.ceil((lot.z[1] - lot.z[0]) * S);
const VAN_RGB = [[60, 110, 235], [225, 60, 50], [60, 170, 90], [200, 150, 40]];
const levels = (map.levels.length ? map.levels : [{ name: 'ground', y: 0 }]).slice().sort((a, b) => a.y - b.y);
const onLevel = (lv, y) => levels.reduce((best, l) => (y >= l.y - 1 ? l : best), levels[0]) === lv;
const images = [];
for (const lv of levels) {
  const img = new Uint8Array(W * H * 3).fill(38);
  const put = (x, z, c) => { const px = Math.floor((x - lot.x[0]) * S), pz = Math.floor((z - lot.z[0]) * S); if (px >= 0 && pz >= 0 && px < W && pz < H) img.set(c, (pz * W + px) * 3); };
  const fillRect = (x0, z0, x1, z1, c) => {
    const p0 = Math.round((x0 - lot.x[0]) * S), p1 = Math.round((x1 - lot.x[0]) * S), q0 = Math.round((z0 - lot.z[0]) * S), q1 = Math.round((z1 - lot.z[0]) * S);
    for (let px = Math.max(0, p0); px < Math.min(W, p1); px++) for (let pz = Math.max(0, q0); pz < Math.min(H, q1); pz++) img.set(c, (pz * W + px) * 3);
  };
  const dot = (x, z, r, c) => { for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) if (dx * dx + dz * dz <= r * r + 0.5) put(x + dx / S, z + dz / S, c); };
  const line = (a, b, c, dash = 0) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[2] - a[2]) * S); for (let k = 0; k <= n; k++) if (!dash || (k % (dash * 2)) < dash) put(a[0] + (b[0] - a[0]) * k / n, a[2] + (b[2] - a[2]) * k / n, c); };
  // rooms in their tints (House 1's in a palette), the outside a muted green
  map.rooms.forEach((r, i) => {
    if (!onLevel(lv, r.floor + 0.05)) return;
    const t = r.tint ? r.tint.map(v => Math.round(v * 200)) : r.outside ? [70, 92, 64] : [[150, 130, 100], [110, 135, 160], [140, 110, 140], [110, 150, 110], [160, 115, 105], [140, 140, 105]][i % 6];
    for (const b of r.boxes || [r.box]) fillRect(b[0][0], b[0][1], b[1][0], b[1][1], r.outside ? [70, 92, 64] : t);
  });
  // the walk map's spots on this level, lightened; the stairs (spots between floors) amber
  for (let s = 0; s < nav.count; s++) {
    if (!onLevel(lv, nav.Y[s])) continue;
    const between = !map.rooms.some(r => Math.abs(nav.Y[s] - r.floor) < 0.3);
    const px = Math.floor((nav.X[s] - lot.x[0]) * S), pz = Math.floor((nav.Z[s] - lot.z[0]) * S);
    for (let dx = 0; dx < NAV.step * S; dx++) for (let dz = 0; dz < NAV.step * S; dz++) {
      const o = ((pz + dz - 1) * W + px + dx - 1) * 3; if (o < 0 || o >= img.length) continue;
      if (between) img.set([215, 165, 70], o); else { img[o] = Math.min(255, img[o] + 28); img[o + 1] = Math.min(255, img[o + 1] + 28); img[o + 2] = Math.min(255, img[o + 2] + 28); }
    }
  }
  // what stands at body height: walls black, cover brown, glass cyan, the doors' leaves (open) dark red
  const band = [lv.y + 0.5, lv.y + 1.5];
  for (const b of [...world.colliders.boxes, ...world.colliders.moving]) {
    if (b.cy + b.hy < band[0] || b.cy - b.hy > band[1] || b.id === 'lot-edge') continue;
    const low = b.cy + b.hy < lv.y + 1.6;   // (a window's sill: glass colour; low furniture: cover)
    const c = b.door ? [150, 40, 40] : b.cover === 'GLASS' || (low && (b.cover === 'SOLID' || b.cover === 'WALL')) ? [120, 220, 240] : low ? [150, 100, 55] : b.cover === 'WOOD' ? [110, 75, 40] : [12, 12, 14];
    for (let u = -b.hx; u <= b.hx; u += 0.5 / S) for (let w = -b.hz; w <= b.hz; w += 0.5 / S) put(b.cx + u * b.cos + w * b.sin, b.cz - u * b.sin + w * b.cos, c);
  }
  // unreachable floor
  for (const u of unreached.values()) for (const p of u.at) if (onLevel(lv, p[1])) fillRect(p[0] - C / 2, p[2] - C / 2, p[0] + C / 2, p[2] + C / 2, [235, 40, 40]);
  // the vans' walks to each safe (dashed, in the van's colour), the vans, the loot spots, the safes
  vans.slice(0, 2).forEach((v, i) => {
    const seed = nav.pos(lick.zones[i][0] ?? nav.nearest(v.x, 0, v.z, 3));
    for (const sf of safes) {
      const path = seed && sf.id >= 0 && nav.path(seed, sf.stand);
      if (path) for (let k = 1; k < path.length; k++) if (onLevel(lv, path[k].y)) line([path[k - 1].x, 0, path[k - 1].z], [path[k].x, 0, path[k].z], VAN_RGB[i % 4], 3);
    }
  });
  if (lv.y === levels.find(l => l.y >= -0.5)?.y) vans.forEach((v, i) => { fillRect(v.x - v.hx, v.z - v.hz, v.x + v.hx, v.z + v.hz, VAN_RGB[i % 4]); text(v.id.toUpperCase(), v.x, v.z, [255, 255, 255]); });
  for (const s of lick.spots) if (onLevel(lv, s.y)) dot(s.x, s.z, 2, [250, 215, 60]);
  for (const sf of safes) if (onLevel(lv, sf.y)) { fillRect(sf.x - 0.5, sf.z - 0.5, sf.x + 0.5, sf.z + 0.5, [255, 255, 255]); fillRect(sf.x - 0.4, sf.z - 0.4, sf.x + 0.4, sf.z + 0.4, [230, 60, 220]); }
  // the longest sightlines starting on this level
  sightList.forEach(l => { if (onLevel(lv, l.a[1])) { line(l.a, l.b, l.kind === 'inside' ? [255, 255, 255] : l.kind === 'in to out' ? [160, 230, 255] : [190, 190, 190], l.kind === 'anywhere' ? 2 : 0); dot(l.a[0], l.a[2], 2, [255, 255, 255]); dot(l.b[0], l.b[2], 2, [255, 255, 255]); } });
  // room names
  for (const r of map.rooms) if (onLevel(lv, r.floor + 0.05)) { const b = (r.boxes || [r.box]).reduce((a, q) => ((q[1][0] - q[0][0]) * (q[1][1] - q[0][1]) > (a[1][0] - a[0][0]) * (a[1][1] - a[0][1]) ? q : a)); text(r.name, (b[0][0] + b[1][0]) / 2, (b[0][1] + b[1][1]) / 2, r.outside ? [200, 225, 190] : [255, 255, 255]); }
  const file = `plan-${lv.name.replace(/\W+/g, '-')}.png`;
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(`${OUT}/${file}`, png(W, H, img));
  images.push({ level: lv.name, file });

  // a tiny 3x5 font, two pixels a dot, centred, with a dark edge
  function text(str, x, z, c) {
    const s = str.toUpperCase(), k = 2, w = s.length * 4 * k - k;
    const px0 = Math.round((x - lot.x[0]) * S - w / 2), pz0 = Math.round((z - lot.z[0]) * S - 5 * k / 2);
    const plot = (px, pz, col) => { if (px >= 0 && pz >= 0 && px < W && pz < H) img.set(col, (pz * W + px) * 3); };
    for (const pass of [0, 1]) for (let i = 0; i < s.length; i++) {
      const g = FONT[s[i]] ?? FONT['?'];
      for (let row = 0; row < 5; row++) for (let col = 0; col < 3; col++) {
        if (g[row * 3 + col] !== '1') continue;
        for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) {
          const px = px0 + (i * 4 + col) * k + a, pz = pz0 + row * k + b;
          if (pass === 0) { for (const [ex, ez] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) plot(px + ex, pz + ez, [15, 15, 18]); } else plot(px, pz, c);
        }
      }
    }
  }
}

// ---- the report ----
const report = {
  map: MAP, title: map.title, when: new Date().toISOString(), ms: Math.round(performance.now() - t0),
  walkMap: { spots: nav.count, floorCellsChecked: floorCells }, lootSpots: lick.spots.length,
  safes: safes.map(sf => ({ room: sf.room, at: [round1(sf.x), round1(sf.y), round1(sf.z)], walk: sf.d.slice(0, 2).map(round1) })),
  stocked,
  vans: fair, fairness, rooms: roomList, deadEnds: roomList.filter(r => r.deadEnd).map(r => r.room),
  sightlines: { longest: sightList.map(({ a, b, ...l }) => l), over25m: over25, over25mInside: over25in, of: sights.length },
  highGround: high,
  coverage: { unreachableRooms: roomsUnreached, unreachableFloor: lost, emptyLootZones: lootZonesEmpty.map(z => [z.x, z.y, z.z]) },
  images,
};
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(`${OUT}/report.json`, prettyJSON(report) + '\n');
const md = [];
md.push(`# ${map.title}: the map report`, '', `\`node tools/maps/report.mjs ${MAP}\`, ${report.when.slice(0, 10)}. The walk map has ${nav.count} spots; THE LICK has ${lick.spots.length} loot spots${map.lootSpots ? ' (the map\'s set spots)' : ' (on the walk map)'} and ${safes.length} safes (${safes.map(sf => sf.room).join(', ') || 'none'}); a round stocks about $${stocked.perRound}.`, '');
md.push('## Van fairness (walk metres, the bots\' walk map)', '', '| Van | Side | Loot mean | median | min-max | by floor | A round\'s stock (100 rounds, by value) | The safes (each; mean) | Nearest door | Doors within 10 m of it |', '| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |');
for (const f of fair) md.push(`| ${f.van}${f.lick ? '' : ' (not in THE LICK)'} | ${f.side} | ${f.loot.mean} | ${f.loot.median} | ${f.loot.min}-${f.loot.max} | ${Object.entries(f.byFloor).map(([y, m]) => `${y}: ${m}`).join(', ')} | ${f.stocked ?? '-'} | ${f.safes.map(sf => `${sf.room} ${sf.walk}`).join(', ')}${f.safe != null ? `; ${f.safe}` : ''} | ${f.nearestDoor ? `${f.nearestDoor.walk} m, ${f.nearestDoor.via}` : 'none'} | ${f.doorsWithin10m} |`);
md.push('', `**Verdict: ${fairness.verdict}.** (Walks flag what to check; the bots' win rates decide: House 1's are uneven floor by floor and its bots split about even.)`, '', `Spread between THE LICK's two vans: the set spots ${fairness.loot.m} m (${fairness.loot.pct}%), a round's stock ${fairness.stocked.m} m (${fairness.stocked.pct}%), the safes ${fairness.safe.m} m (${fairness.safe.pct}%).`, fairness.floors.length ? `By floor: ${fairness.floors.map(f => `${f.floor} (${f.spots} spots) ${f[pair[0].van]} / ${f[pair[1].van]} m${f.uneven ? ' **uneven**' : ''}`).join('; ')}.` : '', ` The design asks for equal walks (about 25-35 m to the loot); bots' rounds are the real test (\`MAP=${MAP} node tools/lick/balance.mjs\`).`, '');
{ const mf = JSON.parse(fs.readFileSync(`assets/maps/${MAP}/map.json`, 'utf8')); if (mf.balanceTrials) md.push(`**The bots' balance trials** (map.json \`balanceTrials\`): ${mf.balanceTrials}`, ''); }
if (map.vansByMode && Object.keys(map.vansByMode).length) md.push('**Each mode\'s van moves** (map.json `vansByMode`, tuned by the bots\' rounds; the walks above are the vans as placed): ' + Object.entries(map.vansByMode).map(([m, v]) => `${m}: ${Object.entries(v).map(([id, p]) => `${id} to ${Object.entries(p).map(([k, x]) => `${k} ${x}`).join(', ')}`).join('; ')}`).join(' · ') + (map.vansByModeNote ? `. ${map.vansByModeNote}` : ''), '');
md.push('## Rooms and their ways out', '', '| Room | Floor | Ways out | To |', '| --- | --- | --- | --- |');
for (const r of roomList) md.push(`| ${r.room}${r.deadEnd ? ' **DEAD END**' : ''}${r.reached ? '' : ' **UNREACHED**'} | ${r.floor} | ${r.exits} | ${r.to.join(', ')} |`);
md.push('', `Dead ends: ${report.deadEnds.join(', ') || 'none'}.`, '');
md.push('## The longest sightlines (eye height, glass and clutter see-through, doors open)', '', '| m | Where | From | To |', '| --- | --- | --- | --- |');
for (const l of sightList) md.push(`| ${l.length} | ${l.kind} | ${l.from} | ${l.to} |`);
md.push('', `${over25} of ${sights.length} sampled lines run over 25 m, ${over25in} of them inside the house.`, '');
md.push('## Coverage', '', roomsUnreached.length ? `Rooms the walk map never reaches: **${roomsUnreached.join(', ')}**.` : 'Every room is reached.',
  lost.length ? `Floor a body fits on but can't get to: ${lost.map(u => `${u.room} ${u.area} m2 (e.g. ${u.e.join(', ')})`).join('; ')}.` : 'No unreachable floor (over 2 m2).',
  lootZonesEmpty.length ? `Loot zones with no loot spot in them: ${lootZonesEmpty.map(z => `(${z.x}, ${z.y}, ${z.z})`).join(', ')}.` : '', '');
const dr = world.plan?.dressing, dressLine = dr && (Object.keys(dr.pieces).length || dr.primitive.length) ? `the grounds dressed: ${Object.entries(dr.pieces).map(([k, v]) => `${v} ${k}`).join(', ') || 'no pieces'}; still primitive: ${Object.entries(dr.primitive.reduce((a, q) => ((a[q.what] = (a[q.what] || 0) + 1), a), {})).map(([k, v]) => `${v} ${k}${v > 1 ? 's' : ''}`).join(', ') || 'none'}` : null;
if (dressLine) md.push('## The grounds dressed (Synty pieces: assets/maps/kit/landscape.json)', '', dressLine + '. (A ramp has no fitting piece: the slopes are 12.5 x 25 m hillsides. A retaining edge against a ramp or steps, or under 1 m long, stays the box\'s stone side.)', '');
md.push('## High ground (elevation)', '', high.spots ? `high ground: ${high.spots} raised spots outside (up to +${high.rise} m among those that see in), ${high.seeIn} see into the house's ground floor (${high.lines} eye-to-eye lines${high.longest ? `, the longest ${high.longest} m: ${high.from} -> ${high.to}` : ''})` : 'high ground: none (no raised ground outside)', '');
md.push('## Plans', '', 'Rooms in their tints (lighter where the walk map goes), walls black, cover brown, glass cyan, open door leaves red, stairs amber, loot spots yellow, the safes magenta, the vans in their colours with their dashed walks to the safes, the longest sightlines (inside white, inside to outside light blue, anywhere dashed grey), unreachable floor red.', '');
for (const im of images) md.push(`### ${im.level}`, '', `![${im.level}](${im.file})`, '');
fs.writeFileSync(`${OUT}/report.md`, md.join('\n'));

console.log(`map report, ${MAP} (${report.ms} ms): ${nav.count} walk spots, ${lick.spots.length} loot spots, safes ${safes.map(sf => sf.room).join(', ') || 'none'}; a round stocks about $${stocked.perRound}`);
for (const f of fair) console.log(`  van ${f.van} (${f.side}${f.lick ? '' : ', not in THE LICK'}): loot ${f.loot.mean} m mean (${f.loot.min}-${f.loot.max}; by floor ${Object.entries(f.byFloor).map(([y, m]) => `${y}: ${m}`).join(', ')}), stocked ${f.stocked} m, safes ${f.safes.map(sf => sf.walk).join(' / ')} m (mean ${f.safe}), nearest door ${f.nearestDoor?.walk} m`);
console.log(`  spread: set spots ${fairness.loot.m} m (${fairness.loot.pct}%), stocked ${fairness.stocked.m} m (${fairness.stocked.pct}%), safes ${fairness.safe.m} m (${fairness.safe.pct}%); by floor: ${fairness.floors.map(f => `${f.floor} ${f.diff} m${f.uneven ? ' UNEVEN' : ''}`).join(', ')}`);
console.log(`  verdict: ${fairness.verdict}`);
console.log(`  rooms ${roomList.length}; dead ends: ${report.deadEnds.join(', ') || 'none'}; unreached: ${roomsUnreached.join(', ') || 'none'}`);
for (const kind of ['inside', 'in to out', 'anywhere']) { const l = sightList.find(s => s.kind === kind); if (l) console.log(`  longest sightline ${kind}: ${l.length} m, ${l.from} -> ${l.to}`); }
console.log(`  ${over25} of ${sights.length} sampled lines over 25 m (${over25in} inside)`);
if (dressLine) console.log(`  ${dressLine}`);
console.log(`  ${high.spots ? `high ground: ${high.spots} raised spots outside (up to +${high.rise} m among those that see in), ${high.seeIn} see into the house's ground floor (${high.lines} eye-to-eye lines${high.longest ? `, the longest ${high.longest} m: ${high.from} -> ${high.to}` : ''})` : 'high ground: none (no raised ground outside)'}`);
console.log(`  unreachable floor: ${lost.map(u => `${u.room} ${u.area} m2`).join(', ') || 'none'}`);
console.log(`  ${OUT}/report.md, report.json, ${images.map(i => i.file).join(', ')}`);
if (CHECK) {
  const bad = [];
  if (roomsUnreached.length) bad.push(`unreached rooms: ${roomsUnreached.join(', ')}`);
  if (fairness.loot.pct > 15) bad.push(`the vans' loot walks ${fairness.loot.pct}% apart`);
  if (lootZonesEmpty.length) bad.push(`${lootZonesEmpty.length} loot zones with no spot`);
  console.log(bad.length ? `FAIL map report: ${bad.join('; ')}` : 'ok   map report: every room reached, the vans within 15%');
  if (bad.length) process.exit(1);
}

