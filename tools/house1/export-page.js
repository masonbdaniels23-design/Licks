// Browser side of tools/house1/export.mjs: House 1's layout (tools/house1/source/layout.json, Synty's demo house as built:
// tools/house1/take_synty.py) turned into what the game loads:
//   - the static house merged per material (one draw call each), flat-shaded into vertex colours (no lights at runtime);
//   - the outside doors' leaves as pieces of their own (they move);
//   - colliders: boxes fitted to each piece (decompose.js), each tagged with a cover material.
// The FBX loading follows drill-city's tools/unity/preview-page.js, but each mesh goes where Unity draws it (unityMesh.js: the
// FBX node's own translation left out, its pivots kept), as Synty's demo shows it.
import * as THREE from '/node_modules/three/build/three.module.js';
import { FBXLoader } from '/node_modules/three/examples/jsm/loaders/FBXLoader.js';
import { decomposeColumns, decomposeSlab } from './decompose.js';
import { coverOf, colliderKind, bulletCover, walkReach, MOVING, MOVING_NAMES } from './classify.js';
import { unityNodeFix } from './unityMesh.js';

const CHUNK = 8;
const COVERS = ['SOLID', 'WALL', 'WOOD', 'SOFT', 'SEE-THROUGH', 'GLASS'];
const SHADE_DIR = new THREE.Vector3(0.45, 0.8, 0.35).normalize();

