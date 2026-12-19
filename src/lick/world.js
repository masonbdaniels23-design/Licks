// THE LICK's world on the map in play (pure, headless; House 1 by default): its set loot spots (map.json lootSpots, or spots on
// the walk map), THE SAFE's four spots,: the two vans as pieces of the world (a walking box each; for rounds the body,
// the roof and the ends, with the windows open so his driver can be shot), each van's zone (where a carrier banks), its driver's
// seat, its spawn points; the loot spots inside the house; and the walking distance from each van to every spot (the walk map),
// which places the vans so neither is closer to the loot (section 8).
import { VANS, BAG, STOCK } from './tuning.js';
import { roomAt, ROOMS } from '../bots/rooms.js';
import { FOOT } from '../player/tuning.js';
import { active } from '../world/active.js';

export const VAN_ITEM = i => -10 - i;   // a van's piece id (src/world/shots.js triItem)
export const WINDOW = [1.0, 1.85];      // m: the windows' band, open (rounds and sight pass), round the middle of the van

// the boxes the map gets for the vans (src/world/map.js readWorld's `extra`)
// THE LICK plays two of the map's van spots: its `lickVans` (two ids, map.json), else the first two; a third, for 1v1v1 later, the
// map tools measure (tools/maps/report.mjs)
export function lickVans(ids = active.lickVans) {
  const picked = ids?.length === 2 ? ids.map(id => VANS.find(v => v.id === id)) : null;
  return picked && picked.every(Boolean) ? picked : VANS.slice(0, 2);
}
// a mode's two vans: lickVans, each moved where the map says so for this mode (map.json vansByMode: { mode: { vanId: { x?, z? } } });
// House 1's from the bots' rounds (12-18, mixed v mixed over ~500 rounds a mode): 1v1's back van 1.5 m nearer, 2v2's street van east
export const vansFor = (mode, ids) => lickVans(ids).map(v => ({ ...v, ...(active.vansByMode?.[mode]?.[v.id] || {}) }));
// the safes' bodies (map.json safes): walked round and shot at like the vans (SOLID), 0.8 m square, 1 m tall
export const SAFE_ITEM = i => -20 - i;
export const SAFE_BOX = { half: 0.4, h: 1.0 };
export function safePieces(safes = active.safes || []) {
  return safes.map((s, i) => ({ x0: s.x - SAFE_BOX.half, x1: s.x + SAFE_BOX.half, y0: s.y, y1: s.y + SAFE_BOX.h, z0: s.z - SAFE_BOX.half, z1: s.z + SAFE_BOX.half, item: SAFE_ITEM(i), cover: 'SOLID', id: `safe-${i}` }));
}
// THE LICK's pieces in the world: the vans and the safes (src/world/map.js readWorld's `extra`)
export function vanPieces(vans = lickVans(), safes = active.safes || []) {
  const walk = [], shots = [];
  for (const b of safePieces(safes)) { walk.push(b); shots.push(b); }
  vans.forEach((v, i) => {
    const x0 = v.x - v.hx, x1 = v.x + v.hx, z0 = v.z - v.hz, z1 = v.z + v.hz, item = VAN_ITEM(i);
    walk.push({ x0, x1, y0: -0.2, y1: v.h, z0, z1, item, id: `van-${v.id}` });
    // for rounds: the back (its doors) and the nose full height, the middle a body and a roof with the windows open between; split
    // along its length (x, or z for a van facing east or west)
    const { along, back } = vanFrame(v), alongX = along[0] !== 0, [a0, a1] = alongX ? [x0, x1] : [z0, z1];
    const rear = back < 0 ? [a0, a0 + 0.7] : [a1 - 0.7, a1], nose = back < 0 ? [a1 - 0.35, a1] : [a0, a0 + 0.35];
    const mid = back < 0 ? [a0 + 0.7, a1 - 0.35] : [a0 + 0.35, a1 - 0.7];
    const box = ([a, b], y0, y1) => (alongX ? { x0: a, x1: b, y0, y1, z0, z1, item, cover: 'SOLID' } : { x0, x1, y0, y1, z0: a, z1: b, item, cover: 'SOLID' });
    for (const span of [rear, nose]) shots.push(box(span, 0.05, v.h));
    shots.push(box(mid, 0.05, WINDOW[0]));
    shots.push(box(mid, WINDOW[1], v.h));
  });
  return { walk, shots };
}

