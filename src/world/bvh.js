// A bounding-volume hierarchy over triangles, for rays (bullets, sight). No three.js: plain typed arrays, runs headless.
//   new TriangleBVH(tris, count)   tris: Float32Array, 9 floats a triangle (ax ay az bx by bz cx cy cz)
//   bvh.nearest(o, d, far, skip)   the nearest hit { t, tri, u, v } or null; skip(tri) true ignores a triangle
//   bvh.all(o, d, far, out)        every hit within far, unsorted, pushed to out as { t, tri }
// Triangles are double-sided (the house is drawn double-sided). `tri` is the caller's triangle index (build order is kept for it).

const LEAF = 4;
const EPS = 1e-7;

export class TriangleBVH {
  constructor(tris, count = tris.length / 9) {
    this.count = count;
    const order = new Uint32Array(count);
    const cent = new Float32Array(count * 3), box = new Float32Array(count * 6);
    for (let t = 0; t < count; t++) {
      order[t] = t;
      const o = t * 9;
      for (let a = 0; a < 3; a++) {
        const x = tris[o + a], y = tris[o + 3 + a], z = tris[o + 6 + a];
        const lo = Math.min(x, y, z), hi = Math.max(x, y, z);
        box[t * 6 + a] = lo; box[t * 6 + 3 + a] = hi; cent[t * 3 + a] = (lo + hi) / 2;
      }
    }
    // nodes: bounds (6 floats), then either children (left index, right index) or a leaf (start, -count) into `order`
    const maxNodes = Math.max(1, 2 * Math.ceil(count / LEAF * 2));
    let bounds = new Float32Array(maxNodes * 6), kids = new Int32Array(maxNodes * 2);
    let nodes = 0;
    const grow = () => { const b = new Float32Array(bounds.length * 2); b.set(bounds); bounds = b; const k = new Int32Array(kids.length * 2); k.set(kids); kids = k; };
    const stack = [[0, count, nodes++]];
    while (stack.length) {
      const [start, end, node] = stack.pop();
      let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
      let cx0 = Infinity, cy0 = Infinity, cz0 = Infinity, cx1 = -Infinity, cy1 = -Infinity, cz1 = -Infinity;
      for (let i = start; i < end; i++) {
        const t = order[i], b = t * 6, c = t * 3;
        if (box[b] < x0) x0 = box[b]; if (box[b + 1] < y0) y0 = box[b + 1]; if (box[b + 2] < z0) z0 = box[b + 2];
        if (box[b + 3] > x1) x1 = box[b + 3]; if (box[b + 4] > y1) y1 = box[b + 4]; if (box[b + 5] > z1) z1 = box[b + 5];
        if (cent[c] < cx0) cx0 = cent[c]; if (cent[c] > cx1) cx1 = cent[c];
        if (cent[c + 1] < cy0) cy0 = cent[c + 1]; if (cent[c + 1] > cy1) cy1 = cent[c + 1];
        if (cent[c + 2] < cz0) cz0 = cent[c + 2]; if (cent[c + 2] > cz1) cz1 = cent[c + 2];
      }
      bounds.set([x0, y0, z0, x1, y1, z1], node * 6);
      const n = end - start;
      const ex = cx1 - cx0, ey = cy1 - cy0, ez = cz1 - cz0;
      if (n <= LEAF || Math.max(ex, ey, ez) < 1e-6) { kids[node * 2] = start; kids[node * 2 + 1] = -n; continue; }
      // split at the middle of the centroids' longest axis (in place, like quicksort's partition)
      const axis = ex >= ey && ex >= ez ? 0 : ey >= ez ? 1 : 2;
      const mid = axis === 0 ? (cx0 + cx1) / 2 : axis === 1 ? (cy0 + cy1) / 2 : (cz0 + cz1) / 2;
      let i = start, j = end - 1;
      while (i <= j) {
        if (cent[order[i] * 3 + axis] < mid) i++;
        else { const t = order[i]; order[i] = order[j]; order[j] = t; j--; }
      }
      let split = i;
      if (split === start || split === end) split = start + (n >> 1);
      while (nodes + 2 > bounds.length / 6) grow();
      const l = nodes++, r = nodes++;
      kids[node * 2] = l; kids[node * 2 + 1] = r;
      stack.push([start, split, l], [split, end, r]);
    }
    this.bounds = bounds.slice(0, nodes * 6);
    this.kids = kids.slice(0, nodes * 2);
    this.nodes = nodes;
    // the triangles copied in leaf order, so a leaf reads memory in a row
    this.order = order;
    this.tris = new Float32Array(count * 9);
    for (let i = 0; i < count; i++) this.tris.set(tris.subarray(order[i] * 9, order[i] * 9 + 9), i * 9);
    this._stack = new Int32Array(128);
  }

