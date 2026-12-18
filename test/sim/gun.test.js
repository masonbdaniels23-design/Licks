// The gun, headless, measured in simulation time: raise times, a shot pressed during a raise, fatigue, the free aim's trail,
// the recoil pattern, the active reload, counting shots, and the look layer settling onto the dot.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createLoadout, stepGun, fatigueMul, dirOf, spreadOffset } from '../../src/weapons/gun.js';
import { GUNS, STATE, LOOK } from '../../src/weapons/tuning.js';
import { createSim } from '../../src/core/sim.js';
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

  test(`${id}: a shot pressed while the sights come up fires at once, its spread the raise's share of the hip's`, () => {
    const L = loadout(id), p = player(), clock = { t: 0 };
    run(L, {}, p, 0.6, () => false, [], clock);
    assert.equal(L.state, STATE.HIP);
    const hip = L.hipSpread;
    // two steps into the raise, press: the round leaves this very step
    run(L, { ads: true }, p, 2 * DT, () => false, [], clock);
    const shots = stepGun(L, { ads: true, fire: true }, p, DT, clock.t, []);
    assert.equal(shots.length, 1, 'fired at once, mid-raise');
    assert.ok(L.raise && L.raise.to === STATE.SIGHTS, 'the raise goes on');
    const share = 3 * DT / g.raise.sights;
    assert.ok(Math.abs(shots[0].sights - share) < 1e-9, `fired ${(100 * share).toFixed(0)}% up`);
    assert.ok(Math.abs(shots[0].spread - hip * (1 - share)) < 0.02 * hip, `spread ${shots[0].spread} vs ${hip * (1 - share)}`);
  });

  test(`${id}: fatigue on SIGHTS only: steady ${g.fatigue.steady} s, then up to ${g.fatigue.most}x over 3 s, back twice as fast`, () => {
    assert.equal(g.fatigue.most, 5);   // (the owner 12-18)
    assert.equal(fatigueMul(g, g.fatigue.steady - 0.01), 1);
    assert.ok(Math.abs(fatigueMul(g, g.fatigue.steady + 1.5) - (1 + g.fatigue.most) / 2) < 1e-9);
    assert.equal(fatigueMul(g, g.fatigue.steady + 3), g.fatigue.most);
    assert.equal(fatigueMul(g, 99), g.fatigue.most);
    const L = loadout(id), p = player(), clock = { t: 0 };
    run(L, {}, p, 1, () => false, [], clock);
    run(L, { ads: true }, p, g.raise.sights + 0.001, () => false, [], clock);
    // measure the sway's reach over a second steady, then a second at full fatigue
    const reach = s => { let m = 0; run(L, { ads: true }, p, s, L => { m = Math.max(m, Math.hypot(L.sway.yaw, L.sway.pitch)); return false; }, [], clock); return m; };
    const early = reach(1.0);
    run(L, { ads: true }, p, g.fatigue.steady + 3, () => false, [], clock);
    assert.equal(fatigueMul(g, L.fatigue), g.fatigue.most);
    const tired = reach(1.0);
    assert.ok(tired > early * (g.fatigue.most - 1), `sway ${(early / RAD).toFixed(3)} -> ${(tired / RAD).toFixed(3)} deg`);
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
        for (const s of shots) out.push([s.dot.yaw, s.dot.pitch]);   // the dot as each left: the pattern (the hip's spread aside)
      }
      return out;
    };
    const a = string(), b = string();
    assert.equal(a.length, 6);
    assert.deepEqual(a, b);
    assert.ok(a[5][1] - a[0][1] > 1 * RAD, `climbs ${((a[5][1] - a[0][1]) / RAD).toFixed(2)} deg over six shots`);
    assert.ok(Math.abs(a[0][1]) < (g.sway.hip + 0.1) * RAD, 'the first shot goes where the gun points (no kick yet: only the hip\'s sway)');
  });

  test(`${id}: the active reload: inside the window it finishes at once, outside a fumble (+${g.reload.fumble} s, no rounds lost)`, () => {
    const empty = () => { const L = loadout(id); L.guns[id].mag = 1; return L; };
    const p = player();
    const reloadAt = share => {
      const L = empty(), ev = [], clock = { t: 0 };
      run(L, {}, p, 0.5, () => false, ev, clock);
      stepGun(L, { reload: true }, p, DT, clock.t, ev);
      let t = DT;
      if (share !== null) { const k = Math.round(share * g.reload.time / DT); for (let i = 1; i < k; i++) { stepGun(L, {}, p, DT, 0, ev); t += DT; } stepGun(L, { reload: true }, p, DT, 0, ev); t += DT; }
      t += run(L, {}, p, 10, L => !L.reload, ev);
      return { L, t, ev };
    };
    const plain = reloadAt(null);
    assert.ok(Math.abs(plain.t - g.reload.time) <= 2 * DT, `plain ${plain.t.toFixed(2)} s`);
    const mid = (g.reload.window[0] + g.reload.window[1]) / 2;
    const fast = reloadAt(mid);
    assert.ok(fast.t <= mid * g.reload.time + 2 * DT, `fast ${fast.t.toFixed(2)} s`);
    assert.ok(fast.ev.some(e => e.type === 'reload' && e.phase === 'fast'));
    for (const share of [0.3, g.reload.window[1] + 0.08]) {
      const f = reloadAt(share);
      assert.ok(Math.abs(f.t - (g.reload.time + g.reload.fumble)) <= 2 * DT, `fumble at ${share}: ${f.t.toFixed(2)} s`);
      assert.ok(f.ev.some(e => e.type === 'reload' && e.phase === 'fumble'));
      assert.equal(f.L.guns[id].mag + f.L.guns[id].spare, 1 + g.spare, 'no rounds lost');
    }
    assert.equal(fast.L.guns[id].mag, g.mag);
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
    // settled: under 1% of its buck (and a fraction of a degree) a tenth of a second past its settle time
    assert.ok(handlingOff(H) < Math.min(0.01 * worst, 0.3 * RAD), `settled to ${(handlingOff(H) / RAD).toFixed(3)} deg (from ${(worst / RAD).toFixed(1)}) in ${g.look.settle + 0.1} s`);
    // down the sights the round leaves along the true aim (look + aim offset), the dot's direction (no spread there)
    const L = loadout(id), p = player({ yaw: 0.3, pitch: -0.1 });
    run(L, { ads: true }, p, 1.5);
    const s = stepGun(L, { fire: true, ads: true }, p, DT, 1.5, [])[0];
    assert.equal(L.state, STATE.SIGHTS);
    const want = dirOf(0.3 + L.aim.yaw - (L.recoil.yaw), -0.1 + L.aim.pitch - L.recoil.pitch), got = dirOf(s.yaw, s.pitch);
    assert.ok(Math.hypot(want.x - got.x, want.y - got.y, want.z - got.z) < 1e-9);
  });
}