// A VAN'S FRAME (12-18: any of the four grid facings, for THE FOREST MANSION's west van). A van's hx / hz are its half sizes along
// the world's x and z; it faces the house along `face` ([x, z], a unit grid direction; a van written with `house: -1 / 1` faces
// [0, house], as House 1's both do); its long side runs along `along` (x for a van facing north or south, z for one facing east
// or west), and `back` (-1 / 1) says which end of it its back doors are. For a van facing along z every helper below is the
// arithmetic it was before, so House 1 plays the same.
export function vanFrame(v) {
  const face = v.face || [0, v.house ?? 1];
  const along = face[1] !== 0 ? [1, 0] : [0, 1];
  const depth = face[1] !== 0 ? v.hz : v.hx, length = face[1] !== 0 ? v.hx : v.hz;   // half its width (to the house), half its length
  return { face, along, depth, length, back: v.back ?? -1 };
}
// a point k m out from the van's house side, level with its middle
export function vanFront(v, k) { const F = vanFrame(v); return { x: v.x + F.face[0] * (F.depth + k), z: v.z + F.face[1] * (F.depth + k) }; }
// The centre of the rear doors, opposite the driver's end.
export function vanRear(v) {
  const { along, length, back } = vanFrame(v);
  return { x: v.x + back * length * along[0], z: v.z + back * length * along[1] };
}
// how far a point is toward the house from the van's middle (m along its facing)
export const towardHouse = (v, x, z) => { const F = vanFrame(v); return (x - v.x) * F.face[0] + (z - v.z) * F.face[1]; };

// distance from a point to a van's body on the ground (0 inside)
export function vanDistance(v, x, z) {
  const dx = Math.max(0, Math.abs(x - v.x) - v.hx), dz = Math.max(0, Math.abs(z - v.z) - v.hz);
  return Math.hypot(dx, dz);
}
export const atVan = (v, p) => vanDistance(v, p.x, p.z) <= BAG.vanReach && Math.abs(p.y - 0.05) < 1.2;

// the driver's seat: in the middle of the van toward its nose, on the house side, his head in the window
export function driverSeat(v) {
  const { face, along, depth, length, back } = vanFrame(v);
  const yaw = face[1] !== 0 ? (face[1] > 0 ? Math.PI : 0) : (face[0] > 0 ? -Math.PI / 2 : Math.PI / 2);   // looking at the house
  return { x: v.x - back * (length - 1.1) * along[0] + face[0] * (depth - 0.45), y: 0.02, z: v.z - back * (length - 1.1) * along[1] + face[1] * (depth - 0.45), yaw };
}

