// The two guns' models, ported from SLIDE CITY '04's src/gunModels.js (only what the C9 and the Draco use). The packs as baked
// there (assets/guns/*.json + .bin: per vertex x y z r g b, non-indexed, split into named parts), scaled to real size and turned
// into the gun's frame (barrel along -z, the trigger where the arms' grip was calibrated), with:
//   the Hi-Point C9: a clean 3-dot sight (C9_IRONS), its slide and dots moving, its magazine its own part
//   the Draco: the AK cut down at load (no stock; the barrel past the gas block slid back onto it: DRACO_CUT), its bolt moving
// Each model: { root, slide, mag, muzzle (gun space), sightY, eject }.
import * as THREE from 'three';
import { BufferGeometryUtils } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { GUNS } from '../weapons/tuning.js';

const PACK_SCALE = 0.7;
const PISTOL_TRIGGER = [-0.0033, -0.0359];
const DRACO_CUT = { from: 0.52, by: 0.17 };
const SIGHT_DOT = { color: 0x2bff52, size: 0.0017 };
const C9_IRONS = { slideTop: 0.0985, blade: { z: 0.09, side: 0.0016, thin: 0.75, raise: 0.0015 },
  notch: { z: [-0.0961, -0.0826], wall: 0.0015, to: 0.0021, floor: 0.1020, deep: 0.1004 },
  rearDots: { x0: 0.0026, x: 0.00355, y: 0.1025, shrink: 0.6 }, dotLine: 0.1025 };

const PACKS = {
  c9: {
    file: 'HiPoint', align: 'C9_Trigger', ironY: C9_IRONS.dotLine,
    edit: (part, v) => {
      const I = C9_IRONS, B = I.blade, N = I.notch, R = I.rearDots, ax = Math.abs(v[0]), sx = Math.sign(v[0]);
      const blade = part === 'C9_FrontDot' || (part === 'C9_Slide' && v[2] > B.z && Math.abs(ax - B.side) < 3e-4 && v[1] > 0.096);
      if (blade) { v[0] *= B.thin; if (v[1] > I.slideTop) v[1] += B.raise; }
      else if (part === 'C9_Slide' && v[2] > N.z[0] && v[2] < N.z[1] && ax <= N.wall + 1e-5) {
        if (ax > N.wall - 1e-4 && v[1] > N.deep - 1e-4) v[0] = sx * N.to;
        if (Math.abs(v[1] - N.floor) < 2e-4) v[1] = N.deep;
      } else if (part === 'C9_RearDots') { v[0] = sx * (R.x + (ax - R.x0) * R.shrink); v[1] = R.y + (v[1] - R.y) * R.shrink; }
    },
    body: ['C9_Frame', 'C9_Barrel', 'C9_Trigger'], mag: 'C9_Mag', moving: ['C9_Slide', 'C9_RearDots'], front: 'C9_Barrel', dot: 'C9_FrontDot',
  },
  draco: {
    file: 'AK47', lift: -0.033, shift: 0.014,
    body: ['AR_B_Receiver', 'AR_B_Barrel', 'AR_B_BarrelGuard', 'AR_B_Grip', 'AR_B_Trigger'], mag: 'AR_B_Mag', moving: ['AR_B_Bolt'], front: 'AR_B_Barrel',
    edit: (part, v) => { if (part === 'AR_B_Barrel' && v[2] > DRACO_CUT.from) v[2] = Math.max(DRACO_CUT.from, v[2] - DRACO_CUT.by); },
  },
  // the van buy's (step 8): SLIDE CITY '04's castlebravo packs. The Glock's slide is its "BarrelGuard"; the .357's model is
  // big for its pack (0.40 m at 0.7: scaled to a 6-inch's 0.31 m), its cylinder fixed (no magazine to drop); the 870's pump slides
  glock: {
    file: 'Glock', align: 'Pistol_B_Trigger', ironY: 0.062,
    body: ['Pistol_B_Receiver', 'Pistol_B_Barrel', 'Pistol_B_Trigger'], mag: 'Pistol_B_Mag', moving: ['Pistol_B_BarrelGuard'], front: 'Pistol_B_Barrel',
  },
  revolver: {
    file: 'RevolverClassic', align: 'SM_Wep_Pistol_Revolver_Trigger_01', scale: 0.55, ironY: 0.165,
    body: ['SM_Wep_Pistol_Revolver_01', 'SM_Wep_Pistol_Revolver_CylinderFlip_01', 'SM_Wep_Pistol_Revolver_Cylinder_01', 'SM_Wep_Pistol_Revolver_Trigger_01',
      ...[1, 2, 3, 4, 5, 6].map(i => `SM_Wep_Pistol_Revolver_Bullet_0${i}`)],
    mag: null, moving: ['SM_Wep_Pistol_Revolver_Hammer_01'], slide: 0.25, front: 'SM_Wep_Pistol_Revolver_01',
  },
  shotgun: {
    file: 'Remington870', lift: -0.075, shift: -0.06, ironY: 0.15,
    body: ['R870_Receiver', 'R870_Stock', 'R870_Bolt', 'R870_Barrel', 'R870_Front', 'R870_Bead', 'R870_Trigger'], mag: null, moving: ['R870_Pump'], front: 'R870_Barrel',
  },
};

