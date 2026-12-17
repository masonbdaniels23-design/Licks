// House 1's exported data (tools/house1/export.mjs: assets/house1/house1.json + .bin) read into what the simulation needs:
// the collider set (with the lot's edge walled off) and the outside doors. No three.js: the browser and Node tests both use it.
import { ColliderSet } from './colliders.js';
import { createDoors } from './doors.js';

// The playable lot (tools/house1/source/markers.json `lot`): the house, its yards and the sidewalk round it.
export const LOT = { x: [-15, 15], z: [-40, 0] };
const EDGE = { height: 4, thick: 0.5 };

// header: house1.json; buffer: house1.bin as an ArrayBuffer
export function readHouse1(header, buffer) {
  const set = new ColliderSet();
  const { count, offset, cover, covers } = header.colliders;
  const C = new Float32Array(buffer, offset, count * 8), K = new Uint8Array(buffer, cover, count);
  for (let i = 0; i < count; i++) {
    const o = i * 8;
    set.add({ cx: C[o], cy: C[o + 1], cz: C[o + 2], hx: C[o + 3], hy: C[o + 4], hz: C[o + 5], yaw: C[o + 6], item: C[o + 7], cover: covers[K[i]] });
  }
  // the lot's edge: four solid walls just outside it
  const [x0, x1] = LOT.x, [z0, z1] = LOT.z, t = EDGE.thick / 2, h = EDGE.height / 2, cy = h - 0.5;
  for (const b of [
    { cx: (x0 + x1) / 2, cz: z0 - t, hx: (x1 - x0) / 2 + 2 * t, hz: t },
    { cx: (x0 + x1) / 2, cz: z1 + t, hx: (x1 - x0) / 2 + 2 * t, hz: t },
    { cx: x0 - t, cz: (z0 + z1) / 2, hx: t, hz: (z1 - z0) / 2 },
    { cx: x1 + t, cz: (z0 + z1) / 2, hx: t, hz: (z1 - z0) / 2 },
  ]) set.add({ ...b, cy, hy: h, cover: 'SOLID', id: 'lot-edge' });
  set.build();
  const doors = createDoors(set, pieceBoxes(header, buffer));
  return { colliders: set, doors, header };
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
