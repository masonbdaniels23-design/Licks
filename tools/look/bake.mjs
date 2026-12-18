// The rough light bake for the look test (docs/LICKS_LOOK.md): sun, sky and one bounce, plus the house's lamps, traced against
// House 1's drawn triangles (the bullets' BVH) and written as a colour per vertex. A look test only: the game never loads it.
//   node tools/look/bake.mjs [preset] [rays]     preset: golden (default); rays per vertex for the sky and bounce (default 64)
// Writes assets/look/<preset>.bin (RGB uint16 per vertex, light / RANGE) and <preset>.json (group offsets, the sun, the shafts).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { TriangleBVH } from '../../src/world/bvh.js';
import { PRESETS, RANGE, lampsFrom } from './presets.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const HOUSE = path.join(ROOT, 'assets/house1');
const MARKERS = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/house1/source/markers.json'), 'utf8'));
for (const p of Object.values(PRESETS)) p.lamps = lampsFrom(MARKERS, p.lampScale);

// the house as one triangle soup (doors shut), with each triangle's normal and whether light passes it (glass, water)
function loadScene() {
  const header = JSON.parse(fs.readFileSync(path.join(HOUSE, 'house1.json'), 'utf8'));
  const file = fs.readFileSync(path.join(HOUSE, 'house1.bin'));
  const buffer = file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength);
  const clear = header.materials.map(m => !!(m.transparent || /glass|water/i.test(m.name)));
  let n = 0;
  for (const g of header.groups) n += g.indices / 3;
  const tris = new Float32Array(n * 9), pass = new Uint8Array(n), fn = new Float32Array(n * 3);
  let t = 0;
  for (const g of header.groups) {
    const P = new Float32Array(buffer, g.pos, g.vertices * 3), I = new Uint32Array(buffer, g.index, g.indices);
    for (let k = 0; k < g.indices; k += 3, t++) {
      for (let v = 0; v < 3; v++) for (let a = 0; a < 3; a++) tris[t * 9 + v * 3 + a] = P[I[k + v] * 3 + a];
      pass[t] = clear[g.material] ? 1 : 0;
      const o = t * 9;
      const ux = tris[o + 3] - tris[o], uy = tris[o + 4] - tris[o + 1], uz = tris[o + 5] - tris[o + 2];
      const vx = tris[o + 6] - tris[o], vy = tris[o + 7] - tris[o + 1], vz = tris[o + 8] - tris[o + 2];
      let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
      fn[t * 3] = nx; fn[t * 3 + 1] = ny; fn[t * 3 + 2] = nz;
    }
  }
  return { header, buffer, tris, pass, fn, clear };
}

// every vertex to light: its position and its normal (its triangles' area-weighted normals), skipping glass
function vertexList(scene) {
  const { header, buffer, clear } = scene;
  const out = [];
  for (const g of header.groups) {
    const P = new Float32Array(buffer, g.pos, g.vertices * 3), I = new Uint32Array(buffer, g.index, g.indices);
    const N = new Float32Array(g.vertices * 3);
    for (let k = 0; k < g.indices; k += 3) {
      const a = I[k] * 3, b = I[k + 1] * 3, c = I[k + 2] * 3;
      const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2];
      const vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2];
      const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      for (const p of [a, b, c]) { N[p] += nx; N[p + 1] += ny; N[p + 2] += nz; }
    }
    for (let v = 0; v < g.vertices * 3; v += 3) { const l = Math.hypot(N[v], N[v + 1], N[v + 2]) || 1; N[v] /= l; N[v + 1] /= l; N[v + 2] /= l; }
    out.push({ P: Float32Array.from(P), N, glass: clear[g.material] });
  }
  return out;
}

