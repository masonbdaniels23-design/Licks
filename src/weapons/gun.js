// A player's guns: what they carry and the one in their hands, stepped from the player's command like the rest of the player
// (players are state + commands). Pure and headless: no three.js, no clock but the simulation's, no random numbers.
//
//   createLoadout(ids)                    the guns a player carries (each its magazine and spares) and the one in hand
//   stepGun(L, cmd, p, dt, time, events)  one step: swap, the gun's state and raise, the reload, the trigger, the aim
//   aimDir(p, L, out)                     where the gun points (the true aim: the dot and the rounds), a unit vector
//
// The AIM layer lives here (LICKS_GAMEPLAY.md 3.1-3.4): LOW / HIP / SIGHTS and their raise times, arm fatigue down the sights,
// the free aim's trail on a fast turn, a resting sway, the walk's bob, and each gun's fixed recoil pattern. The LOOK layer (the
// wild handling) is the view's (src/arms/viewmodel.js) and never reaches a round.
import { GUNS, GUN_ORDER, DEFAULT_GUNS, STATE, SWAP_LOW, SCREEN, LOOK } from './tuning.js';

const RAD = Math.PI / 180;
export const KICK_IN = 40, BOB_EASE = 8;   // 1/s: the aim's kick easing in (95% in 0.075 s); the walk bob's size easing
export const SPREAD_EASE = 38;   // 1/s: the spread's spring (critically damped: 2% left after about 0.15 s)
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

export function createLoadout(ids = DEFAULT_GUNS, current = ids[0], { infinite = false } = {}) {
  const guns = {};
  for (const id of ids) guns[id] = { id, mag: GUNS[id].mag, spare: infinite ? Infinity : GUNS[id].spare, locked: false };
  return {
    guns, current, infinite,   // infinite: spares never run out (SANDBOX.infiniteSpare); Infinity - n stays Infinity
    state: STATE.LOW, raise: null, low: SWAP_LOW,   // a round starts with the gun coming up
    sights: 0,                    // 0..1: how far up the sights are (the view's framing; 1 only on SIGHTS)
    hip: 0,                       // 0..1: how far up from LOW (the view's)
    fatigue: 0,                   // s of tiredness down the sights
    cooldown: 0, queued: false, trigger: false, shotN: 0, since: 99,
    reload: null,                 // { t, time, fumbled, pressed } while reloading ({ shells: true } a shell at a time: the shotgun)
    pumpIn: null,                 // s to the pump's rack after a shot (the shotgun)
    recoil: { yaw: 0, pitch: 0 }, kick: { yaw: 0, pitch: 0 }, bobAmp: 0, trail: { yaw: 0, pitch: 0 }, sway: { yaw: 0, pitch: 0 },
    aim: { yaw: 0, pitch: 0 },    // the true aim off the look (rad): trail + sway + recoil
    look: null,                   // last step's look, for the trail
    phase: 0,                     // the sway's own phase (set per player)
    stride: 0,
    // the hip's spread: its radius now (rad; the reticle draws it), the shots' bloom (deg), the look's speed (rad/s, smoothed);
    // the rounds' offsets from a seeded generator: `seed` (set per player) and a count of rounds fired, never Math.random
    // hipSpread: the hip's own spread (rad), eased; `spread` is it x (1 - the sights' raise), exactly
    spread: 0, hipSpread: 0, spreadV: 0, open: 1, openV: 0, bloom: 0, turnRate: 0, seed: 1, count: 0,
  };
}

export const gunOf = L => GUNS[L.current];
export const ammoOf = L => L.guns[L.current];

// how many times its resting sway the gun sways down the sights after `fatigue` s of holding them
export function fatigueMul(g, fatigue) {
  const F = g.fatigue;
  return 1 + (F.most - 1) * clamp((fatigue - F.steady) / F.build, 0, 1);
}

// the next state up from `s` toward `want`, and its raise time
function nextUp(s, want, g) {
  if (s === STATE.LOW) return [STATE.HIP, g.raise.hip];
  if (s === STATE.HIP && want === STATE.SIGHTS) return [STATE.SIGHTS, g.raise.sights];
  return null;
}
const RANK = { LOW: 0, HIP: 1, SIGHTS: 2 };

