// House 1's four outside doors (the brief, 12-17): every inside frame is empty; the front door, the back door off the deck, the
// garage's side door and its roll-up start shut every round. Hold use about 0.5 s to open one slowly (a creak heard only within a
// few metres) or kick it (it flies open when the kicker's foot lands, with a bang heard across the house). Nobody can close
// them, so an open door stays open. The roll-up can't be kicked; held open, it rises slowly and loudly.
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
  { id: 'front-door', item: 809, kind: 'swing', inward: [0, -1] },
  { id: 'back-door', item: 709, kind: 'swing', inward: [0, 1] },
  { id: 'garage-side', item: 796, kind: 'swing', inward: [-1, 0] },
  { id: 'rollup', item: 660, kind: 'rollup' },
];

// pieceBoxes: item -> the leaf's world bounds (shut); leafBoxes: item -> the leaf's own fitted boxes, shut ({ c, h, yaw }: the
// exporter fits them like a wall, so a doorknob doesn't widen the whole leaf); without them, one box from the bounds
export function createDoors(colliders, pieceBoxes, leafBoxes = new Map()) {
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
      box: null, boxes: [], cx: (x0 + x1) / 2, cz: (z0 + z1) / 2,
    };
    if (def.kind === 'swing') { // swing the free end into the house
      const yaw = door.yaw0 + Math.PI / 2, cx = Math.cos(yaw) * len / 2, cz = -Math.sin(yaw) * len / 2;
      door.sign = cx * def.inward[0] + cz * def.inward[1] > 0 ? 1 : -1;
    }
    const fitted = leafBoxes.get(def.item) || [{ c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], h: [len / 2, (y1 - y0) / 2, thick / 2], yaw: door.yaw0 }];
    for (const f of fitted) { // each box remembered shut, relative to the hinge
      const box = colliders.addMoving({ cx: f.c[0], cy: f.c[1], cz: f.c[2], hx: f.h[0], hy: f.h[1], hz: f.h[2], yaw: f.yaw,
        cover: 'WOOD', id: def.id, door: def.id, item: def.item });   // LICKS_COVER.md: the outside doors are WOOD
      box.shut = { dx: f.c[0] - door.hingeX, dz: f.c[2] - door.hingeZ, cy: f.c[1], yaw: f.yaw };
      door.boxes.push(box);
    }
    door.box = door.boxes[0];
    place(door);
    list.push(door);
  }
  const pending = [];   // kicks on their way: { d, by, t (s left) }
  const doors = {
    list,
    events: [],
    byId: id => list.find(d => d.id === id),
    // every door shut, as at a round's start
    reset() { pending.length = 0; for (const d of list) { d.state = 'shut'; d.t = 0; d.rate = 0; place(d); } },
    // a held use finished on a door: open it slowly
    open(d, by = null) {
      if (d.state !== 'shut') return false;
      d.state = 'opening'; d.rate = 1 / (d.kind === 'rollup' ? DOOR.rollup : DOOR.slow);
      emit(doors, d, d.kind === 'rollup' ? 'rollup' : 'creak', by);
      return true;
    },
    // a kick: a swing door flies open; the roll-up only thuds. `after` s: the kicker's foot lands then (his kick clip's
    // contact: src/body/acts.js), and the door goes (and bangs) at that moment
    kick(d, by = null, after = 0) {
      if (after > 0) { pending.push({ d, by, t: after }); return d.kind !== 'rollup' && d.state !== 'open'; }
      if (d.kind === 'rollup') { emit(doors, d, 'thud', by); return false; }
      if (d.state === 'open') return false;
      d.state = 'opening'; d.rate = 1 / DOOR.kick;
      emit(doors, d, 'kick', by);
      return true;
    },
    update(dt) {
      for (let i = pending.length - 1; i >= 0; i--) {
        const k = pending[i];
        if ((k.t -= dt) <= 0) { pending.splice(i, 1); doors.kick(k.d, k.by); }
      }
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
  doors.events.push({ type, door: d.id, x: d.cx, y: d.bottom + 1, z: d.cz, radius: DOOR.heard[type], by });
}

// the leaf's boxes (and the view's pose) from how far open it is: turned about the hinge, or lifted
function place(d) {
  if (d.kind === 'rollup') {
    d.lift = ease(d.t) * (d.height - 0.05);
    for (const b of d.boxes) b.cy = b.shut.cy + d.lift;
    return;
  }
  d.angle = d.sign * ease(d.t) * DOOR.swing;
  const c = Math.cos(d.angle), s = Math.sin(d.angle);
  for (const b of d.boxes) {
    const { dx, dz, yaw } = b.shut;
    b.cx = d.hingeX + dx * c + dz * s; b.cz = d.hingeZ - dx * s + dz * c;
    b.yaw = yaw + d.angle; b.cos = Math.cos(b.yaw); b.sin = Math.sin(b.yaw);
  }
}

const ease = t => t * t * (3 - 2 * t);
