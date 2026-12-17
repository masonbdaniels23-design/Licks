// The body, headless (src/body/): the feet don't slide at the game's walk speeds, the hit capsules hold the drawn body in every
// gun state, the head capsule sits on the eye, the hit kick never moves a capsule or the aim, every death ends on the floor,
// the hit boxes' shapes are fresh, and the guns' sight heights match their models. All in simulation time.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadBodyData, buildHitPoses } from '../../tools/body/hitposes.mjs';
import { createPose, stepPose, kickPose, GUN_FIT } from '../../src/body/pose.js';
import { boneToBody } from '../../src/body/skeleton.js';
import { skinPositions } from '../../src/body/skin.js';
import { hitCapsules, bodyCapsuleEnds, CAPSULES, segmentDistance, rayBody } from '../../src/body/hitbox.js';
import HIT from '../../src/body/hitPoses.js';
import { createDummy, damageDummy } from '../../src/combat/dummy.js';
import { FOOT } from '../../src/player/tuning.js';
import { GUNS } from '../../src/weapons/tuning.js';

const data = loadBodyData(), s = data.skel, DT = 1 / 60;
const gunState = (gun, st) => ({ current: gun, hip: st === 'LOW' ? 0 : 1, sights: st === 'SIGHTS' ? 1 : 0,
  reload: st === 'RELOAD' ? { t: 0.8 * GUNS[gun].reload.time, time: GUNS[gun].reload.time } : null });
const eyeHeight = crouch => FOOT.eye + (FOOT.crouch.eye - FOOT.eye) * crouch;
const drawnEye = P => boneToBody(s, P.worldQ, P.worldP, s.head, data.eye);

// a body walking at `speed` toward `dirDeg` off his look (0 ahead, 90 right): the planted foot's slide, m/s, measured across the
// middle of each stance (the toe on the floor for 0.15 s or more)
function footSlide(dirDeg, speed, crouch, gun = 'draco', yaw = 0.3) {
  const P = createPose(data), a = dirDeg * Math.PI / 180;
  const vx = speed * (-Math.sin(yaw) * Math.cos(a) + Math.cos(yaw) * Math.sin(a)), vz = speed * (-Math.cos(yaw) * Math.cos(a) - Math.sin(yaw) * Math.sin(a));
  const st = { vx, vz, yaw, pitch: 0, crouch, gun: gunState(gun, 'HIP'), alive: true };
  const toes = [s.index.LeftToeBase, s.index.RightToeBase], stance = [null, null];
  let x = 0, z = 0, slid = 0, planted = 0;
  for (let i = 0; i < 300; i++) {
    stepPose(P, st, DT); x += vx * DT; z += vz * DT;
    if (i < 120) continue;
    const c = Math.cos(P.legsYaw), si = Math.sin(P.legsYaw);
    toes.forEach((b, f) => {
      const px = P.worldP[b * 3], py = P.worldP[b * 3 + 1], pz = P.worldP[b * 3 + 2];
      const w = [x + px * c + pz * si, py, z - px * si + pz * c];
      if (py < 0.01) (stance[f] ||= []).push(w);
      else if (stance[f]) {
        const S = stance[f], n = S.length, i0 = Math.floor(n * 0.2), i1 = Math.floor(n * 0.8);
        if (n > 9) { slid += Math.hypot(S[i1][0] - S[i0][0], S[i1][2] - S[i0][2]); planted += (i1 - i0) * DT; }
        stance[f] = null;
      }
    });
  }
  return planted ? slid / planted : 0;
}