// the light at one point facing n: direct sun, lamps, the sky and one bounce
function makeLighter(scene, preset, rays) {
  const { tris, pass, fn } = scene;
  const bvh = new TriangleBVH(tris);
  const skipClear = tri => pass[tri] === 1;
  const S = preset.sunDir, sunC = preset.sun;
  const o = [0, 0, 0], d = [0, 0, 0];
  const lamps = preset.lamps;
  const sunAt = (x, y, z, nx, ny, nz) => {
    const c = nx * S[0] + ny * S[1] + nz * S[2];
    if (c <= 0) return 0;
    o[0] = x + nx * 0.02; o[1] = y + ny * 0.02; o[2] = z + nz * 0.02;
    d[0] = S[0]; d[1] = S[1]; d[2] = S[2];
    return bvh.nearest(o, d, 120, skipClear) ? 0 : c;
  };
  const lampsAt = (x, y, z, nx, ny, nz, out) => {
    for (const L of lamps) {
      const dx = L.at[0] - x, dy = L.at[1] - y, dz = L.at[2] - z, dist = Math.hypot(dx, dy, dz);
      if (dist > L.range) continue;
      const c = (nx * dx + ny * dy + nz * dz) / dist;
      if (c <= 0) continue;
      o[0] = x + nx * 0.02; o[1] = y + ny * 0.02; o[2] = z + nz * 0.02;
      d[0] = dx / dist; d[1] = dy / dist; d[2] = dz / dist;
      if (bvh.nearest(o, d, dist - 0.15, skipClear)) continue;
      const fall = Math.max(0, 1 - (dist / L.range) ** 2) ** 2 / (dist * dist + 0.3);
      for (let i = 0; i < 3; i++) out[i] += L.color[i] * L.power * c * fall;
    }
  };
  const sky = (dx, dy, dz, out) => {
    const up = Math.max(0, dy);
    const toSun = Math.max(0, dx * S[0] + dz * S[2]) / (Math.hypot(S[0], S[2]) || 1);
    const h = (1 - up) ** 3;
    for (let i = 0; i < 3; i++) out[i] += preset.zenith[i] * (1 - h) + preset.horizon[i] * h * (0.45 + 0.55 * toSun ** 2);
  };
  const tmp = [0, 0, 0];
  // a seeded hemisphere (cosine-weighted) per vertex
  let seed = 1;
  const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
  return function light(x, y, z, nx, ny, nz, out, idx) {
    seed = (idx * 2654435761) >>> 0 || 1;
    out[0] = out[1] = out[2] = 0;
    const s = sunAt(x, y, z, nx, ny, nz);
    for (let i = 0; i < 3; i++) out[i] += sunC[i] * s;
    lampsAt(x, y, z, nx, ny, nz, out);
    // a basis about n
    const ax = Math.abs(nx) < 0.9 ? 1 : 0, ay = ax ? 0 : 1;
    let tx = ay * nz - 0 * ny, ty = 0 * nx - ax * nz, tz = ax * ny - ay * nx;
    const tl = Math.hypot(tx, ty, tz); tx /= tl; ty /= tl; tz /= tl;
    const bx = ny * tz - nz * ty, by = nz * tx - nx * tz, bz = nx * ty - ny * tx;
    let r = 0, g = 0, b = 0;
    for (let k = 0; k < rays; k++) {
      const u1 = (k + rnd()) / rays, u2 = rnd();
      const rr = Math.sqrt(u1), phi = 2 * Math.PI * u2;
      const lx = rr * Math.cos(phi), ly = rr * Math.sin(phi), lz = Math.sqrt(1 - u1);
      d[0] = tx * lx + bx * ly + nx * lz; d[1] = ty * lx + by * ly + ny * lz; d[2] = tz * lx + bz * ly + nz * lz;
      o[0] = x + nx * 0.02; o[1] = y + ny * 0.02; o[2] = z + nz * 0.02;
      const dir = [d[0], d[1], d[2]];
      const hit = bvh.nearest(o, d, 40, skipClear);
      tmp[0] = tmp[1] = tmp[2] = 0;
      if (!hit) sky(dir[0], dir[1], dir[2], tmp);
      else {
        // the surface hit, lit by the sun and the lamps (no further bounce), by a flat albedo
        const t = hit.tri;
        let hx = fn[t * 3], hy = fn[t * 3 + 1], hz = fn[t * 3 + 2];
        if (hx * dir[0] + hy * dir[1] + hz * dir[2] > 0) { hx = -hx; hy = -hy; hz = -hz; }
        const px = o[0] + dir[0] * hit.t, py = o[1] + dir[1] * hit.t, pz = o[2] + dir[2] * hit.t;
        const hs = sunAt(px, py, pz, hx, hy, hz);
        for (let i = 0; i < 3; i++) tmp[i] += sunC[i] * hs;
        lampsAt(px, py, pz, hx, hy, hz, tmp);
        for (let i = 0; i < 3; i++) tmp[i] = (tmp[i] + preset.ambient[i]) * preset.albedo;
      }
      r += tmp[0]; g += tmp[1]; b += tmp[2];
    }
    out[0] += r / rays; out[1] += g / rays; out[2] += b / rays;
  };
}

