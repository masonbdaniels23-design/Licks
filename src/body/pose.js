// The tracksuit man's pose from a player's state, every frame. Pure (no three.js): the view draws it, the hit boxes and the
// checks reuse it headless. Built to the bodies report (docs/reports/LICKS bodies and animation.md):
//
//   LEGS     the rifle pack's locomotion for every gun: idle, walk / run / sprint and crouch walk in 8 directions, blended by
//            the body's velocity in its own frame; one stride phase shared by every clip (each clip's left-foot-forward moment
//            lined up, `phase0`), advanced by speed / stride so the feet don't slide. Standing still, the legs keep their own
//            yaw until the look has turned BODY.turn.start away, then step round (the turn clips).
//   UPPER    masked at the waist: the gun family's hold (rifle: the rifle pack's aiming idle; pistol: the pistol pack's idle)
//            for the spine, head and fingers, the spine set in the body's frame so the legs' hip swing doesn't carry it.
//   AIM      the look's yaw past the legs and its pitch, spread over the spine, neck and head (BODY.yawSpread / pitchSpread).
//   EYE      the drawn eye put on the player's eye (the hit boxes' head): the hips raised or lowered (the legs' two-bone IK
//            keeps the feet where the clip put them), and the whole body slid under it.
//   GUN      the gun placed per gun state in the aim's frame (LOW muzzle at the floor, HIP level at the chest, SIGHTS on the
//            eye, RELOAD tilted with the off hand working: GUN_POSE), with the third-person buck on top; both arms reach it
//            by two-bone IK (the right hand on the grip, the left on the support point).
//   KICK     a hit kicks the hit part on springs (head snaps, chest and shoulder spin, knee buckles): look only.
//   DEATH    a death clip picked by the hit's direction and zone, blended in and held on its last frame.
import { sampleClip } from './bodyData.js';
import { fk, boneToBody } from './skeleton.js';
import { qMul, qConj, qAxis, qNorm, qRot, qAccum, qSlerp, qBetween, qFromBasis, clamp, wrapAngle } from './math.js';
import { FOOT } from '../player/tuning.js';

const RAD = Math.PI / 180;
export const BODY = {
  turn: { start: 50 * RAD, rate: 200 * RAD, settle: 4 },   // standing: the legs step round past `start`, at `rate`; moving they follow at `settle` /s
  yawSpread: [0.3, 0.3, 0.25, 0.1, 0.05],                  // Spine, Spine1, Spine2, Neck, Head
  pitchSpread: [0.2, 0.25, 0.3, 0.1, 0.15],                // looking up (the report's starting guess)
  pitchSpreadDown: [0.08, 0.1, 0.12, 0.3, 0.4],            // looking down mostly the neck and head, so the head stays on the eye
  moveBlend: 0.35,            // m/s: the stride is fully in by this pace (slower, it plays slower: blending in the idle would slide the feet)
  velSmooth: 12,              // /s the body's velocity eases toward the player's (no pops on a stop)
  eyeSlide: 6,                // /s the body slides under the eye (the head's bob stays)
  hipsReach: 0.2,             // m the hips go up or down to put the eye on the player's
  stateRate: 14,              // /s the drawn gun state eases (the simulation's down is instant)
  act: { in: 0.12, out: 0.25 },   // s a one-off clip (the door kick) takes to come in and to go
  death: { blend: 0.2 },
};

// The gun in the aim frame (origin the eye, -z along the aim, x right, y up), per family and state: where the gun's origin sits
// (m), its pitch / yaw / roll off the aim (deg), how much of the look's pitch it follows, and the elbows' pole (body frame).
export const GUN_POSE = {
  rifle: {
    LOW: { at: [0.13, -0.5, -0.3], rot: [-55, 10, -15], follow: 0.3, elbows: [0.2, -1, 0.2] },
    HIP: { at: [0.13, -0.33, -0.36], rot: [0, 0, 0], follow: 1, elbows: [0.6, -1, 0] },
    SIGHTS: { at: [0, -1, -0.17], rot: [0, 0, 0], follow: 1, elbows: [1, -0.6, 0], cant: 8 },
    RELOAD: { at: [0.08, -0.36, -0.34], rot: [12, -10, 35], follow: 0.4, elbows: [0.5, -1, 0] },
    support: [0, 0.03, -0.27],   // gun space: where the support hand's hollow holds the handguard, off the grip
  },
  pistol: {
    LOW: { at: [0.1, -0.62, -0.3], rot: [-60, 5, -10], follow: 0.3, elbows: [0.3, -1, 0.3] },
    HIP: { at: [0.06, -0.3, -0.42], rot: [0, 0, 0], follow: 1, elbows: [0.7, -1, 0] },
    SIGHTS: { at: [0, -1, -0.5], rot: [0, 0, 0], follow: 1, elbows: [1, -0.8, 0], cant: 4 },
    RELOAD: { at: [0.12, -0.36, -0.33], rot: [28, -20, 45], follow: 0.4, elbows: [0.6, -1, 0] },
  },
};
// at: [x, y, z]; SIGHTS' y of -1 means "the sight line on the eye" (set from the gun's sight height)

// where the fist's hollow holds each gun (the gun model's own frame: src/arms/gunModels.js) and the model's sight line height
// there (its `sightY`; checked against the model in test/sim/body.test.js)
export const GUN_FIT = { c9: { grip: [0, -0.02, -0.05], sightY: 0.063 }, draco: { grip: [0, -0.06, 0.03], sightY: 0.052 },
  glock: { grip: [0, -0.02, -0.05], sightY: 0.06 }, revolver: { grip: [0, -0.02, -0.06], sightY: 0.07 }, shotgun: { grip: [0, -0.08, 0.06], sightY: 0.06 } };

// the body's two holds: the long guns two-handed at the shoulder, the pistols in two hands
export const familyOf = gunId => (gunId === 'draco' || gunId === 'shotgun' ? 'rifle' : 'pistol');
const UPPER_CLIP = { rifle: ['rifle.aim', 'rifle.crouchAim'], pistol: ['pistol.idle', 'pistol.kneel'] };
const DIRS = ['f', 'fr', 'r', 'br', 'b', 'bl', 'l', 'fl'];   // 45 deg apart, clockwise seen from above (f 0, r +90)
const GAITS = ['walk', 'run', 'sprint'];