test('the feet don\'t slide: every direction at the walk, down the sights, crouched and slow, and the sprint, within 0.3 m/s', () => {
  const DIRS = [0, 45, 90, 135, 180, -135, -90, -45];
  const pace = d => (Math.abs(d) > 90 ? FOOT.pace.back : Math.abs(d) === 90 ? FOOT.pace.strafe : 1);
  const rows = [['walk', FOOT.walk, 0, DIRS], ['sights', FOOT.walk * 0.6, 0, DIRS], ['crouch', FOOT.crouch.walk, 0.999, DIRS], ['slow', 0.8, 0, DIRS], ['sprint', FOOT.run, 0, [0, 45, -45]]];
  const report = [];
  for (const [name, speed, crouch, dirs] of rows) {
    const v = dirs.map(d => footSlide(d, name === 'sprint' ? speed : speed * pace(d), crouch));
    const mean = v.reduce((a, b) => a + b, 0) / v.length;
    report.push(`${name} ${v.map(x => x.toFixed(2)).join(' ')}`);
    assert.ok(Math.max(...v) <= 0.3, `${name}: a foot slides ${Math.max(...v).toFixed(2)} m/s (${report.at(-1)})`);
    assert.ok(mean <= 0.12, `${name}: on average ${mean.toFixed(2)} m/s`);
  }
});

// the drawn body after a second standing still in a gun state, skinned; every vertex's distance outside the nearest capsule
function outside(gun, st, crouch, pitch) {
  const P = createPose(data);
  const state = { vx: 0, vz: 0, yaw: 0.4, pitch, crouch, gun: gunState(gun, st), alive: true };
  for (let i = 0; i < 60; i++) stepPose(P, state, DT);
  const V = skinPositions(data, P.worldQ, P.worldP), E = bodyCapsuleEnds({ ...state, yaw: 0 });
  const d = new Float32Array(data.mesh.vertices);
  const p = [0, 0, 0];
  for (let v = 0; v < d.length; v++) {
    p[0] = V[v * 3]; p[1] = V[v * 3 + 1]; p[2] = V[v * 3 + 2];
    let m = Infinity;
    for (let c = 0; c < CAPSULES.length; c++) m = Math.min(m, segmentDistance(p, E.subarray(c * 6, c * 6 + 3), E.subarray(c * 6 + 3, c * 6 + 6)) - HIT.radius[c]);
    d[v] = m;
  }
  d.sort();
  return { p95: d[Math.floor(d.length * 0.95)], p99: d[Math.floor(d.length * 0.99)], max: d[d.length - 1], P };
}

test('the hit capsules hold the drawn body in every gun state, standing and crouched, level and looking up and down', () => {
  for (const gun of ['c9', 'draco']) for (const st of ['LOW', 'HIP', 'SIGHTS', 'RELOAD']) for (const crouch of [0, 1]) for (const pitch of [0, 0.8, -0.8]) {
    const o = outside(gun, st, crouch, pitch), at = `${gun} ${st} crouch ${crouch} pitch ${pitch}`;
    assert.ok(o.p95 <= 0.035, `${at}: 5% of the body more than ${o.p95.toFixed(3)} m out of the capsules`);
    assert.ok(o.p99 <= 0.06, `${at}: 1% more than ${o.p99.toFixed(3)} m out`);
    assert.ok(o.max <= 0.1, `${at}: a vertex ${o.max.toFixed(3)} m out`);
  }
});

test('the head capsule sits on the player\'s eye; the drawn eye is there too (within 2 cm level, 6 cm looking hard down)', () => {
  for (const gun of ['c9', 'draco']) for (const st of ['LOW', 'HIP', 'SIGHTS']) for (const crouch of [0, 1]) for (const pitch of [0, 0.6, -0.8]) {
    const state = { x: 3, y: 0.5, z: -2, yaw: 1.1, pitch, crouch, gun: gunState(gun, st) };
    const head = hitCapsules(state).find(c => c.part === 'head');
    const eye = [state.x, state.y + eyeHeight(crouch), state.z];
    assert.ok(segmentDistance(eye, head.a, head.b) < head.r, `${gun} ${st} ${crouch} ${pitch}: the eye inside the head capsule`);
    const P = createPose(data);
    for (let i = 0; i < 60; i++) stepPose(P, { vx: 0, vz: 0, yaw: 0, pitch, crouch, gun: gunState(gun, st), alive: true }, DT);
    const e = drawnEye(P), err = Math.hypot(e[0], e[1] - eyeHeight(crouch), e[2]);
    assert.ok(err <= (pitch < -0.5 ? 0.06 : 0.02), `${gun} ${st} crouch ${crouch} pitch ${pitch}: the drawn eye ${err.toFixed(3)} m off`);
  }
  // walking, the drawn head bobs with the stride but stays near the eye
  const P = createPose(data);
  let worst = 0;
  for (let i = 0; i < 180; i++) {
    stepPose(P, { vx: 0, vz: -FOOT.walk, yaw: 0, pitch: 0, crouch: 0, gun: gunState('draco', 'HIP'), alive: true }, DT);
    if (i > 60) { const e = drawnEye(P); worst = Math.max(worst, Math.hypot(e[0], e[1] - FOOT.eye, e[2])); }
  }
  assert.ok(worst <= 0.08, `walking: the drawn eye ${worst.toFixed(3)} m off`);
});