// cmd: { fire, ads, reload (a press), slot (a press: 1, 2.. or 0) }; p: the player (yaw, pitch, running, speed)
export function stepGun(L, cmd, p, dt, time, events = []) {
  // the swap (1 / 2): the other gun comes out LOW and rises; a reload in progress is dropped
  if (cmd.slot) {
    const id = cmd.slot === -1 ? GUN_ORDER.find(k => k !== L.current && L.guns[k]) : GUN_ORDER.find(k => GUNS[k].slot === cmd.slot && L.guns[k]);   // (-1: the other one, the pad's LB)
    if (id && id !== L.current) {
      L.current = id; L.state = STATE.LOW; L.raise = null; L.low = SWAP_LOW; L.reload = null; L.queued = false;
      L.recoil.yaw = L.recoil.pitch = 0; L.shotN = 0; L.cooldown = 0;
      events.push({ type: 'swap', by: p.id, gun: id });
    }
  }
  const g = GUNS[L.current], A = L.guns[L.current];
  const pressed = !!cmd.fire && !L.trigger;
  L.trigger = !!cmd.fire;

  // the reload: R starts it; R again inside the window finishes it at once, outside it fumbles (+time, no rounds lost)
  if (cmd.reload) {
    if (!L.reload && A.mag < g.mag && A.spare > 0 && g.reload.shell) {
      // a shell at a time (the shotgun): `start` s to begin, then `shell` s each; no window to hit
      L.reload = { t: 0, time: g.reload.start + g.reload.shell, fumbled: false, pressed: true, shells: true };
      L.queued = false;
      events.push({ type: 'reload', phase: 'start', by: p.id, gun: g.id, time: g.reload.start + g.reload.shell * Math.min(g.mag - A.mag, A.spare), shells: true });
    } else if (!L.reload && A.mag < g.mag && A.spare > 0) {
      L.reload = { t: 0, time: g.reload.time, fumbled: false, pressed: false };
      L.queued = false;
      events.push({ type: 'reload', phase: 'start', by: p.id, gun: g.id, time: g.reload.time });
    } else if (L.reload && !L.reload.pressed) {
      const R = L.reload, share = R.t / g.reload.time;
      R.pressed = true;
      if (share >= g.reload.window[0] && share <= g.reload.window[1]) { R.t = R.time; events.push({ type: 'reload', phase: 'fast', by: p.id, gun: g.id, at: share }); }
      else { R.fumbleAt = R.t; R.time += g.reload.fumble; R.fumbled = true; events.push({ type: 'reload', phase: 'fumble', by: p.id, gun: g.id, at: share }); }
    }
  }
  // a shell reload stops for a shot when there's one in: the trigger cancels it
  if (L.reload?.shells && pressed && A.mag > 0) { L.reload = null; events.push({ type: 'reload', phase: 'cancel', by: p.id, gun: g.id }); }
  if (L.reload?.shells) {
    const R = L.reload;
    R.t += dt;
    if (R.t >= R.time) {
      A.mag++; A.spare--; A.locked = false;
      events.push({ type: 'reload', phase: 'shell', by: p.id, gun: g.id, mag: A.mag });
      if (A.mag < g.mag && A.spare > 0) { R.t = 0; R.time = g.reload.shell; }
      else { L.reload = null; L.shotN = 0; events.push({ type: 'reload', phase: 'done', by: p.id, gun: g.id, fumbled: false }); }
    }
  } else if (L.reload) {
    const R = L.reload;
    R.t += dt;
    if (R.t >= R.time) {
      const n = Math.min(g.mag - A.mag, A.spare);
      A.mag += n; A.spare -= n; A.locked = false; L.reload = null; L.shotN = 0;
      events.push({ type: 'reload', phase: 'done', by: p.id, gun: g.id, fumbled: R.fumbled });
    }
  }

  // the state: down is instant, up takes the raise time a step at a time (LOW -> HIP -> SIGHTS)
  let want;
  if (p.running) { want = STATE.LOW; L.low = 0; }
  else if (L.low > 0) { L.low = Math.max(0, L.low - dt); want = STATE.LOW; }
  else want = cmd.ads && !L.reload ? STATE.SIGHTS : STATE.HIP;
  if (RANK[want] < RANK[L.state] || (L.raise && RANK[want] < RANK[L.raise.to])) { L.state = want; L.raise = null; }
  if (RANK[want] > RANK[L.state]) {
    const up = nextUp(L.state, want, g);
    if (up && (!L.raise || L.raise.to !== up[0])) L.raise = { to: up[0], t: 0, time: up[1] };
    if (L.raise) {
      L.raise.t += dt;
      if (L.raise.t >= L.raise.time - 1e-9) {
        L.state = L.raise.to; L.raise = null;
        const more = nextUp(L.state, want, g);   // LOW to SIGHTS goes on to the sights at once
        if (more) L.raise = { to: more[0], t: 0, time: more[1] };
      }
    }
  }
  L.sights = L.state === STATE.SIGHTS ? 1 : L.raise?.to === STATE.SIGHTS ? L.raise.t / L.raise.time : 0;
  L.hip = L.state === STATE.LOW ? (L.raise?.to === STATE.HIP ? L.raise.t / L.raise.time : 0) : 1;

  // fatigue: only down the sights; back twice as fast
  if (L.state === STATE.SIGHTS) L.fatigue = Math.min(g.fatigue.steady + g.fatigue.build, L.fatigue + dt);
  else L.fatigue = Math.max(0, L.fatigue - g.fatigue.recover * dt);

  // the aim: the trail on a turn (springs back), the sway, the walk's bob, the recoil's climb
  const lookYaw = p.yaw, lookPitch = p.pitch;
  if (L.look) {
    L.trail.yaw -= wrap(lookYaw - L.look.yaw);
    L.trail.pitch -= lookPitch - L.look.pitch;
  }
  L.look = { yaw: lookYaw, pitch: lookPitch };
  const back = Math.exp(-dt * 3 / g.trail.back);   // about 95% of the way back over `back` s
  L.trail.yaw *= back; L.trail.pitch *= back;
  const most = g.trail.most * RAD * (1 - L.sights), len = Math.hypot(L.trail.yaw, L.trail.pitch);
  if (len > most) { const k = most / len; L.trail.yaw *= k; L.trail.pitch *= k; }

  const S = g.sway, mul = fatigueMul(g, L.fatigue);
  const rest = (S.hip + (S.sights * mul - S.hip) * L.sights) * RAD;
  const t = time * S.rate + L.phase;
  L.stride += dt * (1.6 + p.speed * 1.4);
  // the walk's bob, its size eased (BOB_EASE /s) so stopping or a wall never snaps the dot
  const bobTo = (g.move.hip + (g.move.sights - g.move.hip) * L.sights) * RAD * Math.min(p.speed, 4.5);
  L.bobAmp += (bobTo - L.bobAmp) * (1 - Math.exp(-BOB_EASE * dt));
  const bob = L.bobAmp;
  L.sway.yaw = rest * (0.6 * Math.sin(t * 0.9) + 0.4 * Math.sin(t * 2.3 + 1.3)) + bob * Math.sin(L.stride);
  L.sway.pitch = rest * (0.5 * Math.sin(t * 1.3 + 0.7) + 0.3 * Math.sin(t * 3.1)) + bob * 0.6 * Math.abs(Math.sin(L.stride));

  // the hip's spread: base + movement + turning + bloom, held to its most, closing as the sights come up
  const P = g.spread, turn = Math.hypot(wrap(lookYaw - (L.prevYaw ?? lookYaw)), lookPitch - (L.prevPitch ?? lookPitch)) / dt;
  L.prevYaw = lookYaw; L.prevPitch = lookPitch;
  L.turnRate += (turn - L.turnRate) * Math.min(1, dt * 10);
  L.bloom *= Math.exp(-P.recover * dt);
  // the hip's spread eases (a critically damped spring at SPREAD_EASE /s, settled in about 0.15 s) toward what the stance, the
  // move, the turn and the bloom ask for, growing and closing alike (the owner, 12-18: quick but smooth, like a hip crosshair).
  // The sights' raise is NOT eased (the owner, 12-18): the spread is the hip's x (1 - the raise's progress), exactly, so it shrinks
  // in a line from the full hip spread as the sights start up to none at full sights. The rounds use this spread, so the brackets
  // drawn from it are always the truth. On SIGHTS it is none.
  const wantR = Math.min(P.most, P.base + P.move * Math.min(p.speed, 4.5) + P.turn * L.turnRate + L.bloom) * RAD;
  const n = Math.max(1, Math.ceil(dt / 0.004)), h = dt / n;
  for (let i = 0; i < n; i++) { L.spreadV += (SPREAD_EASE * SPREAD_EASE * (wantR - L.hipSpread) - 2 * SPREAD_EASE * L.spreadV) * h; L.hipSpread += L.spreadV * h; }
  if (L.hipSpread < 0) { L.hipSpread = 0; L.spreadV = 0; }
  // the share of it left open: 1 - the raise, exactly, as the sights come up; when they drop (instantly) it opens back out on
  // the same spring as before, so the brackets don't snap
  const openTo = 1 - L.sights;
  if (openTo <= L.open) { L.open = openTo; L.openV = 0; }
  else for (let i = 0; i < n; i++) { L.openV += (SPREAD_EASE * SPREAD_EASE * (openTo - L.open) - 2 * SPREAD_EASE * L.openV) * h; L.open = Math.min(openTo, L.open + L.openV * h); }
  L.spread = L.state === STATE.SIGHTS ? 0 : L.hipSpread * L.open;

  // the trigger: from HIP or SIGHTS, and DURING the sights' raise (the owner, 12-18: a shot pressed while the sights come up
  // leaves at once, its spread the raise's share of the hip's, above); a shot pressed while the gun comes up from LOW waits and
  // leaves the moment it reaches the hip (LOW can't fire)
  L.cooldown = Math.max(-dt, L.cooldown - dt);
  L.since += dt;
  if (L.pumpIn != null && (L.pumpIn -= dt) <= 0) { L.pumpIn = null; events.push({ type: 'pump', by: p.id, gun: g.id }); }
  const busy = !!L.reload;
  const up = (L.state === STATE.HIP || L.state === STATE.SIGHTS) && !busy;
  if (pressed && !busy) {
    if (A.mag <= 0) { events.push({ type: 'dry', by: p.id, gun: g.id }); L.queued = false; }
    else if (!up) L.queued = true;
  }
  if (busy || L.state === STATE.LOW && p.running) L.queued = false;
  const want2 = g.auto ? (L.trigger || L.queued) : (pressed || L.queued);
  const shots = [];
  if (up && want2 && A.mag > 0 && L.cooldown <= 0) {
    if (L.since > g.recoil.string) L.shotN = 0;
    // the round leaves along the aim as it is now; then this shot's kick
    sumAim(L, g);
    L.spread = fitSpread(L.spread, L.aim);
    const off = spreadOffset(L.seed, L.count++, L.spread, P.sigma), dir = spreadDir(lookYaw + L.aim.yaw, lookPitch + L.aim.pitch, off);
    const dot = { yaw: lookYaw + L.aim.yaw, pitch: lookPitch + L.aim.pitch };
    if (g.pellets) {
      // the shotgun: `pellets` rounds round the shot's line, each its own seeded offset inside the cone (the same at the hip and
      // down the sights: the hip's spread moves the cone's centre, the cone is the gun's); the first carries the shot's sound
      for (let i = 0; i < g.pellets; i++) {
        const po = spreadOffset(L.seed ^ 0x5bd1e995, L.count * 16 + i, g.cone * RAD, 2), pd = spreadDir(dir.yaw, dir.pitch, po);
        shots.push({ yaw: pd.yaw, pitch: pd.pitch, n: L.shotN, sights: L.sights, spread: L.spread, off: off.r, dot, pellet: i, of: g.pellets });
      }
    } else shots.push({ yaw: dir.yaw, pitch: dir.pitch, n: L.shotN, sights: L.sights, spread: L.spread, off: off.r, dot });
    if (g.pump) L.pumpIn = g.pump;
    L.bloom += P.bloom;
    A.mag--; if (A.mag === 0) A.locked = true;   // the slide / bolt locks back on the last round
    L.cooldown = Math.max(0, L.cooldown) + 60 / g.rpm;
    L.queued = false; L.since = 0;
    const k = g.pattern[Math.min(L.shotN, g.pattern.length - 1)], R = g.recoil;
    const m = R.hip + ((R.sights ?? 1) - R.hip) * L.sights, cap = (R.mostHip + (R.most - R.mostHip) * L.sights) * RAD;   // the hip's kick x R.hip, the sights' x R.sights
    L.kick.pitch = Math.min(cap, L.kick.pitch + k[0] * m * RAD);
    L.kick.yaw = clamp(L.kick.yaw - k[1] * m * RAD, -cap, cap);   // + right is - yaw
    L.shotN++;
  } else if (!L.trigger) {
    const r = Math.exp(-(g.recoil.recoverHip + (g.recoil.recover - g.recoil.recoverHip) * L.sights) * dt);   // slower at the hip
    L.kick.yaw *= r; L.kick.pitch *= r;
  }
  // the aim's kick arrives over a few steps (KICK_IN /s: 95% in about 0.075 s, 98% by the Draco's next round), not in one jump of the dot; well before the next
  // round at either gun's rate, so where the rounds go is the pattern as before
  const kin = 1 - Math.exp(-KICK_IN * dt);
  L.recoil.yaw += (L.kick.yaw - L.recoil.yaw) * kin; L.recoil.pitch += (L.kick.pitch - L.recoil.pitch) * kin;
  sumAim(L, g);
  L.spread = fitSpread(L.spread, L.aim);   // the brackets drawn round the dot stay on screen, so no round lands past them
  return shots;
}