export async function loadGunPacks(base) {
  const out = {};
  await Promise.all(Object.entries(PACKS).map(async ([id, cfg]) => {
    const [header, bin] = await Promise.all([fetch(`${base}${cfg.file}.json`).then(r => r.json()), fetch(`${base}${cfg.file}.bin`).then(r => r.arrayBuffer())]);
    out[id] = { header, floats: new Float32Array(bin) };
  }));
  return out;
}

function partCentre({ header, floats }, name) {
  const part = header.parts.find(p => p.name === name), box = new THREE.Box3(), v = new THREE.Vector3();
  for (let i = 0; i < part.count; i++) box.expandByPoint(v.fromArray(floats, (part.offset + i) * 6));
  return box.getCenter(new THREE.Vector3());
}

let packMaterial = null, dotMaterial = null;
export function buildGun(id, data) {
  const cfg = PACKS[id], s = cfg.scale ?? PACK_SCALE, parts = {};
  let lift = cfg.lift ?? 0, shift = cfg.shift ?? 0;
  if (cfg.align) { const t = partCentre(data, cfg.align); lift = PISTOL_TRIGGER[0] - t.y * s; shift = PISTOL_TRIGGER[1] + t.z * s; }
  const v = [0, 0, 0];
  for (const part of data.header.parts) {
    const pos = new Float32Array(part.count * 3), col = new Float32Array(part.count * 3);
    for (let i = 0; i < part.count; i++) {
      const f = (part.offset + i) * 6;
      v[0] = data.floats[f]; v[1] = data.floats[f + 1]; v[2] = data.floats[f + 2];
      if (cfg.edit) cfg.edit(part.name, v);
      pos[i * 3] = -v[0] * s; pos[i * 3 + 1] = v[1] * s + lift; pos[i * 3 + 2] = -v[2] * s + shift;
      col.set(data.floats.subarray(f + 3, f + 6), i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.computeVertexNormals(); g.computeBoundingBox();
    parts[part.name] = g;
  }
  // the muzzle: the middle of the barrel's last 5 mm; the sight line: the C9's dots, else the front post's top
  const front = parts[cfg.front], fb = front.boundingBox, p = front.attributes.position, tip = new THREE.Box3(), q = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) if (p.getZ(i) < fb.min.z + 0.005) tip.expandByPoint(q.fromBufferAttribute(p, i));
  const muzzle = tip.getCenter(new THREE.Vector3()); muzzle.z = fb.min.z;
  const sightY = cfg.ironY !== undefined ? cfg.ironY * s + lift : fb.max.y;
  if (cfg.dot) { // the C9's green front dot, unlit
    const db = parts[cfg.dot].boundingBox, cx = (db.min.x + db.max.x) / 2, z = db.max.z + 0.0008, r = SIGHT_DOT.size / 2, N = 12, pos = [];
    for (let k = 0; k < N; k++) {
      const a0 = k / N * Math.PI * 2, a1 = (k + 1) / N * Math.PI * 2;
      pos.push(cx, sightY, z, cx + Math.cos(a0) * r, sightY + Math.sin(a0) * r, z, cx + Math.cos(a1) * r, sightY + Math.sin(a1) * r, z);
    }
    const face = new THREE.BufferGeometry();
    face.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    face.setAttribute('color', new THREE.Float32BufferAttribute(new Array(pos.length).fill(1), 3));
    face.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 2 ? 1 : 0)), 3));
    parts[cfg.dot] = BufferGeometryUtils.mergeBufferGeometries([parts[cfg.dot], face], false);
  }
  packMaterial ||= new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
  const mesh = (names, parent, name, mat = packMaterial) => {
    if (!names.length) return null;
    const geo = BufferGeometryUtils.mergeBufferGeometries(names.map(n => parts[n]), false);
    const m = new THREE.Mesh(geo, mat); m.name = `${id} ${name}`; m.frustumCulled = false; parent.add(m); return m;
  };
  const root = new THREE.Group(); root.name = `gun ${id}`;
  mesh(cfg.body, root, 'body');
  const slide = new THREE.Group(); slide.name = `${id} slide`; root.add(slide);
  mesh(cfg.moving, slide, 'slide');
  if (cfg.dot) mesh([cfg.dot], slide, 'sight dot', dotMaterial ||= new THREE.MeshBasicMaterial({ color: SIGHT_DOT.color }));
  const mag = new THREE.Group(); mag.name = `${id} magazine`; root.add(mag);
  if (cfg.mag) mesh([cfg.mag], mag, 'magazine');
  const mb = cfg.mag ? parts[cfg.mag].boundingBox : new THREE.Box3(new THREE.Vector3(), new THREE.Vector3());
  const fit = cfg.align ? gripFit(parts, cfg) : null;
  return { id, root, slide, mag, muzzle, sightY, fit, slideK: cfg.slide ?? 1, magTop: [(mb.min.x + mb.max.x) / 2, mb.max.y, (mb.min.z + mb.max.z) / 2], eject: GUNS[id].view.eject ? new THREE.Vector3(...GUNS[id].view.eject) : null };   // (the .357 keeps its brass)
}