export const eyeHeightAt = crouch => FOOT.eye + (FOOT.crouch.eye - FOOT.eye) * crouch;

// The weights of the drawn gun states from the gun's own state (src/weapons/gun.js: hip / sights 0..1, reload)
export function gunWeights(L, out = { LOW: 0, HIP: 0, SIGHTS: 0, RELOAD: 0 }) {
  const hip = clamp(L.hip ?? 0, 0, 1), sights = clamp(L.sights ?? 0, 0, 1);
  let r = 0;
  if (L.reload) { const u = L.reload.t / Math.max(1e-6, L.reload.time); r = clamp(Math.min(u / 0.12, (1 - u) / 0.1), 0, 1); }
  out.LOW = (1 - hip) * (1 - r); out.SIGHTS = Math.min(sights, hip) * (1 - r); out.HIP = Math.max(0, hip - sights) * (1 - r); out.RELOAD = r;
  return out;
}

export function createPose(data) {
  const s = data.skel, n = s.n, C = data.clips;
  const P = {
    data, skel: s, n,
    localQ: new Float32Array(n * 4), hipsP: new Float32Array(3), worldQ: new Float32Array(n * 4), worldP: new Float32Array(n * 3),
    legsYaw: 0, phase: 0, idleT: 0, turnT: 0, turning: 0, vr: 0, vf: 0, slide: [0, 0], first: true,
    states: { LOW: 1, HIP: 0, SIGHTS: 0, RELOAD: 0 }, family: 'pistol',
    gun: { p: new Float32Array(3), q: new Float32Array(4), inHandP: new Float32Array(3), inHandQ: new Float32Array(4) },
    eye: [0, 0, 0], eyeTarget: [0, 0, 0],
    kick: makeKick(), buck: null,
    death: null,
  };
  P.scratch = { q: new Float32Array(n * 4), h: new Float32Array(3), aq: new Float32Array(n * 4), ah: new Float32Array(3), uq: new Float32Array(n * 4), uh: new Float32Array(3), snapQ: new Float32Array(n * 4), snapH: new Float32Array(3) };
  // the clips by role
  P.loco = { stand: GAITS.map(g => DIRS.map(d => C[`${g}.${d}`])), crouch: [DIRS.map(d => C[`crouchWalk.${d}`])] };
  P.gaitSpeed = { stand: GAITS.map(g => Math.hypot(...C[`${g}.f`].speed)), crouch: [Math.hypot(...C['crouchWalk.f'].speed)] };
  return P;
}

