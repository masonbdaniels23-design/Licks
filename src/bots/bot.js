// A bot: a player whose command comes from this brain instead of a keyboard (principle 1). Bot v1, the map-free part: it notices
// what it sees after its reaction time (drawn afresh each sighting), aims where you were a beat ago (its tracking lag), turns its look toward a part of you no faster than a hand could, aims with a miss that
// shrinks while it keeps you in view, pulls its gun's kick down as well as its tier can, fires when its sight is on the point it
// means (which is off by its miss), raises the sights at range, reloads (fast in the window, by tier) and turns toward what it
// hears. It stands where it is (moving: next). It writes only the player's command fields (src/player/player.js emptyCommand)
// and reads only what a player could (senses.js). Pure, headless, seeded.
import { emptyCommand } from '../player/player.js';
import { GUNS } from '../weapons/tuning.js';
import { TIERS, VARY, SENSE } from './tuning.js';
import { sees, hears, partPoints, eyeOf, anglesTo, wrap } from './senses.js';

const DEG = Math.PI / 180;

// mulberry32: a bot's own random sequence from its seed
export function rngOf(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const gauss = rng => Math.sqrt(-2 * Math.log(1 - rng())) * Math.cos(2 * Math.PI * rng());

// a bot for the player `id` of `tier`, its numbers varied by its seed; `team`: who it doesn't shoot; `dummies`: the practice
// dummies count as enemies (the sandbox and the tests)
export function createBot({ id, tier = 'CREW', seed = 1, team = 'bots', dummies = false, crouch = false } = {}) {
  const rng = rngOf(seed * 2654435761);
  const base = TIERS[tier], T = {};
  for (const [k, v] of Object.entries(base)) T[k] = Number.isFinite(v) ? v * (1 + VARY * (rng() * 2 - 1)) : v;
  T.head = Math.min(0.9, T.head); T.recoil = Math.min(1, T.recoil); T.fast = Math.min(1, T.fast);
  return {
    id, tier, team, dummies, T, rng, crouch,   // crouch: it holds a crouch where it stands (movement is next)
    cmd: emptyCommand(), started: false,
    mem: new Map(),            // enemy id -> { seenFor, noticed, at (time last seen), pos (last known), react (this sighting's), trail }
    target: null, part: 'chest', partT: 0,
    miss: { yaw: 0, pitch: 0 }, drift: { yaw: 0, pitch: 0 }, driftT: 0,
    heard: null, nextPress: 0, burstLeft: 0, idleFor: 0, reloadPressed: false,
    maxTurn: 0,                // the fastest it has turned (rad/s): the checks hold it under its cap
  };
}

const enemiesOf = (bot, sim) => [
  ...sim.players.filter(p => p.id !== bot.id && p.team !== bot.team && p.alive !== false),
  ...(bot.dummies ? sim.targets.filter(t => t.alive) : []),
];

// one think, after a sim step: `events` are that step's; writes the bot's command for the next step
export function thinkBot(bot, sim, dt, events = []) {
  const me = sim.player(bot.id), T = bot.T, now = sim.time, cmd = bot.cmd;
  me.team = bot.team;   // the team is the player's (who it shoots: anyone not on it)
  if (!bot.started) { cmd.yaw = me.yaw; cmd.pitch = me.pitch; bot.started = true; }
  if (!me.alive) {   // down: it forgets, and starts afresh when it's up
    bot.mem.clear(); bot.target = null; bot.heard = null; bot.burstLeft = 0; bot.started = false;
    Object.assign(cmd, { fire: false, ads: false, reload: false, f: 0, s: 0 });
    return cmd;
  }
  cmd.crouch = bot.crouch;
  const enemies = enemiesOf(bot, sim);

  // sight: each enemy's time in view; noticed once it's been in view its reaction time (sooner if just lost)
  let best = null;
  for (const e of enemies) {
    const m = bot.mem.get(e.id) || { seenFor: 0, noticed: false, at: -Infinity, pos: null };
    bot.mem.set(e.id, m);
    const parts = sees(sim.world, me, e);
    if (parts.length) {
      const recent = now - m.at < SENSE.memory;
      if (!m.seenFor) m.react = Math.max(SENSE.reactMin, T.reaction * (1 + SENSE.reactVary * (bot.rng() * 2 - 1)) * (recent && m.wasNoticed ? SENSE.reacquire : 1));
      m.seenFor += dt; m.at = now; m.pos = { x: e.x, y: e.y, z: e.z }; m.parts = parts;
      // where he has been: it aims where he was `lag` s ago (its eye and hand a beat behind him)
      (m.trail ||= []).push({ t: now, x: e.x, z: e.z });
      while (m.trail.length > 2 && m.trail[1].t <= now - T.lag) m.trail.shift();
      if (!m.noticed && m.seenFor >= m.react) m.noticed = m.wasNoticed = true;
      const d = Math.hypot(e.x - me.x, e.z - me.z);
      if (m.noticed && (!best || d < best.d)) best = { e, d, parts };
    } else {
      m.seenFor = 0; m.noticed = false; m.parts = null; m.trail = null;
    }
  }
  // hearing: the nearest sound turns its look there (no shot at a sound: it fires only at what it sees)
  for (const h of hears(me, events, enemies, bot.rng)) {
    const d = Math.hypot(h.x - me.x, h.z - me.z);
    if (!bot.heard || d < bot.heard.d || now - bot.heard.t > 1) bot.heard = { ...h, d, t: now };
  }

  cmd.fire = false; cmd.reload = false; cmd.f = 0; cmd.s = 0; cmd.sprint = false;
  const L = me.gun, g = GUNS[L.current], A = L.guns[L.current];
  let want = null;   // where the look should go: { yaw, pitch }
  if (best) {
    const e = best.e;
    if (bot.target !== e.id) {   // a new target: a fresh miss, a fresh pick of where to aim
      bot.target = e.id;
      const first = T.error * DEG + 2 * T.spot / Math.max(1, best.d);
      bot.miss = { yaw: gauss(bot.rng) * first, pitch: gauss(bot.rng) * first * 0.6 };
      bot.partT = 0;
    }
    // where on him: the head by its tier's share, else the body; picked again now and then, only from parts it can see
    if ((bot.partT -= dt) <= 0 || !best.parts.includes(bot.part)) {
      const head = best.parts.includes('head') && bot.rng() < T.head;
      bot.part = head ? 'head' : ['chest', 'belly', 'thighR', 'head'].find(p => best.parts.includes(p));
      bot.partT = 0.6 + bot.rng() * 0.6;
    }
    // the miss: shrinks toward a small wander while it keeps him in view
    const floor = T.floor * DEG + T.spot / Math.max(1, best.d);   // its hand's wobble, and a miss measured at him (close fights are hectic)
    if ((bot.driftT -= dt) <= 0) { bot.drift = { yaw: gauss(bot.rng) * floor, pitch: gauss(bot.rng) * floor * 0.6 }; bot.driftT = 0.25 + bot.rng() * 0.25; }
    const k = 1 - Math.exp(-dt / T.settle);
    bot.miss.yaw += (bot.drift.yaw - bot.miss.yaw) * k; bot.miss.pitch += (bot.drift.pitch - bot.miss.pitch) * k;
    const m = bot.mem.get(e.id), was = m.trail[0], pt0 = partPoints(e)[bot.part];
    const pt = { x: pt0.x + (was.x - e.x), y: pt0.y, z: pt0.z + (was.z - e.z) }, a = anglesTo(eyeOf(me), pt);
    // its gun's kick and sway move the dot off the look (src/weapons/gun.js L.aim): it pulls back its tier's share of that
    want = { yaw: a.yaw + bot.miss.yaw - T.recoil * (L.aim?.yaw || 0), pitch: a.pitch + bot.miss.pitch - T.recoil * (L.aim?.pitch || 0) };
    cmd.ads = best.d >= T.ads;
    // the trigger: once its dot is on the point it means, at its tier's pace (an automatic held for a burst)
    const dot = { yaw: me.yaw + (L.aim?.yaw || 0), pitch: me.pitch + (L.aim?.pitch || 0) };
    const meant = { yaw: a.yaw + bot.miss.yaw, pitch: a.pitch + bot.miss.pitch };
    const off = Math.hypot(wrap(dot.yaw - meant.yaw) * Math.cos(meant.pitch), dot.pitch - meant.pitch);
    const ready = !L.reload && A.mag > 0 && L.state !== 'LOW' && !(L.raise && L.state === 'LOW');
    if (g.auto) {
      if (bot.burstLeft > 0 && ready) { bot.burstLeft -= L.count - bot.lastN; bot.lastN = L.count; cmd.fire = bot.burstLeft > 0; }
      else if (ready && off <= T.tol * DEG && now >= bot.nextPress) { bot.burstLeft = Math.max(1, Math.round(T.burst)); bot.lastN = L.count; cmd.fire = true; bot.nextPress = now + T.tap * 2; }
    } else if (ready && off <= T.tol * DEG && now >= bot.nextPress) { cmd.fire = true; bot.nextPress = now + T.tap; }
    bot.idleFor = 0;
  } else {
    bot.target = null; bot.burstLeft = 0; cmd.ads = false; bot.idleFor += dt;
    const lost = [...bot.mem.values()].filter(m => m.pos && now - m.at < SENSE.memory).sort((a, b) => b.at - a.at)[0];
    const look = lost ? { ...lost.pos, y: lost.pos.y + 1.4 } : bot.heard && now - bot.heard.t < 3 ? bot.heard : null;
    if (look) { const a = anglesTo(eyeOf(me), look); want = { yaw: a.yaw, pitch: a.pitch * 0.5 }; }
  }

  // the reload: empty, or low with nobody in view a while; R again inside the window by its tier's share
  if (!L.reload) { bot.reloadPressed = false; if (A.spare > 0 && (A.mag === 0 || (A.mag < g.mag * 0.4 && bot.idleFor > 1.5))) cmd.reload = true; }
  else if (!bot.reloadPressed) {
    const share = L.reload.t / L.reload.time, w = g.reload.window, mid = w[0] + (w[1] - w[0]) * (0.3 + bot.rng() * 0.4);
    if (share >= mid) { bot.reloadPressed = true; if (bot.rng() < T.fast) cmd.reload = true; }
  }

  // the look: toward `want`, easing in, never faster than its hand (T.turn deg/s)
  if (want) {
    const dy = wrap(want.yaw - cmd.yaw), dp = want.pitch - cmd.pitch, dist = Math.hypot(dy, dp);
    const step = Math.min(dist * (1 - Math.exp(-dt / T.approach)), T.turn * DEG * dt);
    if (dist > 1e-9) { cmd.yaw = wrap(cmd.yaw + dy / dist * step); cmd.pitch += dp / dist * step; bot.maxTurn = Math.max(bot.maxTurn, step / dt); }
    // a fast turn costs its settled aim: the miss eases back toward a fresh one
    if (step / dt > SENSE.refocus * DEG && best) {
      const k = Math.min(1, dt * 6), fresh = T.error * DEG + 2 * T.spot / Math.max(1, best.d);
      bot.miss.yaw += (gauss(bot.rng) * fresh - bot.miss.yaw) * k; bot.miss.pitch += (gauss(bot.rng) * fresh * 0.6 - bot.miss.pitch) * k;
    }
  }
  sim.command(bot.id, cmd);
  return cmd;
}

// bots beside a sim: step the sim, then let each bot think on what that step showed it
export function createBotRunner(sim, bots = []) {
  for (const b of bots) { const p = sim.player(b.id); if (p) p.team = b.team; }   // teams known before anyone looks
  return {
    bots,
    step(dt) {
      const from = sim.events.length;
      sim.step(dt);
      const events = sim.events.slice(from);
      for (const b of bots) thinkBot(b, sim, dt, events);
    },
  };
}
