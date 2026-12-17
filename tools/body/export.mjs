// npm run export:body [../drill-city]: the tracksuit man for the game (src/body/), baked from the owner's Mixamo upload
// (assets/incoming/mixamo/, its README.md) and the red look's sheet (drill-city's tracksuit-red.zip, read only).
//
// Writes assets/body/:
//   body.json + body.bin   the skeleton (52 bones, facing -z, metres, scaled so the standing rifle idle's eye is FOOT.eye), one
//                          skinned mesh (indexed, its UVs onto a small palette), and only the clips the game plays: each
//                          resampled at 30 fps, its quaternions as int16, the hips' travel stripped and measured (`speed`, m/s
//                          in his own frame), a turn's yaw stripped and measured (`turn`), the stride's phase (`phase0`: where
//                          his left foot is furthest along the way he walks)
//   tracksuit-blue.png, tracksuit-red.png   the palette per look (the 72 texels the mesh samples off its 2048 px sheet)
// Run only when the upload changes. Every clip used is listed in CLIPS below.
import fs from 'node:fs';
import path from 'node:path';
import { readPng, readZipMember } from './png.mjs';
import { png as writePng } from '../audit/png.mjs';
import { makeSkeleton, fk } from '../../src/body/skeleton.js';
import { qMul, qAxis, qYaw, qNorm, qRot } from '../../src/body/math.js';
import { FOOT } from '../../src/player/tuning.js';

globalThis.self = globalThis; globalThis.window = globalThis;
globalThis.document = { createElementNS: () => ({ style: {}, addEventListener() {}, removeEventListener() {} }) };
const warn = console.warn; console.warn = m => (String(m).includes('more than 4 skinning weights') ? 0 : warn(m));
const THREE = await import('three');
const { FBXLoader } = await import('three/examples/jsm/loaders/FBXLoader.js');

const drill = path.resolve(process.argv[2] || '../drill-city');
const IN = 'assets/incoming/mixamo';
const OUT = 'assets/body';
const FPS = 30;
const PAL = { w: 16, h: 8 };

const DIRS = { f: 'forward', fr: 'forward right', r: 'right', br: 'backward right', b: 'backward', bl: 'backward left', l: 'left', fl: 'forward left' };
// name in the game -> [file, kind]. kind: loop (travel stripped), turn (yaw stripped), once (kept as is: deaths), act (once,
// the hips' way off their first frame stripped: done on the spot; how far it went is kept as `speed` x duration)
const CLIPS = {
  'rifle.idle': ['rifle/idle', 'loop'], 'rifle.aim': ['rifle/idle aiming', 'loop'],
  'rifle.crouch': ['rifle/idle crouching', 'loop'], 'rifle.crouchAim': ['rifle/idle crouching aiming', 'loop'],
  'rifle.turnL': ['rifle/turn 90 left', 'turn'], 'rifle.turnR': ['rifle/turn 90 right', 'turn'],
  'rifle.crouchTurnL': ['rifle/crouching turn 90 left', 'turn'], 'rifle.crouchTurnR': ['rifle/crouching turn 90 right', 'turn'],
  'pistol.idle': ['pistol/pistol idle', 'loop'], 'pistol.walk': ['pistol/pistol walk', 'loop'], 'pistol.run': ['pistol/pistol run', 'loop'],
  'pistol.kneel': ['pistol/pistol kneeling idle', 'loop'],
  'death.front': ['rifle/death from the front', 'once'], 'death.back': ['rifle/death from the back', 'once'],
  'death.right': ['rifle/death from right', 'once'], 'death.headFront': ['rifle/death from front headshot', 'once'],
  'death.headBack': ['rifle/death from back headshot', 'once'], 'death.crouchHead': ['rifle/death crouching headshot front', 'once'],
  // single clips (12-17): the Draco's reload (upper body) and the door kick (the whole body), played once in place
  'rifle.reload': ['single/reloading', 'act'], 'kick.door': ['single/rifle-kick', 'act', { face: 'reach' }],
  // hit reactions (12-17): only their spine, neck and head are used, as a flinch over the spring kick
  'hit.front': ['single/front-hit', 'act'], 'hit.back': ['single/back-hit', 'act'], 'hit.left': ['single/left-hit', 'act'],
  'hit.right': ['single/right-hit', 'act'], 'hit.head': ['single/head-hit', 'act'],
};
for (const [d, word] of Object.entries(DIRS)) {
  CLIPS[`walk.${d}`] = [`rifle/walk ${word}`, 'loop'];
  CLIPS[`run.${d}`] = [`rifle/run ${word}`, 'loop'];
  CLIPS[`sprint.${d}`] = [`rifle/sprint ${word}`, 'loop'];
  CLIPS[`crouchWalk.${d}`] = [`rifle/walk crouching ${word}`, 'loop'];
}