// ---------------------------------------------------------------------------------------------------------------------------
// one frame. `st`: { vx, vz (world m/s), yaw, pitch, crouch 0..1, gun: { current, hip, sights, reload }, alive, deathHit }
// deathHit: { zone, dir: {x, z} (the round's travel, world) } when he dies.
export function stepPose(P, st, dt) {
  const s = P.skel, n = P.n, S = P.scratch;
  if (!st.alive) return stepDeath(P, st, dt);
  P.death = null;
  P.family = familyOf(st.gun?.current);

  // ---- the legs' frame: yaw and velocity ----
  const sp = Math.hypot(st.vx, st.vz);
  if (P.first) { P.legsYaw = st.yaw; P.first = false; }
  let off = wrapAngle(st.yaw - P.legsYaw);
  if (sp > 0.3) { P.legsYaw += off * Math.min(1, BODY.turn.settle * dt); P.turning = 0; }
  else if (Math.abs(off) > BODY.turn.start || P.turning) {
    const want = Math.abs(off) > BODY.turn.start ? Math.sign(off) : P.turning;
    const step = Math.min(Math.abs(off), BODY.turn.rate * dt);
    P.legsYaw += Math.sign(off) * step;
    P.turning = Math.abs(off) - step > 0.02 ? want : 0;
    P.turnT += step / (Math.PI / 2);   // the turn clip covers 90 deg
  }
  P.legsYaw = wrapAngle(P.legsYaw);
  off = wrapAngle(st.yaw - P.legsYaw);
  const c = Math.cos(P.legsYaw), si = Math.sin(P.legsYaw);
  // the body's frame: forward is -z turned by yaw (-sin, -cos), right is (cos, -sin)
  const vf = -st.vx * si - st.vz * c, vr = st.vx * c - st.vz * si;
  const k = Math.min(1, BODY.velSmooth * dt);
  P.vf += (vf - P.vf) * k; P.vr += (vr - P.vr) * k;

  // ---- LEGS: blend ----
  const crouch = clamp(st.crouch, 0, 1);
  const acc = S.aq, accH = S.ah;
  acc.fill(0); accH.fill(0);
  let wsum = 0;
  const speed = Math.hypot(P.vf, P.vr);
  const ang = Math.atan2(P.vr, P.vf);   // 0 forward, +90 deg right
  const dpos = ((ang / (Math.PI / 4)) % 8 + 8) % 8, d0 = Math.floor(dpos) % 8, d1 = (d0 + 1) % 8, da = dpos - Math.floor(dpos);
  P.idleT += dt;
  // the stride: the moving clips' blended stride sets the phase's pace
  let stride = 0, strideW = 0;
  const add = (clip, w, t) => {
    if (w < 1e-3 || !clip) return;
    sampleClip(clip, t, S.q, S.h);
    for (let b = 0; b < n; b++) { if (wsum === 0) { acc[b * 4 + 3] = 1e-9; } qAccum(acc, b * 4, S.q, b * 4, w); }
    accH[0] += S.h[0] * w; accH[1] += S.h[1] * w; accH[2] += S.h[2] * w;
    wsum += w;
  };
  const sets = [['stand', 1 - crouch], ['crouch', crouch]];
  // gait weights within a stance, by speed
  const gaitW = (speeds, v) => {
    const w = speeds.map(() => 0);
    if (v <= speeds[0]) { w[0] = 1; return w; }
    for (let i = 0; i < speeds.length - 1; i++) {
      if (v <= speeds[i + 1]) { const a = (v - speeds[i]) / (speeds[i + 1] - speeds[i]); w[i] = 1 - a; w[i + 1] = a; return w; }
    }
    w[speeds.length - 1] = 1; return w;
  };
  const moveW = sets.map(() => clamp(speed / BODY.moveBlend, 0, 1));
  for (let si2 = 0; si2 < 2; si2++) {
    const [key, sw] = sets[si2];
    if (sw < 1e-3) continue;
    const gw = gaitW(P.gaitSpeed[key], speed);
    gw.forEach((w, g) => { if (w > 0) { const L0 = P.loco[key][g][d0], L1 = P.loco[key][g][d1]; stride += w * sw * ((1 - da) * L0.stride + da * L1.stride); strideW += w * sw; } });
  }
  if (strideW > 0 && speed > 1e-3) P.phase = (P.phase + dt * speed / (stride / strideW)) % 1;
  for (let si2 = 0; si2 < 2; si2++) {
    const [key, sw] = sets[si2];
    if (sw < 1e-3) continue;
    const mw = moveW[si2];
    // standing still: the stance idle (or the turn clip while the legs step round)
    const idle = key === 'stand' ? (P.turning ? (P.turning > 0 ? 'rifle.turnL' : 'rifle.turnR') : 'rifle.aim') : (P.turning ? (P.turning > 0 ? 'rifle.crouchTurnL' : 'rifle.crouchTurnR') : 'rifle.crouchAim');
    const idleClip = P.data.clips[idle];
    add(idleClip, sw * (1 - mw), P.turning ? P.turnT * idleClip.duration : P.idleT);
    if (mw < 1e-3) continue;
    const gw = gaitW(P.gaitSpeed[key], speed);
    gw.forEach((w, g) => {
      for (const [d, dw] of [[d0, 1 - da], [d1, da]]) {
        const clip = P.loco[key][g][d];
        add(clip, sw * mw * w * dw, ((P.phase + clip.phase0) % 1) * clip.duration);
      }
    });
  }
  const L = P.localQ, H = P.hipsP;
  for (let b = 0; b < n; b++) { L.set(acc.subarray(b * 4, b * 4 + 4), b * 4); qNorm(L, b * 4); }
  H[0] = accH[0] / wsum; H[1] = accH[1] / wsum; H[2] = accH[2] / wsum;

  // ---- the gun state, eased (the simulation's drop to LOW is instant) ----
  const want = st.states || gunWeights(st.gun || {});
  const ks = st.static ? 1 : Math.min(1, BODY.stateRate * dt);
  for (const key in P.states) P.states[key] += (want[key] - P.states[key]) * ks;
  P.reloadU = st.gun?.reload ? st.gun.reload.t / Math.max(1e-6, st.gun.reload.time) : st.states?.RELOAD ? 0.8 : -1;

  // ---- UPPER: the family's hold, from the spine up, the spine in the body's frame ----
  const [standClip, crouchClip] = UPPER_CLIP[P.family];
  const uq = S.uq;
  sampleClip(P.data.clips[standClip], P.idleT, uq, null);
  if (crouch > 1e-3) {
    sampleClip(P.data.clips[crouchClip], P.idleT, S.q, null);
    for (let b = 0; b < n; b++) qSlerp(uq, b * 4, S.q, b * 4, crouch, uq, b * 4);
  }
  // the Draco's reload: Mixamo's standing rifle reload, scrubbed by the gun's own reload (upper body only)
  const clipArms = P.family === 'rifle' ? P.states.RELOAD : 0;
  if (clipArms > 1e-3 && P.reloadU >= 0) {
    const R = P.data.clips['rifle.reload'];
    sampleClip(R, clamp(P.reloadU, 0, 1) * R.duration, S.q, null);
    for (let b = 0; b < n; b++) if (b === hipsOf(s) || s.upper[b]) qSlerp(uq, b * 4, S.q, b * 4, clipArms, uq, b * 4);
  }
  const spine = s.spine, hips = s.hips;
  // the spine's body-frame rotation as the hold clip has it: its hips x its spine
  qMul(uq, hips * 4, uq, spine * 4, S.h4 ||= new Float32Array(4), 0);
  qMul(qConj(L, hips * 4, S.c4 ||= new Float32Array(4), 0), 0, S.h4, 0, L, spine * 4);
  for (let b = 0; b < n; b++) if (s.upper[b] && b !== spine) L.set(uq.subarray(b * 4, b * 4 + 4), b * 4);

  // ---- ACT: a one-off clip over the whole body (the door kick), eased in and out: from the player's state (`act`: { name,
  // t }, src/core/sim.js), or started here (actPose: the viewer) ----
  let actW = 0;
  if (st.act) P.act = { clip: ACT_CLIPS[st.act.name], t: st.act.t, state: true };
  else if (P.act?.state) P.act = null;
  else if (P.act) P.act.t += dt;
  if (P.act) {
    const A = P.act, clip = P.data.clips[A.clip];
    if (A.t >= clip.duration) P.act = null;
    else {
      actW = clamp(Math.min(A.t / BODY.act.in, (clip.duration - A.t) / BODY.act.out), 0, 1);
      sampleClip(clip, A.t, S.q, S.h);
      for (let b = 0; b < n; b++) qSlerp(L, b * 4, S.q, b * 4, actW, L, b * 4);
      for (let k = 0; k < 3; k++) H[k] += (S.h[k] - H[k]) * actW;
    }
  }

  // ---- AIM: the look's yaw past the legs, then its pitch, spread up the chain ----
  const chain = [s.spine, s.spine1, s.spine2, s.neck, s.head];
  fk(s, L, H, P.worldQ, P.worldP);
  const yq = S.yq ||= new Float32Array(4), pq = S.pq ||= new Float32Array(4), rq = S.rq ||= new Float32Array(4);
  const rightAxis = [Math.cos(off), 0, -Math.sin(off)];
  for (let i = 0; i < chain.length; i++) {
    qAxis(0, 1, 0, off * BODY.yawSpread[i], yq);
    qAxis(rightAxis[0], 0, rightAxis[2], st.pitch * (st.pitch > 0 ? BODY.pitchSpread : BODY.pitchSpreadDown)[i], pq);
    qMul(pq, 0, yq, 0, rq, 0);
    turnBone(P, chain[i], rq);
  }

  // down the sights the head cants onto the gun (before the eye's fit, so the eye stays put)
  const fam = GUN_POSE[P.family];
  const cant = P.states.SIGHTS * (fam.SIGHTS.cant || 0);
  if (cant > 0.01) {
    turnBone(P, s.head, qAxis(-Math.sin(off), 0, -Math.cos(off), -cant * RAD, yq));
    turnBone(P, s.head, qAxis(rightAxis[0], 0, rightAxis[2], -cant * 0.6 * RAD, yq));
  }

  // ---- the hit kick (the body's part: chest, shoulders, head, legs), before the eye so the head's kick shows ----
  stepKick(P.kick, dt);

  // ---- EYE: the hips up or down onto the eye (the legs' IK keeps the feet), the body slid under it ----
  fk(s, L, H, P.worldQ, P.worldP);
  const ankles = S.ankles ||= new Float32Array(6);
  ankles.set(P.worldP.subarray(s.footL * 3, s.footL * 3 + 3), 0); ankles.set(P.worldP.subarray(s.footR * 3, s.footR * 3 + 3), 3);
  const eye = boneToBody(s, P.worldQ, P.worldP, s.head, P.data.eye, P.eye);
  const eyeH = eyeHeightAt(crouch);
  P.eyeTarget[0] = 0; P.eyeTarget[1] = eyeH; P.eyeTarget[2] = 0;
  const dy = clamp(eyeH - eye[1], -BODY.hipsReach, BODY.hipsReach);
  const ke = st.static ? 1 : Math.min(1, BODY.eyeSlide * dt);
  // the slide follows the eye's offset off the hips (the upper body's lean), not the hips' own surge in the stride: so the
  // planted foot stays put (the head bobs with the hips a few cm instead)
  P.slide[0] += (-(eye[0] - H[0]) - P.slide[0]) * ke; P.slide[1] += (-(eye[2] - H[2]) - P.slide[1]) * ke;
  H[0] += P.slide[0]; H[1] += dy - P.kick.drop.x; H[2] += P.slide[1];
  fk(s, L, H, P.worldQ, P.worldP);
  ankles[0] += P.slide[0]; ankles[2] += P.slide[1]; ankles[3] += P.slide[0]; ankles[5] += P.slide[1];
  legIK(P, s.thighL, s.shinL, s.footL, ankles, 0);
  legIK(P, s.thighR, s.shinR, s.footR, ankles, 3);
  applyKick(P, 'body');
  // the flinch; the gun goes with the chest (so the arms can stay on it): by how far it moved the shoulders
  const fs = P.flinchShift ||= [0, 0, 0], W = P.worldP, sh = k => (W[s.armL * 3 + k] + W[s.armR * 3 + k]) / 2;
  const s0 = [sh(0), sh(1), sh(2)];
  applyFlinch(P, st.static ? 0 : dt);
  for (let k = 0; k < 3; k++) fs[k] = P.flinch ? sh(k) - s0[k] : 0;

  // ---- GUN: placed in the aim's frame per state, the buck on top; the arms reach it ----
  placeGun(P, st, off, crouch);
  // where a clip moves the arms (the Draco's reload, the kick), the IK gives way to it and the gun rides the right hand
  const clipW = Math.max(clipArms, actW);
  const pre = S.armPre ||= new Float32Array(ARMS.length * 4);
  if (clipW > 1e-3) ARMS.forEach((k, i) => pre.set(L.subarray(s[k] * 4, s[k] * 4 + 4), i * 4));
  armIK(P, true); armIK(P, false);
  if (clipW > 1e-3) {
    ARMS.forEach((k, i) => qSlerp(L, s[k] * 4, pre, i * 4, clipW, L, s[k] * 4));
    fk(s, L, H, P.worldQ, P.worldP);
    gunOnHand(P, clipW);
  }
  applyKick(P, 'head');
  fk(s, L, H, P.worldQ, P.worldP);
  // the gun in the right hand's frame (a death keeps it there)
  const hq = s.handR * 4, hp3 = s.handR * 3, inv = qConj(P.worldQ, hq, S.c4, 0);
  qMul(inv, 0, P.gun.q, 0, P.gun.inHandQ, 0);
  const rel = [P.gun.p[0] - P.worldP[hp3], P.gun.p[1] - P.worldP[hp3 + 1], P.gun.p[2] - P.worldP[hp3 + 2]];
  qRot(inv, 0, rel, 0, P.gun.inHandP, 0);
  return P;
}

