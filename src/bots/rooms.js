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

export const roomAt = (x, y, z) => ROOMS.find(r => x >= r.box[0][0] && x <= r.box[1][0] && z >= r.box[0][1] && z <= r.box[1][1] && Math.abs(y - r.floor) < 1.5) || null;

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