test('the hit kick moves the drawn body, never a capsule, the aim or the player', () => {
  const state = { x: 0, y: 0, z: 0, vx: 0, vz: 0, yaw: 0, pitch: 0.1, crouch: 0, gun: gunState('draco', 'HIP'), alive: true };
  const before = JSON.stringify(hitCapsules(state)), copy = JSON.stringify(state);
  for (const part of ['head', 'chest', 'upperArmL', 'thighR']) {
    const P = createPose(data), Q = createPose(data);
    for (let i = 0; i < 30; i++) { stepPose(P, state, DT); stepPose(Q, state, DT); }
    kickPose(P, part, { x: 0, y: 0, z: 1 }, 'draco');
    let moved = 0;
    for (let i = 0; i < 6; i++) {
      stepPose(P, state, DT); stepPose(Q, state, DT);
      for (let b = 0; b < s.n; b++) moved = Math.max(moved, Math.hypot(P.worldP[b * 3] - Q.worldP[b * 3], P.worldP[b * 3 + 1] - Q.worldP[b * 3 + 1], P.worldP[b * 3 + 2] - Q.worldP[b * 3 + 2]));
      const a = drawnEye(P), b = drawnEye(Q);
      moved = Math.max(moved, Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]));
    }
    assert.ok(moved > 0.03, `${part}: the kick shows (${moved.toFixed(3)} m)`);
    // and it settles
    for (let i = 0; i < 90; i++) { stepPose(P, state, DT); stepPose(Q, state, DT); }
    const a = drawnEye(P), b = drawnEye(Q);
    assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < 0.01, `${part}: settled`);
  }
  assert.equal(JSON.stringify(hitCapsules(state)), before, 'the capsules');
  assert.equal(JSON.stringify(state), copy, 'the player\'s state (aim included)');
  // a round into the dummy: his capsules are the same after the hit as before
  const d = createDummy({ x: 0, z: -5, yaw: 0 });
  const caps = JSON.stringify(hitCapsules(d));
  damageDummy(d, 10, { by: 'me', zone: 'body', part: 'chest', dir: { x: 0, y: 0, z: -1 } }, []);
  assert.equal(JSON.stringify(hitCapsules(d)), caps);
});

