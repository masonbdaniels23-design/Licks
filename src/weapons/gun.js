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
import { GUNS, GUN_ORDER, STATE, SWAP_LOW } from './tuning.js';

const RAD = Math.PI / 180;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

export function createLoadout(ids = GUN_ORDER, current = ids[0]) {
  const guns = {};
  for (const id of ids) guns[id] = { id, mag: GUNS[id].mag, spare: GUNS[id].spare, locked: false };
  return {
    guns, current,
    state: STATE.LOW, raise: null, low: SWAP_LOW,   // a round starts with the gun coming up
    sights: 0,                    // 0..1: how far up the sights are (the view's framing; 1 only on SIGHTS)
    hip: 0,                       // 0..1: how far up from LOW (the view's)
    fatigue: 0,                   // s of tiredness down the sights
    cooldown: 0, queued: false, trigger: false, shotN: 0, since: 99,
    reload: null,                 // { t, time, fumbled, pressed (let go for the gamble), held (s), holding } while reloading
    recoil: { yaw: 0, pitch: 0 }, trail: { yaw: 0, pitch: 0 }, sway: { yaw: 0, pitch: 0 },
    aim: { yaw: 0, pitch: 0 },    // the true aim off the look (rad): trail + sway + recoil
    look: null,                   // last step's look, for the trail
    phase: 0,                     // the sway's own phase (set per player)
    stride: 0,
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

// cmd: { fire, ads, reload (a press), reloadHeld (R held), slot (a press: 1, 2.. or 0) }; p: the player (yaw, pitch, running, speed)
export function stepGun(L, cmd, p, dt, time, events = []) {
  // the swap (1 / 2): the other gun comes out LOW and rises; a reload in progress is dropped
  if (cmd.slot) {
    const id = GUN_ORDER.find(k => GUNS[k].slot === cmd.slot && L.guns[k]);
    if (id && id !== L.current) {
      L.current = id; L.state = STATE.LOW; L.raise = null; L.low = SWAP_LOW; L.reload = null; L.queued = false;
      L.recoil.yaw = L.recoil.pitch = 0; L.shotN = 0; L.cooldown = 0;
      events.push({ type: 'swap', by: p.id, gun: id });
    }
  }
  const g = GUNS[L.current], A = L.guns[L.current];
  const pressed = !!cmd.fire && !L.trigger;
  L.trigger = !!cmd.fire;

  // the reload (the owner, 12-17: hold and release): R starts it. Let go within `tap` s: a plain reload, no gamble. Held longer
  // you're in: let go inside the window and it finishes at once; let go outside it (early or late) and you fumble (the
  // magazine drops, +fumble s, no rounds lost); still holding when it ends: a plain reload. reloadHeld: R held this step.
  if (cmd.reload && !L.reload && A.mag < g.mag && A.spare > 0) {
    L.reload = { t: 0, time: g.reload.time, fumbled: false, pressed: false, held: 0, holding: true };
    L.queued = false;
    events.push({ type: 'reload', phase: 'start', by: p.id, gun: g.id, time: g.reload.time });
  }
  if (L.reload && L.reload.holding) {
    const R = L.reload;
    if (cmd.reloadHeld) R.held += dt;
    else {
      R.holding = false;
      if (R.held > g.reload.tap) {   // a release that counts
        const share = R.t / g.reload.time;
        R.pressed = true;
        if (share >= g.reload.window[0] && share <= g.reload.window[1]) { R.t = R.time; events.push({ type: 'reload', phase: 'fast', by: p.id, gun: g.id, at: share }); }
        else { R.fumbleAt = R.t; R.time += g.reload.fumble; R.fumbled = true; events.push({ type: 'reload', phase: 'fumble', by: p.id, gun: g.id, at: share }); }
      }
    }
  }
  if (L.reload) {
    const R = L.reload;
    R.t += dt;
    if (R.t >= R.time) {
      R.holding = false;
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
  const bob = (g.move.hip + (g.move.sights - g.move.hip) * L.sights) * RAD * Math.min(p.speed, 4.5);
  L.sway.yaw = rest * (0.6 * Math.sin(t * 0.9) + 0.4 * Math.sin(t * 2.3 + 1.3)) + bob * Math.sin(L.stride);
  L.sway.pitch = rest * (0.5 * Math.sin(t * 1.3 + 0.7) + 0.3 * Math.sin(t * 3.1)) + bob * 0.6 * Math.abs(Math.sin(L.stride));

  // the trigger: a shot pressed while the gun is coming up (or the sights) waits and leaves the moment it's up
  L.cooldown = Math.max(-dt, L.cooldown - dt);
  L.since += dt;
  const busy = !!L.reload;
  const up = (L.state === STATE.HIP || L.state === STATE.SIGHTS) && !L.raise && !busy;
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
    L.aim.yaw = L.trail.yaw + L.sway.yaw + L.recoil.yaw;
    L.aim.pitch = L.trail.pitch + L.sway.pitch + L.recoil.pitch;
    shots.push({ yaw: lookYaw + L.aim.yaw, pitch: lookPitch + L.aim.pitch, n: L.shotN, sights: L.sights });
    A.mag--; if (A.mag === 0) A.locked = true;   // the slide / bolt locks back on the last round
    L.cooldown = Math.max(0, L.cooldown) + 60 / g.rpm;
    L.queued = false; L.since = 0;
    const k = g.pattern[Math.min(L.shotN, g.pattern.length - 1)];
    L.recoil.pitch = Math.min(g.recoil.most * RAD, L.recoil.pitch + k[0] * RAD);
    L.recoil.yaw = clamp(L.recoil.yaw - k[1] * RAD, -g.recoil.most * RAD, g.recoil.most * RAD);   // + right is - yaw
    L.shotN++;
  } else if (!L.trigger) {
    const r = Math.exp(-g.recoil.recover * dt);
    L.recoil.yaw *= r; L.recoil.pitch *= r;
  }
  L.aim.yaw = L.trail.yaw + L.sway.yaw + L.recoil.yaw;
  L.aim.pitch = L.trail.pitch + L.sway.pitch + L.recoil.pitch;
  return shots;
}

// a unit vector along yaw / pitch (as player/look.js lookDir)
export function dirOf(yaw, pitch, out = { x: 0, y: 0, z: 0 }) {
  const c = Math.cos(pitch);
  out.x = -Math.sin(yaw) * c; out.y = Math.sin(pitch); out.z = -Math.cos(yaw) * c;
  return out;
}
export const aimDir = (p, L, out) => dirOf(p.yaw + L.aim.yaw, p.pitch + L.aim.pitch, out);
