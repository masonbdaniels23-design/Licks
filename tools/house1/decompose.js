// Boxes fitted to a piece's triangles (world space), in the piece's own heading (yaw): no three.js, plain arrays.
//   decomposeColumns(tris, yaw, trunk)  a grid over the ground plane; each cell the height span of the piece's triangles over it;
//                                       neighbouring cells with the same span merged into boxes (stairs become steps, a sofa its
//                                       seat, back and arms, a table its top and legs)
//   decomposeSlab(tris, yaw)            a thin, wall-like piece rastered in its own plane, so door and window openings stay open
// A triangle is [ax, ay, az, bx, by, bz, cx, cy, cz, glass]. A box is { c: [x, y, z], h: [hu, hy, hw], glass }: its centre in
// world space and its half sizes along the heading's x, up, and the heading's z (a three.js box turned by rotation.y = yaw).

const toFrame = (yaw, x, z) => { const c = Math.cos(yaw), s = Math.sin(yaw); return [x * c - z * s, x * s + z * c]; };
const toWorld = (yaw, u, w) => { const c = Math.cos(yaw), s = Math.sin(yaw); return [u * c + w * s, -u * s + w * c]; };

function frameTris(tris, yaw) {
  return tris.map(t => {
    const out = [];
    for (let k = 0; k < 3; k++) { const [u, w] = toFrame(yaw, t[k * 3], t[k * 3 + 2]); out.push([u, t[k * 3 + 1], w]); }
    out.glass = !!t[9];
    return out;
  });
}

function bounds(ft) {
  const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
  for (const t of ft) for (const p of t) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
  return [lo, hi];
}

// Sutherland-Hodgman: a polygon of 3D points clipped to a <= p[axis] <= b
function clipAxis(poly, axis, a, b) {
  const pass = (pts, keep, at) => {
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const P = pts[i], Q = pts[(i + 1) % pts.length], pin = keep(P[axis]), qin = keep(Q[axis]);
      if (pin) out.push(P);
      if (pin !== qin) { const t = (at - P[axis]) / (Q[axis] - P[axis]); out.push([P[0] + (Q[0] - P[0]) * t, P[1] + (Q[1] - P[1]) * t, P[2] + (Q[2] - P[2]) * t]); }
    }
    return out;
  };
  let p = pass(poly, v => v >= a, a);
  if (p.length) p = pass(p, v => v <= b, b);
  return p;
}

// Greedy merge of a grid of keys (null = empty) into rectangles: [i0, j0, i1, j1, key] (inclusive)
function rects(grid, ni, nj) {
  const seen = new Uint8Array(ni * nj), out = [];
  for (let j = 0; j < nj; j++) for (let i = 0; i < ni; i++) {
    const k = grid[j * ni + i];
    if (k == null || seen[j * ni + i]) continue;
    let i1 = i;
    while (i1 + 1 < ni && grid[j * ni + i1 + 1] === k && !seen[j * ni + i1 + 1]) i1++;
    let j1 = j;
    grow: while (j1 + 1 < nj) {
      for (let q = i; q <= i1; q++) if (grid[(j1 + 1) * ni + q] !== k || seen[(j1 + 1) * ni + q]) break grow;
      j1++;
    }
    for (let jj = j; jj <= j1; jj++) for (let q = i; q <= i1; q++) seen[jj * ni + q] = 1;
    out.push([i, j, i1, j1, k]);
  }
  return out;
}

function box(yaw, u0, u1, y0, y1, w0, w1, glass = false) {
  const [x, z] = toWorld(yaw, (u0 + u1) / 2, (w0 + w1) / 2);
  return { c: [x, (y0 + y1) / 2, z], h: [(u1 - u0) / 2, Math.max(0.01, (y1 - y0) / 2), (w1 - w0) / 2], glass };
}

const MAX_BOXES = 60;
const GAP = 0.5;   // m: an empty span under this inside a piece is filled