const ARMS = ['armL', 'foreL', 'handL', 'armR', 'foreR', 'handR'];
const hipsOf = s => s.hips;
// the gun moved toward where the right hand holds it (the grip measured off the hold clip), by w
function gunOnHand(P, w) {
  const s = P.skel, C = (P.cal ||= calibrateHands(P))[P.family], h = s.handR;
  const gq = qMul(P.worldQ, h * 4, qConj(C.rq, 0, [0, 0, 0, 0], 0), 0, [0, 0, 0, 0], 0);
  const off = qRot(gq, 0, C.rp, 0, [0, 0, 0], 0);
  for (let k = 0; k < 3; k++) P.gun.p[k] += (P.worldP[h * 3 + k] - off[k] - P.gun.p[k]) * w;
  qSlerp(P.gun.q, 0, gq, 0, w, P.gun.q, 0);
}

// the acts a player's state can carry (src/body/acts.js has their timing for the simulation), and their clips
export const ACT_CLIPS = { kick: 'kick.door' };
// start a one-off clip over the whole body by hand (the viewer; a player's comes from his state)
export function actPose(P, clip) { P.act = { clip, t: 0 }; }

// a bone turned by a body-frame rotation about its own joint (its children follow), and the world pose kept current below it
function turnBone(P, b, rq) {
  const s = P.skel, L = P.localQ, W = P.worldQ, S = P.scratch;
  const par = s.parent[b], t = S.t4 ||= new Float32Array(4), u = S.u4 ||= new Float32Array(4);
  qMul(rq, 0, W, b * 4, t, 0);                                  // the new world rotation
  if (par >= 0) { qConj(W, par * 4, u, 0); qMul(u, 0, t, 0, L, b * 4); } else L.set(t, b * 4);
  qNorm(L, b * 4);
  fk(s, L, P.hipsP, W, P.worldP);
}

// ---- the legs' two-bone IK: the ankle onto `target` (body frame), the knee kept in its plane, the foot's own turn kept ----
function legIK(P, a, b, c, targets, o) { twoBone(P, a, b, c, [targets[o], targets[o + 1], targets[o + 2]], null, true); }

