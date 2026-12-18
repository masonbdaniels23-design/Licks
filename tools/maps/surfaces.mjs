// node tools/maps/surfaces.mjs [map, house1] [--write] [--safes ROOM,ROOM,ROOM,ROOM]: THE LICK's loot spots and safe spots for a map, from its drawn geometry.
//   loot spots  flat furniture tops (tables, counters, dressers, nightstands, desks, shelves, the bed) 0.35-1.5 m over a room's
//               floor, found by rays straight down through every room; each one a player can stand within reach of (a walk-map
//               spot within 1 m) and see from there; 1 m apart, 3 a piece at most; plus a few on the floor in rooms with no furniture
//   safe spots  in every room, against a wall, off its doorways, scored by how deep and how even it is between THE LICK's vans;
//               the four best rooms
// Prints both (with each top's piece, so a sill or a stove that slips through shows); --write puts them in the map's map.json as
// lootSpots and safes (docs/LICKS_MAPS.md).
import fs from 'node:fs';
import { loadMapNode } from '../../src/world/mapNode.js';
import { buildNavMap } from '../../src/bots/navmap.js';
import { buildPosts, buildRoomGraph, roomAt } from '../../src/bots/rooms.js';
import { vanPieces, buildLickMap, lickVans } from '../../src/lick/world.js';
import { openDoor } from '../../src/core/duel.js';
import { clearLine } from '../../src/bots/senses.js';
import { FOOT } from '../../src/player/tuning.js';
import { prettyJSON } from './json.mjs';

const args = process.argv.slice(2), opt = k => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
const MAP = args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--safes') || 'house1', WRITE = args.includes('--write');
const PICK = opt('--safes')?.split(',').map(s => s.trim().toUpperCase());   // --safes HALL,GARAGE,...: these rooms' best spots
const world = loadMapNode(MAP, () => vanPieces(lickVans(), []));   // (the vans in the way; no safes yet: they're what it places)
const map = world.map, header = world.header;
for (const d of world.doors.list) openDoor(world.doors, d);
const nav = buildNavMap(world.colliders), posts = buildPosts(nav, world), graph = buildRoomGraph(nav, posts);
const lick = buildLickMap(nav, graph, world, lickVans(), { lootSpots: null });   // (the walk fields from the vans; any spots)
const round2 = v => Math.round(v * 100) / 100;
// pieces a top never counts on (a sill, a sink, a hob, the stairs, the tub)
const NOT = /window|sill|sink|toilet|bath(?!room)|shower|stove|oven|hob|cooker|stair|rail|wall|door|frame|roof|floor|step|porch|fence|veh_|pickup|plant|lamp|curtain|bin|washer|dryer|fridge|couch|sofa|chair|stool|bench|television|art_|extractor|laundry_pile|bucket|shelf_01|microwave/i;
const nameOf = item => header.items?.[item]?.name || (item <= -10 ? 'van' : `#${item}`);
const down = { x: 0, y: -1, z: 0 };
const top = (x, z, from, far) => world.castRound({ x, y: from, z }, down, far).find(h => h.material !== 'SEE-THROUGH');

// ---- loot spots on furniture tops ----
const tops = [];
const G = 0.2, lot = map.lot;
for (const r of map.rooms) {
  if (r.outside) continue;
  for (const b of r.boxes || [r.box]) for (let x = b[0][0] + G / 2; x < b[1][0]; x += G) for (let z = b[0][1] + G / 2; z < b[1][1]; z += G) {
    const h = top(x, z, r.floor + 1.9, 1.9 - 0.3);
    if (!h || h.normal.y < 0.95 || h.material === 'GLASS') continue;
    const up = h.point.y - r.floor;
    if (up < 0.3 || up > 1.6 || NOT.test(nameOf(h.item))) continue;
    if (roomAt(x, r.floor + 0.1, z) !== r) continue;
    // flat round it (an item stands on it, not on an edge): the same height 0.1 m each way
    if ([[0.1, 0], [-0.1, 0], [0, 0.1], [0, -0.1]].some(([dx, dz]) => { const q = top(x + dx, z + dz, r.floor + 1.9, 1.9 - 0.3); return !q || Math.abs(q.point.y - h.point.y) > 0.03; })) continue;   // (level all round; a keyboard beside it is fine)
    // in reach: a walk-map spot within 1 m on the room's floor, seeing it from the eye
    let s = -1, sd = Infinity;
    for (const q of nav.around(x, r.floor, z, 1.0)) { const dd = Math.hypot(nav.X[q] - x, nav.Z[q] - z); if (Math.abs(nav.Y[q] - r.floor) < 0.3 && dd < sd) { sd = dd; s = q; } }
    if (s < 0) continue;
    const item = { x, y: h.point.y + 0.15, z };
    if (!clearLine(world, { x: nav.X[s], y: nav.Y[s] + FOOT.eye, z: nav.Z[s] }, item)) continue;
    tops.push({ x, y: h.point.y, z, room: r.name, piece: nameOf(h.item), item: h.item, reach: sd, d: lick.fields.map(F => F[s]) });
  }
}
// 1.0 m apart, at most 3 a piece; the furthest from a top's edge first (the middle of a table, not its corner)
tops.sort((a, b) => a.reach - b.reach);
const spots = [], perPiece = new Map();
for (const t of tops) {
  if ((perPiece.get(t.item) || 0) >= 3) continue;
  if (spots.some(q => Math.abs(q.y - t.y) < 1.5 && Math.hypot(q.x - t.x, q.z - t.z) < 1.0)) continue;
  spots.push(t); perPiece.set(t.item, (perPiece.get(t.item) || 0) + 1);
}
// a few on the floor: in a room with no top, by a wall
for (const p of posts) {
  const r = map.rooms.find(q => q.name === p.room);
  if (!r || r.outside || spots.some(s => s.room === r.name)) continue;
  const cand = graph.rooms.find(q => q.name === r.name).spots.map(s => nav.pos(s)).find(q => Math.abs(q.y - r.floor) < 0.3);
  const at = cand || p.at;
  spots.push({ x: at.x, y: at.y, z: at.z, room: r.name, piece: 'the floor', floor: true, d: lick.fields.map(F => F[nav.nearest(at.x, at.y, at.z)]) });
}