// the true aim off the look: trail + sway + recoil, held at the hip to the gun's dot.hip deg off the centre (the limit opens out as
// the sights come up; none on them)
function sumAim(L, g) {
  L.aim.yaw = L.trail.yaw + L.sway.yaw + L.recoil.yaw;
  L.aim.pitch = L.trail.pitch + L.sway.pitch + L.recoil.pitch;
  if (L.sights >= 1) return;
  const most = g.dot.hip * RAD / (1 - L.sights), len = Math.hypot(L.aim.yaw, L.aim.pitch);
  if (len > most) { const k = most / len; L.aim.yaw *= k; L.aim.pitch *= k; }
}

// a unit vector along yaw / pitch (as player/look.js lookDir)
export function dirOf(yaw, pitch, out = { x: 0, y: 0, z: 0 }) {
  const c = Math.cos(pitch);
  out.x = -Math.sin(yaw) * c; out.y = Math.sin(pitch); out.z = -Math.cos(yaw) * c;
  return out;
}
export const aimDir = (p, L, out) => dirOf(p.yaw + L.aim.yaw, p.pitch + L.aim.pitch, out);

// A round's offset inside the spread circle of radius R (rad): a normal of sigma R / `sigmas`, truncated at R (redrawn past it),
// at a uniform angle. From a seeded generator on (seed, count), so a host and the shooter draw the same rounds. { r, a } rad.
export function spreadOffset(seed, count, R, sigmas = 2.5) {
  if (!(R > 0)) return { r: 0, a: 0 };
  const rnd = mulberry32(hash2(seed, count)), sd = R / sigmas;
  for (let k = 0; k < 16; k++) {
    const u = Math.max(1e-12, rnd()), v = rnd();
    const r = sd * Math.sqrt(-2 * Math.log(u));   // a 2D normal's radius (Rayleigh)
    if (r <= R) return { r, a: 2 * Math.PI * v };
  }
  return { r: R * rnd(), a: 2 * Math.PI * rnd() };   // (all 16 past the edge: about 1e-22 at 2.5 sigma)
}
// the dot's direction (yaw, pitch) turned `off.r` rad off it, `off.a` round it (0 to the right, pi / 2 up)
export function spreadDir(yaw, pitch, off) {
  if (!off.r) return { yaw, pitch };
  const d = dirOf(yaw, pitch), rx = Math.cos(yaw), rz = -Math.sin(yaw);   // forward; right (level)
  const ux = -rz * d.y, uy = rz * d.x - rx * d.z, uz = rx * d.y;           // up = right x forward
  const c = Math.cos(off.r), s = Math.sin(off.r), ca = Math.cos(off.a), sa = Math.sin(off.a);
  const x = c * d.x + s * (ca * rx + sa * ux), y = c * d.y + s * sa * uy, z = c * d.z + s * (ca * rz + sa * uz);
  return { yaw: Math.atan2(-x, -z), pitch: Math.asin(Math.max(-1, Math.min(1, y))) };
}
function hash2(a, b) {
  let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 0x632be5ab, 0xc2b2ae35);
  h ^= h >>> 16; h = Math.imul(h, 0x7feb352d); h ^= h >>> 15; h = Math.imul(h, 0x846ca68b); h ^= h >>> 16;
  return h >>> 0;
}
function mulberry32(a) {
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// The hip's spread held so its brackets, round the dot, fit the narrowest screen it's drawn on (SCREEN): the arcs' own points
// (the directions a round at the edge of the spread would take, spreadDir) projected onto the picture, from the look (the dot's
// offset is `aim`), must stay inside it, less a margin; the largest such spread up to R (bisected).
export function fitSpread(R, aim, S = SCREEN) {
  if (!(R > 0) || arcsInside(R, aim, S)) return R;
  let lo = 0, hi = R;
  for (let i = 0; i < 14; i++) { const m = (lo + hi) / 2; if (arcsInside(m, aim, S)) lo = m; else hi = m; }
  return lo;
}
const EDGE = [];   // the arcs' ends and middles (spreadDir's angles: 0 right, pi / 2 up)
for (const c of [0, Math.PI]) for (const k of [-1, -0.5, 0, 0.5, 1]) EDGE.push(c + k * SCREEN.arc * Math.PI / 360);
function arcsInside(R, aim, S) {
  const T = Math.tan((S.fov - LOOK.punchCap - S.margin) * Math.PI / 360), A = S.aspect * T;
  for (const a of EDGE) {
    const d = spreadDir(aim.yaw, aim.pitch, { r: R, a }), v = dirOf(d.yaw, d.pitch);
    if (v.z > -1e-3) return false;
    if (Math.abs(v.x / -v.z) > A || Math.abs(v.y / -v.z) > T) return false;
  }
  return true;
}