test('every death, from any hit, ends on the floor and holds there; from the front he falls back', () => {
  const hits = [['body', { x: 0, z: 1 }], ['body', { x: 0, z: -1 }], ['body', { x: -1, z: 0 }], ['head', { x: 0, z: 1 }], ['head', { x: 0, z: -1 }]];
  const seen = new Set();
  for (const crouch of [0, 1]) for (const [zone, dir] of hits) {
    const P = createPose(data);
    const st = { vx: 0, vz: 0, yaw: 0, pitch: 0, crouch, gun: gunState('draco', 'HIP'), alive: true };
    for (let i = 0; i < 30; i++) stepPose(P, st, DT);
    st.alive = false; st.deathHit = { zone, dir };
    for (let t = 0; t < 5; t += DT) stepPose(P, st, DT);
    seen.add(P.death.clip);
    if (dir.z > 0) assert.ok(P.worldP[s.head * 3 + 2] > 0.4, `${P.death.clip}: shot from the front, he falls back (head at z ${P.worldP[s.head * 3 + 2].toFixed(2)})`);
    assert.ok(P.death.done, `${P.death.clip}: over`);
    const ys = [...Array(s.n).keys()].map(b => P.worldP[b * 3 + 1]);
    assert.ok(Math.max(...ys) < 0.6, `${P.death.clip}: everything under 0.6 m (${Math.max(...ys).toFixed(2)})`);
    assert.ok(Math.min(...ys) > -0.08, `${P.death.clip}: nothing through the floor (${Math.min(...ys).toFixed(2)})`);
    assert.ok(P.worldP[s.hips * 3 + 1] < 0.3 && P.worldP[s.head * 3 + 1] < 0.4, `${P.death.clip}: hips and head down`);
    const held = Array.from(P.worldP);
    stepPose(P, st, 1);
    assert.ok(held.every((v, i) => Math.abs(v - P.worldP[i]) < 1e-6), `${P.death.clip}: held on its last frame`);
  }
  // a hit from the front always falls back (the front headshot clip); the pack's forward-falling front death is unused
  assert.deepEqual([...seen].sort(), ['death.back', 'death.crouchHead', 'death.headBack', 'death.headFront', 'death.right'], [...seen].join(', '));
});

test('a shot at the dummy hits the capsule its point lies on; the head capsule only above the shoulders', () => {
  const d = createDummy({ x: 0, y: 0, z: -6, yaw: 0 });
  const from = { x: 0, y: 1.62, z: 0 };
  for (const y of [0.3, 0.9, 1.1, 1.62, 1.75]) {
    const t = { x: 0, y, z: -6 }, dir = { x: t.x - from.x, y: t.y - from.y, z: t.z - from.z }, l = Math.hypot(dir.x, dir.y, dir.z);
    const h = rayBody(d, from, { x: dir.x / l, y: dir.y / l, z: dir.z / l }, 20);
    assert.ok(h, `a round at ${y} m hits`);
    if (y > 1.55) assert.equal(h.zone, 'head', `${y} m: head`);
    if (y < 0.6) assert.equal(h.zone, 'limb', `${y} m: legs`);
    if (y > 1.0 && y < 1.4) assert.ok(['body', 'arm'].includes(h.zone), `${y} m: chest or the arms before it`);
  }
});

test('the hit boxes\' shapes are fresh (npm run export:body after a change to the pose code)', () => {
  const H = buildHitPoses(data);
  assert.deepEqual(H.radius, HIT.radius);
  let worst = 0;
  for (let i = 0; i < H.ends.length; i++) worst = Math.max(worst, Math.abs(H.ends[i] - HIT.ends[i]));
  assert.ok(worst <= 1, `src/body/hitPoses.js is ${worst} mm stale: run npm run export:body (or node tools/body/hitposes.mjs)`);
});

test('the guns\' sight heights and grips (GUN_FIT) match their models', async () => {
  const fs = await import('node:fs');
  const { buildGun } = await import('../../src/arms/gunModels.js');
  const warn = console.warn; console.warn = () => {};
  for (const [id, file] of [['c9', 'HiPoint'], ['draco', 'AK47']]) {
    const header = JSON.parse(fs.readFileSync(`assets/guns/${file}.json`, 'utf8')), b = fs.readFileSync(`assets/guns/${file}.bin`);
    const g = buildGun(id, { header, floats: new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)) });
    assert.ok(Math.abs(g.sightY - GUN_FIT[id].sightY) < 0.002, `${id}: sight ${g.sightY.toFixed(3)} vs ${GUN_FIT[id].sightY}`);
  }
  console.warn = warn;
});