// light shafts: each sunlit glass triangle swept along the sunlight into the house, until it meets something (max 7 m)
function shafts(scene, preset) {
  const { header, buffer, tris, pass, clear } = scene;
  const bvh = new TriangleBVH(tris);
  const S = preset.sunDir;
  const pos = [], fade = [];
  let t0 = 0;
  for (const g of header.groups) {
    const isWindow = clear[g.material] && /Window_Glass_01\.mat|PolygonTown_01_Glass/.test(header.materials[g.material].name);
    if (!isWindow) { t0 += g.indices / 3; continue; }
    for (let k = 0; k < g.indices / 3; k++) {
      const t = t0 + k, o9 = t * 9;
      const A = [tris[o9], tris[o9 + 1], tris[o9 + 2]], B = [tris[o9 + 3], tris[o9 + 4], tris[o9 + 5]], C = [tris[o9 + 6], tris[o9 + 7], tris[o9 + 8]];
      const c = [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3, (A[2] + B[2] + C[2]) / 3];
      if (bvh.nearest([c[0] + S[0] * 0.05, c[1] + S[1] * 0.05, c[2] + S[2] * 0.05], S, 120, tri => pass[tri] === 1)) continue;
      const into = [-S[0], -S[1], -S[2]];
      const hit = bvh.nearest([c[0] + into[0] * 0.05, c[1] + into[1] * 0.05, c[2] + into[2] * 0.05], into, 7, tri => pass[tri] === 1);
      const len = hit ? hit.t + 0.05 : 7;
      const far = p => [p[0] + into[0] * len, p[1] + into[1] * len, p[2] + into[2] * len];
      const [A2, B2, C2] = [far(A), far(B), far(C)];
      // the prism's three sides, each two triangles; fade 1 at the glass, 0 at the far end
      for (const [p, q, p2, q2] of [[A, B, A2, B2], [B, C, B2, C2], [C, A, C2, A2]]) {
        pos.push(...p, ...q, ...q2, ...p, ...q2, ...p2); fade.push(1, 1, 0, 1, 0, 0);
      }
    }
    t0 += g.indices / 3;
  }
  return { pos, fade };
}

if (isMainThread) {
  const name = process.argv[2] || 'golden', rays = Number(process.argv[3] || 64);
  const preset = PRESETS[name];
  if (!preset) throw new Error(`no preset ${name}: ${Object.keys(PRESETS).join(', ')}`);
  const started = Date.now();
  const scene = loadScene();
  const verts = vertexList(scene);
  const total = verts.reduce((s, v) => s + v.P.length / 3, 0);
  // split by vertex ranges across the cores
  const cores = Math.max(1, os.cpus().length);
  const flatP = new Float32Array(total * 3), flatN = new Float32Array(total * 3);
  let at = 0;
  for (const v of verts) { flatP.set(v.P, at * 3); flatN.set(v.N, at * 3); at += v.P.length / 3; }
  const chunk = Math.ceil(total / cores);
  const result = new Float32Array(total * 3);
  let done = 0;
  await Promise.all(Array.from({ length: cores }, (_, w) => new Promise((resolve, reject) => {
    const from = w * chunk, to = Math.min(total, from + chunk);
    const worker = new Worker(fileURLToPath(import.meta.url), { workerData: { name, rays, from, to, P: flatP.slice(from * 3, to * 3), N: flatN.slice(from * 3, to * 3) } });
    worker.on('message', m => {
      if (m.progress) { done += m.progress; process.stdout.write(`\r${(100 * done / total).toFixed(0)}%  `); return; }
      result.set(m.out, from * 3); resolve();
    });
    worker.on('error', reject);
  })));
  const out = new Uint16Array(total * 3);
  for (let i = 0; i < out.length; i++) out[i] = Math.min(65535, Math.round(Math.sqrt(Math.max(0, result[i]) / RANGE) * 65535));
  const dir = path.join(ROOT, 'assets/look');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, `${name}.bin`), Buffer.from(out.buffer));
  const groups = []; at = 0;
  for (const v of verts) { groups.push(at); at += v.P.length / 3; }
  const sh = shafts(scene, preset);
  fs.writeFileSync(path.join(dir, `${name}.json`), JSON.stringify({ preset: name, rays, range: RANGE, groups, shafts: sh }));
  console.log(`\n${name}: ${total} vertices, ${rays} rays, ${cores} cores, ${((Date.now() - started) / 1000).toFixed(1)} s; ${sh.fade.length / 18} shaft panes`);
} else {
  const { name, rays, P, N } = workerData;
  const scene = loadScene();
  const light = makeLighter(scene, PRESETS[name], rays);
  const n = P.length / 3, out = new Float32Array(n * 3), c = [0, 0, 0];
  for (let i = 0; i < n; i++) {
    light(P[i * 3], P[i * 3 + 1], P[i * 3 + 2], N[i * 3], N[i * 3 + 1], N[i * 3 + 2], c, workerData.from + i);
    out[i * 3] = c[0]; out[i * 3 + 1] = c[1]; out[i * 3 + 2] = c[2];
    if (i % 4000 === 3999) parentPort.postMessage({ progress: 4000 });
  }
  parentPort.postMessage({ out }, [out.buffer]);
}
