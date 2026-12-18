// What a frame draws of a player, between the last two simulation steps: the dot and the brackets move smoothly at 144 Hz
// (tools/reticle/smooth.mjs measures it, here held under limits), and the in-between is a plain blend of the two steps.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { presentPlayer, snapshot } from '../../src/core/present.js';
import { run } from '../../tools/reticle/smooth.mjs';

test('a frame between two steps is the blend of them; the look is the input\'s own', () => {
  const p = { x: 0, y: 0, z: 0, crouch: 0, speed: 0, yaw: 0, pitch: 0, gun: { aim: { yaw: 0, pitch: 0 }, spread: 0.02, sights: 0, hip: 1 } };
  snapshot(p);
  Object.assign(p, { x: 1, z: -2 }); p.gun.aim.yaw = 0.01; p.gun.spread = 0.04; p.gun.sights = 0.5;
  const v = presentPlayer(p, 0.25, { yaw: 0.3, pitch: -0.1 });
  assert.equal(v.x, 0.25); assert.equal(v.z, -0.5);
  assert.ok(Math.abs(v.aim.yaw - 0.0025) < 1e-12 && Math.abs(v.spread - 0.025) < 1e-12 && v.sights === 0.125);
  assert.equal(v.yaw, 0.3); assert.equal(v.pitch, -0.1);
});

test('smooth at 144 Hz (1080p): the dot never stutters more than a pixel or two standing, walking, raising, sprinting', () => {
  for (const [name, most] of [['standing', 0.2], ['walking', 1.5], ['sights and back', 1.5], ['sprint and back', 2.5]]) {
    const r = run(name, 144, 'interpolated');
    assert.ok(r.stut <= most, `${name}: the dot's worst stutter ${r.stut.toFixed(2)} px (at most ${most})`);
    assert.ok(r.rstut <= 3.5, `${name}: the brackets' worst stutter ${r.rstut.toFixed(2)} px`);
  }
});
