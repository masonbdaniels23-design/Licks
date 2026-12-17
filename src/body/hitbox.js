// The hit boxes: capsules built from a player's STATE alone (position, yaw, pitch, crouch, the gun's state), never from the
// drawn animation (the bodies report: Valorant's worst hit bugs came from rewound animated poses). The head capsule sits on the
// player's eye; the body is drawn to match them (src/body/pose.js puts the drawn eye there too). Pure and headless.
//
// The shapes come from src/body/hitPoses.js, written by `npm run export:body` from the pose code itself: for each gun family,
// gun state (LOW, HIP, SIGHTS, RELOAD), stance (standing, crouched) and pitch (every PITCH_STEP), the capsules' ends in the
// body's frame. Here they're blended by the gun state's weights (the drawn body's own: gunWeights), the crouch and the pitch,
// then turned to the yaw and moved to the feet. test/sim/body.test.js checks they hold the drawn body.
//   hitCapsules(state, out) -> [{ part, zone, a: [x, y, z], b: [x, y, z], r }]  (world)
//   rayBody(state, o, dir, far) -> { distance, zone, part, point, normal } or null
import HIT from './hitPoses.js';
import { gunWeights, familyOf } from './pose.js';

// the capsules: part, zone (src/combat/damage.js: head, body, arm (1x), limb (the legs, 0.75x)), and the bones (and local offsets) their ends sit on.
// The radius is measured off the mesh by the bake.
export const CAPSULES = [
  { part: 'head', zone: 'head', a: ['Head', [0, 0.08, 0.03]], b: ['Head', [0, 0.2, 0.03]] },
  { part: 'chest', zone: 'body', a: ['Spine1', [0, 0.04, 0]], b: ['Neck', [0, -0.02, 0]] },
  { part: 'belly', zone: 'body', a: ['Hips', [0, -0.04, 0]], b: ['Spine1', [0, 0.04, 0]] },
  { part: 'upperArmL', zone: 'arm', a: ['LeftArm', [0, 0, 0]], b: ['LeftForeArm', [0, 0, 0]] },
  { part: 'upperArmR', zone: 'arm', a: ['RightArm', [0, 0, 0]], b: ['RightForeArm', [0, 0, 0]] },
  { part: 'foreArmL', zone: 'arm', a: ['LeftForeArm', [0, 0, 0]], b: ['LeftHandMiddle1', [0, 0, 0]] },
  { part: 'foreArmR', zone: 'arm', a: ['RightForeArm', [0, 0, 0]], b: ['RightHandMiddle1', [0, 0, 0]] },
  { part: 'thighL', zone: 'limb', a: ['LeftUpLeg', [0, 0, 0]], b: ['LeftLeg', [0, 0, 0]] },
  { part: 'thighR', zone: 'limb', a: ['RightUpLeg', [0, 0, 0]], b: ['RightLeg', [0, 0, 0]] },
  { part: 'shinL', zone: 'limb', a: ['LeftLeg', [0, 0, 0]], b: ['LeftFoot', [0, 0, 0]] },
  { part: 'shinR', zone: 'limb', a: ['RightLeg', [0, 0, 0]], b: ['RightFoot', [0, 0, 0]] },
  { part: 'footL', zone: 'limb', a: ['LeftFoot', [0, 0, 0]], b: ['LeftToeBase', [0, 0, 0]] },
  { part: 'footR', zone: 'limb', a: ['RightFoot', [0, 0, 0]], b: ['RightToeBase', [0, 0, 0]] },
];
export const STATES = ['LOW', 'HIP', 'SIGHTS', 'RELOAD'];
export const FAMILIES = ['pistol', 'rifle'];
const NC = CAPSULES.length;

// the template's offset in HIT.ends: [family][state][stance][pitch] -> NC x 6 numbers (mm)
const tpl = (f, s, c, p) => ((((f * STATES.length + s) * 2 + c) * HIT.pitches) + p) * NC * 6;
const W = { LOW: 0, HIP: 0, SIGHTS: 0, RELOAD: 0 };
const ends = new Float32Array(NC * 6);

// the capsules' ends in the body's frame (feet at 0, facing -z), blended for this state; during an act (the door kick) they
// follow the act's own samples over its time
export function bodyCapsuleEnds(st, out = ends) {
  const f = FAMILIES.indexOf(familyOf(st.gun?.current));
  const A = st.act && HIT.acts[st.act.name];
  if (A) {
    const x = Math.max(0, Math.min(A.samples - 1, st.act.t / A.step)), k0 = Math.min(A.samples - 2, Math.floor(x)), a = x - k0;
    const o0 = (f * A.samples + k0) * NC * 6, o1 = o0 + NC * 6;
    for (let i = 0; i < NC * 6; i++) out[i] = (A.ends[o0 + i] * (1 - a) + A.ends[o1 + i] * a) * 0.001;
    return out;
  }
  const w = st.states || gunWeights(st.gun || {}, W);
  const crouch = Math.max(0, Math.min(1, st.crouch || 0));
  const pf = Math.max(0, Math.min(HIT.pitches - 1, ((st.pitch || 0) - HIT.pitch0) / HIT.pitchStep));
  const p0 = Math.min(HIT.pitches - 2, Math.floor(pf)), pa = pf - p0;
  out.fill(0);
  const E = HIT.ends;
  for (let s = 0; s < STATES.length; s++) {
    const ws = w[STATES[s]];
    if (ws < 1e-5) continue;
    for (let c = 0; c < 2; c++) {
      const wc = ws * (c ? crouch : 1 - crouch);
      if (wc < 1e-5) continue;
      for (let p = 0; p < 2; p++) {
        const wp = wc * (p ? pa : 1 - pa);
        if (wp < 1e-5) continue;
        const o = tpl(f, s, c, p0 + p);
        for (let i = 0; i < NC * 6; i++) out[i] += E[o + i] * wp * 0.001;
      }
    }
  }
  return out;
}