function loadFbx(file) {
  const b = fs.readFileSync(file);
  return new FBXLoader().parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength), '');
}
const strip = n => n.replace(/^mixamorig:?/, '');

// ---- the rigged man ----
const man = loadFbx(`${IN}/tracksuit-blue-rigged.fbx`);
man.updateMatrixWorld(true);
let mesh = null;
man.traverse(o => { if (o.isSkinnedMesh) mesh = o; });
// the skin's bones, parents first (the FK's order); the skin's indices remapped onto it
const skinBones = mesh.skeleton.bones, inSkin = new Set(skinBones), B = [];
(function walk(o) { if (inSkin.has(o)) B.push(o); for (const c of o.children) walk(c); })(man);
const boneIndex = new Map(B.map((b, i) => [b, i]));
const remap = skinBones.map(b => boneIndex.get(b));
// facing -z: half a turn about y at the root (Mixamo faces +z)
const R = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI);
const turnP = (x, y, z, s) => [-x * s, y * s, -z * s];   // R applied to a position, then the scale
const RQ = [R.x, R.y, R.z, R.w];

// the eye: the pupils' texel (black), on the head bone; found in the T-pose
const G = mesh.geometry, P = G.attributes.position, UV = G.attributes.uv;
const sheetBlue = readPng(readZipMember(fs.readFileSync(path.join(drill, 'assets/models/characters/licks/mixamo/tracksuit-blue.zip')), 'tracksuit-blue.png'));
const sheetRed = readPng(readZipMember(fs.readFileSync(path.join(drill, 'assets/models/characters/licks/mixamo/tracksuit-red.zip')), 'tracksuit-red.png'));
const texel = (u, v, W) => [Math.min(W - 1, Math.floor(u * W)), Math.min(W - 1, Math.floor((1 - v) * W))];
const colourAt = (sheet, [x, y]) => { const i = (y * sheet.width + x) * sheet.channels; return [sheet.data[i], sheet.data[i + 1], sheet.data[i + 2]]; };
const eyeSum = new THREE.Vector3(); let eyeN = 0;
for (let i = 0; i < P.count; i++) {
  const c = colourAt(sheetBlue, texel(UV.getX(i), UV.getY(i), sheetBlue.width));
  if (c[0] + c[1] + c[2] < 10 && P.getY(i) > 1.5) { eyeSum.x += P.getX(i); eyeSum.y += P.getY(i); eyeSum.z += P.getZ(i); eyeN++; }
}
const eyeT = eyeSum.divideScalar(eyeN);
eyeT.x = 0;   // between the eyes
const head = B.find(b => strip(b.name) === 'Head');
const eyeInHead = head.worldToLocal(eyeT.clone());   // unscaled: R and the scale are applied below

// ---- the bones (scale found from the standing idle below, so built twice) ----
function bonesAt(scale) {
  return B.map(b => {
    const parent = b.parent && boneIndex.has(b.parent) ? boneIndex.get(b.parent) : -1;
    let p = [b.position.x, b.position.y, b.position.z], q = [b.quaternion.x, b.quaternion.y, b.quaternion.z, b.quaternion.w];
    if (parent < 0) { p = turnP(p[0], p[1], p[2], scale); q = qMul(RQ, 0, q, 0, [0, 0, 0, 0], 0); } else p = p.map(x => x * scale);
    return { name: strip(b.name), parent, p, q };
  });
}

