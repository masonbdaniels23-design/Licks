// The rough light bake for the look test (docs/LICKS_LOOK.md): sun or moon, sky and one bounce, plus the house's lamps, traced
// against House 1's drawn triangles (the bullets' BVH) and written as a colour per vertex, for every preset in presets.js.
// The house's big triangles are cut to about SUB metres first, so light can land in window shapes: a stand-in for lightmaps
// (the game would keep its triangles and use light textures instead). A look test only: the game never loads it.
//   node tools/look/bake.mjs [rays] [sub]     rays per vertex for the sky and bounce (default 128); sub, metres (default 0.4)
// Writes assets/look/house.bin + house.json: the cut geometry (position, uv, the export's colour, wet), and per preset its light
// (RGB uint16 a vertex, sqrt(light / RANGE)), its light shafts, its lamp glows and the lights wet ground reflects.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { TriangleBVH } from '../../src/world/bvh.js';
import { PRESETS, RANGE, lampsFrom } from './presets.js';

// the BVH takes points as { x, y, z }
const V = a => ({ x: a[0], y: a[1], z: a[2] });
const near = (bvh, o, d, far, skip) => bvh.nearest(V(o), V(d), far, skip);

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const HOUSE = path.join(ROOT, 'assets/house1');
const MARKERS = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/house1/source/markers.json'), 'utf8'));
for (const p of Object.values(PRESETS)) p.lamps = lampsFrom(MARKERS, p.lampScale, p.inside, p.boost);

// the house as one triangle soup (doors shut), with each triangle's normal and whether light passes it (glass, water)
function loadScene() {
  const header = JSON.parse(fs.readFileSync(path.join(HOUSE, 'house1.json'), 'utf8'));
  const file = fs.readFileSync(path.join(HOUSE, 'house1.bin'));
  const buffer = file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength);
  const clear = header.materials.map(m => !!(m.transparent || /glass|water/i.test(m.name)));
  let n = 0;
  for (const g of header.groups) n += g.indices / 3;
  const tris = new Float32Array(n * 9), pass = new Uint8Array(n), fn = new Float32Array(n * 3), triGroup = new Uint16Array(n);
  let t = 0;
  header.groups.forEach((g, gi) => {
    const P = new Float32Array(buffer, g.pos, g.vertices * 3), I = new Uint32Array(buffer, g.index, g.indices);
    for (let k = 0; k < g.indices; k += 3, t++) {
      for (let v = 0; v < 3; v++) for (let a = 0; a < 3; a++) tris[t * 9 + v * 3 + a] = P[I[k + v] * 3 + a];
      pass[t] = clear[g.material] ? 1 : 0; triGroup[t] = gi;
      const o = t * 9;
      const ux = tris[o + 3] - tris[o], uy = tris[o + 4] - tris[o + 1], uz = tris[o + 5] - tris[o + 2];
      const vx = tris[o + 6] - tris[o], vy = tris[o + 7] - tris[o + 1], vz = tris[o + 8] - tris[o + 2];
      let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
      fn[t * 3] = nx; fn[t * 3 + 1] = ny; fn[t * 3 + 2] = nz;
    }
  });
  return { header, buffer, tris, pass, fn, clear, triGroup };
}