test('standing still, the legs hold their yaw through a small turn of the look and step round a big one', () => {
  const P = createPose(data), st = { vx: 0, vz: 0, yaw: 0, pitch: 0, crouch: 0, gun: gunState('c9', 'HIP'), alive: true };
  for (let i = 0; i < 30; i++) stepPose(P, st, DT);
  st.yaw = 0.6;   // 34 deg: the spine takes it
  for (let i = 0; i < 30; i++) stepPose(P, st, DT);
  assert.ok(Math.abs(P.legsYaw) < 1e-6, `the legs stayed (${P.legsYaw.toFixed(2)})`);
  st.yaw = Math.PI / 2;   // 90 deg: the legs step round
  let turned = false;
  for (let i = 0; i < 60; i++) { stepPose(P, st, DT); turned ||= P.turning !== 0; }
  assert.ok(turned, 'the turn clip played');
  assert.ok(Math.abs(P.legsYaw - st.yaw) < 50 * Math.PI / 180 + 1e-3, `the legs came round (${P.legsYaw.toFixed(2)})`);
});

test('the reloads show on the off hand (the Draco\'s clip, the pistol\'s keyed one) and the door kick plays and ends', async () => {
  const { actPose } = await import('../../src/body/pose.js');
  for (const gun of ['c9', 'draco']) {
    const hand = u => {
      const P = createPose(data), st = { vx: 0, vz: 0, yaw: 0, pitch: 0, crouch: 0, gun: { ...gunState(gun, 'HIP'), reload: u < 0 ? null : { t: u * GUNS[gun].reload.time, time: GUNS[gun].reload.time } }, alive: true };
      for (let i = 0; i < 40; i++) stepPose(P, st, DT);
      const l = s.handL, r = s.handR;
      return { l: [P.worldP[l * 3], P.worldP[l * 3 + 1], P.worldP[l * 3 + 2]], gunToHand: Math.hypot(P.gun.p[0] - P.worldP[r * 3], P.gun.p[1] - P.worldP[r * 3 + 1], P.gun.p[2] - P.worldP[r * 3 + 2]) };
    };
    const rest = hand(-1);
    const away = Math.max(...[0.3, 0.45].map(u => { const h = hand(u); return Math.hypot(h.l[0] - rest.l[0], h.l[1] - rest.l[1], h.l[2] - rest.l[2]); }));
    assert.ok(away > 0.15, `${gun}: the off hand leaves the gun mid-reload (${away.toFixed(2)} m)`);
    assert.ok(hand(0.5).gunToHand < 0.2, `${gun}: the gun stays in the right hand`);
  }
  const P = createPose(data), st = { vx: 0, vz: 0, yaw: 0, pitch: 0, crouch: 0, gun: gunState('draco', 'HIP'), alive: true };
  for (let i = 0; i < 30; i++) stepPose(P, st, DT);
  const foot0 = P.worldP[s.footR * 3 + 1];
  actPose(P, 'kick.door');
  let high = 0;
  for (let t = 0; t < 2; t += DT) { stepPose(P, st, DT); high = Math.max(high, P.worldP[s.footR * 3 + 1], P.worldP[s.footL * 3 + 1]); }
  assert.ok(high > foot0 + 0.3, `a foot goes up (${high.toFixed(2)} m)`);
  assert.equal(P.act, null, 'and the kick ends');
});