// two-bone IK: joint a (root), b (middle), c (end) to `target`; `pole` a body-frame direction for the middle joint (or keep
// its current plane); keepEnd: the end bone keeps its world rotation
function twoBone(P, a, b, c, target, pole, keepEnd, endQ) {
  const s = P.skel, W = P.worldQ, WP = P.worldP, S = P.scratch;
  const A = [WP[a * 3], WP[a * 3 + 1], WP[a * 3 + 2]], B = [WP[b * 3], WP[b * 3 + 1], WP[b * 3 + 2]], Cc = [WP[c * 3], WP[c * 3 + 1], WP[c * 3 + 2]];
  const endWorld = S.e4 ||= new Float32Array(4);
  if (endQ) endWorld.set(endQ); else endWorld.set(W.subarray(c * 4, c * 4 + 4));
  const l1 = dist(A, B), l2 = dist(B, Cc);
  const T = target, AT = sub(T, A), d = clamp(len(AT), Math.abs(l1 - l2) + 1e-4, l1 + l2 - 1e-4);
  // the bend plane's normal: from the pole, or the limb's current bend
  let bend = pole ? sub(add3(A, pole), A) : sub(B, mid(A, Cc));
  let nrm = cross(AT, bend);
  if (len(nrm) < 1e-6) { bend = [0, 0, -1]; nrm = cross(AT, bend); if (len(nrm) < 1e-6) nrm = [1, 0, 0]; }
  nrm = norm(nrm);
  // where the middle joint goes: in the plane, at angle alpha off the line to the target
  const ad = norm(AT), cosA = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1), sinA = Math.sqrt(1 - cosA * cosA);
  const perp = norm(cross(nrm, ad));   // toward the bend
  const Bn = [A[0] + (ad[0] * cosA + perp[0] * sinA) * l1, A[1] + (ad[1] * cosA + perp[1] * sinA) * l1, A[2] + (ad[2] * cosA + perp[2] * sinA) * l1];
  const Cn = [A[0] + ad[0] * d, A[1] + ad[1] * d, A[2] + ad[2] * d];
  // turn a so its child heads to Bn, keeping the upper bone's roll as close as the swing allows
  const r1 = qBetween(norm(sub(B, A)), norm(sub(Bn, A)));
  turnBone(P, a, r1);
  const B2 = [WP[b * 3], WP[b * 3 + 1], WP[b * 3 + 2]], C2 = [WP[c * 3], WP[c * 3 + 1], WP[c * 3 + 2]];
  const r2 = qBetween(norm(sub(C2, B2)), norm(sub(Cn, B2)));
  turnBone(P, b, r2);
  if (keepEnd || endQ) {
    const par = s.parent[c], u = S.u4 ||= new Float32Array(4);
    qConj(W, par * 4, u, 0); qMul(u, 0, endWorld, 0, P.localQ, c * 4); qNorm(P.localQ, c * 4);
    fk(s, P.localQ, P.hipsP, W, WP);
  }
}

// ---- the gun's place: the states' poses blended in the aim's frame, then the buck ----
const _e = [0, 0, 0];
function placeGun(P, st, off, crouch) {
  const fam = GUN_POSE[P.family], W = P.states, F = GUN_FIT[st.gun?.current] || GUN_FIT.c9;
  const sightY = F.sightY - F.grip[1];   // the sight line over the hollow
  let x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, follow = 0, wsum = 0;
  const pole = [0, 0, 0];
  for (const key of ['LOW', 'HIP', 'SIGHTS', 'RELOAD']) {
    const w = W[key]; if (w < 1e-4) continue;
    const G = fam[key];
    x += G.at[0] * w; y += (G.at[1] === -1 ? -sightY : G.at[1]) * w; z += G.at[2] * w;
    rx += G.rot[0] * w; ry += G.rot[1] * w; rz += G.rot[2] * w; follow += G.follow * w;
    pole[0] += G.elbows[0] * w; pole[1] += G.elbows[1] * w; pole[2] += G.elbows[2] * w; wsum += w;
  }
  if (wsum < 1e-6) { y = -0.4; z = -0.3; rx = -50; follow = 0.3; pole[1] = -1; wsum = 1; }
  x /= wsum; y /= wsum; z /= wsum; rx /= wsum; ry /= wsum; rz /= wsum; follow /= wsum;
  for (let i = 0; i < 3; i++) pole[i] /= wsum;
  P.elbowPole = pole; P.aimOff = off;
  // the aim frame: yaw `off` past the legs, pitch x follow
  const pitch = st.pitch * follow;
  const aimQ = qMul(qAxis(0, 1, 0, off), 0, qAxis(1, 0, 0, pitch), 0, [0, 0, 0, 1], 0);
  // the buck (the gun's look layer, third person): back, flip, cant, twist, side
  const B = P.buck?.x;
  const back = B ? B.back : 0, flip = B ? B.flip : 0, bc = B ? B.cant : 0, tw = B ? B.twist : 0, side = B ? B.side : 0;
  const local = [x + side, y, z + back];
  qRot(aimQ, 0, local, 0, _e, 0);
  const eye = P.eyeTarget, fs = P.flinchShift || [0, 0, 0];
  P.gun.p[0] = eye[0] + _e[0] + fs[0]; P.gun.p[1] = eye[1] + _e[1] + fs[1]; P.gun.p[2] = eye[2] + _e[2] + fs[2];
  // the gun's rotation: the aim, then its own pitch (+ flip), yaw (+ twist), roll (+ cant)
  const gq = qMul(aimQ, 0, qAxis(0, 1, 0, ry * RAD + tw), 0, [0, 0, 0, 1], 0);
  qMul(gq, 0, qAxis(1, 0, 0, rx * RAD + flip), 0, gq, 0);
  qMul(gq, 0, qAxis(0, 0, 1, rz * RAD + bc), 0, gq, 0);
  P.gun.q.set(gq);
}