// ---- the clips ----
function sampleClip(file, scale) {
  const g = loadFbx(`${IN}/${file}.fbx`), a = g.animations[0];
  const frames = Math.max(1, Math.round(a.duration * FPS)) + 1, n = B.length;
  const q = new Float32Array(frames * n * 4), hips = new Float32Array(frames * 3);
  const byName = new Map(a.tracks.map(t => [t.name, t]));
  const rest = bonesAt(scale);
  for (let b = 0; b < n; b++) {
    const name = B[b].name, tq = byName.get(`${name}.quaternion`), ip = tq?.createInterpolant(), out = [0, 0, 0, 0];
    for (let f = 0; f < frames; f++) {
      const t = Math.min(a.duration, f / FPS);
      let v = ip ? Array.from(ip.evaluate(t)) : B[b].quaternion.toArray();
      if (b === 0) v = qMul(RQ, 0, v, 0, out, 0).slice();
      qNorm(v, 0);
      q.set(v, (f * n + b) * 4);
    }
    if (b === 0) {
      const tp = byName.get(`${name}.position`), pp = tp.createInterpolant();
      for (let f = 0; f < frames; f++) { const v = pp.evaluate(Math.min(a.duration, f / FPS)); hips.set(turnP(v[0], v[1], v[2], scale), f * 3); }
    }
    void rest;
  }
  return { duration: (frames - 1) / FPS, frames, q, hips };
}

// the standing rifle idle's eye height at scale 1 sets the scale
const skel1 = makeSkeleton(bonesAt(1));
function eyeHeightOf(skel, clip, frame, scale) {
  const n = skel.n, wq = new Float32Array(n * 4), wp = new Float32Array(n * 3);
  fk(skel, clip.q.subarray(frame * n * 4, (frame + 1) * n * 4), clip.hips.subarray(frame * 3, frame * 3 + 3), wq, wp);
  const e = new THREE.Vector3(eyeInHead.x, eyeInHead.y, eyeInHead.z).multiplyScalar(scale), h = skel.head;
  const v = new THREE.Vector3(...e.toArray()).applyQuaternion(new THREE.Quaternion(wq[h * 4], wq[h * 4 + 1], wq[h * 4 + 2], wq[h * 4 + 3]));
  return v.y + wp[h * 3 + 1];
}
const idle1 = sampleClip('rifle/idle', 1);
const eye1 = eyeHeightOf(skel1, idle1, 0, 1);
const SCALE = FOOT.eye / eye1;
const bones = bonesAt(SCALE);
const skel = makeSkeleton(bones);
console.log(`scale ${SCALE.toFixed(4)} (the idle's eye ${eye1.toFixed(3)} m at 1x; he stands ${(1.829 * SCALE).toFixed(2)} m)`);

const n = skel.n, chunks = [];
let size = 0;
function put(typed) {
  const buf = Buffer.from(typed.buffer, typed.byteOffset, typed.byteLength), at = size;
  chunks.push(buf); size += buf.length;
  const pad = (4 - (size % 4)) % 4;
  if (pad) { chunks.push(Buffer.alloc(pad)); size += pad; }
  return [at, typed.length];
}

