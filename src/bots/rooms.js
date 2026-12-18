// House 1's rooms for the bots (tools/house1/source/rooms.json, set by hand on the house; docs/house1/README.md "The rooms") and
// the yards round it: where a bot patrols and holds angles, and where the tests hide a man. Each room's post is the walk map's
// spot nearest its middle, inside it; its angles are the longest open sight lines from the post at eye height (a player
// holding an angle looks down the longest way in). Pure, headless.
import { FOOT } from '../player/tuning.js';

export const ROOMS = [
  { name: 'ENTRY', floor: 0.5, box: [[0.0, -12.5], [5.0, -10.0]] },
  { name: 'HALL', floor: 0.5, box: [[0.0, -20.0], [2.5, -12.5]] },
  { name: 'LIVING', floor: 0.5, box: [[-7.5, -17.5], [0.0, -12.5]] },
  { name: 'DINING', floor: 0.5, box: [[-7.5, -25.0], [-2.5, -17.5]] },
  { name: 'KITCHEN', floor: 0.5, box: [[-2.5, -25.0], [2.5, -20.0]] },
  { name: 'BATH', floor: 0.5, box: [[2.5, -25.0], [7.5, -17.5]] },
  { name: 'GARAGE', floor: 0.1, box: [[5.0, -20.0], [10.0, -10.0]] },
  { name: 'GALLERY', floor: 3.5, box: [[-2.5, -17.5], [5.0, -15.0]] },
  { name: 'WEST ROOM', floor: 3.5, box: [[-7.5, -22.35], [-2.5, -12.5]] },
  { name: 'UPPER BATH', floor: 3.5, box: [[-7.5, -25.0], [-2.5, -22.35]] },
  { name: 'BEDROOM', floor: 3.5, box: [[-2.5, -25.0], [1.6, -17.5]] },
  { name: 'KIDS', floor: 3.5, box: [[1.6, -25.0], [5.0, -17.5]] },
  // outside (the duel opens the doors, so the yards are part of the fight)
  { name: 'FRONT YARD', floor: 0.0, box: [[-7.0, -9.0], [10.0, -1.0]], outside: true },
  { name: 'BACK YARD', floor: 0.0, box: [[-10.0, -38.0], [10.0, -27.0]], outside: true },
  { name: 'WEST SIDE', floor: 0.0, box: [[-14.0, -27.0], [-8.5, -9.0]], outside: true },
  { name: 'EAST SIDE', floor: 0.0, box: [[10.5, -27.0], [14.0, -9.0]], outside: true },
];

// the room a point is in: of the boxes round it, the one whose floor is nearest its height (the bath's box overlaps the garage's,
// 0.4 m higher)
export const roomAt = (x, y, z) => {
  let best = null, bd = 1.5;
  for (const r of ROOMS) {
    if (x < r.box[0][0] || x > r.box[1][0] || z < r.box[0][1] || z > r.box[1][1]) continue;
    const d = Math.abs(y - r.floor); if (d < bd - 0.05) { bd = d; best = r; }
  }
  return best;
};

// each room's post (a walk-map spot) and its looks: [{ room, at: { x, y, z }, id, angles: [yaw, ...] (held), corners: [yaw, ...] (glanced) }]
export function buildPosts(nav, world) {
  const posts = [];
  for (const r of ROOMS) {
    const mx = (r.box[0][0] + r.box[1][0]) / 2, mz = (r.box[0][1] + r.box[1][1]) / 2;
    // the nearest spot to the middle that is inside the room, on its floor
    let best = -1, bd = Infinity;
    const reach = Math.max(r.box[1][0] - r.box[0][0], r.box[1][1] - r.box[0][1]);
    for (const s of nav.around(mx, r.floor, mz, reach)) {
      const p = nav.pos(s);
      if (roomAt(p.x, p.y, p.z) !== r) continue;
      const d = Math.hypot(p.x - mx, p.z - mz);
      if (d < bd) { bd = d; best = s; }
    }
    if (best < 0) continue;
    const at = nav.pos(best);
    // the looks there: a glance into each of the room's corners (where a man would hide), then its longest ways in held
    const corners = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([a, b]) => Math.atan2(-(r.box[a][0] - at.x), -(r.box[b][1] - at.z)))
      .sort((a, b) => a - b);
    posts.push({ room: r.name, outside: !!r.outside, id: best, at, angles: anglesFrom(world, at, 2), corners });
  }
  return posts;
}

