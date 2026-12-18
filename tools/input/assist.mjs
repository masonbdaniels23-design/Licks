// The pad's aim against the mouse's (the controller pass: "the pad with the assist should land close to the mouse at 5-10 m,
// never better"). No hands here, so two models of a player, the same in all but the device:
//   the RANGE: a target strafing 2.4 m/s across 4 m at 5 / 7.5 / 10 m, the look starting 15-30 deg off; the hand reacts in 0.22 s,
//     then steers toward it (gain 7/s, 70% of his drift fed forward). The MOUSE turns the look as the hand asks (a hand's
//     tremor: 6% of the speed + 1 deg/s); the PAD's thumb asks through the stick instead: the real pad look
//     (src/player/padLook.js: dead zone, curve, speeds) with and without the real assist (src/player/aimAssist.js); the thumb
//     lags its intent 0.08 s and wobbles 0.04 + 12% of its tilt. Measured: the time to the first moment on his chest, and the share of 3 s on it.
//   the DUELS: bot v bot (test/sim/duelKit.js), bot a's aim taken through the pad look (+/- assist) from what it wants: the same
//     brain, a thumb on a stick.
//   node tools/input/assist.mjs [trials 200] [duel rounds 40]
import { createPadLook } from '../../src/player/padLook.js';
import { createAimAssist } from '../../src/player/aimAssist.js';
import { PAD_LOOK, AIM_ASSIST } from '../../src/player/tuning.js';
import { createSim } from '../../src/core/sim.js';
import { createBot, createBotRunner, thinkBot } from '../../src/bots/bot.js';
import { createDuel } from '../../src/core/duel.js';
import { world, nav, posts, graph, floorOf } from '../../test/sim/duelKit.js';
import { eyeOf, anglesTo, wrap, partPoints } from '../../src/bots/senses.js';

const DT = 1 / 60, DEG = Math.PI / 180;
if (process.env.AA_SLOW) AIM_ASSIST.slow = Number(process.env.AA_SLOW);   // (a sweep's override)
if (process.env.AA_FRIC) AIM_ASSIST.friction = Number(process.env.AA_FRIC);
const TRIALS = Number(process.argv[2] || 200), ROUNDS = Number(process.argv[3] || 40);
let seed = 12345; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const gauss = () => { let u = 0; for (let i = 0; i < 6; i++) u += rnd(); return u - 3; };

// the stick a thumb pushes for a wanted rate (rad/s), the curve undone: x along yaw, y along pitch
function stickFor(wYaw, wPitch, P = PAD_LOOK, wobble = 0.03) {
  const sx = -Math.sign(wYaw) * Math.sqrt(Math.min(1, Math.abs(wYaw) / P.yaw)), sy = -Math.sign(wPitch) * Math.sqrt(Math.min(1, Math.abs(wPitch) / P.pitch));
  const M = Math.min(1, Math.hypot(sx, sy));
  if (M < 1e-4) return { rx: gauss() * wobble * 0.3, ry: gauss() * wobble * 0.3 };
  const raw = P.inner + M * (P.outer - P.inner), k = raw / Math.hypot(sx, sy);
  return { rx: sx * k + gauss() * wobble, ry: sy * k + gauss() * wobble };
}