const clips = {};
const REF = sampleClip('rifle/idle aiming', SCALE);   // the stance a one-off clip is turned and moved onto
const wq = new Float32Array(n * 4), wp = new Float32Array(n * 3);
for (const [name, [file, kind, opts = {}]] of Object.entries(CLIPS)) {
  const c = sampleClip(file, SCALE), F = c.frames, T = c.duration;
  const info = { file, kind, frames: F, duration: T, speed: [0, 0], turn: 0, phase0: 0 };
  if (kind === 'loop') {
    const dx = c.hips[(F - 1) * 3] - c.hips[0], dz = c.hips[(F - 1) * 3 + 2] - c.hips[2];
    for (let f = 0; f < F; f++) { c.hips[f * 3] -= dx * f / (F - 1); c.hips[f * 3 + 2] -= dz * f / (F - 1); }
    info.speed = [dx / T, -dz / T];   // [to his right, forward] m/s
  } else if (kind === 'act') {
    // a single download may face elsewhere and stand off the origin: turned to face as the rifle idle does, moved onto its spot
    const turnBy = qYaw(REF.q, 0) - qYaw(c.q, 0), R = qAxis(0, 1, 0, turnBy), v = [0, 0, 0];
    for (let f = 0; f < F; f++) {
      qMul(R, 0, c.q, f * n * 4, c.q, f * n * 4);
      qRot(R, 0, c.hips, f * 3, v, 0); c.hips.set(v, f * 3);
    }
    const ox = REF.hips[0] - c.hips[0], oz = REF.hips[2] - c.hips[2];
    for (let f = 0; f < F; f++) { c.hips[f * 3] += ox; c.hips[f * 3 + 2] += oz; }
    info.turnedBy = turnBy;
    if (opts.face === 'reach') {
      // a kick: turned again so the foot at its highest (the kick) goes straight ahead (-z) of the hips
      let best = null;
      for (let f = 0; f < F; f++) {
        fk(skel, c.q.subarray(f * n * 4, (f + 1) * n * 4), c.hips.subarray(f * 3, f * 3 + 3), wq, wp);
        for (const toe of [skel.index.LeftToeBase, skel.index.RightToeBase]) {
          const dx = wp[toe * 3] - wp[skel.hips * 3], dz = wp[toe * 3 + 2] - wp[skel.hips * 3 + 2], r = Math.hypot(dx, dz);
          if (!best || wp[toe * 3 + 1] > best.y) best = { y: wp[toe * 3 + 1], r, dx, dz };
        }
      }
      const by = Math.PI - Math.atan2(best.dx, best.dz), R2 = qAxis(0, 1, 0, by);   // (dx, dz) onto (0, -1)
      const hx = c.hips[0], hz = c.hips[2];
      for (let f = 0; f < F; f++) {
        qMul(R2, 0, c.q, f * n * 4, c.q, f * n * 4);
        v[0] = c.hips[f * 3] - hx; v[1] = c.hips[f * 3 + 1]; v[2] = c.hips[f * 3 + 2] - hz;
        qRot(R2, 0, v, 0, v, 0); c.hips[f * 3] = v[0] + hx; c.hips[f * 3 + 1] = v[1]; c.hips[f * 3 + 2] = v[2] + hz;
      }
      info.turnedBy += by;
    }
    const x0 = c.hips[0], z0 = c.hips[2], dx = c.hips[(F - 1) * 3] - x0, dz = c.hips[(F - 1) * 3 + 2] - z0;
    for (let f = 0; f < F; f++) { c.hips[f * 3] -= dx * f / (F - 1); c.hips[f * 3 + 2] -= dz * f / (F - 1); }
    info.travel = [dx, -dz];
    // its contact: the moment a foot is furthest ahead of the hips (the door kick's foot on the door)
    let best = -Infinity;
    for (let f = 0; f < F; f++) {
      fk(skel, c.q.subarray(f * n * 4, (f + 1) * n * 4), c.hips.subarray(f * 3, f * 3 + 3), wq, wp);
      const ahead = Math.max(-wp[skel.index.LeftToeBase * 3 + 2], -wp[skel.index.RightToeBase * 3 + 2]) + wp[skel.hips * 3 + 2];
      if (ahead > best) { best = ahead; info.contact = f / FPS; }
    }
  } else if (kind === 'turn') {
    const y0 = qYaw(c.q, 0), y1 = qYaw(c.q, (F - 1) * n * 4);
    const turn = Math.atan2(Math.sin(y1 - y0), Math.cos(y1 - y0));
    for (let f = 0; f < F; f++) qMul(qAxis(0, 1, 0, -turn * f / (F - 1)), 0, c.q, f * n * 4, c.q, f * n * 4);
    info.turn = turn;
  }
  // the stride's phase: where the left foot is furthest along the way he walks
  const sp = Math.hypot(info.speed[0], info.speed[1]);
  if (sp > 0.2) {
    const dir = [info.speed[0] / sp, -info.speed[1] / sp];   // body frame x, z
    let best = -Infinity;
    for (let f = 0; f < F - 1; f++) {
      fk(skel, c.q.subarray(f * n * 4, (f + 1) * n * 4), c.hips.subarray(f * 3, f * 3 + 3), wq, wp);
      const d = (wp[skel.footL * 3] - wp[skel.footR * 3]) * dir[0] + (wp[skel.footL * 3 + 2] - wp[skel.footR * 3 + 2]) * dir[1];
      if (d > best) { best = d; info.phase0 = f / (F - 1); }
    }
  }
  // tracks: a bone that never moves is stored once
  const tracks = [];
  const qi = new Int16Array(F * n * 4);
  let used = 0;
  for (let b = 0; b < n; b++) {
    let still = true;
    for (let f = 1; f < F && still; f++) for (let k = 0; k < 4; k++) if (Math.abs(Math.abs(c.q[(f * n + b) * 4 + k]) - Math.abs(c.q[b * 4 + k])) > 2e-4) { still = false; break; }
    const frames = still ? 1 : F;
    tracks.push([used, frames]);
    for (let f = 0; f < frames; f++) {
      // one hemisphere along the track, so a straight lerp between frames is short
      const prev = f ? used + (f - 1) * 4 : -1, src = (f * n + b) * 4;
      let sgn = 1;
      if (prev >= 0) { let d = 0; for (let k = 0; k < 4; k++) d += qi[prev + k] * c.q[src + k]; if (d < 0) sgn = -1; }
      for (let k = 0; k < 4; k++) qi[used + f * 4 + k] = Math.round(sgn * c.q[src + k] * 32767);
    }
    used += frames * 4;
  }
  info.q = put(qi.slice(0, used));
  info.tracks = tracks;
  info.hips = put(c.hips);
  clips[name] = info;
  console.log(`${name.padEnd(18)} ${T.toFixed(2)} s  ${info.travel ? `travel ${info.travel.map(v => v.toFixed(2)).join(' / ')}  contact ${info.contact.toFixed(2)} s  turned ${(info.turnedBy * 180 / Math.PI).toFixed(0)} deg  ` : ''}speed ${info.speed.map(v => v.toFixed(2)).join(' / ')}  turn ${(info.turn * 180 / Math.PI).toFixed(0)}  phase0 ${info.phase0.toFixed(2)}`);
}