// ---- safe spots: against a wall, off the doorways, deep and even ----
const openingsNear = (x, y, z, r) => graph.openings.some(o => Math.abs(o.at.y - y) < 1.2 && Math.hypot(o.at.x - x, o.at.z - z) < r);
const safes = [];
for (const R of graph.rooms) {
  if (R.room.outside) continue;
  let best = null;
  for (const s of nav.around((R.room.box[0][0] + R.room.box[1][0]) / 2, R.room.floor, (R.room.box[0][1] + R.room.box[1][1]) / 2, 8)) {
    if (graph.label[s] !== R.i || Math.abs(nav.Y[s] - R.room.floor) > 0.3) continue;
    const x = nav.X[s], y = nav.Y[s], z = nav.Z[s];
    if (openingsNear(x, y, z, 2.2)) continue;
    // a wall within 1.1 m along a grid direction: the safe goes against it, the cracker stands where the spot is
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const h = world.castRound({ x, y: y + 0.5, z }, { x: dx, y: 0, z: dz }, 1.1)[0];
      if (!h || !h.stops || h.distance < 0.85) continue;
      const c = { x: x + dx * (h.distance - 0.42), z: z + dz * (h.distance - 0.42) };
      // its own footprint clear of everything else (0.8 x 0.8, 1 m tall) and not on a stair
      if (world.colliders.pushOut({ x: c.x, z: c.z }, 0.38, y + 0.05, y + 1.0, 1) !== 0) continue;
      const d = lick.fields.map(F => F[s]), score = Math.min(d[0], d[1]) - 2 * Math.abs(d[0] - d[1]);
      if (!best || score > best.score) best = { room: R.name, x: round2(c.x), y: round2(y), z: round2(c.z), yaw: round2(Math.atan2(dx, dz)), stand: [round2(x), round2(z)], d: d.map(round2), score };
    }
  }
  if (best) safes.push(best);
}
safes.sort((a, b) => b.score - a.score);

console.log(`${MAP}: ${spots.length} loot spots (${spots.filter(s => s.floor).length} on the floor) from ${tops.length} top points`);
const byRoom = new Map(); for (const s of spots) byRoom.set(s.room, [...(byRoom.get(s.room) || []), s]);
for (const [room, list] of byRoom) console.log(`  ${room.padEnd(12)} ${list.length}: ${[...new Set(list.map(s => `${s.piece} ${(s.y - (map.rooms.find(r => r.name === room)?.floor ?? 0)).toFixed(2)} m`))].join(', ')}`);
const mean = i => spots.reduce((a, s) => a + s.d[i], 0) / spots.length;
console.log(`  mean walk from the vans: ${lick.vans.map((v, i) => `${v.id} ${mean(i).toFixed(1)} m`).join(', ')}`);
console.log(`safe candidates (score = the nearer van's walk - 2 x the difference):`);
for (const s of safes) console.log(`  ${s.room.padEnd(12)} ${s.d.join(' / ')} m, score ${s.score.toFixed(1)} at ${s.x}, ${s.y}, ${s.z}`);
if (WRITE) {
  const file = `assets/maps/${MAP}/map.json`, m = JSON.parse(fs.readFileSync(file, 'utf8'));
  m.lootSpots = spots.map(s => ({ x: round2(s.x), y: round2(s.y), z: round2(s.z), room: s.room, on: s.piece }));
  m.lootSpotsNote = `tools/maps/surfaces.mjs ${MAP} --write: furniture tops in reach, 1 m apart (y the top's height; the item stands on it)`;
  const chosen = PICK ? PICK.map(n => safes.find(s => s.room === n)).filter(Boolean) : safes.slice(0, 4);
  m.safes = chosen.map(({ room, x, y, z, yaw, stand }) => ({ room, x, y, z, yaw, stand }));
  m.safesNote = `tools/maps/surfaces.mjs ${MAP} --write${PICK ? ` --safes ${PICK.join(',')}` : ''}: each room's best spot (against a wall, off its doorways); the rooms ${PICK ? 'picked so the four even out between the vans' : 'the four best scored'}`;
  fs.writeFileSync(file, prettyJSON(m) + '\n');
  console.log(`wrote ${m.lootSpots.length} loot spots and ${m.safes.length} safes to ${file}`);
}