test('the hit capsules follow the body through the door kick (state: act), and the kick\'s timing is the clip\'s', async () => {
  const { ACTS } = await import('../../src/body/acts.js');
  assert.ok(Math.abs(ACTS.kick.duration - data.clips['kick.door'].duration) < 0.01 && Math.abs(ACTS.kick.contact - data.clips['kick.door'].contact) < 0.01);
  for (const gun of ['c9', 'draco']) {
    const P = createPose(data), st = { vx: 0, vz: 0, yaw: 0, pitch: 0, crouch: 0, gun: gunState(gun, 'HIP'), alive: true, act: null };
    for (let i = 0; i < 30; i++) stepPose(P, st, DT);
    let worst = { p95: 0, max: 0 }, footUp = 0;
    for (let t = 0; t < ACTS.kick.duration; t += DT) {
      st.act = { name: 'kick', t };
      stepPose(P, st, DT);
      if (Math.round(t / DT) % 6) continue;
      const V = skinPositions(data, P.worldQ, P.worldP), E = bodyCapsuleEnds(st), d = new Float32Array(data.mesh.vertices);
      for (let v = 0; v < d.length; v++) {
        const p = [V[v * 3], V[v * 3 + 1], V[v * 3 + 2]];
        let m = Infinity;
        for (let c = 0; c < CAPSULES.length; c++) m = Math.min(m, segmentDistance(p, E.subarray(c * 6, c * 6 + 3), E.subarray(c * 6 + 3, c * 6 + 6)) - HIT.radius[c]);
        d[v] = m;
      }
      d.sort();
      worst = { p95: Math.max(worst.p95, d[Math.floor(d.length * 0.95)]), max: Math.max(worst.max, d[d.length - 1]) };
      // the kicking foot's capsule goes up with it
      const foot = Math.max(E[11 * 6 + 1], E[11 * 6 + 4], E[12 * 6 + 1], E[12 * 6 + 4]);
      footUp = Math.max(footUp, foot);
    }
    assert.ok(worst.p95 <= 0.05 && worst.max <= 0.15, `${gun}: the kick out of its capsules by ${worst.p95.toFixed(3)} (95%) / ${worst.max.toFixed(3)} m`);
    assert.ok(footUp > 0.6, `${gun}: a foot capsule rises with the kick (${footUp.toFixed(2)} m)`);
  }
});

test('a hit flinches the chest and head away from the shooter (the owner\'s hit clips), keeps the hands on the gun, and is over in 0.45 s', async () => {
  const { FLINCH } = await import('../../src/body/pose.js');
  const settle = () => {
    const P = createPose(data), st = { vx: 0, vz: 0, yaw: 0, pitch: 0, crouch: 0, gun: gunState('c9', 'HIP'), alive: true };
    for (let i = 0; i < 40; i++) stepPose(P, st, DT);
    return { P, st };
  };
  // the round's travel (body frame) -> which way the head should go
  for (const [part, dir, axis, sign] of [['chest', { x: 0, z: 1 }, 2, 1], ['chest', { x: 0, z: -1 }, 2, -1], ['chest', { x: 1, z: 0 }, 0, 1], ['chest', { x: -1, z: 0 }, 0, -1], ['head', { x: 0, z: 1 }, 2, 1]]) {
    const A = settle(), B = settle();
    const capsBefore = JSON.stringify(hitCapsules({ ...A.st, x: 0, y: 0, z: 0 }));
    kickPose(A.P, part, { ...dir, y: 0 }, 'c9');
    let most = 0, grip = 0, shown = 0;
    for (let t = 0; t < FLINCH.time + 0.05; t += DT) {
      stepPose(A.P, A.st, DT); stepPose(B.P, B.st, DT);
      const ea = drawnEye(A.P), eb = drawnEye(B.P);
      most = sign * Math.max(sign * most, sign * (ea[axis] - eb[axis]));
      shown = Math.max(shown, Math.hypot(ea[0] - eb[0], ea[1] - eb[1], ea[2] - eb[2]));
      const r = s.handR;
      const g = Q => Math.hypot(Q.gun.p[0] - Q.worldP[r * 3], Q.gun.p[1] - Q.worldP[r * 3 + 1], Q.gun.p[2] - Q.worldP[r * 3 + 2]);
      grip = Math.max(grip, Math.abs(g(A.P) - g(B.P)));
    }
    // the back take arches him (its push forward is in the hips, which the flinch leaves to the legs): it only has to show
    if (dir.z < 0) assert.ok(shown > 0.04, `from behind: a flinch shows (${shown.toFixed(3)} m)`);
    else assert.ok(sign * most > 0.04, `${part} hit travelling ${JSON.stringify(dir)}: the head goes with the round (${most.toFixed(3)} m)`);
    assert.equal(A.P.flinch, null, 'over');
    assert.ok(grip < 0.04, `the right hand stays on the gun (off by ${grip.toFixed(3)} m)`);
    assert.equal(JSON.stringify(hitCapsules({ ...A.st, x: 0, y: 0, z: 0 })), capsBefore, 'the capsules never see it');
  }
});
