// The pad's look and aim assist, headless (src/player/padLook.js, aimAssist.js; docs/LICKS_INPUT.md): the dead zone, the curve,
// the speeds at full tilt, turn acceleration (a 180), and the assist's rules: it slows near a seen enemy, follows a strafe a
// little, does nothing without the player's input, and never through a wall.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createPadLook, deadzone } from '../../src/player/padLook.js';
import { createAimAssist } from '../../src/player/aimAssist.js';
import { PAD_LOOK, AIM_ASSIST } from '../../src/player/tuning.js';
import { createSim } from '../../src/core/sim.js';
import { loadHouse1Node } from '../../src/world/house1Node.js';
import { eyeOf, anglesTo, partPoints } from '../../src/bots/senses.js';

const DT = 1 / 60, DEG = 180 / Math.PI;

test('the stick: a radial dead zone, the curve, the speeds at full tilt, turn acceleration', () => {
  assert.equal(deadzone(0.1, 0.05, PAD_LOOK.inner, PAD_LOOK.outer).m, 0, 'inside the dead zone: nothing');
  assert.equal(deadzone(0.97, 0, PAD_LOOK.inner, PAD_LOOK.outer).m, 1, 'past the outer edge: full');
  const L = createPadLook();
  const full = L.step(1, 0, 0, DT), half = createPadLook().step(PAD_LOOK.inner + 0.5 * (PAD_LOOK.outer - PAD_LOOK.inner), 0, 0, DT);
  const sights = createPadLook().step(1, 0, 1, DT), up = createPadLook().step(0, -1, 0, DT);
  console.log(`# full tilt: ${(-full.rateYaw * DEG).toFixed(0)} deg/s across, ${(up.ratePitch * DEG).toFixed(0)} up; sights ${(-sights.rateYaw * DEG).toFixed(0)}; half tilt ${(-half.rateYaw * DEG).toFixed(0)}`);
  assert.ok(Math.abs(-full.rateYaw * DEG - 200) < 1 && Math.abs(-half.rateYaw / -full.rateYaw - 0.25) < 0.01, 'full 200 deg/s, half a quarter (exponent 2)');
  assert.ok(Math.abs(sights.rateYaw / full.rateYaw - PAD_LOOK.sights) < 0.01, 'the sights slower');
  // a 180 held at full tilt: the turn acceleration takes it to 360 deg/s
  const T = createPadLook(); let yaw = 0, t = 0, top = 0;
  while (-yaw < Math.PI) { const r = T.step(1, 0, 0, DT); yaw += r.dyaw; t += DT; top = Math.max(top, -r.rateYaw); }
  console.log(`# a 180 at full tilt: ${t.toFixed(2)} s (top ${(top * DEG).toFixed(0)} deg/s)`);
  assert.ok(t < 0.85 && Math.abs(top * DEG - 360) < 2, 'a 180 under 0.85 s, at 360 deg/s');
  // a small aim never accelerates
  const S = createPadLook(); let accel = false; for (let i = 0; i < 60; i++) accel ||= S.step(0.6, 0, 0, DT).accel;
  assert.ok(!accel, 'no acceleration on a part tilt');
});

test('the aim assist: slows near a seen enemy, follows his strafe a little, nothing without input, never through a wall', () => {
  const world = loadHouse1Node();
  const sim = createSim(world);
  const me = sim.addPlayer({ id: 'me', x: 1.2, y: 0.5, z: -14.5 }), foe = sim.addPlayer({ id: 'foe', x: 1.2, y: 0.5, z: -21.5 });
  const assist = createAimAssist(sim, me, () => [foe]);
  const a = anglesTo(eyeOf(me), partPoints(foe).chest);
  me.yaw = a.yaw + 1 / DEG; me.pitch = a.pitch;   // 1 deg off his chest
  const r = assist({ yaw: 1, pitch: 0, steering: true }, DT);
  assert.ok(r.yaw < 1 && r.yaw > 1 - AIM_ASSIST.slow, `slowed near him (${r.yaw.toFixed(2)})`);
  assert.deepEqual(assist({ yaw: 0, pitch: 0, steering: false }, DT), { yaw: 0, pitch: 0, steering: false }, 'no input: nothing');
  me.yaw = a.yaw + 10 / DEG;
  assert.equal(assist({ yaw: 1, pitch: 0, steering: true }, DT).yaw, 1, 'outside the cone: nothing');
  // he strafes: the look drifts with him (a share of his drift), while steering
  me.yaw = a.yaw; assist({ yaw: 0.01, pitch: 0, steering: true }, DT);
  foe.x += 0.05;
  const f = assist({ yaw: 0.01, pitch: 0, steering: true }, DT), drift = (anglesTo(eyeOf(me), partPoints(foe).chest).yaw - a.yaw) / DT;
  assert.ok(Math.sign(f.yaw - 0.01) === Math.sign(drift) && Math.abs(f.yaw - 0.01) < Math.abs(drift), 'follows a little');
  // behind the front wall (you on the porch, he in the hall): nothing
  Object.assign(me, { x: 3.5, y: 0.02, z: -8.5 }); Object.assign(foe, { x: 3.5, y: 0.5, z: -12.5 });
  const w = anglesTo(eyeOf(me), partPoints(foe).chest); me.yaw = w.yaw; me.pitch = w.pitch;
  assert.equal(assist({ yaw: 1, pitch: 0, steering: true }, DT).yaw, 1, 'never through a wall');
});