// ---- the arms onto the gun: the right hand on the grip, the left on the support point (or round the right hand) ----
// The hands' grip frames (hand bone -> gun) are measured once from the hold clip (calibrateHands)
function armIK(P, right) {
  const s = P.skel, g = P.gun;
  const cal = P.cal || (P.cal = calibrateHands(P));
  const C = cal[P.family];
  const handQ = qMul(g.q, 0, right ? C.rq : C.lq, 0, [0, 0, 0, 1], 0);
  const at = right ? C.rp : C.lp;
  const off = qRot(g.q, 0, at, 0, [0, 0, 0], 0);
  const target = [g.p[0] + off[0], g.p[1] + off[1], g.p[2] + off[2]];
  const tq = handQ;   // the hand's target is its bone origin (the wrist), turned as it holds the gun
  if (!right && P.reloadU >= 0 && P.family === 'pistol' && P.states.RELOAD > 1e-3) {
    // the pistol's reload, keyed here (Mixamo has none): the off hand down to the belt for a magazine, up into the grip, over
    // the slide and back (the rack), then onto the gun again; on the gun's own reload clock
    const spot = name => {
      if (name === 'belt') return [-0.24, 0.9 + (P.eyeTarget[1] - FOOT.eye), 0.02];
      const p = PISTOL_RELOAD[name], v = [p[0] + C.lHollow[0], p[1] + C.lHollow[1], p[2] + C.lHollow[2]];
      const o = qRot(g.q, 0, v, 0, [0, 0, 0], 0);
      return [g.p[0] + o[0], g.p[1] + o[1], g.p[2] + o[2]];
    };
    const u = P.reloadU, K = PISTOL_RELOAD.keys;
    let i = 0;
    while (i < K.length - 2 && u > K[i + 1][0]) i++;
    const [u0, n0] = K[i], [u1, n1] = K[i + 1], a = clamp((u - u0) / Math.max(1e-6, u1 - u0), 0, 1), e = a * a * (3 - 2 * a);
    const p0 = n0 === 'support' ? target.slice() : spot(n0), p1 = n1 === 'support' ? target.slice() : spot(n1);
    const r = P.states.RELOAD;
    for (let k = 0; k < 3; k++) target[k] += (p0[k] + (p1[k] - p0[k]) * e - target[k]) * r;
  }
  const E = P.elbowPole, pole = qRot(qAxis(0, 1, 0, P.aimOff), 0, right ? E : [-E[0], E[1], E[2]], 0, [0, 0, 0], 0);
  twoBone(P, right ? s.armR : s.armL, right ? s.foreR : s.foreL, right ? s.handR : s.handL, target, pole, false, tq);
}

// the pistol's keyed reload: where the off hand's hollow goes (gun space), and when (share of the reload)
const PISTOL_RELOAD = {
  mag: [0, -0.13, 0.02], rackA: [0.0, 0.075, -0.02], rackB: [0.0, 0.075, 0.07],
  keys: [[0, 'support'], [0.1, 'support'], [0.28, 'belt'], [0.36, 'belt'], [0.5, 'mag'], [0.6, 'mag'], [0.68, 'rackA'], [0.78, 'rackB'], [0.9, 'support'], [1, 'support']],
};

// The hold clip's hands on a gun (per family): { rp, rq: the right hand bone in gun space; lp, lq: the left }. The gun's frame
// comes off the right hand as the clip has it: its origin the fist's hollow (where the grip passes: the middle of the fingers'
// first two rows of joints), its up the knuckles' line (pinky to index), its barrel the forearm's way square to that. The left
// hand: on the rifle, its own hollow on the handguard GUN_POSE.rifle.support ahead of the grip; on the pistol, round the right
// hand as the clip has it.
const FINGERS = ['Index', 'Middle', 'Ring', 'Pinky'];
function calibrateHands(P) {
  const s = P.skel, out = {}, q = new Float32Array(P.n * 4), h = new Float32Array(3), wq = new Float32Array(P.n * 4), wp = new Float32Array(P.n * 3);
  const at = b => [wp[b * 3], wp[b * 3 + 1], wp[b * 3 + 2]];
  const hollow = side => {
    const c = [0, 0, 0];
    for (const f of FINGERS) for (const j of [1, 2]) { const p = at(s.index[`${side}Hand${f}${j}`]); c[0] += p[0] / 8; c[1] += p[1] / 8; c[2] += p[2] / 8; }
    return c;
  };
  for (const fam of ['rifle', 'pistol']) {
    sampleClip(P.data.clips[UPPER_CLIP[fam][0]], 0, q, h);
    fk(s, q, h, wq, wp);
    const c = hollow('Right');
    const up = norm(sub(at(s.index.RightHandIndex1), at(s.index.RightHandPinky1)));
    const fore = norm(sub(at(s.handR), at(s.foreR)));
    const d = fore[0] * up[0] + fore[1] * up[1] + fore[2] * up[2];
    const back = norm([-(fore[0] - up[0] * d), -(fore[1] - up[1] * d), -(fore[2] - up[2] * d)]);   // gun +z (the barrel is -z)
    const G = qFromBasis(cross(up, back), up, back), Gi = qConj(G, 0, [0, 0, 0, 0], 0);
    const inGun = v => qRot(Gi, 0, v, 0, [0, 0, 0], 0);
    const inGunQ = b => qMul(Gi, 0, wq, b * 4, [0, 0, 0, 0], 0);
    const R = { rp: inGun(sub(at(s.handR), c)), rq: inGunQ(s.handR), lq: inGunQ(s.handL), lHollow: inGun(sub(at(s.handL), hollow('Left'))) };
    if (fam === 'rifle') {
      // the left hollow onto the handguard: the wrist set off from it as the clip's left hand has it
      const cl = hollow('Left'), wristOff = inGun(sub(at(s.handL), cl));
      const S = GUN_POSE.rifle.support;
      R.lp = [S[0] + wristOff[0], S[1] + wristOff[1], S[2] + wristOff[2]];
    } else R.lp = inGun(sub(at(s.handL), c));
    out[fam] = R;
  }
  return out;
}

// A still pose for one gun state (the hit boxes' templates, the checks): standing still, the clips' first frame, looking
// straight ahead (yaw 0) at `pitch`. `reloadU` 0.8 for RELOAD (the off hand back on the gun).
export function templatePose(data, family, state, crouch, pitch, P = createPose(data), act = null) {
  P.first = true; P.slide[0] = P.slide[1] = 0; P.idleT = 0; P.vf = P.vr = 0; P.turning = 0; P.phase = 0; P.act = null;
  stepPose(P, { vx: 0, vz: 0, yaw: 0, pitch, crouch, gun: { current: family === 'rifle' ? 'draco' : 'c9' }, alive: true, static: true, states: { LOW: 0, HIP: 0, SIGHTS: 0, RELOAD: 0, [state]: 1 }, act }, 0);
  return P;
}