// ---- the mesh: welded, indexed, onto the palette ----
const slots = new Map(), looks = { blue: [], red: [] };
const SI = G.attributes.skinIndex, SW = G.attributes.skinWeight, NO = G.attributes.normal;
const keyOf = new Map(), pos = [], nrm = [], uv = [], sidx = [], swt = [], index = [];
const nrmR = new THREE.Vector3();
for (let i = 0; i < P.count; i++) {
  const t = texel(UV.getX(i), UV.getY(i), sheetBlue.width), tk = `${t[0]},${t[1]}`;
  if (!slots.has(tk)) { slots.set(tk, slots.size); looks.blue.push(colourAt(sheetBlue, t)); looks.red.push(colourAt(sheetRed, t)); }
  const slot = slots.get(tk);
  const w = [SW.getX(i), SW.getY(i), SW.getZ(i), SW.getW(i)], ix = [SI.getX(i), SI.getY(i), SI.getZ(i), SI.getW(i)].map(b => remap[b]);
  const sum = w.reduce((a, b) => a + b, 0) || 1;
  const wq8 = w.map(x => Math.round(x / sum * 255));
  wq8[wq8.indexOf(Math.max(...wq8))] += 255 - wq8.reduce((a, b) => a + b, 0);
  const p = turnP(P.getX(i), P.getY(i), P.getZ(i), SCALE);
  nrmR.set(NO.getX(i), NO.getY(i), NO.getZ(i)).applyQuaternion(R);
  const key = [...p.map(x => x.toFixed(5)), nrmR.x.toFixed(3), nrmR.y.toFixed(3), nrmR.z.toFixed(3), slot, ...ix, ...wq8].join(',');
  let v = keyOf.get(key);
  if (v === undefined) {
    v = pos.length / 3; keyOf.set(key, v);
    pos.push(...p); nrm.push(nrmR.x, nrmR.y, nrmR.z);
    uv.push(((slot % PAL.w) + 0.5) / PAL.w, 1 - (Math.floor(slot / PAL.w) + 0.5) / PAL.h);
    sidx.push(...ix.map((b, k) => (wq8[k] ? b : 0))); swt.push(...wq8);
  }
  index.push(v);
}
if (slots.size > PAL.w * PAL.h) throw new Error(`palette: ${slots.size} texels > ${PAL.w * PAL.h} slots`);
fs.mkdirSync(OUT, { recursive: true });
for (const [look, cols] of Object.entries(looks)) {
  const rgb = new Uint8Array(PAL.w * PAL.h * 3);
  cols.forEach((c, s) => rgb.set(c, s * 3));
  fs.writeFileSync(path.join(OUT, `tracksuit-${look}.png`), writePng(PAL.w, PAL.h, rgb));
}
// the palette slots that carry the suit (they're what a look changes), the most used first (the suit, then its dark panels)
const uses = new Array(slots.size).fill(0);
for (let i = 0; i < P.count; i++) uses[slots.get(texel(UV.getX(i), UV.getY(i), sheetBlue.width).join())]++;
const suitSlots = looks.blue.map((c, s) => (c.join() !== looks.red[s].join() ? s : -1)).filter(s => s >= 0).sort((a, b) => uses[b] - uses[a]);
const lookColours = Object.fromEntries(Object.entries(looks).map(([k, cols]) => [k, { suit: cols[suitSlots[0]], panel: cols[suitSlots[1]] }]));