export async function run(layoutUrl, base) {
  const data = await (await fetch(layoutUrl)).json();
  const names = data.meshes.map(m => m.name);
  // the doors' leaves are named by layout index (classify.js MOVING, src/world/doors.js DOOR_DEFS): a layout change moves them
  // (House 1's layout only: another layout lists its own leaves, `moving: [item, ...]`)
  const house1 = /Demo\.unity$/.test(data.scene || ''), movingSet = house1 ? MOVING : new Set(data.moving || []);
  if (house1) for (const i of MOVING) if (!MOVING_NAMES.test(names[data.items[i]?.mesh])) throw new Error(`MOVING item ${i} is ${names[data.items[i]?.mesh]}, not a door leaf: update classify.js and doors.js`);
  // Each FBX once; each mesh's geometry in the model's space, scaled to metres (as preview-page.js).
  const byFbx = new Map();
  const used = new Set(data.items.map(it => it.mesh));
  data.meshes.forEach((m, i) => { if (!used.has(i)) return; if (!byFbx.has(m.fbx)) byFbx.set(m.fbx, []); byFbx.get(m.fbx).push(i); });
  const geoms = new Array(data.meshes.length).fill(null);
  const loader = new FBXLoader();
  const failed = [];
  for (const [fbx, ids] of byFbx) {
    let group;
    try { group = await loader.loadAsync(base + fbx); } catch (e) { failed.push(fbx); continue; }
    group.updateMatrixWorld(true);
    const byName = new Map();
    group.traverse(o => { if (o.isMesh && !byName.has(o.name)) byName.set(o.name, o); });
    for (const i of ids) {
      const o = byName.get(data.meshes[i].name);
      if (!o) { failed.push(data.meshes[i].name); continue; }
      const src = o.geometry, g = src.index ? src.toNonIndexed() : src.clone();
      g.applyMatrix4(unityNodeFix(THREE, o, fbx.split('/').pop().replace(/\.fbx$/i, ''), data.meshes[i].own).multiply(o.matrixWorld));   // where Unity draws it (unityMesh.js)
      g.clearGroups(); for (const gr of src.groups) g.addGroup(gr.start, gr.count, gr.materialIndex);
      const k = data.meshes[i].scale ?? 0.01; g.applyMatrix4(new THREE.Matrix4().makeScale(k, k, k));
      geoms[i] = g;
    }
  }

  const M = new THREE.Matrix4();
  const buckets = new Map();      // material -> { pos: [], uv: [], col: [] } (static house)
  const pieces = new Map();       // moving piece item index -> its own buckets
  const colliders = [];           // { c, h, yaw, cover, item, flags }
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3(), e2 = new THREE.Vector3();
  let tris = 0;
  const leafColliders = {};
  const itemBoxes = new Array(data.items.length).fill(null), itemSize = new Array(data.items.length).fill(0);
  data.items.forEach((it, idx) => {
    const g = geoms[it.mesh];
    if (!g) return;
    M.fromArray(it.M);
    const mirrored = M.determinant() < 0;
    const P = g.attributes.position.array, U = g.attributes.uv?.array;
    const groups = g.groups.length ? g.groups : [{ start: 0, count: P.length / 3, materialIndex: 0 }];
    const name = names[it.mesh];
    const moving = movingSet.has(idx);
    // the static house is cut into CHUNK-metre squares by each piece's origin, so the view culls what's off screen
    const big = Math.abs(it.M[0]) + Math.abs(it.M[10]) > 8;   // the ground plane (scaled up): a chunk of its own
    const chunk = big ? 'big' : `${Math.floor(it.M[12] / CHUNK)},${Math.floor(it.M[14] / CHUNK)}`;
    const world = [];             // the piece's triangles in world space, for its colliders: [ax,ay,az,bx,...,glass]
    for (const gr of groups) {
      const mi = it.mats[Math.min(gr.materialIndex, it.mats.length - 1)] ?? 0;
      const mat = data.materials[mi];
      const glass = !!mat && /glass/i.test(mat.name);
      const target = moving ? (pieces.get(idx) || pieces.set(idx, new Map()).get(idx)) : buckets;
      const bk = moving ? mi : `${mi}:${chunk}`;
      if (!target.has(bk)) target.set(bk, { mi, pos: [], uv: [], col: [], tri: [] });
      const out = target.get(bk);
      for (let t = gr.start; t < gr.start + gr.count; t += 3) {
        a.fromArray(P, t * 3); b.fromArray(P, t * 3 + 3); c.fromArray(P, t * 3 + 6);
        if (it.clipX) {   // only a stretch of the piece (its own x, m): what lies wholly outside goes, what crosses is cut at the line
          const [lo, hi] = it.clipX;
          if ((a.x < lo && b.x < lo && c.x < lo) || (a.x > hi && b.x > hi && c.x > hi)) continue;
          for (const v of [a, b, c]) v.x = Math.max(lo, Math.min(hi, v.x));
        }
        if (it.clipZ) {   // the same along its own z (a stair's run: whole steps of it)
          const [lo, hi] = it.clipZ;
          if ((a.z < lo && b.z < lo && c.z < lo) || (a.z > hi && b.z > hi && c.z > hi)) continue;
          for (const v of [a, b, c]) v.z = Math.max(lo, Math.min(hi, v.z));
        }
        a.applyMatrix4(M); b.applyMatrix4(M); c.applyMatrix4(M);
        const order = mirrored ? [a, c, b] : [a, b, c];
        const uvOrder = mirrored ? [0, 2, 1] : [0, 1, 2];
        n.subVectors(order[1], order[0]).cross(e2.subVectors(order[2], order[0])).normalize();
        // A fixed, flat shade per face (no lights): tops brightest, faces toward SHADE_DIR lighter, the rest a step darker.
        const lit = 0.62 + 0.22 * Math.max(0, n.dot(SHADE_DIR)) + 0.16 * Math.max(0, n.y);
        const s = Math.round(Math.min(1, lit) * 255);
        for (let k = 0; k < 3; k++) {
          const v = order[k];
          out.pos.push(v.x, v.y, v.z);
          const ui = (t + uvOrder[k]) * 2;
          // (a layout's `swatch`: [u, v] on its atlas, the whole piece one colour of it: the same piece in another finish)
          if (it.swatch) out.uv.push(it.swatch[0], it.swatch[1]); else out.uv.push(U ? U[ui] : 0, U ? U[ui + 1] : 0);
          out.col.push(s, s, s, 255);
        }
        world.push([a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z, glass]);
        out.tri.push(idx, glass ? 1 : 0);   // the piece, and whether glass: the cover per triangle is set once the piece's size is known
        tris++;
      }
    }
    let lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
    for (const t of world) for (let k = 0; k < 9; k++) { const ax = k % 3; if (t[k] < lo[ax]) lo[ax] = t[k]; if (t[k] > hi[ax]) hi[ax] = t[k]; }
    itemBoxes[idx] = [...lo, ...hi].map(v => +v.toFixed(3));
    itemSize[idx] = Math.max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]);
    if (moving) { // a door's leaf: fitted like a wall, moved by src/world/doors.js
      const ex = new THREE.Vector3(it.M[0], it.M[1], it.M[2]), yaw = Math.hypot(ex.x, ex.z) > 1e-4 ? Math.atan2(-ex.z, ex.x) : 0;
      leafColliders[idx] = decomposeSlab(world, yaw).map(b => ({ c: b.c, h: b.h, yaw }));
      return;
    }
    const kind = it.collider || colliderKind(name);   // (a layout can say: 'none', 'slab', 'columns')
    if (kind === 'none' || !world.length) return;
    // The piece's heading: its local x axis turned onto the ground (yaw only); boxes are fitted in that frame.
    const ex = new THREE.Vector3(it.M[0], it.M[1], it.M[2]);
    const yaw = Math.hypot(ex.x, ex.z) > 1e-4 ? Math.atan2(-ex.z, ex.x) : 0;
    const cover = coverOf(name);
    const boxes = kind === 'slab' ? decomposeSlab(world, yaw) : decomposeColumns(world, yaw, false, walkReach(name));
    for (const bx of boxes) colliders.push({ ...bx, yaw, cover: bx.glass ? 'GLASS' : cover, item: idx });
  });

  // Pack: one interleaved-free binary: per group positions (f32 x3), uvs (f32 x2), colours (u8 x4).
  const chunks = [], groupsOut = [];
  let offset = 0;
  const pushGroup = (mi, buf, piece) => {
    // shared vertices once (an index), positions to the millimetre
    const n = buf.pos.length / 3, seen = new Map(), P = [], UV = [], CO = [], index = new Uint32Array(n);
    for (let v = 0; v < n; v++) {
      const key = `${buf.pos[v * 3].toFixed(3)},${buf.pos[v * 3 + 1].toFixed(3)},${buf.pos[v * 3 + 2].toFixed(3)},${buf.uv[v * 2].toFixed(4)},${buf.uv[v * 2 + 1].toFixed(4)},${buf.col[v * 4]}`;
      let k = seen.get(key);
      if (k === undefined) { k = P.length / 3; seen.set(key, k); P.push(buf.pos[v * 3], buf.pos[v * 3 + 1], buf.pos[v * 3 + 2]); UV.push(buf.uv[v * 2], buf.uv[v * 2 + 1]); CO.push(buf.col[v * 4], buf.col[v * 4 + 1], buf.col[v * 4 + 2], buf.col[v * 4 + 3]); }
      index[v] = k;
    }
    const pos = new Float32Array(P), uv = new Float32Array(UV), col = new Uint8Array(CO);
    // per triangle: its piece (u16) and what a round meets there (u8, a COVERS index), each padded to 4 bytes
    const nt = n / 3, items = new Uint16Array(Math.ceil(nt / 2) * 2), covers = new Uint8Array(Math.ceil(nt / 4) * 4);
    for (let t = 0; t < nt; t++) {
      const item = buf.tri[t * 2], glass = buf.tri[t * 2 + 1];
      items[t] = item; covers[t] = COVERS.indexOf(bulletCover(names[data.items[item].mesh], glass, itemSize[item]));
    }
    const o = { pos: offset };
    o.uv = o.pos + pos.byteLength; o.col = o.uv + uv.byteLength; o.index = o.col + col.byteLength; o.items = o.index + index.byteLength; o.covers = o.items + items.byteLength;
    groupsOut.push({ material: mi, piece, vertices: pos.length / 3, indices: n, ...o });
    chunks.push(pos, uv, col, index, items, covers);
    offset = o.covers + covers.byteLength;
  };
  for (const buf of [...buckets.values()].sort((x, y) => x.mi - y.mi)) pushGroup(buf.mi, buf, null);
  for (const [idx, bk] of pieces) for (const buf of bk.values()) pushGroup(buf.mi, buf, idx);
  // Colliders: 8 floats each (cx, cy, cz, hx, hy, hz, yaw, item) + a cover index.
  const cf = new Float32Array(colliders.length * 8), cc = new Uint8Array(colliders.length);
  colliders.forEach((k, i) => { cf.set([k.c[0], k.c[1], k.c[2], k.h[0], k.h[1], k.h[2], k.yaw, k.item], i * 8); cc[i] = COVERS.indexOf(k.cover); });
  const colOffset = offset; chunks.push(cf); offset += cf.byteLength;
  const covOffset = offset; chunks.push(cc); offset += cc.byteLength;
  const bin = new Uint8Array(offset); let at = 0;
  for (const ch of chunks) { bin.set(new Uint8Array(ch.buffer, ch.byteOffset, ch.byteLength), at); at += ch.byteLength; }
  const header = {
    materials: data.materials.map(m => ({ name: m.name, tex: m.tex, color: m.color, transparent: !!m.transparent })),
    groups: groupsOut,
    pieces: [...pieces.keys()].map(idx => ({ item: idx, name: names[data.items[idx].mesh] })),
    colliders: { count: colliders.length, offset: colOffset, cover: covOffset, covers: COVERS },
    leafColliders,
    triangles: tris,
    items: itemBoxes.map((b, i) => b && { name: names[data.items[i].mesh], box: b, cover: bulletCover(names[data.items[i].mesh], false, itemSize[i]) }),
    failed,
  };
  // base64 the binary for the trip back to node
  let s = ''; for (let i = 0; i < bin.length; i += 0x8000) s += String.fromCharCode.apply(null, bin.subarray(i, i + 0x8000));
  return { header, bin: btoa(s) };
}