// THE LICK on the walk map: loot spots in the house, each van's zone spots, spawn points, distance fields
export function buildLickMap(nav, graph, world, vans = lickVans(), { loot = active.loot, lootSpots = active.lootSpots, safes = active.safes } = {}) {
  const inHouse = s => { const r = roomAt(nav.X[s], nav.Y[s], nav.Z[s]); return r && !r.outside; };
  // a van's zone: the walk map's spots within its reach that a walk from its house side reaches about straight (a fence
  // between doesn't count: the back van's west end is a fence away from the yard's west strip, a 50 m walk round the front)
  const sides = vans.map(v => {
    const front = vanFront(v, 1.0), seed = nav.nearest(front.x, 0, front.z, 2), F = nav.field([seed]), at = nav.pos(seed);
    return s => F[s] <= Math.hypot(nav.X[s] - at.x, nav.Z[s] - at.z) + 2.5;
  });
  const zones = vans.map((v, i) => {
    const out = [];
    for (let s = 0; s < nav.count; s++) if (vanDistance(v, nav.X[s], nav.Z[s]) <= BAG.vanReach && nav.Y[s] < 1 && sides[i](s)) out.push(s);
    return out;
  });
  const fields = zones.map(z => nav.field(z));
  // loot spots: spots in the house's rooms, STOCK.spacing apart, not in a doorway, not on the stairs; on a map with loot zones
  // (a plan's $ cells: src/world/active.js loot), only inside them
  const inLoot = !loot ? () => true : p => loot.some(z => Math.abs(p.x - z.x) <= z.hx && Math.abs(p.z - z.z) <= z.hz && Math.abs(p.y - z.y) < 1.5);
  const near = new Set();
  for (const o of graph.openings) for (const s of nav.around(o.at.x, o.at.y, o.at.z, 1.0)) near.add(s);
  const spots = [];
  const order = [];
  // a map's own set spots (map.json lootSpots: on furniture tops, tools/maps/surfaces.mjs; a plan's L cells): each stands where
  // the item does, its walk from the walk-map spot it's reached from (within reach, on its room's floor)
  for (const t of lootSpots || []) {
    let q = -1, qd = Infinity;
    // (0.6 m off at least where it can be: an item at your feet is below the look's reach)
    for (const s of nav.around(t.x, t.y - 0.5, t.z, 1.4)) { const dy = t.y - nav.Y[s], d = Math.hypot(nav.X[s] - t.x, nav.Z[s] - t.z), k = d < 0.6 ? 10 - d : d; if (dy > -0.3 && dy < 1.7 && k < qd) { qd = k; q = s; } }
    if (q < 0) continue;
    const room = roomAt(nav.X[q], nav.Y[q], nav.Z[q]);
    spots.push({ x: t.x, y: t.y, z: t.z, id: q, room: room?.name ?? t.room, upstairs: (room?.floor ?? 0) > 2, on: t.on || null, d: fields.map(F => F[q]) });
  }
  if (!lootSpots?.length) for (let s = 0; s < nav.count; s++) if (inHouse(s) && !near.has(s) && nav.start[s + 1] - nav.start[s] >= 5) order.push(s);
  // (a fixed shuffle, so the spacing doesn't favour one corner)
  let r = 12345; const rnd = () => { r = (r * 16807) % 2147483647; return r / 2147483647; };
  for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  for (const s of order) {
    const p = nav.pos(s), room = roomAt(p.x, p.y, p.z);
    if (Math.abs(p.y - room.floor) > 0.3) continue;   // the stairs
    if (!inLoot(p)) continue;
    if (spots.some(q => Math.abs(q.y - p.y) < 1 && Math.hypot(q.x - p.x, q.z - p.z) < STOCK.spacing)) continue;
    spots.push({ ...p, id: s, room: room.name, upstairs: room.floor > 2, d: fields.map(F => F[s]) });
  }
  // spawn points round each van: on the far side from the house, 1.2-6 m off its body, spread along it
  const spawns = vans.map((v, i) => {
    const cands = [];
    for (let s = 0; s < nav.count; s++) {
      const d = vanDistance(v, nav.X[s], nav.Z[s]);
      if (d < 1.2 || d > 6 || nav.Y[s] > 1 || inHouse(s)) continue;
      if (towardHouse(v, nav.X[s], nav.Z[s]) > vanFrame(v).depth + 1.5) continue;   // not toward the house
      if (!sides[i](s)) continue;   // the van's own side of any fence
      cands.push(s);
    }
    const pts = [];
    cands.sort((a, b) => fields[i][a] - fields[i][b]);
    for (const s of cands) {
      const p = nav.pos(s);
      const face = vanFrame(v).face, look = { x: v.x + face[0] * 6, z: v.z + face[1] * 6 };   // (looking at a point 6 m toward the house)
      if (pts.every(q => Math.hypot(q.x - p.x, q.z - p.z) > 2.2)) pts.push({ ...p, yaw: Math.atan2(-(look.x - p.x), -(look.z - p.z)) });
      if (pts.length >= 4) break;
    }
    return pts;
  });
  // the first grab (a map with no set spots): a spot about STOCK.firstGrab m from each van, in sight of its zone (at eye height);
  // with set spots the stock puts it on each van's nearest set spot instead (no cash on the floor by the vans)
  const firstGrab = vans.map((v, i) => {
    let best = null, bd = Infinity;
    if (lootSpots?.length) return null;
    for (let s = 0; s < nav.count; s += 3) {
      const D = fields[i][s]; if (!(D > 4 && D < STOCK.firstGrab + 4)) continue;
      const p = nav.pos(s), dd = Math.abs(D - STOCK.firstGrab);
      if (dd >= bd || nav.Y[s] > 1.2) continue;
      const e = vanFront(v, 1.5), eye = { x: e.x, y: FOOT.eye, z: e.z }, to = { x: p.x, y: p.y + 0.3, z: p.z };
      const L = Math.hypot(to.x - eye.x, to.y - eye.y, to.z - eye.z), dir = { x: (to.x - eye.x) / L, y: (to.y - eye.y) / L, z: (to.z - eye.z) / L };
      if (world.castRound(eye, dir, L - 0.1).some(h => h.material !== 'GLASS' && h.material !== 'SEE-THROUGH')) continue;
      best = { ...p, id: s }; bd = dd;
    }
    return best;
  });
  const mean = i => spots.reduce((a, s) => a + s.d[i], 0) / spots.length;
  // THE SAFE's spots (map.json safes): where it stands, where its cracker stands (a walk-map spot), its walk from each van
  const safeSpots = (safes || []).map((s, i) => {
    const st = s.stand ? { x: s.stand[0], z: s.stand[1] } : { x: s.x - Math.sin(s.yaw || 0) * 0.9, z: s.z - Math.cos(s.yaw || 0) * 0.9 };
    const q = nav.nearest(st.x, s.y, st.z, 1.5);
    return { ...s, i, id: q, stand: q >= 0 ? nav.pos(q) : { x: st.x, y: s.y, z: st.z }, room: s.room || roomAt(s.x, s.y + 0.1, s.z)?.name || '', d: fields.map(F => (q >= 0 ? F[q] : Infinity)) };
  });
  return { safes: safeSpots, vans, zones, zoneSet: zones.map(z => new Set(z)), fields, spots, spawns, firstGrab, meanTrip: vans.map((_, i) => mean(i)), rooms: ROOMS };
}
