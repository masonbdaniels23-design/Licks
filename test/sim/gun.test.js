// The gun, headless, measured in simulation time: raise times, a shot pressed during a raise, fatigue, the free aim's trail,
// the recoil pattern, the active reload, counting shots, and the look layer settling onto the dot.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createLoadout, stepGun, fatigueMul, dirOf } from '../../src/weapons/gun.js';
import { GUNS, STATE } from '../../src/weapons/tuning.js';
import { createHandling, kickHandling, stepHandling, handlingOff } from '../../src/arms/handling.js';

const DT = 1 / 60;
const RAD = Math.PI / 180;
const player = (o = {}) => ({ id: 'p', yaw: 0, pitch: 0, running: false, speed: 0, ...o });
function loadout(gun) { const L = createLoadout(['c9', 'draco'], gun); L.low = 0; return L; }
// run steps until `until(L)` or `max` s; returns the sim time it took
function run(L, cmd, p, max, until = () => false, events = [], t0 = { t: 0 }) {
  let t = 0;
  while (t < max - 1e-9) {
    stepGun(L, { ...cmd }, p, DT, t0.t, events); t += DT; t0.t += DT;
    if (until(L)) break;
  }
  return t;
}

for (const id of ['c9', 'draco']) {
  const g = GUNS[id];
  test(`${id}: LOW to HIP in ${g.raise.hip} s, HIP to SIGHTS in ${g.raise.sights} s, down at once`, () => {
    const L = loadout(id), p = player();
    assert.equal(L.state, STATE.LOW);
    const up = run(L, {}, p, 2, L => L.state === STATE.HIP);
    assert.ok(Math.abs(up - g.raise.hip) <= DT + 1e-9, `hip in ${up.toFixed(3)} s`);
    const ads = run(L, { ads: true }, p, 2, L => L.state === STATE.SIGHTS);
    assert.ok(Math.abs(ads - g.raise.sights) <= DT + 1e-9, `sights in ${ads.toFixed(3)} s`);
    stepGun(L, { ads: false }, p, DT, 0, []);
    assert.equal(L.state, STATE.HIP, 'sights down in one step');
    stepGun(L, {}, player({ running: true }), DT, 0, []);
    assert.equal(L.state, STATE.LOW, 'a sprint lowers it in one step');
  });

  test(`${id}: a shot pressed during the raise fires the moment the gun is up`, () => {
    const L = loadout(id), p = player(), ev = [];
    let t = 0, firedAt = null;
    for (let i = 0; i < 60 && firedAt === null; i++) {
      const shots = stepGun(L, { fire: i === 0 }, p, DT, t, ev); t += DT;
      if (shots.length) firedAt = t;
    }
    assert.ok(firedAt !== null, 'it fired');
    assert.ok(Math.abs(firedAt - g.raise.hip) <= DT + 1e-9, `fired at ${firedAt.toFixed(3)} s (raise ${g.raise.hip})`);
  });

  test(`${id}: fatigue on SIGHTS only: steady ${g.fatigue.steady} s, then up to 4x over 3 s, back twice as fast`, () => {
    assert.equal(fatigueMul(g, g.fatigue.steady - 0.01), 1);
    assert.ok(Math.abs(fatigueMul(g, g.fatigue.steady + 1.5) - 2.5) < 1e-9);
    assert.equal(fatigueMul(g, g.fatigue.steady + 3), 4);
    assert.equal(fatigueMul(g, 99), 4);
    const L = loadout(id), p = player(), clock = { t: 0 };
    run(L, {}, p, 1, () => false, [], clock);
    run(L, { ads: true }, p, g.raise.sights + 0.001, () => false, [], clock);
    // measure the sway's reach over a second steady, then a second at full fatigue
    const reach = s => { let m = 0; run(L, { ads: true }, p, s, L => { m = Math.max(m, Math.hypot(L.sway.yaw, L.sway.pitch)); return false; }, [], clock); return m; };
    const early = reach(1.0);
    run(L, { ads: true }, p, g.fatigue.steady + 3, () => false, [], clock);
    assert.equal(fatigueMul(g, L.fatigue), 4);
    const tired = reach(1.0);
    assert.ok(tired > early * 3, `sway ${(early / RAD).toFixed(3)} -> ${(tired / RAD).toFixed(3)} deg`);
    // HIP: no fatigue builds; it recovers at twice the rate: full to steady in (build) / 2 s
    stepGun(L, { ads: false }, p, DT, clock.t, []);
    run(L, {}, p, g.fatigue.build / 2 - DT, () => false, [], clock);
    assert.ok(Math.abs(L.fatigue - g.fatigue.steady) < 0.02, `fatigue ${L.fatigue.toFixed(3)} after ${g.fatigue.build / 2} s down`);
    assert.ok(fatigueMul(g, L.fatigue) < 1.02);
  });

  test(`${id}: the aim trails a fast turn at most ${g.trail.most} deg and springs back in ${g.trail.back} s; the sights centre it`, () => {
    const L = loadout(id), p = player(), clock = { t: 0 };
    run(L, {}, p, 0.5, () => false, [], clock);
    // a fast turn: 180 deg in 0.25 s
    let most = 0;
    for (let i = 0; i < 15; i++) { p.yaw += Math.PI / 15; stepGun(L, {}, p, DT, clock.t, []); clock.t += DT; most = Math.max(most, Math.abs(L.trail.yaw)); }
    assert.ok(most <= g.trail.most * RAD + 1e-9 && most > g.trail.most * RAD * 0.9, `trail ${(most / RAD).toFixed(2)} deg`);
    run(L, {}, p, g.trail.back, () => false, [], clock);
    assert.ok(Math.abs(L.trail.yaw) < most * 0.06, `back to ${(Math.abs(L.trail.yaw) / RAD).toFixed(3)} deg in ${g.trail.back} s`);
    run(L, { ads: true }, p, 1, () => false, [], clock);
    for (let i = 0; i < 15; i++) { p.yaw += Math.PI / 15; stepGun(L, { ads: true }, p, DT, clock.t, []); clock.t += DT; }
    assert.equal(L.state, STATE.SIGHTS);
    assert.ok(Math.abs(L.trail.yaw) < 1e-9, 'no trail down the sights');
  });

  test(`${id}: the recoil pattern is fixed: two strings of shots climb the same way`, () => {
    const string = () => {
      const L = loadout(id), p = player(), clock = { t: 0 }, out = [];
      run(L, {}, p, 1, () => false, [], clock);
      for (let i = 0; i < 90 && out.length < 6; i++) {
        const shots = stepGun(L, { fire: g.auto ? true : i % 8 === 0 }, p, DT, clock.t, []); clock.t += DT;
        for (const s of shots) out.push([s.yaw, s.pitch]);
      }
      return out;
    };
    const a = string(), b = string();
    assert.equal(a.length, 6);
    assert.deepEqual(a, b);
    assert.ok(a[5][1] - a[0][1] > 1 * RAD, `climbs ${((a[5][1] - a[0][1]) / RAD).toFixed(2)} deg over six shots`);
    assert.ok(Math.abs(a[0][1]) < 0.5 * RAD, 'the first shot goes where the gun points');
  });

  test(`${id}: the active reload, hold and release: tap = plain, let go in the window = fast, early or late = fumble, held through = plain`, () => {
    const p = player();
    // R pressed, held `hold` s (null: held to the end), then let go; returns the reload's length and its events
    const reload = hold => {
      const L = loadout(id), ev = [];
      L.guns[id].mag = 1;
      run(L, {}, p, 0.5, () => false, ev);
      let t = 0, i = 0;
      while (true) {
        const held = hold === null || t < hold - 1e-9;
        stepGun(L, { reload: i === 0, reloadHeld: held }, p, DT, 0, ev); t += DT; i++;
        if (!L.reload) break;
        if (t > 10) throw new Error('never finished');
      }
      return { L, t, ev, phases: ev.filter(e => e.type === 'reload').map(e => e.phase) };
    };
    const T = g.reload.time, W = g.reload.window, F = g.reload.fumble;
    const near = (a, b) => Math.abs(a - b) <= 2 * DT;
    const tap = reload(g.reload.tap - 0.05);
    assert.ok(near(tap.t, T), `a tap: plain, ${tap.t.toFixed(2)} s`); assert.deepEqual(tap.phases, ['start', 'done']);
    const instant = reload(0);
    assert.ok(near(instant.t, T), `a tap shorter than a step: plain, ${instant.t.toFixed(2)} s`); assert.deepEqual(instant.phases, ['start', 'done']);
    const mid = (W[0] + W[1]) / 2 * T, fast = reload(mid);
    assert.ok(near(fast.t, mid), `let go in the window: done at ${fast.t.toFixed(2)} s`); assert.deepEqual(fast.phases, ['start', 'fast', 'done']);
    assert.equal(fast.L.guns[id].mag, g.mag);
    for (const [name, at] of [['early', (W[0] - 0.15) * T], ['late', (W[1] + 0.1) * T]]) {
      const f = reload(at);
      assert.ok(near(f.t, T + F), `let go ${name} (${at.toFixed(2)} s): fumbled, ${f.t.toFixed(2)} s`);
      assert.deepEqual(f.phases, ['start', 'fumble', 'done']);
      assert.equal(f.L.guns[id].mag + f.L.guns[id].spare, 1 + g.spare, 'no rounds lost');
    }
    const through = reload(null);
    assert.ok(near(through.t, T), `held through: plain, ${through.t.toFixed(2)} s`); assert.deepEqual(through.phases, ['start', 'done']);
  });

  test(`${id}: counting shots: magazine + spares, no refills; empty locks back and clicks dry`, () => {
    const L = loadout(id), p = player(), ev = [], clock = { t: 0 };
    run(L, {}, p, 0.5, () => false, ev, clock);
    let fired = 0;
    const total = g.mag + g.spare;
    for (let i = 0; i < 4000 && fired < total + 5; i++) {
      const A = L.guns[id];
      const cmd = { fire: i % 10 === 0, reload: A.mag === 0 && A.spare > 0 && !L.reload };
      fired += stepGun(L, cmd, p, DT, clock.t, ev).length; clock.t += DT;
      if (A.mag === 0 && A.spare === 0 && !L.reload) break;
    }
    assert.equal(fired, total, `fired ${fired} of ${total}`);
    assert.equal(L.guns[id].locked, true, 'locked back when empty');
    stepGun(L, { fire: false }, p, DT, 0, ev);
    stepGun(L, { fire: true }, p, DT, 0, ev);
    assert.ok(ev.some(e => e.type === 'dry'), 'a dry click');
  });

  test(`${id}: the look layer settles onto the dot between paced shots (and the round goes where the dot is)`, () => {
    const H = createHandling();
    kickHandling(H, id, 0, 0);
    let worst = 0;
    for (let t = 0; t < 0.08; t += DT) { stepHandling(H, DT); worst = Math.max(worst, handlingOff(H)); }
    assert.ok(worst > 5 * RAD, `it bucks hard (${(worst / RAD).toFixed(1)} deg)`);
    for (let t = 0.08; t < g.look.settle + 0.1; t += DT) stepHandling(H, DT);
    assert.ok(handlingOff(H) < 0.15 * RAD, `settled to ${(handlingOff(H) / RAD).toFixed(3)} deg in ${g.look.settle + 0.1} s`);
    // the round leaves along the true aim (look + aim offset), the dot's direction
    const L = loadout(id), p = player({ yaw: 0.3, pitch: -0.1 });
    run(L, {}, p, 0.5);
    const s = stepGun(L, { fire: true }, p, DT, 0.5, [])[0];
    const want = dirOf(0.3 + L.aim.yaw - (L.recoil.yaw), -0.1 + L.aim.pitch - L.recoil.pitch), got = dirOf(s.yaw, s.pitch);
    assert.ok(Math.hypot(want.x - got.x, want.y - got.y, want.z - got.z) < 1e-9);
  });
}

test('the sights damp the look layer to 0.4', () => {
  const a = createHandling(), b = createHandling();
  kickHandling(a, 'c9', 0, 0); kickHandling(b, 'c9', 0, 1);
  let ma = 0, mb = 0;
  for (let t = 0; t < 0.15; t += DT) { stepHandling(a, DT); stepHandling(b, DT); ma = Math.max(ma, Math.abs(a.x.flip)); mb = Math.max(mb, Math.abs(b.x.flip)); }
  assert.ok(Math.abs(mb / ma - 0.4) < 0.02, `${(mb / ma).toFixed(3)}`);
});

test('a swap brings the other gun out LOW; it rises at its own time', () => {
  const L = loadout('c9'), p = player(), ev = [];
  run(L, {}, p, 0.5);
  stepGun(L, { slot: 2 }, p, DT, 0, ev);
  assert.equal(L.current, 'draco');
  assert.equal(L.state, STATE.LOW);
  assert.ok(ev.some(e => e.type === 'swap'));
  const t = run(L, {}, p, 3, L => L.state === STATE.HIP);
  assert.ok(t > GUNS.draco.raise.hip, `up in ${t.toFixed(2)} s`);
});
