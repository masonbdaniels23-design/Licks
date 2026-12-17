// House 1's four outside doors (the brief, 12-17): every inside frame is empty; the front door, the back door off the deck, the
// garage's side door and its roll-up start shut every round. Hold use about 0.5 s to open one slowly (a creak heard only within a
// few metres) or kick it (instant, a bang heard across the house). Nobody can close them, so an open door stays open. The roll-up
// can't be kicked; held open, it rises slowly and loudly.
// Each door's leaf is one moving box in the collider set, so it blocks walking (and later bullets) wherever it stands.
// No three.js: the view reads hingeX / hingeZ / angle / lift (src/world/house1View.js).

export const DOOR = {
  hold: 0.5,            // s of use to open one
  slow: 1.6,            // s a held-open door takes to swing
  kick: 0.12,           // s a kicked door takes
  swing: 1.75,          // rad it opens (about 100 degrees), into the house
  rollup: 4.0,          // s the roll-up takes to rise
  reach: 2.0,           // m from the eye to the leaf, along the look
  heard: { creak: 5, kick: 40, rollup: 30, thud: 12 },   // m a sound carries
};

// which layout piece is each door's leaf, and which way is in (the house's side of the wall)
export const DOOR_DEFS = [
  { id: 'front-door', item: 433, kind: 'swing', inward: [0, -1] },
  { id: 'back-door', item: 390, kind: 'swing', inward: [0, 1] },
  { id: 'garage-side', item: 428, kind: 'swing', inward: [-1, 0] },
  { id: 'rollup', item: 364, kind: 'rollup' },
];

export function createDoors(colliders, pieceBoxes) {
  const list = [];
  for (const def of DOOR_DEFS) {
    const b = pieceBoxes.get(def.item);
    if (!b) continue;
    const [x0, y0, z0, x1, y1, z1] = b;
    const alongX = x1 - x0 >= z1 - z0;
    const len = alongX ? x1 - x0 : z1 - z0, thick = alongX ? z1 - z0 : x1 - x0;
    const door = {
      id: def.id, kind: def.kind, item: def.item, state: 'shut', t: 0, rate: 0,
      height: y1 - y0, bottom: y0,
      hingeX: alongX ? x0 : (x0 + x1) / 2, hingeZ: alongX ? (z0 + z1) / 2 : z0,
      yaw0: alongX ? 0 : -Math.PI / 2, len, sign: 1, angle: 0, lift: 0,
      box: null,
    };
    if (def.kind === 'swing') { // swing the free end into the house
      const yaw = door.yaw0 + Math.PI / 2, cx = Math.cos(yaw) * len / 2, cz = -Math.sin(yaw) * len / 2;
      door.sign = cx * def.inward[0] + cz * def.inward[1] > 0 ? 1 : -1;
    }
    door.box = colliders.addMoving({ cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, cz: (z0 + z1) / 2, hx: len / 2, hy: (y1 - y0) / 2, hz: thick / 2,
      yaw: door.yaw0, cover: def.kind === 'rollup' ? 'SOLID' : 'WOOD', id: def.id, door: def.id });
    place(door);
    list.push(door);
  }
  const doors = {
    list,
    events: [],
    byId: id => list.find(d => d.id === id),
    // every door shut, as at a round's start
    reset() { for (const d of list) { d.state = 'shut'; d.t = 0; d.rate = 0; place(d); } },
    // a held use finished on a door: open it slowly
    open(d, by = null) {
      if (d.state !== 'shut') return false;
      d.state = 'opening'; d.rate = 1 / (d.kind === 'rollup' ? DOOR.rollup : DOOR.slow);
      emit(doors, d, d.kind === 'rollup' ? 'rollup' : 'creak', by);
      return true;
    },
    // a kick: a swing door flies open; the roll-up only thuds
    kick(d, by = null) {
      if (d.kind === 'rollup') { emit(doors, d, 'thud', by); return false; }
      if (d.state === 'open') return false;
      d.state = 'opening'; d.rate = 1 / DOOR.kick;
      emit(doors, d, 'kick', by);
      return true;
    },
    update(dt) {
      for (const d of list) {
        if (d.state !== 'opening') continue;
        d.t = Math.min(1, d.t + d.rate * dt);
        if (d.t >= 1) d.state = 'open';
        place(d);
      }
    },
    // the door the look lands on within reach, if the first thing it hits is a door's leaf
    looked(colliders, eye, dir) {
      const hit = colliders.raycast(eye.x, eye.y, eye.z, dir.x, dir.y, dir.z, DOOR.reach);
      return hit && hit.box.door ? doors.byId(hit.box.door) : null;
    },
  };
  return doors;
}

function emit(doors, d, type, by) {
  doors.events.push({ type, door: d.id, x: d.box.cx, y: d.bottom + 1, z: d.box.cz, radius: DOOR.heard[type], by });
}

// the leaf's box (and the view's pose) from how far open it is
function place(d) {
  const b = d.box;
  if (d.kind === 'rollup') {
    d.lift = ease(d.t) * (d.height - 0.05);
    b.cy = d.bottom + d.height / 2 + d.lift;
    return;
  }
  d.angle = d.sign * ease(d.t) * DOOR.swing;
  const yaw = d.yaw0 + d.angle;
  b.yaw = yaw; b.cos = Math.cos(yaw); b.sin = Math.sin(yaw);
  b.cx = d.hingeX + b.cos * d.len / 2;
  b.cz = d.hingeZ - b.sin * d.len / 2;
}

const ease = t => t * t * (3 - 2 * t);
