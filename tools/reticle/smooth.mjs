// npm run reticle:smooth: how smoothly the dot and the hip's brackets move, frame by frame, at 1080p. The real simulation and
// fixed-step loop on House 1's sidewalk, frames at a 144 Hz and a 45 Hz display, the mouse turning continuously between frames;
// each frame the dot's screen place and the drawn brackets' radius as main.js computes them, either `stepped` (the newest
// simulation step: how it was) or `interpolated` (src/core/present.js: between the last two steps, the look the input's own).
// Prints, per scenario, the worst frame-to-frame move and the worst stutter (a frame's move against its neighbours': a step or
// shimmer the motion doesn't explain), in px.
import { loadHouse1Node } from '../../src/world/house1Node.js';
import { createSim } from '../../src/core/sim.js';
import { createLoop } from '../../src/core/loop.js';
import { presentPlayer } from '../../src/core/present.js';
import { spreadPx, ease, RETICLE } from '../../src/ui/reticle.js';
import { dirOf } from '../../src/weapons/gun.js';

const W = 1920, H = 1080, FOV = 68, T = Math.tan(FOV * Math.PI / 360), ASPECT = W / H;
const world = loadHouse1Node();

// the dot on the screen (px): the direction (yaw + aim) seen from a camera along (cy, cp)
function dotPx(cy, cp, yaw, pitch) {
  const d = dirOf(yaw, pitch);
  const c = Math.cos(-cy), s = Math.sin(-cy);
  const x1 = d.x * c + d.z * s, z1 = -d.x * s + d.z * c;   // undo the camera's yaw
  const cp2 = Math.cos(-cp), sp2 = Math.sin(-cp);
  const y2 = d.y * cp2 - z1 * sp2, z2 = d.y * sp2 + z1 * cp2;   // undo its pitch
  return { x: (x1 / -z2 / (ASPECT * T) + 1) / 2 * W, y: (1 - y2 / -z2 / T) / 2 * H };
}

// scenario: per time t, the mouse's look and the keys (f forward, s strafe, sprint, fire, ads)
const SCENARIOS = {
  standing: () => ({}),
  walking: () => ({ f: 1 }),
  'walk into a wall': () => ({ s: -1 }),   // (strafing toward the street: the lot's edge stops you)
  'quick turn': t => ({ dyaw: t > 0.3 && t < 0.55 ? 7 : 0 }),
  '5-shot burst': t => ({ fire: t > 0.3 && Math.floor((t - 0.3) / 0.13) < 5 && ((t - 0.3) % 0.13) < 0.03 }),
  'sights and back': t => ({ ads: t > 0.3 && t < 1.3 }),
  'sprint and back': t => ({ f: t > 0.3 && t < 1.6 ? 1 : 0, sprint: t > 0.3 && t < 1.2 }),
};

export function run(name, fps, mode) {
  const sim = createSim(world), drive = SCENARIOS[name];
  const p = sim.addPlayer({ id: 'me', x: 9, y: 0, z: -1.5, yaw: Math.PI / 2 });   // on the front sidewalk, facing along it (-x: open for 10 m)
  p.gun.low = 0;
  const loop = createLoop({ hz: 60, step: dt => sim.step(dt) });
  const look = { yaw: p.yaw, pitch: 0 };
  const cmd = { f: 0, s: 0, yaw: look.yaw, pitch: 0, sprint: false, crouch: false, use: false, kick: false, fire: false, ads: false, reload: false, slot: 0 };
  const r = { x: 0, v: 0 };
  const frames = [];
  const dt = 1 / fps;
  for (let i = 0, t = 0; t < 2.2; i++) {
    const fdt = fps < 60 && i % 3 === 2 ? dt * 1.3 : fps < 60 ? dt * 0.85 : dt;   // an uneven slow display
    t += fdt;
    const k = drive(t);
    look.yaw += (k.dyaw || 0) * fdt;
    Object.assign(cmd, { f: k.f || 0, s: k.s || 0, sprint: !!k.sprint, fire: !!k.fire, ads: !!k.ads, yaw: look.yaw, pitch: look.pitch });
    sim.command('me', cmd);
    loop.advance(fdt);
    const v = mode === 'interpolated' ? presentPlayer(p, loop.alpha, look) : { yaw: p.yaw, pitch: p.pitch, aim: p.gun.aim, spread: p.gun.spread };
    const d = dotPx(v.yaw, v.pitch, v.yaw + v.aim.yaw, v.pitch + v.aim.pitch);
    const R = ease(r, spreadPx(v.spread, FOV, H), RETICLE.close, fdt, true);
    if (t > 0.2) frames.push({ x: d.x, y: d.y, r: R, dt: fdt });
  }
  // worst move, and the worst stutter: a frame's move against the mean of its neighbours' (per unit time, x the frame's dt)
  let move = 0, stut = 0, rmove = 0, rstut = 0;
  for (let i = 1; i < frames.length; i++) {
    const a = frames[i - 1], b = frames[i];
    move = Math.max(move, Math.hypot(b.x - a.x, b.y - a.y)); rmove = Math.max(rmove, Math.abs(b.r - a.r));
    if (i + 1 < frames.length) {
      const c = frames[i + 1];
      const v0x = (b.x - a.x) / b.dt, v0y = (b.y - a.y) / b.dt, v1x = (c.x - b.x) / c.dt, v1y = (c.y - b.y) / c.dt;
      stut = Math.max(stut, Math.hypot(v1x - v0x, v1y - v0y) * c.dt / 2);
      rstut = Math.max(rstut, Math.abs((c.r - b.r) / c.dt - (b.r - a.r) / b.dt) * c.dt / 2);
    }
  }
  return { move, stut, rmove, rstut };
}

export function table() {
  const rows = [];
  for (const name of Object.keys(SCENARIOS)) for (const fps of [144, 45]) rows.push([name, fps, run(name, fps, 'stepped'), run(name, fps, 'interpolated')]);
  return rows;
}
if (import.meta.url === `file://${process.argv[1]}`) {
  const f = n => n.toFixed(2).padStart(6);
  console.log('scenario           Hz  | stepped: dot move  stutter  radius move stutter | interpolated: dot move  stutter  radius move stutter');
  for (const [name, fps, a, b] of table()) console.log(`${name.padEnd(17)} ${String(fps).padStart(3)}  |   ${f(a.move)} ${f(a.stut)}   ${f(a.rmove)} ${f(a.rstut)}   |   ${f(b.move)} ${f(b.stut)}   ${f(b.rmove)} ${f(b.rstut)}`);
}
