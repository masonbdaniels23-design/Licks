// House 1's exported data (tools/house1/export.mjs: assets/house1/house1.json + .bin) read into what the simulation needs:
// the walking colliders (with the lot's edge walled off), the outside doors, and the drawn triangles rounds are traced against. No three.js: the browser and Node tests both use it.
import { ColliderSet } from './colliders.js';
import { createDoors } from './doors.js';
import { createShots } from './shots.js';

// The playable lot (tools/house1/source/markers.json `lot`): the house, its yards and the sidewalk round it.
export const LOT = { x: [-15, 15], z: [-40, 0] };
// The lot's edge: four walls just outside it, the same boxes for walking, for rounds and for the view (house1View.js)
const T = 0.5, Y0 = -0.5, Y1 = 3.5;
export const EDGE_WALLS = (([x0, x1], [z0, z1]) => [
  { x0: x0 - T, x1: x1 + T, y0: Y0, y1: Y1, z0: z0 - T, z1: z0 },
  { x0: x0 - T, x1: x1 + T, y0: Y0, y1: Y1, z0: z1, z1: z1 + T },
  { x0: x0 - T, x1: x0, y0: Y0, y1: Y1, z0, z1 },
  { x0: x1, x1: x1 + T, y0: Y0, y1: Y1, z0, z1 },
])(LOT.x, LOT.z);

// extra: more pieces for a mode (THE LICK's vans: src/lick/world.js): { walk: [boxes], shots: [boxes] }, each box { x0, x1, y0,
// y1, z0, z1, item, cover }: walked into, and met by rounds (drawn by the mode's own view)
export function readHouse1(header, buffer, extra = null) {
  const set = new ColliderSet();
  const { count, offset, cover, covers } = header.colliders;
  const C = new Float32Array(buffer, offset, count * 8), K = new Uint8Array(buffer, cover, count);
  for (let i = 0; i < count; i++) {
    const o = i * 8;
    set.add({ cx: C[o], cy: C[o + 1], cz: C[o + 2], hx: C[o + 3], hy: C[o + 4], hz: C[o + 5], yaw: C[o + 6], item: C[o + 7], cover: covers[K[i]] });
  }
  for (const b of EDGE_WALLS) set.add({ cx: (b.x0 + b.x1) / 2, cy: (b.y0 + b.y1) / 2, cz: (b.z0 + b.z1) / 2, hx: (b.x1 - b.x0) / 2,
    hy: (b.y1 - b.y0) / 2, hz: (b.z1 - b.z0) / 2, cover: 'SOLID', id: 'lot-edge' });
  for (const b of extra?.walk || []) set.add({ cx: (b.x0 + b.x1) / 2, cy: (b.y0 + b.y1) / 2, cz: (b.z0 + b.z1) / 2, hx: (b.x1 - b.x0) / 2,
    hy: (b.y1 - b.y0) / 2, hz: (b.z1 - b.z0) / 2, cover: b.cover || 'SOLID', item: b.item, id: b.id });
  set.build();
  const leaves = new Map(Object.entries(header.leafColliders || {}).map(([k, v]) => [Number(k), v]));
  const doors = createDoors(set, pieceBoxes(header, buffer), leaves);
  const shots = createShots(header, buffer, doors, [...EDGE_WALLS, ...(extra?.shots || [])]);
  return { colliders: set, doors, shots, header, buffer, castRound: (from, dir, maxDist) => castRound(shots, from, dir, maxDist) };
}

// each moving piece's world box from its geometry: item -> [x0, y0, z0, x1, y1, z1]
function pieceBoxes(header, buffer) {
  const out = new Map();
  for (const g of header.groups) {
    if (g.piece == null) continue;
    const P = new Float32Array(buffer, g.pos, g.vertices * 3);
    const b = out.get(g.piece) || [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity];
    for (let i = 0; i < P.length; i++) { const a = i % 3; if (P[i] < b[a]) b[a] = P[i]; if (P[i] > b[a + 3]) b[a + 3] = P[i]; }
    out.set(g.piece, b);
  }
  return out;
}

// The rounds API (stable: the gun code calls only this). One round from `from` along `dir` (any length; normalised here) up to
// `maxDist` m, against the drawn triangles: every surface it meets, nearest first, until one stops it (SOLID, or a third layer,
// LICKS_COVER.md). Each hit: { point {x,y,z}, normal {x,y,z} (facing the round), distance (m), material (a cover name),
// door (an outside door's id, or null), item (the House 1 piece, -2 the lot's edge), stops (true on the last if it stopped there) }.
// No hits: the round met nothing drawn within maxDist (the sky).
export function castRound(shots, from, dir, maxDist) {
  const l = Math.hypot(dir.x, dir.y, dir.z) || 1, d = { x: dir.x / l, y: dir.y / l, z: dir.z / l };
  return shots.round(from, d, maxDist).map(h => ({
    point: { x: h.x, y: h.y, z: h.z }, normal: { x: h.nx, y: h.ny, z: h.nz }, distance: h.t,
    material: h.cover, door: h.door, item: h.item, stops: h.stops,
  }));
}