// Where the hand closes on a pistol (SLIDE CITY '04's gunModels.js handFitOf and gripSolver.js landmarks, cut to what the seat
// needs): the trigger's face, the grip as slices every 3 mm down from the trigger (each the deepest piece wholly behind the
// trigger's face: x0 x1 across, z0 front strap, z1 back strap), the guard's underside at the front strap, the grip's rake.
const GRIP_SLICE = { step: 0.003, depth: 0.13, join: 0.0005, min: 0.015 };
function gripFit(parts, cfg) {
  const trig = cfg.align, tg = parts[trig], tb = tg.boundingBox, tp = tg.attributes.position, v = new THREE.Vector3();
  const pin = new THREE.Vector3((tb.min.x + tb.max.x) / 2, tb.max.y, (tb.min.z + tb.max.z) / 2), mid = tb.max.y - 0.55 * (tb.max.y - tb.min.y);
  let face = null;
  for (let i = 0; i < tp.count; i++) { v.fromBufferAttribute(tp, i); if (v.y < mid && (!face || v.z < face.z)) face = v.clone(); }
  face.x = pin.x;
  const gripParts = cfg.body.filter(n => n !== trig && !/Barrel|Stock|Bolt/.test(n)).map(n => parts[n]);
  const grip = [], a = new THREE.Vector3(), b = new THREE.Vector3();
  for (let y = pin.y - GRIP_SLICE.step; y > pin.y - GRIP_SLICE.depth; y -= GRIP_SLICE.step) {
    const seg = [];
    for (const g of gripParts) {
      const p = g.attributes.position;
      for (let t = 0; t < p.count; t += 3) {
        const on = [];
        for (let j = 0; j < 3; j++) {
          a.fromBufferAttribute(p, t + j); b.fromBufferAttribute(p, t + (j + 1) % 3);
          if ((a.y - y) * (b.y - y) > 0 || a.y === b.y) continue;
          const u = (y - a.y) / (b.y - a.y); on.push([a.x + u * (b.x - a.x), a.z + u * (b.z - a.z)]);
        }
        if (on.length >= 2) seg.push(on[0], on[1]);
      }
    }
    if (!seg.length) continue;
    const up = seg.map((_, i) => i), root = i => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; };
    const cell = new Map(), key = q => `${Math.round(q[0] / GRIP_SLICE.join)},${Math.round(q[1] / GRIP_SLICE.join)}`;
    seg.forEach((q, i) => { if (i % 2) up[root(i)] = root(i - 1); const k = key(q); if (cell.has(k)) up[root(i)] = root(cell.get(k)); else cell.set(k, i); });
    const pieces = new Map();
    seg.forEach((q, i) => { const r = root(i), e = pieces.get(r) || { y, x0: Infinity, x1: -Infinity, z0: Infinity, z1: -Infinity }; e.x0 = Math.min(e.x0, q[0]); e.x1 = Math.max(e.x1, q[0]); e.z0 = Math.min(e.z0, q[1]); e.z1 = Math.max(e.z1, q[1]); pieces.set(r, e); });
    let best = null;
    for (const e of pieces.values()) if (e.z0 > face.z + 0.002 && (!best || e.z1 - e.z0 > best.z1 - best.z0)) best = e;
    if (best && best.z1 - best.z0 > GRIP_SLICE.min) grip.push(best);
  }
  // the guard's underside: the lowest face looking down in front of the grip, under the trigger's foot
  let guardBottom = Infinity;
  const n = new THREE.Vector3(), c = new THREE.Vector3(), e1 = new THREE.Vector3(), e2 = new THREE.Vector3(), C = new THREE.Vector3();
  const top = grip[0], bot = grip[grip.length - 1];
  for (const name of [...cfg.body, cfg.mag].filter(Boolean)) {
    const p = parts[name].attributes.position;
    for (let t = 0; t + 2 < p.count; t += 3) {
      a.fromBufferAttribute(p, t); b.fromBufferAttribute(p, t + 1); C.fromBufferAttribute(p, t + 2);
      c.copy(a).add(b).add(C).multiplyScalar(1 / 3);
      n.crossVectors(e1.subVectors(b, a), e2.subVectors(C, a)); if (n.lengthSq() < 1e-14) continue; n.normalize();
      if (n.y < -0.5 && Math.abs(c.x - face.x) < 0.01 && c.z > face.z - 0.035 && c.z < top.z0 + 0.004 && c.y < face.y && c.y > face.y - 0.03) guardBottom = Math.min(guardBottom, c.y);
    }
  }
  if (!Number.isFinite(guardBottom)) guardBottom = face.y - 0.006;
  const sliceAt = y => grip.reduce((p, q) => (Math.abs(q.y - y) < Math.abs(p.y - y) ? q : p));
  const under = sliceAt(guardBottom - 0.002);
  const midOf = s => new THREE.Vector3((s.x0 + s.x1) / 2, s.y, (s.z0 + s.z1) / 2);
  return { face, grip, sliceAt, undercut: new THREE.Vector3((under.x0 + under.x1) / 2, guardBottom, under.z0), axis: midOf(bot).sub(midOf(top)).normalize() };
}

