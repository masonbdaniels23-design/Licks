// The hip's bracket reticle: its drawn radius is the spread's angle on screen at the camera's FOV (checked against three's own
// projection at two FOVs), the arcs are pieces of that circle left and right, and at full raise they close into the dot.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { spreadPx, arcs, RETICLE, fitRadius } from '../../src/ui/reticle.js';
import { createLoadout, stepGun } from '../../src/weapons/gun.js';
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
    run({}, 0.1);
    assert.ok(Math.abs(spreadPx(L.spread, 68, 480) - open) < 1, `${id}: open again`);
  }
});

test('the arcs stay on screen at the caps: drawn at the edge, the spread itself untouched', () => {
  const W = 853, H = 480, fov = 68;
  for (const id of ['c9', 'draco']) {
    const g = GUNS[id], r = spreadPx(g.spread.most * Math.PI / 180, fov, H), off = spreadPx(g.dot.hip * Math.PI / 180, fov, H);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [0.7, 0.7]]) {
      const cx = W / 2 + dx * off, cy = H / 2 - dy * off, R = fitRadius(r, cx, cy, W, H);
      const half = RETICLE.arc * Math.PI / 360;
      assert.ok(cx - R >= 0 && cx + R <= W, `${id} across`);
      assert.ok(cy - R * Math.sin(half) >= 0 && cy + R * Math.sin(half) <= H, `${id} up and down`);
      assert.ok(R <= r && R > 0);
    }
  }
  assert.equal(fitRadius(40, 426, 240, W, H), 40, 'in the middle: as is');
});
