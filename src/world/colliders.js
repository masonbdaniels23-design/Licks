// The collider set: boxes turned about the vertical only (yaw), each with a cover material. One set serves walking now and
// bullets later. Static boxes sit in a 1 m grid over the ground plane; moving ones (the doors) are few and checked every time.
// No three.js: it runs headless in Node.
//
// A box: centre (cx, cy, cz), half sizes (hx along its own x, hy up, hz along its own z), yaw (rad, as three.js rotation.y),
// cover (a name from cover.js), item (the House 1 piece it came from, -1 for none).

const CELL = 1;

export class ColliderSet {
  constructor() {
    this.boxes = [];        // static
    this.moving = [];       // dynamic: mutated in place by their owners
    this.grid = new Map();
    this._stamp = new Uint32Array(0);
    this._mark = 0;
  }

  add(b) {
    const box = { cx: b.cx, cy: b.cy, cz: b.cz, hx: b.hx, hy: b.hy, hz: b.hz, yaw: b.yaw || 0, cover: b.cover || 'SOLID', item: b.item ?? -1, id: b.id };
    setYaw(box, box.yaw);
    this.boxes.push(box);
    return box;
  }

  addMoving(b) {
    const box = { ...b, yaw: b.yaw || 0, item: b.item ?? -1 };
    setYaw(box, box.yaw);
    this.moving.push(box);
    return box;
  }

  build() {
    this.grid.clear();
    this.boxes.forEach((b, i) => {
      const r = Math.abs(b.hx * b.cos) + Math.abs(b.hz * b.sin), s = Math.abs(b.hx * b.sin) + Math.abs(b.hz * b.cos);
      b.minX = b.cx - r; b.maxX = b.cx + r; b.minZ = b.cz - s; b.maxZ = b.cz + s;
      for (let gx = Math.floor(b.minX / CELL); gx <= Math.floor(b.maxX / CELL); gx++)
        for (let gz = Math.floor(b.minZ / CELL); gz <= Math.floor(b.maxZ / CELL); gz++) {
          const k = key(gx, gz);
          let list = this.grid.get(k); if (!list) this.grid.set(k, list = []);
          list.push(i);
        }
    });
    this._stamp = new Uint32Array(this.boxes.length);
    return this;
  }

  // every box (static and moving) whose footprint may touch the rectangle; cb(box) returning true stops the walk
  near(x0, z0, x1, z1, cb) {
    const mark = ++this._mark;
    for (let gx = Math.floor(x0 / CELL); gx <= Math.floor(x1 / CELL); gx++)
      for (let gz = Math.floor(z0 / CELL); gz <= Math.floor(z1 / CELL); gz++) {
        const list = this.grid.get(key(gx, gz)); if (!list) continue;
        for (const i of list) { if (this._stamp[i] === mark) continue; this._stamp[i] = mark; if (cb(this.boxes[i])) return; }
      }
    for (const b of this.moving) if (!b.disabled && cb(b)) return;
  }

  // Pushes a vertical body (a circle of radius r from height y0 to y1) out of every box it overlaps. Returns the hits.
  pushOut(p, r, y0, y1, iterations = 3) {
    let hits = 0;
    for (let it = 0; it < iterations; it++) {
      let moved = false;
      this.near(p.x - r, p.z - r, p.x + r, p.z + r, b => {
        if (b.cy + b.hy <= y0 || b.cy - b.hy >= y1) return false;
        const d = circleOut(b, p.x, p.z, r);
        if (d) { p.x += d[0]; p.z += d[1]; moved = true; hits++; }
        return false;
      });
      if (!moved) break;
    }
    return hits;
  }

  // The highest box top under a circle footprint no higher than maxY (-Infinity if none).
  floorAt(x, z, r, maxY) {
    let best = -Infinity;
    this.near(x - r, z - r, x + r, z + r, b => {
      const top = b.cy + b.hy;
      if (top <= maxY + 1e-6 && top > best && circleTouches(b, x, z, r)) best = top;
      return false;
    });
    return best;
  }

