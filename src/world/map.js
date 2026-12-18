// A LICKS map (docs/LICKS_MAPS.md): a folder assets/maps/<name>/ with its map.json (the lot, the doors, the rooms, the vans, the
// loot spots, the safes, the spawns, the lights) and its geometry: either an exporter's geometry.json + .bin (House 1: Synty's
// pieces, tools/house1/export.mjs) or a plan (plan.txt: a text grid the importer, src/maps/plan.js, turns into a graybox in the
// same format). Loading one installs its data as the map in play (src/world/active.js useMap) and reads its geometry into what
// the simulation needs: the walking colliders (with the lot's edge walled off), the outside doors, and the drawn triangles rounds
// are traced against. No three.js, no I/O: the browser (src/main.js) and Node (src/world/mapNode.js) bring the files.
import { ColliderSet } from './colliders.js';
import { createDoors } from './doors.js';
import { createShots } from './shots.js';
import { active, useMap } from './active.js';
import { importPlan, packBoxes } from '../maps/plan.js';

export { active, useMap };
export const DEFAULT_MAP = 'house1';
// The playable lot and its edge walls, as the map in play has them (the same objects, filled in place by useMap)
export const LOT = active.lot;
export const EDGE_WALLS = active.edgeWalls;

// a map's files, by name: `io.text(path)` and `io.buffer(path)` (sync or async) read a file under the maps' folder. Returns (a
// promise of) { data, header, buffer }: data the map's description (installed with useMap), header + buffer its geometry.
export function loadMapFiles(name, io) {
  const then = (v, f) => (v && typeof v.then === 'function' ? v.then(f) : f(v));
  return then(io.text(`${name}/map.json`), raw => {
    const manifest = JSON.parse(raw);
    // (a plan with heights dresses its grounds with the landscape kit: assets/maps/kit/landscape.json, npm run export:kit)
    if (manifest.plan) return then(io.text(`${name}/${manifest.plan}`), text => (/^heights\s/m.test(text) && manifest.dress !== false
      ? then(io.text('kit/landscape.json'), k => assembleMap(manifest, { plan: text, kit: k ? JSON.parse(k) : null }))
      : assembleMap(manifest, { plan: text })));
    const g = manifest.geometry || 'geometry';
    return then(io.text(`${name}/${g}.json`), h => then(io.buffer(`${name}/${g}.bin`), b => assembleMap(manifest, { header: JSON.parse(h), buffer: b })));
  });
}

// a map's description and geometry from its manifest and its sources ({ header, buffer } or { plan: text })
export function assembleMap(manifest, src) {
  if (src.plan != null) {
    const imp = importPlan(src.plan, { name: manifest.name, kit: src.kit || null });
    // the manifest's own fields win over what the plan says (a hand-set spawn, a tweak to a van)
    return { data: { ...imp.data, ...manifest, kind: 'plan' }, header: imp.header, buffer: imp.buffer, plan: imp };
  }
  if (manifest.fill?.length) return { data: { kind: 'export', ...manifest }, ...withFill(src.header, src.buffer, manifest.fill) };
  return { data: { kind: 'export', ...manifest }, header: src.header, buffer: src.buffer };
}

// an export's fill (map.json `fill`: [{ box: [x0, y0, z0, x1, y1, z1], tint: '#rrggbb', cover?, name? }]): plain boxes drawn with it,
// one more group (rounds and eyes meet them; no colliders: nobody walks on them). For an exposed floor edge's slab face, where the
// export has only a floor plane and a ceiling plane (House 1's stairwell: docs/LICKS_MAPS.md, every exposed floor edge)
function withFill(header, buffer, fill) {
  const hex = h => { const v = parseInt(h.replace('#', ''), 16); return [(v >> 16 & 255) / 255, (v >> 8 & 255) / 255, (v & 255) / 255]; };
  const extra = packBoxes(fill.map((f, i) => ({ x0: f.box[0], y0: f.box[1], z0: f.box[2], x1: f.box[3], y1: f.box[4], z1: f.box[5], tint: hex(f.tint || '#d8d6d0'), cover: f.cover || 'SOLID', name: f.name || `fill-${i}` })));
  const pad = (4 - (buffer.byteLength % 4)) % 4, at = buffer.byteLength + pad, out = new Uint8Array(at + extra.buffer.byteLength);
  out.set(new Uint8Array(buffer), 0); out.set(new Uint8Array(extra.buffer), at);
  const itemBase = header.items.length, matBase = header.materials.length;
  const groups = extra.header.groups.filter(g => g.piece == null).map(g => {
    const q = { ...g, material: g.material + matBase, pos: g.pos + at, uv: g.uv + at, col: g.col + at, index: g.index + at, items: g.items + at, covers: g.covers + at };
    const it = new Uint16Array(out.buffer, q.items, q.indices / 3); for (let k = 0; k < it.length; k++) it[k] += itemBase;   // (its items after the export's)
    return q;
  });
  return {
    header: { ...header, materials: [...header.materials, ...extra.header.materials], groups: [...header.groups, ...groups], items: [...header.items, ...extra.header.items],
      triangles: header.triangles + extra.header.triangles },
    buffer: out.buffer,
  };
}

// the world from a loaded map: installs it as the map in play, then reads its geometry. extra: more pieces for a mode (THE LICK's
// vans: src/lick/world.js), or a function of the installed map giving them: { walk: [boxes], shots: [boxes] }, each box { x0, x1,
// y0, y1, z0, z1, item, cover }: walked into, and met by rounds (drawn by the mode's own view)
export function readMap(loaded, extra = null) {
  useMap(loaded.data);
  const world = readWorld(loaded.header, loaded.buffer, typeof extra === 'function' ? extra(active) : extra);
  world.map = active; world.plan = loaded.plan || null;
  return world;
}

// the geometry (an export's header + buffer) read into the walking colliders, the doors and the rounds' triangles, for the map in
// play (its lot's edge walls, its doors)
export function readWorld(header, buffer, extra = null) {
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
// door (an outside door's id, or null), item (the map's piece, -2 the lot's edge), stops (true on the last if it stopped there) }.
// No hits: the round met nothing drawn within maxDist (the sky).
export function castRound(shots, from, dir, maxDist) {
  const l = Math.hypot(dir.x, dir.y, dir.z) || 1, d = { x: dir.x / l, y: dir.y / l, z: dir.z / l };
  return shots.round(from, d, maxDist).map(h => ({
    point: { x: h.x, y: h.y, z: h.z }, normal: { x: h.nx, y: h.ny, z: h.nz }, distance: h.t,
    material: h.cover, door: h.door, item: h.item, stops: h.stops,
  }));
}