const meshOut = {
  vertices: pos.length / 3, triangles: index.length / 3,
  position: put(new Float32Array(pos)), normal: put(new Float32Array(nrm)), uv: put(new Float32Array(uv)),
  skinIndex: put(new Uint8Array(sidx)), skinWeight: put(new Uint8Array(swt)), index: put(new Uint16Array(index)),
};
const eyeLocal = [eyeInHead.x * SCALE, eyeInHead.y * SCALE, eyeInHead.z * SCALE];   // in the head bone's frame (bone frames are unturned below the root)
fs.writeFileSync(path.join(OUT, 'body.json'), JSON.stringify({
  note: 'tools/body/export.mjs: the tracksuit man (assets/incoming/mixamo) baked for src/body; quaternions int16 / 32767, 30 fps',
  fps: FPS, scale: SCALE, eye: eyeLocal, palette: { ...PAL, slots: slots.size, suit: suitSlots }, looks: lookColours,
  bones, mesh: meshOut, clips,
}));
fs.writeFileSync(path.join(OUT, 'body.bin'), Buffer.concat(chunks));
// the hit boxes' shapes, from the pose code on this bake
const { buildHitPoses, writeHitPoses, loadBodyData } = await import('./hitposes.mjs');
const H = buildHitPoses(loadBodyData());
writeHitPoses(H);
console.log(`hitPoses.js: ${H.ends.length / 78} templates`);
console.log(`mesh ${meshOut.vertices} vertices, ${meshOut.triangles} triangles; palette ${slots.size} slots (suit ${suitSlots.join(', ')}); ` +
  `${Object.keys(clips).length} clips; body.bin ${(size / 1024).toFixed(0)} KB`);
