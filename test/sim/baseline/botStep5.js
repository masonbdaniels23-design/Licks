// FROZEN (12-18): the step-5 bot as it shipped (main 8c2cdac), kept to measure the smarter bot against at the same difficulty
// (test/sim/duelKit.js botDuel brains). Not the game's; never edited but to keep it running.
// A bot: a player whose command comes from this brain instead of a keyboard (principle 1). It writes only the player's command
// fields (src/player/player.js emptyCommand) and reads only what a player could (senses.js): what it sees, what it hears, what
// its own hitmarkers told it. Pure, headless, seeded.
//
// THE AIM (bot v1): it notices what it sees after its reaction time (drawn afresh each sighting), aims where you were a beat ago
// (its tracking lag), turns its look toward a part of you no faster than a hand could, aims with a miss that shrinks while it
// keeps you in view, pulls its gun's kick down as well as its tier can, fires when its dot is on the point it means (off by its
// miss), raises the sights at range and fires from the hip close, reloads (fast in the window, by tier).
// THE PLAN (step 5, with a walk map: navmap.js): it holds an angle and patrols House 1's rooms; it walks to what it hears; in a
// fight it strafes, pushes a man it heard reloading or has hurt badly, swaps to the pistol or reloads behind cover; when it
// loses you it checks your last known spot and the rooms round it, then goes back to patrolling. Without a map it stands where
// it is and fights (the range tests).
import { emptyCommand } from '../../../src/player/player.js';
import { GUNS } from '../../../src/weapons/tuning.js';
import { TIERS, VARY, SENSE, PLAY, PLAN, DIFFICULTY } from '../../../src/bots/tuning.js';
import { sees, hears, partPoints, eyeOf, anglesTo, wrap, clearLine } from '../../../src/bots/senses.js';
import { FOOT } from '../../../src/player/tuning.js';

const DEG = Math.PI / 180;