// the three longest open sight lines from a spot at eye height (of 16 headings), longest first
export function anglesFrom(world, at, n = 3) {
  const eye = { x: at.x, y: at.y + FOOT.eye, z: at.z }, out = [];
  for (let k = 0; k < 16; k++) {
    const yaw = k * Math.PI / 8 - Math.PI, d = { x: -Math.sin(yaw), y: 0, z: -Math.cos(yaw) };
    const hits = world.castRound(eye, d, 25).filter(h => h.material !== 'GLASS' && h.material !== 'SEE-THROUGH');
    out.push({ yaw, far: hits.length ? hits[0].distance : 25 });
  }
  return out.sort((a, b) => b.far - a.far).slice(0, n).map(o => o.yaw);
}

// THE ROOM GRAPH (12-18, the smarter bot): every walk-map spot labelled with its room (ROOMS' boxes; a spot in none, such as a
// wall's thickness or the stairs, takes the nearest labelled room along the map's links), and the openings between rooms where
// the map crosses from one to the next, each a doorway, an open arch or the stairs: { a, b (room indexes), at { x, y, z }
// (its middle), n (how many links cross it: its width) }. Per room: its exits and its open spots (posts to stand at).
export function buildRoomGraph(nav, posts = []) {
  const N = nav.count, label = new Int16Array(N).fill(-1);
  for (let s = 0; s < N; s++) { const r = roomAt(nav.X[s], nav.Y[s], nav.Z[s]); if (r) label[s] = ROOMS.indexOf(r); }
  // the unlabelled spots: the nearest labelled one along the links (a breadth-first flood from every labelled spot)
  let front = [];
  for (let s = 0; s < N; s++) if (label[s] >= 0) front.push(s);
  for (let depth = 0; depth < 24 && front.length; depth++) {
    const next = [];
    for (const a of front) for (let e = nav.start[a]; e < nav.start[a + 1]; e++) { const b = nav.adj[e]; if (label[b] < 0) { label[b] = label[a]; next.push(b); } }
    front = next;
  }
  // the crossings, gathered per pair of rooms and split into openings (crossings within 1.2 m of each other are one)
  const pairs = new Map();
  for (let a = 0; a < N; a++) for (let e = nav.start[a]; e < nav.start[a + 1]; e++) {
    const b = nav.adj[e], A = label[a], B = label[b];
    if (A < 0 || B < 0 || A >= B) continue;
    const k = A * 64 + B, p = { x: (nav.X[a] + nav.X[b]) / 2, y: Math.min(nav.Y[a], nav.Y[b]), z: (nav.Z[a] + nav.Z[b]) / 2 };
    (pairs.get(k) || pairs.set(k, []).get(k)).push(p);
  }
  const openings = [];
  for (const [k, pts] of pairs) {
    const groups = [];
    for (const p of pts) {
      const g = groups.find(g => g.some(q => Math.hypot(q.x - p.x, q.z - p.z) < 1.2 && Math.abs(q.y - p.y) < 1));
      if (g) g.push(p); else groups.push([p]);
    }
    for (const g of groups) {
      if (g.length < 2) continue;
      const at = { x: 0, y: Infinity, z: 0 };
      for (const p of g) { at.x += p.x / g.length; at.z += p.z / g.length; at.y = Math.min(at.y, p.y); }
      openings.push({ a: Math.floor(k / 64), b: k % 64, at, n: g.length });
    }
  }
  const rooms = ROOMS.map((r, i) => ({ i, name: r.name, room: r, exits: [], spots: [], post: posts.find(p => p.room === r.name) || null }));
  for (const o of openings) {
    rooms[o.a].exits.push({ to: o.b, at: o.at, n: o.n, o });
    rooms[o.b].exits.push({ to: o.a, at: o.at, n: o.n, o });
  }
  // open spots (every neighbour on the map: not against a wall), every few, as places to stand
  for (let s = 0; s < N; s++) if (label[s] >= 0 && nav.start[s + 1] - nav.start[s] === 8 && s % 5 === 0) rooms[label[s]].spots.push(s);
  return { label, openings, rooms, roomOfSpot: s => (s >= 0 ? label[s] : -1), roomOf: (x, y, z) => { const s = nav.nearest(x, y, z); return s >= 0 ? label[s] : -1; } };
}