// every triangle cut into an n x n grid (n from its longest edge); each cut triangle keeps its own vertices and its face normal
function subdivide(scene, sub) {
  const { header, buffer } = scene;
  const groups = [];
  let vTotal = 0, iTotal = 0;
  const parts = header.groups.map(g => {
    const P = new Float32Array(buffer, g.pos, g.vertices * 3), U = new Float32Array(buffer, g.uv, g.vertices * 2);
    const C = new Uint8Array(buffer, g.col, g.vertices * 4), I = new Uint32Array(buffer, g.index, g.indices);
    const pos = [], uv = [], col = [], nrm = [], idx = [];
    for (let k = 0; k < g.indices; k += 3) {
      const a = I[k], b = I[k + 1], c = I[k + 2];
      const pa = [P[a * 3], P[a * 3 + 1], P[a * 3 + 2]], pb = [P[b * 3], P[b * 3 + 1], P[b * 3 + 2]], pc = [P[c * 3], P[c * 3 + 1], P[c * 3 + 2]];
      const e = Math.max(Math.hypot(pb[0] - pa[0], pb[1] - pa[1], pb[2] - pa[2]), Math.hypot(pc[0] - pb[0], pc[1] - pb[1], pc[2] - pb[2]), Math.hypot(pa[0] - pc[0], pa[1] - pc[1], pa[2] - pc[2]));
      const n = Math.min(32, Math.max(1, Math.ceil(e / sub)));
      const ux = pb[0] - pa[0], uy = pb[1] - pa[1], uz = pb[2] - pa[2], vx = pc[0] - pa[0], vy = pc[1] - pa[1], vz = pc[2] - pa[2];
      let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
      const base = pos.length / 3, row = [];
      for (let i = 0; i <= n; i++) {
        row.push(pos.length / 3 - base);
        for (let j = 0; j <= n - i; j++) {
          const wb = i / n, wc = j / n, wa = 1 - wb - wc;
          for (let q = 0; q < 3; q++) pos.push(pa[q] * wa + pb[q] * wb + pc[q] * wc);
          for (let q = 0; q < 2; q++) uv.push(U[a * 2 + q] * wa + U[b * 2 + q] * wb + U[c * 2 + q] * wc);
          for (let q = 0; q < 4; q++) col.push(Math.round(C[a * 4 + q] * wa + C[b * 4 + q] * wb + C[c * 4 + q] * wc));
          nrm.push(nx, ny, nz);
        }
      }
      const at = (i, j) => base + row[i] + j;
      for (let i = 0; i < n; i++) for (let j = 0; j < n - i; j++) {
        idx.push(at(i, j), at(i + 1, j), at(i, j + 1));
        if (j < n - i - 1) idx.push(at(i + 1, j), at(i + 1, j + 1), at(i, j + 1));
      }
    }
    const part = { material: g.material, vStart: vTotal, vCount: pos.length / 3, iStart: iTotal, iCount: idx.length };
    vTotal += part.vCount; iTotal += part.iCount;
    groups.push(part);
    return { pos, uv, col, nrm, idx };
  });
  const pos = new Float32Array(vTotal * 3), uv = new Float32Array(vTotal * 2), col = new Uint8Array(vTotal * 4);
  const nrm = new Float32Array(vTotal * 3), idx = new Uint32Array(iTotal);
  parts.forEach((p, k) => {
    const g = groups[k];
    pos.set(p.pos, g.vStart * 3); uv.set(p.uv, g.vStart * 2); col.set(p.col, g.vStart * 4); nrm.set(p.nrm, g.vStart * 3); idx.set(p.idx, g.iStart);
  });
  return { groups, pos, uv, col, nrm, idx, vTotal };
}

