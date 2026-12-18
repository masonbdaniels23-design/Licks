// The hip's bracket reticle: its drawn radius is the spread's angle on screen at the camera's FOV (checked against three's own
// projection at two FOVs), the arcs are pieces of that circle left and right, and at full raise they close into the dot.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { spreadPx, arcs, RETICLE, arcPoints, ease } from '../../src/ui/reticle.js';
import { createLoadout, stepGun, fitSpread, spreadDir } from '../../src/weapons/gun.js';
import { GUNS } from '../../src/weapons/tuning.js';

test('the arcs\' radius is the spread angle projected at the FOV (68 deg hip, 59 deg Draco sights)', () => {
  const H = 480;
  for (const fov of [68, 59]) {
    const cam = new THREE.PerspectiveCamera(fov, 16 / 9, 0.05, 200);
    cam.updateMatrixWorld();
    for (const deg of [1, 3, 8]) {
      const R = deg * Math.PI / 180;
      const p = new THREE.Vector3(0, Math.sin(R), -Math.cos(R)).multiplyScalar(30).project(cam);
      const px = p.y * H / 2;
      assert.ok(Math.abs(spreadPx(R, fov, H) - px) < 0.01, `fov ${fov}, ${deg} deg: ${spreadPx(R, fov, H).toFixed(2)} vs ${px.toFixed(2)} px`);
    }
  }
});

test('two arcs of the one circle, left and right of the dot', () => {
  const [r, l] = arcs();
  const span = a => a[1] - a[0];
  assert.ok(Math.abs(span(r) - RETICLE.arc * Math.PI / 180) < 1e-9 && Math.abs(span(l) - span(r)) < 1e-9);
  assert.ok(Math.abs((r[0] + r[1]) / 2) < 1e-9 && Math.abs((l[0] + l[1]) / 2 - Math.PI) < 1e-9);
});

test('at full raise the arcs reach the dot (radius 0); leaving the sights opens them back out', () => {
  for (const id of ['c9', 'draco']) {
    const L = createLoadout(['c9', 'draco'], id); L.low = 0;
    const p = { id: 'p', yaw: 0, pitch: 0, running: false, speed: 1 };
    let t = 0; const run = (cmd, s) => { for (let i = 0; i < Math.round(s * 60); i++) { stepGun(L, cmd, p, 1 / 60, t, []); t += 1 / 60; } };
    run({}, 0.6);
    const open = spreadPx(L.spread, 68, 480);
    run({ ads: true }, GUNS[id].raise.sights + 0.05);
    assert.equal(spreadPx(L.spread, 68, 480), 0, `${id}: closed on the sights`);
    run({}, 0.3);   // (the spread eases out over about 0.15 s)
    assert.ok(Math.abs(spreadPx(L.spread, 68, 480) - open) < 1, `${id}: open again`);
  }
});

// project(R, a) for a camera looking down -z (the look at yaw 0, pitch 0) and the dot `aim` off it, as main.js draws the arcs
const projector = (cam, aim, W, H) => (R, a) => {
  const d = spreadDir(aim.yaw, aim.pitch, { r: R, a }), q = new THREE.Vector3(-Math.sin(d.yaw) * Math.cos(d.pitch), Math.sin(d.pitch), -Math.cos(d.yaw) * Math.cos(d.pitch)).multiplyScalar(30).project(cam);
  return { x: (q.x + 1) / 2 * W, y: (1 - q.y) / 2 * H };
};

test('the drawn arcs go through where a round at the spread\'s edge lands; centred, their radius is spreadPx', () => {
  const cam = new THREE.PerspectiveCamera(68, 16 / 9, 0.05, 200); cam.updateMatrixWorld();
  const R = 5 * Math.PI / 180, [right] = arcPoints(R, projector(cam, { yaw: 0, pitch: 0 }, 853, 480));
  const mid = right[right.length >> 1];
  assert.ok(Math.abs(mid.x - 853 / 2 - spreadPx(R, 68, 480)) < 0.05, `${(mid.x - 426.5).toFixed(2)} vs ${spreadPx(R, 68, 480).toFixed(2)} px`);
});

test('honest at the caps: the sim holds the spread so its drawn arcs stay on screen, so no round can land past them', () => {
  const D = Math.PI / 180;
  for (const id of ['c9', 'draco']) {
    const g = GUNS[id], R0 = g.spread.most * D, cap = g.dot.hip * D;
    for (const [fov, aspect] of [[68, 16 / 9], [68, 4 / 3], [60, 4 / 3], [60, 16 / 9]]) {   // (60: the hip FOV less the most punch)
      const H = 480, W = Math.round(H * aspect), cam = new THREE.PerspectiveCamera(fov, aspect, 0.05, 200);
      cam.updateMatrixWorld();
      for (let k = 0; k < 64; k++) {
        const a = k / 64 * Math.PI * 2, m = (k % 4 + 1) / 4, aim = { yaw: Math.cos(a) * cap * m, pitch: Math.sin(a) * cap * m };
        const R = fitSpread(R0, aim);
        for (const pts of arcPoints(R, projector(cam, aim, W, H))) for (const q of pts) {
          assert.ok(q.x >= 0 && q.x <= W && q.y >= 0 && q.y <= H, `${id} fov ${fov} ${aspect.toFixed(2)}: dot (${(aim.yaw / D).toFixed(1)}, ${(aim.pitch / D).toFixed(1)}) deg, spread ${(R / D).toFixed(1)}: an arc point at (${q.x.toFixed(0)}, ${q.y.toFixed(0)})`);
        }
      }
      assert.equal(fitSpread(R0, { yaw: 0, pitch: 0 }), R0, 'in the middle the spread is as it is');
    }
  }
});

test('the drawn radius widens at once and closes smoothly, never below the real spread', () => {
  const s = { x: 0, v: 0 };
  assert.equal(ease(s, 40, RETICLE.close, 1 / 60, true), 40, 'wider at once');
  let last = 40, worst = 0;
  for (let i = 0; i < 60; i++) {
    const to = 10, x = ease(s, to, RETICLE.close, 1 / 60, true);
    assert.ok(x >= to - 1e-9, 'never below the real spread');
    assert.ok(x <= last + 1e-9, 'closing, never bouncing back out');
    worst = Math.max(worst, last - x); last = x;
  }
  assert.ok(worst < 8, `no jump: at most ${worst.toFixed(1)} px a frame`);
  assert.ok(Math.abs(last - 10) < 0.5, 'closed in a second');
  const f = { x: 1, v: 0 };
  let prev = 1;
  for (let i = 0; i < 30; i++) { const v = ease(f, 0, RETICLE.fade, 1 / 60); assert.ok(v <= prev + 1e-9 && v >= -1e-9); prev = v; }
});
