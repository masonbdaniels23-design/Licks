// The bots' map of the map in play (step 5; House 1 by default): where a body can stand and walk, built from the walking boxes the player walks against
// (src/world/colliders.js) by the player's own rules (src/player/player.js: a body FOOT.radius round, FOOT.step up, FOOT.height
// tall), on both floors and the stairs. A grid of standing spots NAV.step apart (fine enough to thread the stair's 0.79 m foot,
// docs/LESSONS.md), joined where a body can walk from one to the next, flood-filled from inside the house so only reachable
// spots are kept. Path-finding: A* over the spots, then the path pulled straight where a body can walk straight.
// Built with every outside door open (the duel opens them). Pure, headless: no three.js.
//
//   buildNavMap(colliders, opts)   -> nav
//   nav.nearest(x, y, z)          the spot nearest a point on its floor (or -1)
//   nav.path(from, to)            [{ x, y, z }, ...] from a point to a point, or null
//   nav.straight(a, b)            can a body walk straight from spot a to spot b (two points)?
import { FOOT } from '../player/tuning.js';
import { active } from '../world/active.js';

export const NAV = {
  step: 0.25,        // m between spots (House 1's stair foot is 0.79 m: docs/LESSONS.md)
  sub: 0.125,        // m between the checks of a walk from one spot to the next
  seed: active.navSeed,         // a spot inside the house the flood starts from (the map's: House 1's hall, x 2.5 z -13.5)
  avoidCost: 4,      // m added for each spot inside a circle a path avoids
  greed: 1,          // A*'s heuristic x this (1: the shortest path; 1.5 halved the search but its longer routes cost the bot fights, 12-18)
  levels: 12,        // the most surfaces above one another in a cell looked through (the back door's threshold has 7 over its floor: roof, eaves, the frame's head)
};

export function buildNavMap(colliders, { lot = active.lot, step = NAV.step } = {}) {
  const t0 = typeof performance !== 'undefined' ? performance.now() : 0;
  const NX = Math.round((lot.x[1] - lot.x[0]) / step), NZ = Math.round((lot.z[1] - lot.z[0]) / step);
  const fits = (x, y, z) => colliders.pushOut({ x, z }, FOOT.radius, y + FOOT.step, y + FOOT.height, 1) === 0;
  // every surface a body fits on, per cell, top down
  const cx = [], cy = [], cz = [], ci = [], cj = [];
  const cell = new Map();   // i * NZ + j -> [spot ids]
  for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) {
    const x = lot.x[0] + (i + 0.5) * step, z = lot.z[0] + (j + 0.5) * step;
    let below = lot.top ?? 7;
    for (let l = 0; l < NAV.levels; l++) {
      const y = colliders.floorAt(x, z, FOOT.radius * 0.6, below);
      if (y === -Infinity || y < (lot.bottom ?? -1)) break;
      if (fits(x, y, z)) {
        const id = cx.length; cx.push(x); cy.push(y); cz.push(z); ci.push(i); cj.push(j);
        const k = i * NZ + j; (cell.get(k) || cell.set(k, []).get(k)).push(id);
      }
      below = y - 0.5;
    }
  }
  // a walk from a to b in short steps, never up more than a step, the body fitting all the way
  function walks(a, b) {
    const d = Math.hypot(cx[b] - cx[a], cz[b] - cz[a]), n = Math.max(1, Math.ceil(d / NAV.sub));
    let y = cy[a];
    for (let k = 1; k <= n; k++) {
      const x = cx[a] + (cx[b] - cx[a]) * k / n, z = cz[a] + (cz[b] - cz[a]) * k / n;
      const f = colliders.floorAt(x, z, FOOT.radius * 0.6, y + FOOT.step);
      if (f === -Infinity || y - f > 1.0 || !fits(x, f, z)) return false;
      y = f;
    }
    return Math.abs(y - cy[b]) < 0.05;
  }
  // the flood from the seed: only what a body can walk to is kept; each spot's links to its eight neighbours
  const N = cx.length, links = Array.from({ length: N }, () => []);
  let seed = -1, bd = Infinity;
  for (let s = 0; s < N; s++) { const d = Math.hypot(cx[s] - NAV.seed.x, cz[s] - NAV.seed.z) + Math.abs(cy[s] - (NAV.seed.y ?? 0.5)); if (d < bd) { bd = d; seed = s; } }
  const reached = new Uint8Array(N), queue = [seed]; reached[seed] = 1;
  const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
  for (let q = 0; q < queue.length; q++) {
    const a = queue[q];
    for (const [di, dj] of DIRS) {
      const list = cell.get((ci[a] + di) * NZ + cj[a] + dj);
      if (!list || ci[a] + di < 0 || ci[a] + di >= NX) continue;
      for (const b of list) {
        if (Math.abs(cy[b] - cy[a]) > FOOT.step + 0.05) continue;
        if (di && dj && !(linkedCell(a, di, 0) && linkedCell(a, 0, dj))) continue;   // no cutting a corner
        if (!walks(a, b)) continue;
        links[a].push(b);
        if (!reached[b]) { reached[b] = 1; queue.push(b); }
      }
    }
  }
  function linkedCell(a, di, dj) {
    const list = cell.get((ci[a] + di) * NZ + cj[a] + dj);
    return !!list && list.some(b => Math.abs(cy[b] - cy[a]) <= FOOT.step + 0.05);
  }
  // keep the reached spots, renumbered
  const keep = new Int32Array(N).fill(-1);
  let M = 0;
  for (let s = 0; s < N; s++) if (reached[s]) keep[s] = M++;
  const X = new Float32Array(M), Y = new Float32Array(M), Z = new Float32Array(M), I = new Int16Array(M), J = new Int16Array(M);
  const start = new Int32Array(M + 1), adj = [];
  const cells = new Map();
  for (let s = 0, m = 0; s < N; s++) {
    if (!reached[s]) continue;
    X[m] = cx[s]; Y[m] = cy[s]; Z[m] = cz[s]; I[m] = ci[s]; J[m] = cj[s];
    start[m] = adj.length;
    for (const b of links[s]) if (keep[b] >= 0) adj.push(keep[b]);
    const k = ci[s] * NZ + cj[s]; (cells.get(k) || cells.set(k, []).get(k)).push(m);
    m++;
  }
  start[M] = adj.length;
  const nav = createNav({ X, Y, Z, I, J, start, adj: Int32Array.from(adj), cells, NX, NZ, step, lot });
  nav.buildMs = typeof performance !== 'undefined' ? performance.now() - t0 : 0;
  return nav;
}