for (const id of ['c9', 'draco']) {
  test(`${id}: the hip's dot stays within ${GUNS[id].dot.hip} deg of the centre, walking and turning hard; the sights have no cap`, () => {
    const L = loadout(id), p = player({ speed: 2.4 }), clock = { t: 0 };
    let most = 0;
    for (let i = 0; i < 600; i++) {
      p.yaw += Math.sin(i * 0.05) * 0.2;
      stepGun(L, { fire: i % 20 === 0 }, p, DT, clock.t, []); clock.t += DT;
      most = Math.max(most, Math.hypot(L.aim.yaw, L.aim.pitch));
    }
    assert.ok(most <= GUNS[id].dot.hip * RAD + 1e-9, `${(most / RAD).toFixed(2)} deg`);
  });
}

test('the look layer: x LOOK.hip at the hip, x LOOK.sightsDamp down the sights', () => {
  const a = createHandling(), b = createHandling();
  kickHandling(a, 'c9', 0, 0); kickHandling(b, 'c9', 0, 1);
  let ma = 0, mb = 0;
  for (let t = 0; t < 0.15; t += DT) { stepHandling(a, DT); stepHandling(b, DT); ma = Math.max(ma, Math.abs(a.x.flip)); mb = Math.max(mb, Math.abs(b.x.flip)); }
  assert.ok(Math.abs(mb / ma - LOOK.sightsDamp / LOOK.hip) < 0.02, `${(mb / ma).toFixed(3)}`);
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

// the hip's spread: every round inside the circle the reticle draws, none on the sights, the same seed and count the same rounds
const angle = (a, b) => { const x = dirOf(a.yaw, a.pitch), y = dirOf(b.yaw, b.pitch); return Math.acos(Math.min(1, x.x * y.x + x.y * y.y + x.z * y.z)); };
for (const id of ['c9', 'draco']) {
  const g = GUNS[id];
  test(`${id}: every hip round lands inside the spread circle (still, walking, turning, blooming), most near the dot`, () => {
    let n = 0, inner = 0, widest = 0;
    for (const [speed, turn] of [[0, 0], [2.4, 0], [1.2, 0.08], [0, 0.2]]) {
      const L = loadout(id), p = player({ speed }), clock = { t: 0 };
      L.seed = 4242 + speed * 10;
      run(L, {}, p, 0.5, () => false, [], clock);
      for (let i = 0; i < 5000; i++) {
        p.yaw += turn * Math.sin(i * 0.1);
        L.guns[id].mag = 30;
        const shots = stepGun(L, { fire: g.auto ? true : i % 2 === 0 }, p, DT, clock.t, []); clock.t += DT;
        for (const s of shots) {
          const off = angle(s, s.dot);   // from where the dot was as it left
          assert.ok(Math.abs(off - s.off) < 1e-6, 'the offset it drew is the angle it flew');
          assert.ok(off <= s.spread + 1e-6, `${(off / RAD).toFixed(3)} deg off, the circle ${(s.spread / RAD).toFixed(3)}`);
          assert.ok(s.spread <= g.spread.most * RAD + 1e-9);
          widest = Math.max(widest, s.spread); n++;
          if (off < s.spread / 2) inner++;
        }
      }
    }
    assert.ok(n >= 2000, `${n} rounds`);
    // centre-weighted: a 2.5-sigma normal puts about 54% inside half the radius (a quarter of the area; even would be 25%)
    assert.ok(inner / n > 0.45, `${(100 * inner / n).toFixed(0)}% inside half the radius`);
    assert.ok(widest > (g.spread.base + 1) * RAD, `it opens out (${(widest / RAD).toFixed(2)} deg)`);
  });

  test(`${id}: no spread on the sights; the circle closes as they come up`, () => {
    const L = loadout(id), p = player({ speed: 1.4 }), clock = { t: 0 };
    run(L, {}, p, 0.5, () => false, [], clock);
    const hip = L.spread;
    assert.ok(hip > 0);
    // the raise's part is exact (no spring): the spread is the hip's x (1 - the raise's progress), in a line
    for (let i = 0; i < 6; i++) {
      stepGun(L, { ads: true }, p, DT, clock.t, []); clock.t += DT;
      if (L.state === STATE.SIGHTS) break;
      assert.ok(Math.abs(L.spread - L.hipSpread * (1 - L.sights)) < 1e-12, 'tied to the raise');
      assert.equal(L.open, 1 - L.sights);
      assert.ok(Math.abs(L.sights - Math.min(1, (i + 1) * DT / g.raise.sights)) < 1e-9, 'the raise in a line');
    }
    assert.ok(L.spread < hip, 'closing mid-raise');
    run(L, { ads: true }, p, g.raise.sights, () => false, [], clock);
    assert.equal(L.state, STATE.SIGHTS);
    assert.equal(L.spread, 0);
    for (let i = 0; i < 20; i++) { const s = stepGun(L, { ads: true, fire: true }, p, DT, clock.t, []); clock.t += DT; for (const x of s) assert.equal(x.off, 0); L.guns[id].mag = 30; }
  });
}

test('the same seed and count give the same rounds; another seed others', () => {
  const a = [], b = [], c = [];
  for (let k = 0; k < 200; k++) { a.push(spreadOffset(77, k, 0.05)); b.push(spreadOffset(77, k, 0.05)); c.push(spreadOffset(78, k, 0.05)); }
  assert.deepEqual(a, b);
  assert.notDeepEqual(a, c);
  for (const o of a) assert.ok(o.r <= 0.05 && o.r >= 0);
});

test('the spread eases quickly but smoothly: settled in about 0.15 s, no jump in a step; walking 1.5-2x standing', () => {
  for (const id of ['c9', 'draco']) {
    const L = loadout(id), p = player(), clock = { t: 0 };
    run(L, {}, p, 1, () => false, [], clock);
    const stand = L.spread;
    p.speed = 2.4;
    let t = 0, prev = L.spread, jump = 0;
    const target = Math.min(GUNS[id].spread.most, GUNS[id].spread.base + GUNS[id].spread.move * 2.4) * RAD;
    while (Math.abs(L.spread - target) > 0.02 * (target - stand)) { stepGun(L, {}, p, DT, clock.t, []); clock.t += DT; t += DT; jump = Math.max(jump, L.spread - prev); prev = L.spread; }
    assert.ok(t >= 0.08 && t <= 0.2, `${id}: settled in ${t.toFixed(2)} s`);
    assert.ok(jump < 0.4 * (target - stand), `${id}: at most ${(100 * jump / (target - stand)).toFixed(0)}% of the change in a step`);
    const ratio = target / stand;
    assert.ok(ratio >= 1.5 && ratio <= 2, `${id}: walking ${ratio.toFixed(2)}x standing`);
  }
});

test('sway by weight, 1.5x (12-18): the C9 0.3 deg down the sights, the Draco 0.6; the hip 1.125 / 1.5', () => {
  assert.equal(GUNS.c9.sway.sights, 0.3); assert.equal(GUNS.c9.sway.hip, 1.125);
  assert.equal(GUNS.draco.sway.sights, 0.6); assert.equal(GUNS.draco.sway.hip, 1.5);
});

test('the sandbox: infinite spares (the owner, 12-18): a reload never runs the spares out, a finite loadout still does', () => {
  const L = createLoadout(['c9', 'draco'], 'c9', { infinite: true });
  assert.equal(L.guns.c9.spare, Infinity);
  const sim = createSim({ colliders: {}, doors: { reset() {} } });
  const p = sim.addPlayer({ id: 'me' });
  assert.equal(p.gun.guns.c9.spare, Infinity, 'the sim gives the player infinite spares');
  sim.resetRound();
  assert.equal(sim.player('me').gun.guns.draco.spare, Infinity, 'still infinite after a round reset');
  assert.equal(createLoadout(['c9'], 'c9').guns.c9.spare, GUNS.c9.spare, 'finite by default');
});