// ---- the range ----
function rangeTrial(device, dist, assistOn) {
  const sim = createSim(world);
  const me = sim.addPlayer({ id: 'me', x: 1.2, y: 0.5, z: -14.5 });
  const foe = sim.addPlayer({ id: 'foe', x: 1.2, y: 0.5, z: -14.5 - dist });
  // (the hall runs along -z from here: clear at 5-10 m; the target strafes across x)
  const eye = () => eyeOf(me);
  const start = anglesTo(eye(), partPoints(foe).chest);
  const off = (15 + rnd() * 15) * DEG * (rnd() < 0.5 ? -1 : 1);
  me.yaw = start.yaw + off; me.pitch = start.pitch + gauss() * 2 * DEG;
  const look = createPadLook();
  const assist = assistOn ? createAimAssist(sim, me, () => [foe]) : null;
  let t = 0, first = null, on = 0, prev = null, dir = rnd() < 0.5 ? 1 : -1;
  const x0 = foe.x;
  const react = 0.22, thumb = { x: 0, y: 0 };
  while (t < 3) {
    // the target strafes
    foe.x += dir * 2.4 * DT; if (Math.abs(foe.x - x0) > 2) dir = -dir;
    const c = partPoints(foe).chest, a = anglesTo(eye(), c);
    const drift = prev ? { yaw: wrap(a.yaw - prev.yaw) / DT, pitch: (a.pitch - prev.pitch) / DT } : { yaw: 0, pitch: 0 };
    prev = a;
    const err = { yaw: wrap(a.yaw - me.yaw), pitch: a.pitch - me.pitch };
    // on him: the dot inside his chest's half width (0.2 m)
    const onNow = Math.hypot(err.yaw, err.pitch) < Math.atan2(0.2, a.dist);
    if (onNow) { on += DT; if (first == null) first = t; }
    if (t >= react) {
      const want = { yaw: 7 * err.yaw + 0.7 * drift.yaw, pitch: 7 * err.pitch + 0.7 * drift.pitch };
      if (device === 'mouse') {
        me.yaw += (want.yaw * (1 + 0.06 * gauss()) + gauss() * 1 * DEG) * DT;
        me.pitch += (want.pitch * (1 + 0.06 * gauss()) + gauss() * 1 * DEG) * DT;
      } else {
        // the thumb: its tilt follows what it means with a lag (0.08 s), and wobbles more the further it's pushed
        const w = stickFor(want.yaw, want.pitch, PAD_LOOK, 0);
        const k = Math.min(1, DT / 0.08);
        thumb.x += (w.rx - thumb.x) * k; thumb.y += (w.ry - thumb.y) * k;
        const s = { rx: thumb.x + gauss() * (0.04 + 0.12 * Math.abs(thumb.x)), ry: thumb.y + gauss() * (0.04 + 0.12 * Math.abs(thumb.y)) };
        const r = look.step(s.rx, s.ry, 0, DT, { hip: 1, sights: 1 }, assist ? (rt, h) => assist(rt, h) : null);
        me.yaw += r.dyaw; me.pitch += r.dpitch;
      }
    }
    t += DT;
  }
  return { first: first ?? 3, on: on / 3 };
}
const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
console.log(`the range (${TRIALS} trials each; the target strafing 2.4 m/s; AIM_ASSIST slow ${AIM_ASSIST.slow}, friction ${AIM_ASSIST.friction}, cone ${AIM_ASSIST.cone} deg)`);
console.log('  dist   device          first on him   time on him');
const range = {};
for (const dist of [5, 7.5, 10]) {
  for (const [name, device, a] of [['mouse', 'mouse', false], ['pad', 'pad', false], ['pad + assist', 'pad', true]]) {
    seed = 999 + dist * 10;   // (the same targets for each device)
    const R = Array.from({ length: TRIALS }, () => rangeTrial(device, dist, a));
    range[`${dist} ${name}`] = { first: mean(R.map(r => r.first)), on: mean(R.map(r => r.on)) };
    console.log(`  ${String(dist).padEnd(5)}  ${name.padEnd(14)}  ${mean(R.map(r => r.first)).toFixed(2)} s         ${(100 * mean(R.map(r => r.on))).toFixed(0)}%`);
  }
}

// ---- the duels ----
function padHand(bot, sim, assistOn) {
  const look = createPadLook();
  const me = sim.player(bot.id), foe = () => sim.players.filter(q => q.id !== bot.id);
  const assist = assistOn ? createAimAssist(sim, me, foe) : null;
  let view = null;
  bot.think = (b, s, dt, events) => {
    thinkBot(b, s, dt, events);
    if (!view || !me.alive) view = { yaw: me.yaw, pitch: me.pitch };
    const want = { yaw: wrap(b.cmd.yaw - view.yaw) * 7, pitch: (b.cmd.pitch - view.pitch) * 7 };
    const st = stickFor(want.yaw, want.pitch);
    const r = look.step(st.rx, st.ry, b.cmd.ads ? 1 : 0, dt, { hip: 1, sights: 1 }, assist ? (rt, h) => assist(rt, h) : null);
    view.yaw += r.dyaw; view.pitch = Math.max(-1.4, Math.min(1.4, view.pitch + r.dpitch));
    b.cmd.yaw = view.yaw; b.cmd.pitch = view.pitch;
  };
}
function duel(kind, rounds) {
  let a = 0, b = 0, hitsA = 0, shotsA = 0;
  for (let k = 0; seed = 4242 + k, a + b < rounds; k++) {
    const sim = createSim(world);
    ['a', 'b'].forEach(id => sim.addPlayer({ id, team: id, infiniteSpare: false }));
    const bots = ['a', 'b'].map((id, i) => createBot({ id, level: 'regular', seed: 900 + k * 7 + i, nav, posts, graph }));
    if (kind !== 'bot') padHand(bots[0], sim, kind === 'pad + assist');
    const run = createBotRunner(sim, bots), D = createDuel(sim, ['a', 'b'], { seed: 900 + k, floorOf });
    D.start();
    while (D.rounds.length < 10 && sim.time < 2000) {
      run.step(DT); D.step(DT);
      for (const e of sim.events) if (e.type === 'shot' && e.by === 'a') { shotsA++; if (e.hits.length) hitsA++; }
      sim.events.length = 0;
    }
    for (const r of D.rounds) { if (r.winner === 'a') a++; else if (r.winner === 'b') b++; }
  }
  return { a, b, rate: a / (a + b), hit: hitsA / Math.max(1, shotsA) };
}
console.log(`\nthe duels (regular v regular, ${ROUNDS} decided rounds each; bot a's aim through the device)`);
const duels = {};
for (const kind of ['bot', 'pad', 'pad + assist']) {
  const r = duel(kind, ROUNDS); duels[kind] = r;
  console.log(`  a as ${kind.padEnd(13)} wins ${r.a}-${r.b} (${(100 * r.rate).toFixed(0)}%), its rounds hit ${(100 * r.hit).toFixed(0)}%`);
}
export { range, duels };