export function hitCapsules(st, out = []) {
  const e = bodyCapsuleEnds(st), c = Math.cos(st.yaw), s = Math.sin(st.yaw);
  out.length = NC;
  for (let i = 0; i < NC; i++) {
    const o = i * 6, cap = out[i] || (out[i] = { part: CAPSULES[i].part, zone: CAPSULES[i].zone, a: [0, 0, 0], b: [0, 0, 0], r: HIT.radius[i] });
    for (const [k, at] of [['a', 0], ['b', 3]]) {
      const x = e[o + at], y = e[o + at + 1], z = e[o + at + 2];
      cap[k][0] = st.x + x * c + z * s; cap[k][1] = st.y + y; cap[k][2] = st.z - x * s + z * c;
    }
  }
  return out;
}

// the nearest capsule a ray meets within `far`
const caps = [];
export function rayBody(st, o, dir, far) {
  // quick reject: a cylinder round him
  const dx = o.x - st.x, dz = o.z - st.z, a2 = dir.x * dir.x + dir.z * dir.z;
  const t = a2 > 1e-12 ? Math.max(0, -(dx * dir.x + dz * dir.z) / a2) : 0;
  if ((dx + dir.x * t) ** 2 + (dz + dir.z * t) ** 2 > 1.2 * 1.2) return null;
  hitCapsules(st, caps);
  let best = null;
  for (const C of caps) {
    const d = rayCapsule(o, dir, C.a, C.b, C.r);
    if (d !== null && d <= far && (!best || d < best.d)) best = { d, C };
  }
  if (!best) return null;
  const d = best.d, point = { x: o.x + dir.x * d, y: o.y + dir.y * d, z: o.z + dir.z * d };
  return { distance: d, zone: best.C.zone, part: best.C.part, point, normal: { x: -dir.x, y: -dir.y, z: -dir.z } };
}

function raySphere(o, d, c, r) {
  const mx = o.x - c[0], my = o.y - c[1], mz = o.z - c[2];
  const b = mx * d.x + my * d.y + mz * d.z, cc = mx * mx + my * my + mz * mz - r * r;
  if (cc > 0 && b > 0) return null;
  const disc = b * b - cc;
  if (disc < 0) return null;
  return Math.max(0, -b - Math.sqrt(disc));
}
export function rayCapsule(o, d, A, B, r) {
  let best = null;
  const take = t => { if (t !== null && t >= 0 && (best === null || t < best)) best = t; };
  const ux = B[0] - A[0], uy = B[1] - A[1], uz = B[2] - A[2], L = Math.hypot(ux, uy, uz);
  if (L > 1e-6) {
    const nx = ux / L, ny = uy / L, nz = uz / L, mx = o.x - A[0], my = o.y - A[1], mz = o.z - A[2];
    const dd = d.x * nx + d.y * ny + d.z * nz, md = mx * nx + my * ny + mz * nz;
    const px = d.x - dd * nx, py = d.y - dd * ny, pz = d.z - dd * nz, qx = mx - md * nx, qy = my - md * ny, qz = mz - md * nz;
    const a = px * px + py * py + pz * pz, b = px * qx + py * qy + pz * qz, c = qx * qx + qy * qy + qz * qz - r * r;
    if (a > 1e-12) {
      const disc = b * b - a * c;
      if (disc >= 0) { const t = (-b - Math.sqrt(disc)) / a, h = md + t * dd; if (h >= 0 && h <= L) take(t); }
    }
  }
  take(raySphere(o, d, A, r)); take(raySphere(o, d, B, r));
  return best;
}

// distance from a point to a capsule's segment (the checks)
export function segmentDistance(p, A, B) {
  const ux = B[0] - A[0], uy = B[1] - A[1], uz = B[2] - A[2], L2 = ux * ux + uy * uy + uz * uz;
  const t = L2 > 1e-12 ? Math.max(0, Math.min(1, ((p[0] - A[0]) * ux + (p[1] - A[1]) * uy + (p[2] - A[2]) * uz) / L2)) : 0;
  return Math.hypot(p[0] - A[0] - ux * t, p[1] - A[1] - uy * t, p[2] - A[2] - uz * t);
}