export function decomposeColumns(tris, yaw, trunk = false) {
  const ft = frameTris(tris, yaw);
  const [lo, hi] = bounds(ft);
  if (trunk) { // a post where the trunk meets the ground
    const low = ft.filter(t => t.some(p => p[1] < lo[1] + 1.2));
    const [l2, h2] = bounds(low.length ? low : ft);
    const cu = (l2[0] + h2[0]) / 2, cw = (l2[2] + h2[2]) / 2, r = Math.min(0.3, Math.max(0.12, (h2[0] - l2[0]) / 4));
    return [box(yaw, cu - r, cu + r, lo[1], lo[1] + 2.5, cw - r, cw + r)];
  }
  const ext = Math.max(hi[0] - lo[0], hi[2] - lo[2]);
  let cs = Math.min(2.0, Math.max(0.1, ext / 48)), q = 0.05, out = null;
  for (let attempt = 0; attempt < 4; attempt++, cs *= 2, q *= 2) {
    const ni = Math.max(1, Math.ceil((hi[0] - lo[0]) / cs - 1e-6)), nj = Math.max(1, Math.ceil((hi[2] - lo[2]) / cs - 1e-6));
    const spans = new Array(ni * nj).fill(null);   // per cell, each triangle's [lo, hi] over it
    for (const t of ft) {
      let u0 = Infinity, u1 = -Infinity, w0 = Infinity, w1 = -Infinity;
      for (const p of t) { u0 = Math.min(u0, p[0]); u1 = Math.max(u1, p[0]); w0 = Math.min(w0, p[2]); w1 = Math.max(w1, p[2]); }
      const i0 = Math.max(0, Math.floor((u0 - lo[0]) / cs)), i1 = Math.min(ni - 1, Math.floor((u1 - lo[0]) / cs));
      const j0 = Math.max(0, Math.floor((w0 - lo[2]) / cs)), j1 = Math.min(nj - 1, Math.floor((w1 - lo[2]) / cs));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        let poly = clipAxis(t, 0, lo[0] + i * cs, lo[0] + (i + 1) * cs);
        if (poly.length) poly = clipAxis(poly, 2, lo[2] + j * cs, lo[2] + (j + 1) * cs);
        if (!poly.length) continue;
        let a = Infinity, b = -Infinity;
        for (const p of poly) { if (p[1] < a) a = p[1]; if (p[1] > b) b = p[1]; }
        const k = j * ni + i;
        (spans[k] || (spans[k] = [])).push([a, b]);
      }
    }
    // a cell's spans merged where the gap between them is under GAP (a doorway's sill and header stay apart; a sofa's seat and
    // base don't), then each to the step: tops up (a floor stays where it is drawn), a span thinner than a step hangs from its top
    const grid = new Array(ni * nj).fill(null);
    for (let k = 0; k < ni * nj; k++) {
      const sp = spans[k]; if (!sp) continue;
      sp.sort((x, y) => x[0] - y[0]);
      const merged = [];
      for (const [a, b] of sp) {
        const last = merged[merged.length - 1];
        if (last && a <= last[1] + GAP) last[1] = Math.max(last[1], b); else merged.push([a, b]);
      }
      grid[k] = merged.map(([a0, b0]) => {
        const b = Math.ceil(b0 / q - 1e-6) * q, a = Math.min(Math.floor(a0 / q + 1e-6) * q, b - q);
        return `${a.toFixed(3)}|${b.toFixed(3)}`;
      }).join(',');
    }
    const rs = rects(grid, ni, nj);
    out = [];
    for (const [i0, j0, i1, j1, key] of rs) for (const span of key.split(',')) {
      const [a, b] = span.split('|').map(Number);
      out.push(box(yaw, lo[0] + i0 * cs, Math.min(hi[0], lo[0] + (i1 + 1) * cs), a, b, lo[2] + j0 * cs, Math.min(hi[2], lo[2] + (j1 + 1) * cs)));
    }
    if (out.length <= MAX_BOXES) return out;
  }
  return out;   // the coarsest try
}

export function decomposeSlab(tris, yaw) {
  const ft = frameTris(tris, yaw);
  const [lo, hi] = bounds(ft);
  const eu = hi[0] - lo[0], ew = hi[2] - lo[2];
  const thin = eu < ew ? 0 : 2, along = thin === 0 ? 2 : 0;
  if (Math.min(eu, ew) > 0.6) return decomposeColumns(tris, yaw);
  const len = hi[along] - lo[along], tall = hi[1] - lo[1];
  const cs = Math.max(0.1, Math.max(len, tall) / 120);
  const ni = Math.max(1, Math.ceil(len / cs - 1e-6)), nj = Math.max(1, Math.ceil(tall / cs - 1e-6));
  const cover = new Float32Array(ni * nj), glassCover = new Float32Array(ni * nj);
  for (const t of ft) {
    // only faces that face across the slab (its broad sides), as a 2D polygon in (along, y)
    const e1 = [t[1][0] - t[0][0], t[1][1] - t[0][1], t[1][2] - t[0][2]], e2 = [t[2][0] - t[0][0], t[2][1] - t[0][1], t[2][2] - t[0][2]];
    const nrm = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
    const nl = Math.hypot(...nrm) || 1;
    if (Math.abs(nrm[thin]) / nl < 0.5) continue;
    const poly2 = t.map(p => [p[along], p[1], 0]);
    let a0 = Infinity, a1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const p of poly2) { a0 = Math.min(a0, p[0]); a1 = Math.max(a1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    const i0 = Math.max(0, Math.floor((a0 - lo[along]) / cs)), i1 = Math.min(ni - 1, Math.floor((a1 - lo[along]) / cs));
    const j0 = Math.max(0, Math.floor((y0 - lo[1]) / cs)), j1 = Math.min(nj - 1, Math.floor((y1 - lo[1]) / cs));
    const target = t.glass ? glassCover : cover;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      let poly = clipAxis(poly2, 0, lo[along] + i * cs, lo[along] + (i + 1) * cs);
      if (poly.length) poly = clipAxis(poly, 1, lo[1] + j * cs, lo[1] + (j + 1) * cs);
      if (poly.length < 3) continue;
      let area = 0; for (let k = 0; k < poly.length; k++) { const P = poly[k], Q = poly[(k + 1) % poly.length]; area += P[0] * Q[1] - Q[0] * P[1]; }
      target[j * ni + i] += Math.abs(area) / 2 / (cs * cs);
    }
  }
  // front and back faces both count: a cell is solid once a quarter of it is covered on either side
  const grid = new Array(ni * nj).fill(null);
  for (let k = 0; k < ni * nj; k++) grid[k] = cover[k] >= 0.25 ? 1 : glassCover[k] >= 0.25 ? 2 : null;
  return rects(grid, ni, nj).map(([i0, j0, i1, j1, key]) => {
    const a0 = lo[along] + i0 * cs, a1 = Math.min(hi[along], lo[along] + (i1 + 1) * cs);
    const y0 = lo[1] + j0 * cs, y1 = Math.min(hi[1], lo[1] + (j1 + 1) * cs);
    return thin === 0 ? box(yaw, lo[0], hi[0], y0, y1, a0, a1, key === 2) : box(yaw, a0, a1, y0, y1, lo[2], hi[2], key === 2);
  });
}