// mulberry32: a bot's own random sequence from its seed
export function rngOf(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const gauss = rng => Math.sqrt(-2 * Math.log(1 - rng())) * Math.cos(2 * Math.PI * rng());

// a bot for the player `id`: `level` (easy / regular / hard) or `tier`, its numbers varied by its seed; `team`: who it doesn't
// shoot; `dummies`: the practice dummies count as enemies (the sandbox and the tests); `nav` + `posts`: House 1's walk map and
// rooms (navmap.js, rooms.js) to move by; without them it stands and fights
export function createBot({ id, tier = 'CREW', level = null, seed = 1, team = 'bots', dummies = false, nav = null, posts = null } = {}) {
  if (level) tier = DIFFICULTY[level];
  const rng = rngOf(seed * 2654435761);
  const base = TIERS[tier], T = {};
  for (const [k, v] of Object.entries(base)) T[k] = Number.isFinite(v) ? v * (1 + VARY * (rng() * 2 - 1)) : v;
  T.head = Math.min(0.9, T.head); T.recoil = Math.min(1, T.recoil); T.fast = Math.min(1, T.fast);
  return {
    id, tier, level, team, dummies, T, P: PLAY[tier], rng, nav, posts,
    cmd: emptyCommand(), started: false,
    mem: new Map(),            // enemy id -> { seenFor, noticed, at (time last seen), pos (last known), react, trail, dealt, reloadingUntil }
    target: null, part: 'chest', partT: 0,
    miss: { yaw: 0, pitch: 0 }, drift: { yaw: 0, pitch: 0 }, driftT: 0,
    heard: null, nextPress: 0, burstLeft: 0, idleFor: 0, reloadPressed: false,
    maxTurn: 0,                // the fastest it has turned (rad/s): the checks hold it under its cap
    // the plan
    mode: 'hold', why: '', path: null, pathI: 0, goal: null, planAt: -99, planned: 0,
    post: null, visited: new Set(), holdUntil: 0, look: null, lookI: 0, lookT: 0,
    strafe: 1, strafeT: 0, planted: false, cover: null, pushing: false, wantSlot: 0,
    stuck: { x: 0, z: 0, t: 0, n: 0, side: 0, sideT: 0, most: 0, total: 0 },
    thinkMs: 0,
  };
}

const enemiesOf = (bot, sim) => [
  ...sim.players.filter(p => p.id !== bot.id && p.team !== bot.team && p.alive !== false),
  ...(bot.dummies ? sim.targets.filter(t => t.alive) : []),
];

// one think, after a sim step: `events` are that step's; writes the bot's command for the next step
export function thinkBot(bot, sim, dt, events = []) {
  const me = sim.player(bot.id), T = bot.T, now = sim.time, cmd = bot.cmd;
  if (!bot.started) { cmd.yaw = me.yaw; cmd.pitch = me.pitch; bot.started = true; }
  for (const ev of events) news(bot, me, ev, now);
  cmd.fire = false; cmd.reload = false; cmd.f = 0; cmd.s = 0; cmd.sprint = false; cmd.slot = 0; cmd.crouch = false; cmd.use = false;
  if (me.alive === false) { cmd.ads = false; bot.path = null; sim.command(bot.id, cmd); return cmd; }
  const enemies = enemiesOf(bot, sim);

  // sight: each enemy's time in view; noticed once it's been in view its reaction time (sooner if just lost)
  let best = null;
  for (const e of enemies) {
    const m = memOf(bot, e.id);
    const parts = sees(sim.world, me, e);
    if (parts.length) {
      const recent = now - m.at < SENSE.memory;
      if (!m.seenFor) m.react = Math.max(SENSE.reactMin, T.reaction * (1 + SENSE.reactVary * (bot.rng() * 2 - 1)) * (recent && m.wasNoticed ? SENSE.reacquire : 1));
      m.seenFor += dt; m.at = now; m.pos = { x: e.x, y: e.y, z: e.z }; m.parts = parts;
      // where he has been: it aims where he was `lag` s ago (its eye and hand a beat behind him)
      (m.trail ||= []).push({ t: now, x: e.x, z: e.z });
      while (m.trail.length > 2 && m.trail[1].t <= now - T.lag) m.trail.shift();
      if (!m.noticed && m.seenFor >= m.react) m.noticed = m.wasNoticed = true;
      if (m.noticed && e.gun?.reload) m.reloadingUntil = Math.max(m.reloadingUntil, now + 0.3);   // it sees him reloading
      const d = Math.hypot(e.x - me.x, e.z - me.z);
      if (m.noticed && (!best || d < best.d)) best = { e, d, parts, m };
    } else {
      m.seenFor = 0; m.noticed = false; m.parts = null; m.trail = null;
    }
  }
  // hearing: the nearest sound in the last second is what it turns to and walks to (it fires only at what it sees)
  for (const h of hears(me, events, enemies, bot.rng)) {
    const d = Math.hypot(h.x - me.x, h.z - me.z);
    if (!bot.heard || d < bot.heard.d || now - bot.heard.t > 1) bot.heard = { ...h, d, t: now };
  }

  let want = null;   // where the look should go: { yaw, pitch }
  let move = null;   // where it walks: a world direction { x, z }, or null

  if (best) {
    want = aimAt(bot, me, best, dt);
    shootAt(bot, me, best, now);
    bot.idleFor = 0;
    if (bot.mode !== 'fight') { bot.mode = 'fight'; bot.cover = null; bot.path = null; bot.strafeT = 0; }
    move = fightMove(bot, sim, me, best, now, dt);
  } else {
    bot.target = null; bot.burstLeft = 0; cmd.ads = false; bot.idleFor += dt;
    const r = roam(bot, sim, me, now, dt);
    want = r.want; move = r.move;
  }

  gunChoice(bot, me, best, now);
  reloadChoice(bot, me, best, now);
  if (bot.wantSlot) { cmd.slot = bot.wantSlot; bot.wantSlot = 0; }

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
  // the feet: a world direction into the command's forward / strafe, relative to the look it just set
  if (move) {
    const sy = Math.sin(cmd.yaw), cy = Math.cos(cmd.yaw);
    const f = -(move.x * sy + move.z * cy), s = move.x * cy - move.z * sy, k = Math.max(Math.abs(f), Math.abs(s)) || 1;
    cmd.f = Math.abs(f / k) < 0.25 ? 0 : f / k; cmd.s = Math.abs(s / k) < 0.25 ? 0 : s / k;
    cmd.sprint = !!move.sprint && cmd.f > 0.7 && !cmd.ads;
  }
  watchStuck(bot, me, now, dt, !!move && !best);
  sim.command(bot.id, cmd);
  return cmd;
}

function memOf(bot, id) {
  let m = bot.mem.get(id);
  if (!m) bot.mem.set(id, m = { seenFor: 0, noticed: false, at: -Infinity, pos: null, dealt: 0, reloadingUntil: -1, heardAt: -Infinity, heardPos: null });
  return m;
}

// what the step's events tell it: its own hits (hitmarkers), a man's reload heard, a respawn (a new round: it starts over)
function news(bot, me, ev, now) {
  if (ev.type === 'shot' && ev.by === bot.id) for (const h of ev.hits) memOf(bot, h.target).dealt += h.damage;
  else if (ev.type === 'spawn') {
    if (ev.id === bot.id) restart(bot, now);
    else { const m = memOf(bot, ev.id); Object.assign(m, { pos: null, dealt: 0, at: -Infinity, heardAt: -Infinity, heardPos: null, noticed: false, seenFor: 0, reloadingUntil: -1 }); }
  } else if (ev.type === 'down' && ev.id !== bot.id) { const m = memOf(bot, ev.id); m.pos = null; m.at = -Infinity; m.heardPos = null; m.heardAt = -Infinity; }
  else if (ev.type === 'reload' && ev.phase === 'start' && ev.by !== bot.id && ev.radius && Math.hypot(ev.x - me.x, ev.z - me.z) <= ev.radius) {
    memOf(bot, ev.by).reloadingUntil = now + (ev.time || 1.8);   // it heard the magazine come out
  }
}
function restart(bot, now) {
  bot.mem.clear(); bot.heard = null; bot.target = null; bot.path = null; bot.cover = null; bot.post = null; bot.visited.clear();
  bot.mode = 'hold'; bot.modeAt = now; bot.look = null; bot.burstLeft = 0; bot.pushing = false;
  bot.holdUntil = now + PLAN.roundHold[0] + bot.rng() * (PLAN.roundHold[1] - PLAN.roundHold[0]);
  bot.stuck.t = 0; bot.stuck.n = 0; bot.stuck.side = 0;
  bot.wantSlot = 2;   // the Draco out first (its slot), if it has one
}

// ---- the aim and the trigger (bot v1) ----
function aimAt(bot, me, best, dt) {
  const T = bot.T, L = me.gun, e = best.e;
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
  const was = best.m.trail[0], pt0 = partPoints(e)[bot.part];
  const pt = { x: pt0.x + (was.x - e.x), y: pt0.y, z: pt0.z + (was.z - e.z) }, a = anglesTo(eyeOf(me), pt);
  bot.meant = { yaw: a.yaw + bot.miss.yaw, pitch: a.pitch + bot.miss.pitch };
  // its gun's kick and sway move the dot off the look (src/weapons/gun.js L.aim): it pulls back its tier's share of that
  return { yaw: bot.meant.yaw - T.recoil * (L.aim?.yaw || 0), pitch: bot.meant.pitch - T.recoil * (L.aim?.pitch || 0) };
}
function shootAt(bot, me, best, now) {
  const T = bot.T, L = me.gun, g = GUNS[L.current], A = L.guns[L.current], cmd = bot.cmd;
  cmd.ads = best.d >= T.ads && !bot.cover;
  // the trigger: once its dot is on the point it means, at its tier's pace (an automatic held for a burst)
  const dot = { yaw: me.yaw + (L.aim?.yaw || 0), pitch: me.pitch + (L.aim?.pitch || 0) }, meant = bot.meant;
  const off = Math.hypot(wrap(dot.yaw - meant.yaw) * Math.cos(meant.pitch), dot.pitch - meant.pitch);
  const ready = !L.reload && A.mag > 0 && L.state !== 'LOW';
  if (g.auto) {
    if (bot.burstLeft > 0 && ready) { bot.burstLeft -= L.count - bot.lastN; bot.lastN = L.count; cmd.fire = bot.burstLeft > 0; }
    else if (ready && off <= T.tol * DEG && now >= bot.nextPress) { bot.burstLeft = Math.max(1, Math.round(T.burst)); bot.lastN = L.count; cmd.fire = true; bot.nextPress = now + T.tap * 2; }
  } else if (ready && off <= T.tol * DEG && now >= bot.nextPress) { cmd.fire = true; bot.nextPress = now + T.tap; }
}

// ---- the guns: the Draco first; the pistol when the Draco's dry (mid-fight, instead of a reload, by tier) ----
function gunChoice(bot, me, best, now) {
  const L = me.gun, A = L.guns[L.current], other = Object.keys(L.guns).find(k => k !== L.current);
  if (!other || L.reload) return;
  const B = L.guns[other];
  const dry = A.mag === 0 && A.spare === 0 && (B.mag > 0 || B.spare > 0);
  const quick = best && A.mag === 0 && B.mag > 0 && best.d < 12 && (bot.swapRoll ??= bot.rng()) < bot.P.swap;
  if (dry || quick) { bot.wantSlot = GUNS[other].slot; bot.swapRoll = undefined; }
  // back to the Draco when it's quiet and the Draco has rounds
  else if (!best && L.current !== 'draco' && L.guns.draco && (L.guns.draco.mag > 0 || L.guns.draco.spare > 0) && bot.idleFor > 2) bot.wantSlot = GUNS.draco.slot;
}
// the reload: empty, or low with nobody in view a while; R again inside the window by its tier's share
function reloadChoice(bot, me, best, now) {
  const L = me.gun, g = GUNS[L.current], A = L.guns[L.current], cmd = bot.cmd;
  if (!L.reload) {
    bot.reloadPressed = false;
    if (bot.wantSlot || A.spare <= 0) return;
    if (A.mag === 0) cmd.reload = true;                                                   // dry: at once (walking to cover too)
    else if (!best && bot.cover && A.mag <= Math.ceil(g.mag * 0.15)) cmd.reload = true;   // out of his sight with a few left
    else if (!best && A.mag < g.mag * 0.7 && bot.idleFor > 1.5) cmd.reload = true;        // quiet a while: top up
  } else if (!bot.reloadPressed) {
    const share = L.reload.t / L.reload.time, w = g.reload.window, mid = w[0] + (w[1] - w[0]) * (0.3 + bot.rng() * 0.4);
    if (share >= mid) { bot.reloadPressed = true; if (bot.rng() < bot.T.fast) cmd.reload = true; }
  }
}

// ---- moving in a fight: strafe, push, or take cover to reload ----
function fightMove(bot, sim, me, best, now, dt) {
  if (!bot.nav) return null;
  const L = me.gun, A = L.guns[L.current], g = GUNS[L.current], e = best.e, m = best.m, P = bot.P;
  // out of rounds (or nearly) with him in view: cover, by its tier's habit (else it stands and reloads in the open)
  const needs = (A.mag === 0 || A.mag <= Math.ceil(g.mag * 0.15)) && A.spare > 0 && !bot.wantSlot;
  if (needs && !bot.cover && (bot.coverRoll ??= bot.rng()) < P.cover) {
    bot.cover = findCover(bot, sim, me, eyeOf(e));
    if (bot.cover) { bot.path = bot.nav.path(me, bot.cover); bot.pathI = 1; }
  }
  if (bot.cover) {
    if (!needs && !L.reload) { bot.cover = null; bot.coverRoll = undefined; }
    else { const mv = follow(bot, me); if (mv) return mv; }
  }
  // push: he's reloading (heard or seen), or its hitmarkers say he's nearly down, or it's at full health and he's far
  const hurt = m.dealt >= PLAN.hurt, reloading = now < m.reloadingUntil;
  if ((reloading || hurt) && best.d > 2.2 && (bot.pushRoll ??= bot.rng()) < P.push) {
    bot.pushing = true;
    if (!bot.path || now - bot.planAt > 0.5) plan(bot, me, e, now);
    const mv = follow(bot, me); if (mv) return mv;
  } else { bot.pushing = false; if (!reloading && !hurt) bot.pushRoll = undefined; }
  // low and he's fresh: back off out of his sight (hard and regular bots)
  if (P.low && me.hp <= P.low && m.dealt < me.hp && !bot.cover && A.mag > 0 && (bot.backRoll ??= bot.rng()) < 0.5) {
    bot.cover = findCover(bot, sim, me, eyeOf(e));
    if (bot.cover) { bot.path = bot.nav.path(me, bot.cover); bot.pathI = 1; return follow(bot, me); }
  }
  // strafe: a side-step across his line, then planted a moment to shoot (moving opens its own spread, as a player's), the next
  // step mostly the other way; turned back early when the way's blocked
  if (!P.strafe) return null;
  if ((bot.strafeT -= dt) <= 0) {
    bot.planted = !bot.planted;
    if (bot.planted) bot.strafeT = P.plant * (0.6 + 0.8 * bot.rng());
    else { bot.strafe = bot.rng() < 0.7 ? -bot.strafe : bot.strafe; bot.strafeT = P.strafe * (0.5 + bot.rng()); }
  }
  if (bot.planted) return null;
  const a = anglesTo(me, e), rx = Math.cos(a.yaw) * bot.strafe, rz = -Math.sin(a.yaw) * bot.strafe;
  if (!walkable(bot, me, rx, rz)) { bot.strafe = -bot.strafe; bot.strafeT = P.strafe * (0.5 + bot.rng()); return walkable(bot, me, -rx, -rz) ? { x: -rx, z: -rz } : null; }
  return { x: rx, z: rz };
}
// a short step that way is on the walk map
function walkable(bot, me, dx, dz) {
  const to = { x: me.x + dx * 0.7, y: me.y, z: me.z + dz * 0.7 };
  return bot.nav.straight(me, to);
}
// a spot within reach that hides it (eye and chest) from where he looks from; the nearest such, not toward him
function findCover(bot, sim, me, threat) {
  const nav = bot.nav, ids = nav.around(me.x, me.y, me.z, PLAN.coverReach);
  let best = null, bd = Infinity;
  const stride = Math.max(1, Math.floor(ids.length / 48));
  for (let k = bot.rng() * stride | 0; k < ids.length; k += stride) {
    const p = nav.pos(ids[k]), d = Math.hypot(p.x - me.x, p.z - me.z);
    if (d >= bd || Math.hypot(p.x - threat.x, p.z - threat.z) < 3) continue;
    if ((p.x - me.x) * (threat.x - me.x) + (p.z - me.z) * (threat.z - me.z) > 0.5 * d * Math.hypot(threat.x - me.x, threat.z - me.z)) continue;   // not toward him
    if (clearLine(sim.world, threat, { x: p.x, y: p.y + FOOT.eye, z: p.z }) || clearLine(sim.world, threat, { x: p.x, y: p.y + 1.1, z: p.z })) continue;
    best = p; bd = d;
  }
  return best;
}

// ---- out of a fight: search, investigate, hold, patrol ----
function roam(bot, sim, me, now, dt) {
  if (!bot.nav) {   // no map: it stands and turns toward what it last saw or heard (bot v1)
    const lost = [...bot.mem.values()].filter(m => m.pos && now - m.at < SENSE.memory).sort((a, b) => b.at - a.at)[0];
    const look = lost ? { ...lost.pos, y: lost.pos.y + 1.4 } : bot.heard && now - bot.heard.t < 3 ? bot.heard : null;
    if (!look) return {};
    const a = anglesTo(eyeOf(me), look); return { want: { yaw: a.yaw, pitch: a.pitch * 0.5 } };
  }
  bot.cover = null; bot.pushing = false; bot.coverRoll = undefined; bot.backRoll = undefined;
  // what it knows: where it last saw someone, or heard them, most recently
  let clue = null;
  for (const m of bot.mem.values()) {
    if (m.pos && now - m.at < PLAN.search && (!clue || m.at > clue.t)) clue = { pos: m.pos, t: m.at, seen: true, m };
  }
  if (bot.heard && now - bot.heard.t < PLAN.heard && (!clue || bot.heard.t > clue.t + 1)) clue = { pos: { x: bot.heard.x, y: bot.heard.y - 1.2, z: bot.heard.z }, t: bot.heard.t, seen: false };
  // a fresh sound turns its head at once, wherever it's going
  const fresh = bot.heard && now - bot.heard.t < 0.8 ? bot.heard : null;
  if (clue && (bot.mode !== 'hold' || clue.t > (bot.modeAt ?? -Infinity))) {
    if (bot.mode !== (clue.seen ? 'search' : 'investigate') || !bot.goal || Math.hypot(bot.goal.x - clue.pos.x, bot.goal.z - clue.pos.z) > 1.5) {
      bot.mode = clue.seen ? 'search' : 'investigate'; bot.modeAt = now;
      bot.goal = clue.pos; bot.path = null; bot.look = null;
    }
    if (!bot.path && !bot.look) plan(bot, me, bot.goal, now);
    const mv = follow(bot, me);
    if (mv) {
      // walking to it: eyes on where it's going, or on the sound
      const at = fresh ? anglesTo(eyeOf(me), fresh) : lookAlong(bot, me);
      return { want: { yaw: at.yaw, pitch: fresh ? at.pitch * 0.5 : 0 }, move: { ...mv, sprint: !clue.seen && bot.P.sprint && pathLeft(bot, me) > 8 } };
    }
    // there: look round it, then on to the rooms nearby
    if (!bot.look) startSweep(bot, me, now, sim);
    const w = sweep(bot, now);
    if (w) return { want: w };
    // nothing there: that clue's spent
    if (clue.m) clue.m.pos = null; else bot.heard = null;
    bot.mode = 'patrol'; bot.look = null; bot.post = null;
  }
  // a fresh sound with nothing better to do: turn to it
  if (fresh && bot.mode !== 'patrol') { const a = anglesTo(eyeOf(me), fresh); return { want: { yaw: a.yaw, pitch: a.pitch * 0.5 } }; }
  // holding an angle (a round's start, or at a post)
  if (bot.mode === 'hold') {
    if (!bot.look) startSweep(bot, me, now, sim);
    const w = sweep(bot, now);
    if (w && (now < bot.holdUntil || bot.lookI < bot.mustLook)) return { want: w };   // (a post's corners always get their glance)
    if (now < bot.holdUntil && bot.look?.length) return { want: { yaw: bot.look[bot.look.length - 1].yaw, pitch: 0 } };
    bot.mode = 'patrol'; bot.post = null; bot.look = null;
  }
  // patrol: the nearest room it hasn't checked this round, then hold its angles there a moment
  if (!bot.posts?.length) return {};
  if (!bot.post) {
    let left = bot.posts.filter(p => !bot.visited.has(p.room));
    if (!left.length) { bot.visited.clear(); left = bot.posts; }
    const here = { x: me.x, z: me.z, y: me.y };
    left.sort((a, b) => cost(a.at, here) - cost(b.at, here));
    bot.post = left[Math.min(left.length - 1, bot.rng() < 0.25 ? 1 : 0)];
    plan(bot, me, bot.post.at, now);
    if (!bot.path) { bot.visited.add(bot.post.room); bot.post = null; return {}; }
  }
  const mv = follow(bot, me);
  if (mv) { const a = fresh ? anglesTo(eyeOf(me), fresh) : lookAlong(bot, me); return { want: { yaw: a.yaw, pitch: fresh ? a.pitch * 0.5 : 0 }, move: { ...mv, sprint: bot.P.sprint && pathLeft(bot, me) > 6 } }; }
  bot.visited.add(bot.post.room);
  bot.mode = 'hold'; bot.modeAt = now; bot.look = null; bot.holdUntil = now + bot.P.hold * (0.7 + 0.6 * bot.rng());
  startSweep(bot, me, now, sim);   // (at the post: its corners, then its angles)
  bot.post = null;
  return {};
}
const cost = (a, b) => Math.hypot(a.x - b.x, a.z - b.z) + Math.abs(a.y - b.y) * 4;

// the look round a spot: at a post a glance into each corner of its room, then its longest ways in held (rooms.js); anywhere
// else its four longest sight lines (of eight), each a moment
function startSweep(bot, me, now, sim) {
  const post = bot.post && Math.hypot(bot.post.at.x - me.x, bot.post.at.z - me.z) < 1 ? bot.post : null;
  let looks;
  if (post) {
    looks = [...post.corners.map(yaw => ({ yaw, t: PLAN.glance })), ...post.angles.map(yaw => ({ yaw, t: PLAN.sweep }))];
  } else {
    const yaws = [];
    for (let k = 0; k < 8; k++) {
      const yaw = me.yaw + k * Math.PI / 4, d = { x: -Math.sin(yaw), y: 0, z: -Math.cos(yaw) };
      const h = sim.world.castRound(eyeOf(me), d, 20).find(x => x.material !== 'GLASS' && x.material !== 'SEE-THROUGH');
      yaws.push({ yaw, far: h ? h.distance : 20 });
    }
    looks = yaws.sort((a, b) => b.far - a.far).slice(0, 4).map(o => ({ yaw: o.yaw, t: PLAN.sweep }));
  }
  bot.look = looks; bot.lookI = 0; bot.mustLook = post ? post.corners.length : 0; bot.lookT = now + looks[0].t * (0.7 + 0.6 * bot.rng());
}
function sweep(bot, now) {
  if (!bot.look || bot.lookI >= bot.look.length) return null;
  if (now >= bot.lookT) {
    bot.lookI++;
    if (bot.lookI >= bot.look.length) return null;
    bot.lookT = now + bot.look[bot.lookI].t * (0.7 + 0.6 * bot.rng());
  }
  return { yaw: bot.look[bot.lookI].yaw, pitch: 0 };
}

// ---- walking a path ----
function plan(bot, me, to, now) {
  bot.path = bot.nav.path(me, to); bot.pathI = 1; bot.planAt = now; bot.planned++;
  bot.goal = { x: to.x, y: to.y, z: to.z };
}
// the way to the path's next point (a unit world direction), or null once there
function follow(bot, me) {
  const P = bot.path;
  if (!P) return null;
  while (bot.pathI < P.length && Math.hypot(P[bot.pathI].x - me.x, P[bot.pathI].z - me.z) < PLAN.arrive && Math.abs(P[bot.pathI].y - me.y) < 0.8) bot.pathI++;
  if (bot.pathI >= P.length) { bot.path = null; return null; }
  const t = P[bot.pathI];
  let dx = t.x - me.x, dz = t.z - me.z;
  const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
  // stuck: a side-step for a moment
  if (bot.stuck.sideT > 0) { const s = bot.stuck.side; return { x: dx * 0.4 + dz * s, z: dz * 0.4 - dx * s }; }
  return { x: dx, z: dz };
}
function pathLeft(bot, me) {
  const P = bot.path; if (!P) return 0;
  let d = Math.hypot(P[bot.pathI].x - me.x, P[bot.pathI].z - me.z);
  for (let i = bot.pathI + 1; i < P.length; i++) d += Math.hypot(P[i].x - P[i - 1].x, P[i].z - P[i - 1].z);
  return d;
}
// where it looks as it walks: a little way along its path
function lookAlong(bot, me) {
  const P = bot.path, t = P[Math.min(P.length - 1, bot.pathI)];
  let x = t.x, z = t.z;
  if (Math.hypot(x - me.x, z - me.z) < 1.2 && bot.pathI + 1 < P.length) { x = P[bot.pathI + 1].x; z = P[bot.pathI + 1].z; }
  return { yaw: Math.atan2(-(x - me.x), -(z - me.z)), pitch: 0 };
}
// with a path and not getting anywhere: re-plan; again: side-step; counted for the tests
function watchStuck(bot, me, now, dt, walking) {
  const S = bot.stuck;
  S.sideT = Math.max(0, S.sideT - dt);
  if (!walking || !bot.path) { S.t = 0; S.x = me.x; S.z = me.z; return; }
  S.t += dt;
  if (Math.hypot(me.x - S.x, me.z - S.z) > 0.25) { S.t = 0; S.n = 0; S.x = me.x; S.z = me.z; return; }
  if (S.t < PLAN.stuck) return;
  S.n++; S.total++; S.most = Math.max(S.most, S.n); S.t = 0;
  if (S.n === 1 && bot.goal) { bot.path = bot.nav.path(me, bot.goal); bot.pathI = 1; }
  else { S.side = bot.rng() < 0.5 ? 1 : -1; S.sideT = 0.5; }
  if (S.n >= 4) { bot.path = null; bot.post = null; bot.mode = 'patrol'; S.n = 0; }   // give that goal up
}

// bots beside a sim: step the sim, then let each bot think on what that step showed it (each think timed: bot.thinkMs)
export function createBotRunner(sim, bots = []) {
  const clock = typeof performance !== 'undefined' ? performance : Date;
  return {
    bots,
    step(dt) {
      const from = sim.events.length;
      sim.step(dt);
      const events = sim.events.slice(from);
      for (const b of bots) { const t = clock.now(); thinkBot(b, sim, dt, events); b.thinkMs = clock.now() - t; }
    },
  };
}