// Each listed mesh's bounds where the export draws it (unityNodeFix, metres): [{ fbx, name, own? }] -> [{ min, max } | null]
export async function measure(list, base) {
  const loader = new FBXLoader(), byFbx = new Map(), out = [];
  for (const m of list) {
    if (!byFbx.has(m.fbx)) { try { const g = await loader.loadAsync(base + m.fbx); g.updateMatrixWorld(true); byFbx.set(m.fbx, g); } catch { byFbx.set(m.fbx, null); } }
    const group = byFbx.get(m.fbx); let o = null;
    group?.traverse(q => { if (!o && q.isMesh && q.name === m.name) o = q; });
    if (!o) { out.push(null); continue; }
    const g = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone());
    g.applyMatrix4(unityNodeFix(THREE, o, m.fbx.split('/').pop().replace(/\.fbx$/i, ''), m.own).multiply(o.matrixWorld));
    const k = m.scale ?? 0.01; g.applyMatrix4(new THREE.Matrix4().makeScale(k, k, k));
    g.computeBoundingBox();
    const mats = [].concat(o.material).map(x => x?.name || '');
    out.push({ min: g.boundingBox.min.toArray().map(v => +v.toFixed(4)), max: g.boundingBox.max.toArray().map(v => +v.toFixed(4)), mats, tris: g.attributes.position.count / 3 });
  }
  return out;
}