// the light at one point facing n, for one preset: direct sun (or moon), lamps, the sky and one bounce
function makeLighter(bvh, scene, preset, rays) {
  const { pass, fn } = scene;
  const skipClear = tri => pass[tri] === 1;
  const S = preset.sunDir, sunC = preset.sun, hasSun = sunC.some(c => c > 0);
  const o = [0, 0, 0], d = [0, 0, 0];
  const lamps = preset.lamps;
  const sunAt = (x, y, z, nx, ny, nz) => {
    if (!hasSun) return 0;
    const c = nx * S[0] + ny * S[1] + nz * S[2];
    if (c <= 0) return 0;
    o[0] = x + nx * 0.02; o[1] = y + ny * 0.02; o[2] = z + nz * 0.02;
    d[0] = S[0]; d[1] = S[1]; d[2] = S[2];
    return near(bvh, o, d, 120, skipClear) ? 0 : c;
  };
  const lampsAt = (x, y, z, nx, ny, nz, out) => {
    for (const L of lamps) {
      const dx = L.at[0] - x, dy = L.at[1] - y, dz = L.at[2] - z, dist = Math.hypot(dx, dy, dz);
      if (dist > L.range) continue;
      const c = (nx * dx + ny * dy + nz * dz) / dist;
      if (c <= 0) continue;
      o[0] = x + nx * 0.02; o[1] = y + ny * 0.02; o[2] = z + nz * 0.02;
      d[0] = dx / dist; d[1] = dy / dist; d[2] = dz / dist;
      if (near(bvh, o, d, dist - 0.5, skipClear)) continue;   // the last half metre is the lamp's own shade or fixture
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
  let seed = 1;
  const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
  return function light(x, y, z, nx, ny, nz, out) {
    // seeded by the point itself, so the cut triangles' shared corners get the same light
    seed = ((Math.round(x * 50) * 73856093) ^ (Math.round(y * 50) * 19349663) ^ (Math.round(z * 50) * 83492791) ^ (Math.round(ny * 7) * 2654435761)) >>> 0 || 1;
    out[0] = out[1] = out[2] = 0;
    const s = sunAt(x, y, z, nx, ny, nz);
    for (let i = 0; i < 3; i++) out[i] += sunC[i] * s;
    lampsAt(x, y, z, nx, ny, nz, out);
    const ax = Math.abs(nx) < 0.9 ? 1 : 0, ay = ax ? 0 : 1;
    let tx = ay * nz, ty = -ax * nz, tz = ax * ny - ay * nx;   // cross((ax, ay, 0), n)
    const tl = Math.hypot(tx, ty, tz) || 1; tx /= tl; ty /= tl; tz /= tl;
    const bx = ny * tz - nz * ty, by = nz * tx - nx * tz, bz = nx * ty - ny * tx;
    let r = 0, g = 0, b = 0;
    for (let k = 0; k < rays; k++) {
      const u1 = (k + rnd()) / rays, u2 = rnd();
      const rr = Math.sqrt(u1), phi = 2 * Math.PI * u2;
      const lx = rr * Math.cos(phi), ly = rr * Math.sin(phi), lz = Math.sqrt(1 - u1);
      const dx = tx * lx + bx * ly + nx * lz, dy = ty * lx + by * ly + ny * lz, dz = tz * lx + bz * ly + nz * lz;
      const ox = x + nx * 0.02, oy = y + ny * 0.02, oz = z + nz * 0.02;
      const hit = near(bvh, [ox, oy, oz], [dx, dy, dz], 40, skipClear);
      tmp[0] = tmp[1] = tmp[2] = 0;
      if (!hit) sky(dx, dy, dz, tmp);
      else {
        const t = hit.tri;
        let hx = fn[t * 3], hy = fn[t * 3 + 1], hz = fn[t * 3 + 2];
        if (hx * dx + hy * dy + hz * dz > 0) { hx = -hx; hy = -hy; hz = -hz; }
        const px = ox + dx * hit.t, py = oy + dy * hit.t, pz = oz + dz * hit.t;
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

// the light shafts, as prisms with a colour at each corner (fade 1 at the glass, 0 at the far end):
// - in: each glass triangle the sun or moon reaches from outside, swept along the light into the house (max 7 m)
// - out (preset.lampShafts): each glass triangle a lamp inside reaches, swept away from the lamp out of the house (max 4 m),
//   so a lit room throws warm rays into the yard; a pane takes its strongest lamp
const WINDOW = /Window_Glass_01\.mat|PolygonTown_01_Glass/;
function shafts(bvh, scene, preset) {
  const { header, tris, pass, triGroup } = scene;
  const S = preset.sunDir;
  const pos = [], fade = [], tint = [];
  const clearOnly = tri => pass[tri] === 1;
  const prism = (A, B, C, far, c) => {
    const [A2, B2, C2] = [far(A), far(B), far(C)];
    for (const [p, q, p2, q2] of [[A, B, A2, B2], [B, C, B2, C2], [C, A, C2, A2]]) {
      pos.push(...p, ...q, ...q2, ...p, ...q2, ...p2); fade.push(1, 1, 0, 1, 0, 0);
      for (let k = 0; k < 6; k++) tint.push(...c);
    }
  };
  for (let t = 0; t < triGroup.length; t++) {
    if (!WINDOW.test(header.materials[header.groups[triGroup[t]].material].name)) continue;
    const o9 = t * 9;
    const A = [tris[o9], tris[o9 + 1], tris[o9 + 2]], B = [tris[o9 + 3], tris[o9 + 4], tris[o9 + 5]], C = [tris[o9 + 6], tris[o9 + 7], tris[o9 + 8]];
    const c = [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3, (A[2] + B[2] + C[2]) / 3];
    const off = (d, k = 0.05) => [c[0] + d[0] * k, c[1] + d[1] * k, c[2] + d[2] * k];
    // in
    if (preset.shafts && !near(bvh, off(S), S, 120, clearOnly)
      && !bvh.all(V(off(S)), V(S), 120).some(h => pass[h.tri] === 1 && h.t > 0.3)) {   // not lit through another window
      const into = [-S[0], -S[1], -S[2]];
      const hit = near(bvh, off(into), into, 7, clearOnly);
      const len = hit ? hit.t + 0.05 : 7;
      prism(A, B, C, p => [p[0] + into[0] * len, p[1] + into[1] * len, p[2] + into[2] * len], preset.sun.map(v => v * preset.shafts));
    }
    // out
    if (preset.lampShafts) {
      let best = null, bestI = 0;
      for (const L of preset.lamps) {
        if (L.out) continue;
        const dx = c[0] - L.at[0], dy = c[1] - L.at[1], dz = c[2] - L.at[2], dist = Math.hypot(dx, dy, dz);
        if (dist > L.range || dist < 0.6) continue;
        const d = [dx / dist, dy / dist, dz / dist];
        if (near(bvh, [L.at[0] + d[0] * 0.5, L.at[1] + d[1] * 0.5, L.at[2] + d[2] * 0.5], d, dist - 0.55, clearOnly)) continue;
        const I = L.power * Math.max(0, 1 - (dist / L.range) ** 2) ** 2 / (dist * dist + 0.3);
        if (I > bestI) { bestI = I; best = { L, d }; }
      }
      if (best) {
        const { L } = best, len = 4;
        prism(A, B, C, p => {
          const dx = p[0] - L.at[0], dy = p[1] - L.at[1], dz = p[2] - L.at[2], l = Math.hypot(dx, dy, dz);
          return [p[0] + dx / l * len, p[1] + dy / l * len, p[2] + dz / l * len];
        }, L.color.map(v => v * Math.min(bestI, 3) * preset.lampShafts));
      }
    }
  }
  return { pos, fade, tint };
}

// the lit windows, for reflections on wet ground: window glass clustered into panes, each a warm light if a lamp inside lights it
function windowLights(scene, preset) {
  const { header, tris, triGroup } = scene;
  const cl = [];
  for (let t = 0; t < triGroup.length; t++) {
    if (!/Window_Glass_01\.mat/.test(header.materials[header.groups[triGroup[t]].material].name)) continue;
    const o9 = t * 9, c = [(tris[o9] + tris[o9 + 3] + tris[o9 + 6]) / 3, (tris[o9 + 1] + tris[o9 + 4] + tris[o9 + 7]) / 3, (tris[o9 + 2] + tris[o9 + 5] + tris[o9 + 8]) / 3];
    const near = cl.find(k => Math.hypot(k.p[0] / k.n - c[0], k.p[1] / k.n - c[1], k.p[2] / k.n - c[2]) < 1.2);
    if (near) { for (let i = 0; i < 3; i++) near.p[i] += c[i]; near.n++; } else cl.push({ p: [...c], n: 1 });
  }
  const out = [];
  for (const k of cl) {
    const p = k.p.map(v => v / k.n);
    let lit = 0;
    for (const L of preset.lamps) if (!L.out) { const d = Math.hypot(L.at[0] - p[0], L.at[1] - p[1], L.at[2] - p[2]); if (d < L.range) lit += L.power * (1 - d / L.range); }
    if (lit > 0.05) out.push({ p, c: [1, 0.66, 0.36].map(v => v * Math.min(2, lit) * 0.8) });
  }
  return out;
}

// --extras: only the shafts, glows and reflections again (the light stays), for tuning them without the long bake
if (isMainThread && process.argv.includes('--extras')) {
  const scene = loadScene(), bvh = new TriangleBVH(scene.tris);
  const file = path.join(ROOT, 'assets/look/house.json'), header = JSON.parse(fs.readFileSync(file, 'utf8'));
  for (const n of Object.keys(header.presets)) header.presets[n] = extras(bvh, scene, PRESETS[n]);
  fs.writeFileSync(file, JSON.stringify(header));
  console.log('extras rewritten');
  process.exit(0);
}
function extras(bvh, scene, p) {
  return {
    shafts: shafts(bvh, scene, p),
    glows: p.lamps.map(L => ({ p: L.at, c: L.color, s: L.glow })),
    reflect: [...p.lamps.filter(L => L.out).map(L => ({ p: L.at, c: L.color.map(v => v * Math.min(L.power, 4) * 0.5) })), ...windowLights(scene, p)],
  };
}

if (isMainThread) {
  const rays = Number(process.argv[2] || 128), sub = Number(process.argv[3] || 0.4);
  const started = Date.now();
  const scene = loadScene();
  const geo = subdivide(scene, sub);
  console.log(`cut: ${geo.vTotal} vertices, ${geo.idx.length / 3} triangles (${((Date.now() - started) / 1000).toFixed(1)} s)`);
  const names = Object.keys(PRESETS);
  const cores = Math.max(1, os.cpus().length), total = geo.vTotal, chunk = Math.ceil(total / cores);
  const light = names.map(() => new Float32Array(total * 3)), wet = new Uint8Array(total);
  let done = 0;
  await Promise.all(Array.from({ length: cores }, (_, w) => new Promise((resolve, reject) => {
    const from = w * chunk, to = Math.min(total, from + chunk);
    const worker = new Worker(fileURLToPath(import.meta.url), { workerData: { rays, names, P: geo.pos.slice(from * 3, to * 3), N: geo.nrm.slice(from * 3, to * 3) } });
    worker.on('message', m => {
      if (m.progress) { done += m.progress; process.stdout.write(`\r${(100 * done / total).toFixed(0)}%  `); return; }
      m.light.forEach((l, k) => light[k].set(l, from * 3)); wet.set(m.wet, from); resolve();
    });
    worker.on('error', reject);
  })));
  // the file: geometry, then each preset's light
  const lights = light.map(l => { const u = new Uint16Array(l.length); for (let i = 0; i < l.length; i++) u[i] = Math.min(65535, Math.round(Math.sqrt(Math.max(0, l[i]) / RANGE) * 65535)); return u; });
  const offsets = {};
  let at = 0;
  const pad = () => { at = Math.ceil(at / 4) * 4; };
  const chunks = [];
  for (const [k, a] of [['pos', geo.pos], ['uv', geo.uv], ['col', geo.col], ['wet', wet], ['idx', geo.idx], ...names.map((n, i) => [`light:${n}`, lights[i]])]) {
    pad(); offsets[k] = at; chunks.push([at, a]); at += a.byteLength;
  }
  const bin = Buffer.alloc(at);
  for (const [o, a] of chunks) Buffer.from(a.buffer, a.byteOffset, a.byteLength).copy(bin, o);
  const bvh = new TriangleBVH(scene.tris);
  const presets = {};
  for (const n of names) {
    const p = PRESETS[n];
    presets[n] = extras(bvh, scene, p);
  }
  const dir = path.join(ROOT, 'assets/look');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'house.bin'), bin);
  fs.writeFileSync(path.join(dir, 'house.json'), JSON.stringify({ rays, sub, range: RANGE, vertices: total, indices: geo.idx.length, groups: geo.groups, offsets, presets }));
  console.log(`\n${names.join(', ')}: ${rays} rays, ${cores} cores, ${((Date.now() - started) / 1000).toFixed(1)} s, ${(at / 1e6).toFixed(0)} MB`);
} else {
  const { rays, names, P, N } = workerData;
  const scene = loadScene();
  const bvh = new TriangleBVH(scene.tris);
  const lighters = names.map(n => makeLighter(bvh, scene, PRESETS[n], rays));
  const n = P.length / 3, c = [0, 0, 0];
  const out = names.map(() => new Float32Array(n * 3)), wet = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], nx = N[i * 3], ny = N[i * 3 + 1], nz = N[i * 3 + 2];
    // under a roof (anything straight above): the preset's indoor fill, so rooms keep their colours (outside untouched)
    const covered = !!near(bvh, [x + nx * 0.02, y + ny * 0.02, z + nz * 0.02], [0.001, 1, 0.001], 30);
    lighters.forEach((light, k) => {
      light(x, y, z, nx, ny, nz, c);
      const fill = PRESETS[names[k]].indoorFill;
      if (fill && covered) for (let q = 0; q < 3; q++) c[q] += fill[q];
      out[k][i * 3] = c[0]; out[k][i * 3 + 1] = c[1]; out[k][i * 3 + 2] = c[2];
    });
    // rain lands on what faces up, low down, with open sky straight above (glass counts as a roof)
    const up = Math.abs(ny) > 0.7 && y < 1.2;
    wet[i] = up && !near(bvh, [x, y + 0.05, z], [0, 1, 0], 80) ? 255 : 0;
    if (i % 4000 === 3999) parentPort.postMessage({ progress: 4000 });
  }
  parentPort.postMessage({ light: out, wet }, [...out.map(o => o.buffer), wet.buffer]);
}