// ---------------------------------------------------------------------------------------------------------------------------
// THE HIT KICK: underdamped springs (axis-angle vectors, body frame) on the hit part; look only (the hit boxes and the aim
// never read them). kickPose(P, zone, part, dir, gunScale): dir the round's travel in the body's frame.
export const KICK = {
  stiffness: 220, damping: 11,          // per unit inertia: settles in about 0.4 s
  head: 9, chest: 5, shoulder: 9, arm: 10, thigh: 8, drop: 0.7,   // rad/s (m/s for the drop) per unit of gun
  gun: { c9: 1, draco: 1.25 },
};
function makeKick() {
  const ch = () => ({ x: [0, 0, 0], v: [0, 0, 0] });
  return { head: ch(), chest: ch(), armL: ch(), armR: ch(), thighL: ch(), thighR: ch(), drop: { x: 0, v: 0 } };
}
export function kickPose(P, part, dir, gun = 'c9') {
  const K = P.kick, m = KICK.gun[gun] ?? 1, up = [0, 1, 0];
  const d = norm([dir.x, dir.y ?? 0, dir.z]);
  const spin = (ch, r, amt) => { const a = norm(cross(r, d)); for (let i = 0; i < 3; i++) ch.v[i] += a[i] * amt * m; };
  const side = /L$/.test(part) ? 'L' : 'R';
  if (part === 'head') spin(K.head, up, KICK.head);
  else if (part === 'chest' || part === 'belly') { spin(K.chest, up, KICK.chest); spin(K.head, up, KICK.head * 0.3); }
  else if (/^(upperArm|foreArm)/.test(part)) {
    spin(K.chest, [side === 'L' ? -1 : 1, 0.3, 0], KICK.shoulder);
    spin(K[`arm${side}`], [0, -1, 0], KICK.arm);
  } else if (/^(thigh|shin)/.test(part)) {
    spin(K[`thigh${side}`], [0, -1, 0], KICK.thigh);
    K.drop.v += KICK.drop * m;
  }
  startFlinch(P, part, d, m);
}

// ---------------------------------------------------------------------------------------------------------------------------
// THE FLINCH: the owner's hit reaction clips (front-hit, left-hit, head-hit), only their spine, neck and head, as a quick
// flinch over the spring kick (look only, like the kick: the arms stay on the gun by their IK; the capsules and the aim never
// see it). Each clip's flinch is measured once: where its head starts to move off the hips, its peak, where it's back. Played
// fast: the peak FLINCH.rise s in, back by FLINCH.time. A clip per side the round came from (front, back; from the side the
// left or right take whose head goes with the round); the head hit for a head shot (mirrored front to back from behind).
export const FLINCH = { time: 0.45, rise: 0.12, out: 0.1, gain: { c9: 1, draco: 1.15 } };
const FLINCH_CLIPS = { front: 'hit.front', back: 'hit.back', left: 'hit.left', right: 'hit.right', head: 'hit.head' };
const CHAIN = ['spine', 'spine1', 'spine2', 'neck', 'head'];
function flinchOf(P, name) {
  const cache = P.data.flinch ||= {};
  if (cache[name]) return cache[name];
  const s = P.skel, clip = P.data.clips[FLINCH_CLIPS[name]], F = clip.frames, n = P.n;
  const q = new Float32Array(n * 4), h = new Float32Array(3), wq = new Float32Array(n * 4), wp = new Float32Array(n * 3);
  const rel = new Float32Array(F * 5 * 4), hips0 = [0, 0, 0, 1], angle = new Float32Array(F), c = [0, 0, 0, 0];
  for (let f = 0; f < F; f++) {
    sampleClip(clip, f / P.data.fps, q, h); fk(s, q, h, wq, wp);
    if (!f) hips0.splice(0, 4, ...wq.subarray(s.hips * 4, s.hips * 4 + 4));
    qConj(wq, s.hips * 4, c, 0);
    CHAIN.forEach((k, i) => qMul(c, 0, wq, s[k] * 4, rel, (f * 5 + i) * 4));   // each chain bone off the hips
    const d = qMul(rel, (f * 5 + 4) * 4, qConj(rel, 4 * 4, [0, 0, 0, 0], 0), 0, [0, 0, 0, 0], 0);
    angle[f] = 2 * Math.acos(Math.min(1, Math.abs(d[3])));
  }
  let peak = 0;
  for (let f = 0; f < F; f++) if (angle[f] > angle[peak]) peak = f;
  // which way the head goes off the hips at the peak (body frame: x his right, z back)
  sampleClip(clip, peak / P.data.fps, q, h); fk(s, q, h, wq, wp);
  const head1 = [wp[s.head * 3] - wp[s.hips * 3], wp[s.head * 3 + 2] - wp[s.hips * 3 + 2]];
  sampleClip(clip, 0, q, h); fk(s, q, h, wq, wp);
  const goes = [head1[0] - (wp[s.head * 3] - wp[s.hips * 3]), head1[1] - (wp[s.head * 3 + 2] - wp[s.hips * 3 + 2])];
  let start = peak, back = peak;
  while (start > 0 && angle[start - 1] > angle[peak] * 0.06) start--;
  while (back < F - 1 && angle[back] > angle[peak] * 0.12) back++;
  return (cache[name] = { rel, hips0, start, peak, back, goes, fps: P.data.fps });
}
function startFlinch(P, part, d, gain) {
  let name, mz = false;
  if (part === 'head') { name = 'head'; mz = d[2] < 0; }                        // a head shot from behind: mirrored
  // from the side: the clip (left or right) whose head goes the way the round travels (the takes' names don't say which)
  else if (Math.abs(d[0]) > Math.abs(d[2])) name = Math.sign(flinchOf(P, 'left').goes[0]) === Math.sign(d[0]) ? 'left' : 'right';
  else name = d[2] > 0 ? 'front' : 'back';                                       // travelling back: from the front
  P.flinch = { name, t: 0, mx: false, mz, gain };
}
// the flinch's rotations put on the chain, body frame (after the eye's fit, before the gun: the arms' IK keeps the gun)
function applyFlinch(P, dt) {
  const Fl = P.flinch;
  if (!Fl) return;
  Fl.t += dt;
  if (Fl.t >= FLINCH.time) { P.flinch = null; return; }
  const C = flinchOf(P, Fl.name), s = P.skel;
  // the clip's time: its start to its peak over FLINCH.rise, its peak to its back over the rest
  const t = Fl.t, fr = t < FLINCH.rise ? C.start + (C.peak - C.start) * (t / FLINCH.rise) : C.peak + (C.back - C.peak) * ((t - FLINCH.rise) / (FLINCH.time - FLINCH.rise));
  const f0 = Math.floor(fr), a = fr - f0, f1 = Math.min(f0 + 1, C.back);
  const w = Math.min(1, (FLINCH.time - t) / FLINCH.out) * Fl.gain;
  const prev = [0, 0, 0, 1], cur = [0, 0, 0, 0], d = [0, 0, 0, 0], inv = [0, 0, 0, 0], H = C.hips0, Hi = qConj(H, 0, [0, 0, 0, 0], 0), id = [0, 0, 0, 1];
  for (let i = 0; i < 5; i++) {
    // the bone's turn since the flinch began (off the hips), into the body's frame, mirrored, scaled
    qSlerp(C.rel, (f0 * 5 + i) * 4, C.rel, (f1 * 5 + i) * 4, a, cur, 0);
    qMul(cur, 0, qConj(C.rel, (C.start * 5 + i) * 4, inv, 0), 0, d, 0);
    qMul(qMul(H, 0, d, 0, d, 0), 0, Hi, 0, d, 0);
    if (Fl.mx) { d[1] = -d[1]; d[2] = -d[2]; }
    if (Fl.mz) { d[0] = -d[0]; d[1] = -d[1]; }
    qSlerp(id, 0, d, 0, w, d, 0);
    // what this bone adds to its parent's
    const inc = qMul(d, 0, qConj(prev, 0, inv, 0), 0, [0, 0, 0, 0], 0);
    turnBone(P, s[CHAIN[i]], inc);
    prev.splice(0, 4, ...d);
  }
}
function stepKick(K, dt) {
  const k = KICK.stiffness, c = KICK.damping;
  for (const key of ['head', 'chest', 'armL', 'armR', 'thighL', 'thighR']) {
    const ch = K[key];
    for (let i = 0; i < 3; i++) { ch.v[i] += (-k * ch.x[i] - c * ch.v[i]) * dt; ch.x[i] += ch.v[i] * dt; }
  }
  K.drop.v += (-k * K.drop.x - c * K.drop.v) * dt; K.drop.x += K.drop.v * dt;
}
const _kq = [0, 0, 0, 1];
function rotVec(ch) {
  const a = len(ch.x);
  return a < 1e-5 ? null : qAxis(ch.x[0] / a, ch.x[1] / a, ch.x[2] / a, a, _kq);
}
function applyKick(P, which) {
  const s = P.skel, K = P.kick;
  if (which === 'body') {
    let r;
    if ((r = rotVec(K.chest))) turnBone(P, s.spine2, r);
    if ((r = rotVec(K.thighL))) turnBone(P, s.thighL, r);
    if ((r = rotVec(K.thighR))) turnBone(P, s.thighR, r);
  } else {
    let r;
    if ((r = rotVec(K.head))) turnBone(P, s.head, r);
    if ((r = rotVec(K.armL))) turnBone(P, s.foreL, r);
    if ((r = rotVec(K.armR))) turnBone(P, s.foreR, r);
  }
}