  // The lowest box bottom over a circle footprint at or above minY (Infinity if none).
  ceilingAt(x, z, r, minY) {
    let best = Infinity;
    this.near(x - r, z - r, x + r, z + r, b => {
      const bottom = b.cy - b.hy;
      if (bottom >= minY - 1e-6 && bottom < best && circleTouches(b, x, z, r)) best = bottom;
      return false;
    });
    return best;
  }

  // The nearest box a ray hits within `far`: { t, box } or null. filter(box) false skips a box.
  raycast(ox, oy, oz, dx, dy, dz, far, filter = null) {
    let best = null;
    const test = b => {
      if (filter && !filter(b)) return false;
      const t = rayBox(b, ox, oy, oz, dx, dy, dz, far);
      if (t !== null && (!best || t < best.t)) best = { t, box: b };
      return false;
    };
    // walk the cells along the ray, half a cell at a time, nearest first; stop once a hit is nearer than the next cell
    const steps = Math.ceil(far / (CELL / 2));
    let lastKey = null;
    for (let s = 0; s <= steps; s++) {
      const t = Math.min(far, s * CELL / 2);
      if (best && best.t < t - CELL) break;
      const x = ox + dx * t, z = oz + dz * t, k = key(Math.floor(x / CELL), Math.floor(z / CELL));
      if (k === lastKey) continue; lastKey = k;
      this.near(x - CELL / 2, z - CELL / 2, x + CELL / 2, z + CELL / 2, test);
    }
    return best;
  }
}

const key = (gx, gz) => gx * 73856093 ^ gz * 19349663;

export function setYaw(b, yaw) { b.yaw = yaw; b.cos = Math.cos(yaw); b.sin = Math.sin(yaw); }

// world (x, z) into a box's frame (u along its x, w along its z), relative to its centre
function local(b, x, z) {
  const dx = x - b.cx, dz = z - b.cz;
  return [dx * b.cos - dz * b.sin, dx * b.sin + dz * b.cos];
}
function toWorldDir(b, u, w) { return [u * b.cos + w * b.sin, -u * b.sin + w * b.cos]; }

function circleTouches(b, x, z, r) {
  const [u, w] = local(b, x, z);
  const cu = Math.max(-b.hx, Math.min(b.hx, u)), cw = Math.max(-b.hz, Math.min(b.hz, w));
  return (u - cu) ** 2 + (w - cw) ** 2 < r * r;
}

// the shortest push (world dx, dz) taking a circle out of a box's footprint, or null
function circleOut(b, x, z, r) {
  const [u, w] = local(b, x, z);
  const cu = Math.max(-b.hx, Math.min(b.hx, u)), cw = Math.max(-b.hz, Math.min(b.hz, w));
  const du = u - cu, dw = w - cw, d2 = du * du + dw * dw;
  if (d2 >= r * r) return null;
  let pu, pw;
  if (d2 > 1e-12) { const d = Math.sqrt(d2), k = (r - d) / d; pu = du * k; pw = dw * k; }
  else { // the centre inside: out by the nearest face
    const ou = b.hx - Math.abs(u), ow = b.hz - Math.abs(w);
    if (ou < ow) { pu = (ou + r) * (u < 0 ? -1 : 1); pw = 0; } else { pu = 0; pw = (ow + r) * (w < 0 ? -1 : 1); }
  }
  return toWorldDir(b, pu, pw);
}

// slab test in the box's frame; the entry distance (0 if the origin is inside), or null
export function rayBox(b, ox, oy, oz, dx, dy, dz, far) {
  const [u, w] = local(b, ox, oz);
  const du = dx * b.cos - dz * b.sin, dw = dx * b.sin + dz * b.cos;
  const o = [u, oy - b.cy, w], d = [du, dy, dw], h = [b.hx, b.hy, b.hz];
  let t0 = 0, t1 = far;
  for (let i = 0; i < 3; i++) {
    if (Math.abs(d[i]) < 1e-12) { if (o[i] < -h[i] || o[i] > h[i]) return null; continue; }
    let a = (-h[i] - o[i]) / d[i], c = (h[i] - o[i]) / d[i];
    if (a > c) { const t = a; a = c; c = t; }
    if (a > t0) t0 = a; if (c < t1) t1 = c;
    if (t0 > t1) return null;
  }
  return t0;
}