// The pistol moved into the clip's hand (SLIDE CITY '04's viewArms.js seatGun, its signed-off C9 seat SEAT_1121): the gun turned
// about its own x so its grip runs along the hand's knuckles, then moved so the middle knuckle sits just under the guard, a
// finger's half thickness off the grip's right side; rolled round the back strap. `rest`: the hand's rest joints, gun space.
const SEAT = { gap: 0, finger: 0.0085, along: 0.18, right: 0.005, lower: 0, turnBack: 4, roll: -8, forward: 0.005, raise: 0.0026 };
export function seatMove(fit, rest) {
  const V3 = q => new THREE.Vector3().fromArray(q), mid0 = V3(rest.middle1), D = Math.PI / 180;
  const k = V3(rest.point1).sub(V3(rest.pink1)), up = fit.axis.clone().negate();
  const th = Math.atan2(up.z, up.y) - Math.atan2(k.z, k.y), thB = th - Math.sign(th) * SEAT.turnBack * D;
  const turn = new THREE.Matrix4().makeRotationX(thB);
  const y = fit.undercut.y - SEAT.finger - SEAT.gap, sl = fit.sliceAt(y);
  const at = new THREE.Vector3(sl.x1 + SEAT.finger - SEAT.right, y - SEAT.lower + SEAT.raise, sl.z0 + SEAT.along * (sl.z1 - sl.z0) + SEAT.forward);
  const roll = new THREE.Matrix4().makeRotationAxis(up.normalize(), SEAT.roll * D);
  const M = new THREE.Matrix4().makeTranslation(at.x, at.y, at.z).multiply(roll).multiply(turn).multiply(new THREE.Matrix4().makeTranslation(-mid0.x, -mid0.y, -mid0.z));
  return M.invert();
}