// the map's queries over its arrays (also for a map read back from elsewhere)
export function createNav({ X, Y, Z, I, J, start, adj, cells, NX, NZ, step, lot }) {
  const M = X.length;
  const cellOf = (x, z) => [Math.floor((x - lot.x[0]) / step), Math.floor((z - lot.z[0]) / step)];
  // the spot in this cell nearest height y (within `dy`), or -1
  function at(i, j, y, dy = 0.6) {
    const list = cells.get(i * NZ + j);
    if (!list) return -1;
    let best = -1, bd = dy;
    for (const s of list) { const d = Math.abs(Y[s] - y); if (d <= bd) { bd = d; best = s; } }
    return best;
  }
  const nav = {
    count: M, X, Y, Z, start, adj, step,
    // the spot nearest (x, y, z): its own cell first, then outward ring by ring (to 2 m), on its floor (a body's feet at y)
    nearest(x, y, z, reach = 2) {
      const [i0, j0] = cellOf(x, z);
      let best = -1, bd = Infinity;
      const rings = Math.ceil(reach / step);
      for (let r = 0; r <= rings; r++) {
        for (let i = i0 - r; i <= i0 + r; i++) for (let j = j0 - r; j <= j0 + r; j++) {
          if (Math.max(Math.abs(i - i0), Math.abs(j - j0)) !== r) continue;
          const list = cells.get(i * NZ + j); if (!list) continue;
          for (const s of list) {
            const dy = Math.abs(Y[s] - y); if (dy > 1.2) continue;
            const d = Math.hypot(X[s] - x, Z[s] - z) + dy * 2;
            if (d < bd) { bd = d; best = s; }
          }
        }
        if (best >= 0 && bd < (r - 0.5) * step) break;
      }
      return best;
    },
    // can a body walk straight from a to b (points with feet heights)? every NAV.sub m along it a spot, each within a step
    // of the last (a body is FOOT.radius round, the spots are where its middle fits)
    straight(a, b) {
      const d = Math.hypot(b.x - a.x, b.z - a.z), n = Math.max(1, Math.ceil(d / NAV.sub));
      let y = a.y;
      for (let k = 0; k <= n; k++) {
        const x = a.x + (b.x - a.x) * k / n, z = a.z + (b.z - a.z) * k / n;
        const [i, j] = cellOf(x, z), s = at(i, j, y, FOOT.step + 0.05);
        if (s < 0) return false;
        y = Y[s];
      }
      return Math.abs(y - b.y) < 0.5;
    },
    // A* from the spot nearest `from` to the spot nearest `to`; the path pulled straight; null if none
    // avoid: [{ x, z, r }] circles to keep out of (each spot inside costs `avoidCost` m more: THE LICK's enemy wheelman)
    path(from, to, avoid = null) {
      const s = nav.nearest(from.x, from.y, from.z), g = nav.nearest(to.x, to.y, to.z);
      if (s < 0 || g < 0) return null;
      const ids = nav.search(s, g, avoid);
      if (!ids) return null;
      return nav.pull(ids.map(k => ({ x: X[k], y: Y[k], z: Z[k], id: k })));
    },
    search(s, g, avoid = null) {
      if (s === g) return [s];
      // scratch, kept between searches: costs, parents, marks (a search's own number, so nothing is cleared), a binary heap
      const W = nav._w || (nav._w = { cost: new Float32Array(M), from: new Int32Array(M), seen: new Uint32Array(M), closed: new Uint32Array(M),
        hf: new Float32Array(adj.length + M), hi: new Int32Array(adj.length + M), mark: 0 });
      const { cost, from, seen, closed, hf, hi } = W, mark = ++W.mark, gx = X[g], gy = Y[g], gz = Z[g];
      let n = 0;
      const push = (f, id) => { let i = n++; while (i > 0) { const p = (i - 1) >> 1; if (hf[p] <= f) break; hf[i] = hf[p]; hi[i] = hi[p]; i = p; } hf[i] = f; hi[i] = id; };
      const pop = () => {
        const top = hi[0], f = hf[--n], id = hi[n];
        let i = 0;
        for (;;) { const l = 2 * i + 1; if (l >= n) break; const m = l + 1 < n && hf[l + 1] < hf[l] ? l + 1 : l; if (hf[m] >= f) break; hf[i] = hf[m]; hi[i] = hi[m]; i = m; }
        hf[i] = f; hi[i] = id;
        return top;
      };
      seen[s] = mark; cost[s] = 0; from[s] = -1; push(Math.hypot(X[s] - gx, Z[s] - gz) + Math.abs(Y[s] - gy), s);
      while (n) {
        const a = pop();
        if (closed[a] === mark) continue;
        closed[a] = mark;
        if (a === g) break;
        const ax = X[a], ay = Y[a], az = Z[a], ca = cost[a];
        for (let e = start[a]; e < start[a + 1]; e++) {
          const b = adj[e];
          if (closed[b] === mark) continue;
          let c = ca + Math.hypot(X[b] - ax, Z[b] - az) + Math.abs(Y[b] - ay);
          if (avoid) for (const o of avoid) if (Math.hypot(X[b] - o.x, Z[b] - o.z) < o.r) c += NAV.avoidCost;
          if (seen[b] !== mark || c < cost[b]) { seen[b] = mark; cost[b] = c; from[b] = a; push(c + NAV.greed * (Math.hypot(X[b] - gx, Z[b] - gz) + Math.abs(Y[b] - gy)), b); }
        }
      }
      if (closed[g] !== mark) return null;
      const out = [];
      for (let k = g; k !== -1; k = from[k]) out.push(k);
      return out.reverse();
    },
    // string-pulling: from each kept point, the farthest later point it can walk straight to
    pull(pts) {
      if (pts.length <= 2) return pts;
      const out = [pts[0]];
      let a = 0;
      while (a < pts.length - 1) {
        let b = a + 1;
        while (b + 1 < pts.length && nav.straight(pts[a], pts[b + 1])) b++;
        out.push(pts[b]); a = b;
      }
      return out;
    },
    // the spot ids within `r` m of a point on its floor
    around(x, y, z, r) {
      const out = [], [i0, j0] = cellOf(x, z), n = Math.ceil(r / step);
      for (let i = i0 - n; i <= i0 + n; i++) for (let j = j0 - n; j <= j0 + n; j++) {
        const list = cells.get(i * NZ + j); if (!list) continue;
        for (const s of list) if (Math.abs(Y[s] - y) < 1.2 && Math.hypot(X[s] - x, Z[s] - z) <= r) out.push(s);
      }
      return out;
    },
    pos: k => ({ x: X[k], y: Y[k], z: Z[k] }),
    // walking distance (m) from the nearest of `sources` (spot ids) to every spot, along the links (Dijkstra); Infinity unreached
    field(sources) {
      const D = new Float64Array(M).fill(Infinity), hf = [], hi = [];   // (64-bit: a 32-bit store rounds up and re-relaxes forever)
      const push = (f, id) => { hf.push(f); hi.push(id); let i = hf.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (hf[p] <= hf[i]) break; [hf[p], hf[i]] = [hf[i], hf[p]]; [hi[p], hi[i]] = [hi[i], hi[p]]; i = p; } };
      const pop = () => { const id = hi[0], lf = hf.pop(), li = hi.pop(); if (hf.length) { hf[0] = lf; hi[0] = li; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < hf.length && hf[l] < hf[m]) m = l; if (r < hf.length && hf[r] < hf[m]) m = r; if (m === i) break; [hf[m], hf[i]] = [hf[i], hf[m]]; [hi[m], hi[i]] = [hi[i], hi[m]]; i = m; } } return id; };
      for (const s of sources) { D[s] = 0; push(0, s); }
      while (hf.length) {
        const d = hf[0], a = pop();
        if (d > D[a]) continue;
        for (let e = start[a]; e < start[a + 1]; e++) { const b = adj[e], c = d + Math.hypot(X[b] - X[a], Z[b] - Z[a]) + Math.abs(Y[b] - Y[a]); if (c < D[b]) { D[b] = c; push(c, b); } }
      }
      return D;
    },
  };
  return nav;
}