// ---------------------------------------------------------------------------------------------------------------------------
// DEATH: a clip by the hit's direction and zone; the last live pose blended out over BODY.death.blend s; held on its last frame
export function deathClipFor(hit, legsYaw, crouch = 0) {
  if (!hit) return 'death.front';
  const d = hit.dir || { x: 0, z: 0 };
  // the round's travel in his frame: forward component (along his facing)
  const f = -d.x * Math.sin(legsYaw) - d.z * Math.cos(legsYaw), r = d.x * Math.cos(legsYaw) - d.z * Math.sin(legsYaw);
  const fromFront = f < 0;   // travelling against his facing: the shooter's in front of him
  // from the front he always falls back, away from the shooter (the planning session's pick until ragdolls): the front
  // headshot clip is the pack's only backward fall
  if (fromFront && !(Math.abs(r) > Math.abs(f) * 1.2 && r < 0)) return 'death.headFront';
  if (hit.zone === 'head') return crouch > 0.5 ? 'death.crouchHead' : fromFront ? 'death.headFront' : 'death.headBack';
  if (Math.abs(r) > Math.abs(f) * 1.2 && r < 0) return 'death.right';   // travelling to his left: shot from his right
  return 'death.back';
}
function stepDeath(P, st, dt) {
  const s = P.skel, n = P.n, S = P.scratch;
  if (!P.death) {
    P.death = { clip: deathClipFor(st.deathHit, P.legsYaw, st.crouch), t: 0, slide: [P.slide[0], P.slide[1]] };
    S.snapQ.set(P.localQ); S.snapH.set(P.hipsP);
  }
  const D = P.death, clip = P.data.clips[D.clip];
  D.t += dt;
  sampleClip(clip, D.t, P.localQ, P.hipsP);
  P.hipsP[0] += D.slide[0]; P.hipsP[2] += D.slide[1];
  const a = clamp(D.t / BODY.death.blend, 0, 1);
  if (a < 1) {
    for (let b = 0; b < n; b++) qSlerp(S.snapQ, b * 4, P.localQ, b * 4, a, P.localQ, b * 4);
    for (let i = 0; i < 3; i++) P.hipsP[i] = S.snapH[i] + (P.hipsP[i] - S.snapH[i]) * a;
  }
  stepKick(P.kick, dt);
  applyKickOnly(P);
  fk(s, P.localQ, P.hipsP, P.worldQ, P.worldP);
  D.done = D.t >= clip.duration;
  return P;
}
function applyKickOnly(P) { fk(P.skel, P.localQ, P.hipsP, P.worldQ, P.worldP); applyKick(P, 'body'); applyKick(P, 'head'); }

// ---- small vector helpers ----
function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
function add3(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
function mid(a, b) { return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]; }
function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
function len(a) { return Math.hypot(a[0], a[1], a[2]); }
function norm(a) { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
function dist(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); }
