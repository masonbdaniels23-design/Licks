import { test } from 'node:test';
import assert from 'node:assert/strict';
import { footPace, stepVelocity, sprintAllowed } from '../../src/player/move.js';
import { FOOT } from '../../src/player/tuning.js';

const settle = (f, s, pace) => { const v = { x: 0, z: 0 }; for (let i = 0; i < 120; i++) stepVelocity(v, f, s, 0, pace, 1 / 60); return v; };

test('walk, back up, strafe and crouch at their paces', () => {
  assert.equal(footPace(false, 0), FOOT.walk);
  assert.equal(footPace(true, 0), FOOT.run);
  assert.equal(footPace(false, 1), FOOT.crouch.walk);
  const fwd = settle(1, 0, FOOT.walk);
  assert.ok(Math.abs(fwd.z + FOOT.walk) < 0.01 && Math.abs(fwd.x) < 1e-9, 'forward is -z at yaw 0');
  assert.ok(Math.abs(settle(-1, 0, FOOT.walk).z - FOOT.walk * FOOT.pace.back) < 0.01);
  assert.ok(Math.abs(settle(0, 1, FOOT.walk).x - FOOT.walk * FOOT.pace.strafe) < 0.01, 'strafe right is +x');
});

test('sprint only forward', () => {
  assert.ok(sprintAllowed(1, { sprint: true }));
  assert.ok(!sprintAllowed(0, { sprint: true }));
  assert.ok(!sprintAllowed(-1, { sprint: true }));
  assert.ok(!sprintAllowed(1, { sprint: true, firing: true }));
});