  // slab test: the entry distance into node n's box, or Infinity
  _enter(n, ox, oy, oz, ix, iy, iz, far) {
    const b = this.bounds, k = n * 6;
    let t0 = (b[k] - ox) * ix, t1 = (b[k + 3] - ox) * ix;
    let tmin = Math.min(t0, t1), tmax = Math.max(t0, t1);
    t0 = (b[k + 1] - oy) * iy; t1 = (b[k + 4] - oy) * iy;
    tmin = Math.max(tmin, Math.min(t0, t1)); tmax = Math.min(tmax, Math.max(t0, t1));
    t0 = (b[k + 2] - oz) * iz; t1 = (b[k + 5] - oz) * iz;
    tmin = Math.max(tmin, Math.min(t0, t1)); tmax = Math.min(tmax, Math.max(t0, t1));
    return tmax >= Math.max(tmin, 0) && tmin <= far ? Math.max(tmin, 0) : Infinity;
  }

  // Möller-Trumbore, double-sided: t, or -1
  _hit(i, ox, oy, oz, dx, dy, dz, out) {
    const T = this.tris, o = i * 9;
    const e1x = T[o + 3] - T[o], e1y = T[o + 4] - T[o + 1], e1z = T[o + 5] - T[o + 2];
    const e2x = T[o + 6] - T[o], e2y = T[o + 7] - T[o + 1], e2z = T[o + 8] - T[o + 2];
    const px = dy * e2z - dz * e2y, py = dz * e2x - dx * e2z, pz = dx * e2y - dy * e2x;
    const det = e1x * px + e1y * py + e1z * pz;
    if (det > -EPS && det < EPS) return -1;
    const inv = 1 / det, sx = ox - T[o], sy = oy - T[o + 1], sz = oz - T[o + 2];
    const u = (sx * px + sy * py + sz * pz) * inv;
    if (u < 0 || u > 1) return -1;
    const qx = sy * e1z - sz * e1y, qy = sz * e1x - sx * e1z, qz = sx * e1y - sy * e1x;
    const v = (dx * qx + dy * qy + dz * qz) * inv;
    if (v < 0 || u + v > 1) return -1;
    const t = (e2x * qx + e2y * qy + e2z * qz) * inv;
    if (out) { out.u = u; out.v = v; }
    return t;
  }

  nearest(o, d, far, skip = null) {
    const ix = 1 / (d.x || 1e-12), iy = 1 / (d.y || 1e-12), iz = 1 / (d.z || 1e-12), st = this._stack;
    let best = null, bestT = far, sp = 0;
    const uv = { u: 0, v: 0 };
    if (this.nodes === 0) return null;
    st[sp++] = 0;
    while (sp) {
      const n = st[--sp];
      if (this._enter(n, o.x, o.y, o.z, ix, iy, iz, bestT) === Infinity) continue;
      const a = this.kids[n * 2], b = this.kids[n * 2 + 1];
      if (b < 0) {
        for (let i = a; i < a - b; i++) {
          const t = this._hit(i, o.x, o.y, o.z, d.x, d.y, d.z, uv);
          if (t >= 0 && t < bestT && !(skip && skip(this.order[i]))) { bestT = t; best = { t, tri: this.order[i], u: uv.u, v: uv.v }; }
        }
        continue;
      }
      // the nearer child last, so it's popped first
      const ta = this._enter(a, o.x, o.y, o.z, ix, iy, iz, bestT), tb = this._enter(b, o.x, o.y, o.z, ix, iy, iz, bestT);
      if (ta <= tb) { if (tb !== Infinity) st[sp++] = b; if (ta !== Infinity) st[sp++] = a; }
      else { if (ta !== Infinity) st[sp++] = a; if (tb !== Infinity) st[sp++] = b; }
    }
    return best;
  }

  all(o, d, far, out = []) {
    const ix = 1 / (d.x || 1e-12), iy = 1 / (d.y || 1e-12), iz = 1 / (d.z || 1e-12), st = this._stack;
    let sp = 0;
    if (this.nodes === 0) return out;
    st[sp++] = 0;
    while (sp) {
      const n = st[--sp];
      if (this._enter(n, o.x, o.y, o.z, ix, iy, iz, far) === Infinity) continue;
      const a = this.kids[n * 2], b = this.kids[n * 2 + 1];
      if (b < 0) {
        for (let i = a; i < a - b; i++) { const t = this._hit(i, o.x, o.y, o.z, d.x, d.y, d.z, null); if (t >= 0 && t <= far) out.push({ t, tri: this.order[i] }); }
        continue;
      }
      st[sp++] = a; st[sp++] = b;
    }
    return out;
  }
}
