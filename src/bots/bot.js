// A bot: a player whose command comes from this brain instead of a keyboard (principle 1). It writes only the player's command
// fields (src/player/player.js emptyCommand) and reads only what a player could (senses.js): what it sees, what it hears, what
// its own hitmarkers told it. Pure, headless, seeded. docs/LICKS_BOTS.md.
//
// THE AIM (bot v1): it notices what it sees after its reaction time (drawn afresh each sighting), aims where you were a beat ago
// (its tracking lag), turns its look toward a part of you no faster than a hand could, aims with a miss that shrinks while it
// keeps you in view, pulls its gun's kick down as well as its tier can, fires when its dot is on the point it means (off by its
// miss), raises the sights at range and fires from the hip close, reloads (fast in the window, by tier).
// THE PLAN (step 5, smarter 12-18; with a walk map and a room graph: navmap.js, rooms.js), one mode at a time:
//   hold     at a round's start and at each post: a glance into the room's corners, then its doorways held
//   patrol   to a room picked at random, weighted (more doorways, the bag's rooms, not lately checked), never the same loop
//   investigate  to a sound it heard; ambush: it waits at the doorway the sound will come through, aimed at head height
//   peek     you just broke its line: it steps out from cover to a spot that sees where you were, holds, steps back; a new spot
//            each time; after its tier's peeks it hunts
//   hunt     it predicts where you went: the ways out of the room it lost you in, weighted by your heading and the sounds since,
//            each checked in turn, looking through it
//   fight    aim and fire; on its feet: crouch behind low cover that still shows it you, side-step and plant, push when you
//            reload or are hurt, cover to reload, the pistol swap, and when it's hurt: break the line, then a new angle
// Walking it slices the pie: near a doorway it pre-aims the corners and ways in of the room beyond that it can't see yet; it
// opens a shut outside door the slow quiet way, or kicks it when it's chasing. Without a map it stands and fights (the range
// tests); without a room graph it patrols nearest-first and searches only the last-seen spot (step 5's bot).
import { emptyCommand } from '../player/player.js';
import { GUNS, HP as HP_FULL } from '../weapons/tuning.js';
import { TIERS, VARY, SENSE, PLAY, PLAN, SMART, DIFFICULTY, THROUGH } from './tuning.js';
import { fireRound } from '../combat/fire.js';
import { sees, hears, partPoints, eyeOf, anglesTo, wrap, clearLine } from './senses.js';
import { FOOT } from '../player/tuning.js';
import { ROOMS } from './rooms.js';

const DEG = Math.PI / 180;
const HEAD = 1.55;   // m over a floor a man's head is when he walks in (where it pre-aims)

// mulberry32: a bot's own random sequence from its seed
export function rngOf(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const gauss = rng => Math.sqrt(-2 * Math.log(1 - rng())) * Math.cos(2 * Math.PI * rng());
const between = (rng, [a, b]) => a + (b - a) * rng();

// a bot for the player `id`: `level` (easy / regular / hard) or `tier`, its numbers varied by its seed; `team`: who it doesn't
// shoot; `dummies`: the practice dummies count as enemies (the sandbox and the tests); `nav` + `posts` + `graph`: House 1's walk
// map, rooms and room graph (navmap.js, rooms.js) to move by; without them it stands and fights
export function createBot({ id, tier = 'CREW', level = null, seed = 1, team = 'bots', dummies = false, nav = null, posts = null, graph = null } = {}) {
  if (level) tier = DIFFICULTY[level];
  const rng = rngOf(seed * 2654435761);
  const base = TIERS[tier], T = {};
  for (const [k, v] of Object.entries(base)) T[k] = Number.isFinite(v) ? v * (1 + VARY * (rng() * 2 - 1)) : v;
  T.head = Math.min(0.9, T.head); T.recoil = Math.min(1, T.recoil); T.fast = Math.min(1, T.fast);
  return {
    id, tier, level, team, dummies, T, P: PLAY[tier], rng, seed, nav, posts, graph,
    cmd: emptyCommand(), started: false,
    mem: new Map(),            // enemy id -> { seenFor, noticed, at, pos, vel, react, trail, dealt, reloadingUntil }
    target: null, part: 'chest', partT: 0,
    miss: { yaw: 0, pitch: 0 }, drift: { yaw: 0, pitch: 0 }, driftT: 0,
    heard: null, nextPress: 0, burstLeft: 0, idleFor: 0, reloadPressed: false,
    maxTurn: 0,                // the fastest it has turned (rad/s): the checks hold it under its cap
    // the plan
    mode: 'hold', modeAt: 0, roundAt: 0, path: null, pathI: 0, goal: null, planAt: -99, planned: 0,
    post: null, visited: new Map(), recent: [], holdUntil: 0, look: null, lookI: 0, lookT: 0, mustLook: 0,
    strafe: 1, strafeT: 0, planted: false, cover: null, pushing: false, wantSlot: 0, crouch: false,
    peek: null, peeks: [], hunt: null, ambush: null, door: null, slice: null, hurt: null, hp: [],
    stuck: { x: 0, z: 0, t: 0, n: 0, side: 0, sideT: 0, most: 0, total: 0 },
    stats: { peeks: 0, hunts: 0, ambushes: 0, opens: 0, kicks: 0, crouched: 0, slices: 0, hurtBreaks: 0, through: 0 },
    thinkMs: 0,
  };
}

// its enemies: every other player on his feet on another team; the team is its player's (p.team: the sim's, as a teammate's is),
// so two bots on one side never shoot each other (2v2); the brain's own `team` only for a player without one
const enemiesOf = (bot, sim) => { const mine = sim.player(bot.id)?.team ?? bot.team; return [
  ...sim.players.filter(p => p.id !== bot.id && (p.team ?? p.id) !== mine && p.alive !== false),
  ...(bot.dummies ? sim.targets.filter(t => t.alive) : []),
]; };

// one think, after a sim step: `events` are that step's; writes the bot's command for the next step
export function thinkBot(bot, sim, dt, events = []) {
  const me = sim.player(bot.id), T = bot.T, now = sim.time, cmd = bot.cmd;
  if (!bot.started) { cmd.yaw = me.yaw; cmd.pitch = me.pitch; bot.started = true; bot.modeAt = now; }
  // (a teammate's sounds and reloads aren't news about the enemy: filtered by the player objects' teams)
  const mine = me.team ?? bot.team, mate = id => id != null && id !== bot.id && sim.player(id)?.team === mine;
  events = events.filter(ev => !mate(ev.by));
  for (const ev of events) news(bot, me, ev, now);
  cmd.fire = false; cmd.reload = false; cmd.f = 0; cmd.s = 0; cmd.sprint = false; cmd.slot = 0; cmd.crouch = false; cmd.use = false; cmd.kick = false; cmd.throw = false;
  if (me.alive === false) { cmd.ads = false; bot.path = null; sim.command(bot.id, cmd); return cmd; }
  const enemies = enemiesOf(bot, sim);
  // its health over the last moments (hurt: a big loss quickly)
  bot.hp.push({ t: now, hp: me.hp }); while (bot.hp.length > 2 && bot.hp[0].t < now - 1.5) bot.hp.shift();

  // sight: each enemy's time in view; noticed once it's been in view its reaction time (sooner if just lost)
  let best = null;
  for (const e of enemies) {
    const m = memOf(bot, e.id);
    const parts = sees(sim.world, me, e);
    if (parts.length) {
      const recent = now - m.at < SENSE.memory;
      if (!m.seenFor) {
        // CROSSHAIR PLACEMENT (12-18): a man who shows up where it was already aiming (a pre-aimed doorway, a held angle, a peek)
        // is quicker to react to and its first aim is closer: `placed` 1 dead on, 0 at SMART.placed deg off and beyond
        const a = anglesTo(eyeOf(me), partPoints(e).chest), off = Math.hypot(wrap(a.yaw - me.yaw) * Math.cos(a.pitch), a.pitch - me.pitch) / DEG;
        m.placed = bot.graph ? Math.max(0, 1 - off / SMART.placed) * bot.P.place : 0;   // (better players place it better: by tier)
        m.react = Math.max(SENSE.reactMin, T.reaction * (1 + SENSE.reactVary * (bot.rng() * 2 - 1)) * (recent && m.wasNoticed ? SENSE.reacquire : 1) * (1 - SMART.placedReact * m.placed));
      }
      // his heading as it last saw him (over its last 0.3 s of him)
      if (m.pos && now - m.at < 0.1) { m.vx = (m.vx ?? 0) * 0.85 + (e.x - m.pos.x) / dt * 0.15; m.vz = (m.vz ?? 0) * 0.85 + (e.z - m.pos.z) / dt * 0.15; } else { m.vx = 0; m.vz = 0; }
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
  // hearing (through walls quieter and vaguer): the nearest sound in the last second is what it turns to and walks to; it
  // remembers each enemy's last heard spot (it fires only at what it sees)
  for (const h of hears(me, events, enemies, bot.rng, bot.graph ? sim.world : null)) {
    const d = Math.hypot(h.x - me.x, h.z - me.z);
    if (!bot.heard || d < bot.heard.d || now - bot.heard.t > 1) bot.heard = { ...h, d, t: now, prevD: bot.heard && now - bot.heard.t < 2 ? bot.heard.d : null };
  }

  let want = null;   // where the look should go: { yaw, pitch }
  let move = null;   // where it walks: a world direction { x, z }, or null

  if (best) {
    want = aimAt(bot, me, best, dt);
    shootAt(bot, me, best, now);
    bot.idleFor = 0;
    if (bot.mode !== 'fight') { bot.mode = 'fight'; bot.modeAt = now; bot.cover = null; bot.path = null; bot.strafeT = 0; bot.peek = null; bot.hunt = null; bot.ambush = null; bot.fightRoll = bot.graph ? bot.rng() : 1; }
    bot.lastFight = { t: now, at: { x: me.x, y: me.y, z: me.z }, foe: best.e.id };
    move = fightMove(bot, sim, me, best, now, dt);
  } else if ((bot.through = throughCover(bot, sim, me, now))) {
    // THROUGH COVER: it stands and fires at where it last saw him (THROUGH)
    const t = bot.through;
    bot.target = null; bot.idleFor = 0; cmd.ads = t.d >= bot.T.ads;
    want = t.want;
    const L = me.gun, A = L.guns[L.current], off = Math.hypot(wrap(me.yaw + (L.aim?.yaw || 0) - t.want.yaw) * Math.cos(t.want.pitch), me.pitch + (L.aim?.pitch || 0) - t.want.pitch);
    if (!L.reload && A.mag > 0 && L.state !== 'LOW' && off <= (bot.T.tol + 1) * DEG && now >= bot.nextPress) {
      cmd.fire = true; bot.nextPress = now + (GUNS[L.current].auto ? 0 : bot.T.tap);
      if (L.count !== t.m.thruN) { t.m.thruN = L.count; t.m.thruLeft--; bot.stats.through++; }
    }
  } else {
    bot.target = null; bot.burstLeft = 0; cmd.ads = false; bot.idleFor += dt;
    const r = roam(bot, sim, me, now, dt);
    want = r.want; move = r.move;
    if (r.ads) cmd.ads = true;
    if (r.crouch) cmd.crouch = true;
    if (r.use) cmd.use = true;
    if (r.throw) cmd.throw = true;
  }
  if (bot.crouch) cmd.crouch = true;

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
    cmd.sprint = !!move.sprint && cmd.f > 0.7 && !cmd.ads && !cmd.crouch;
  }
  if (cmd.crouch) bot.stats.crouched += dt;
  watchStuck(bot, me, now, dt, !!move && !best && !bot.door);
  sim.command(bot.id, cmd);
  return cmd;
}

// THROUGH COVER: the man it lost most recently, if it noticed him, lost him THROUGH.after..memory s ago, and a round from its eye to
// where it last saw him (a step along his heading) would get there through cover (no wall, two layers at most, THROUGH.kept of it
// left) that it can't see through: { m, want, d }, else null. Only its memory: never where he is now.
function throughCover(bot, sim, me, now) {
  const L = me.gun, g = GUNS[L.current];
  let pick = null;
  for (const m of bot.mem.values()) {
    if (!m.wasNoticed || !m.pos || m.parts) continue;   // (m.parts: in view now)
    const lost = now - m.at;
    if (lost < THROUGH.after || lost > THROUGH.memory) continue;
    if (m.thruAt !== m.at) {   // a fresh loss: its roll and its string
      m.thruAt = m.at; m.thruLeft = rollOf(m.at, bot.seed) < (THROUGH.chance[bot.tier] ?? 1) ? (g.pellets ? THROUGH.rounds.pellets : g.auto ? THROUGH.rounds.auto : THROUGH.rounds.semi) : 0;
    }
    if (m.thruLeft <= 0) continue;
    if (!pick || m.at > pick.at) pick = m;
  }
  if (!pick) return null;
  const lead = Math.min(THROUGH.lead, now - pick.at);
  const at = { x: pick.pos.x + (pick.vx || 0) * lead, y: pick.pos.y + 1.2, z: pick.pos.z + (pick.vz || 0) * lead };
  const eye = eyeOf(me), d = Math.hypot(at.x - eye.x, at.y - eye.y, at.z - eye.z);
  if (g.pellets && d > THROUGH.pelletRange) return null;
  // sight would show him: it's not cover (it's hunting him round a corner, the fight plan's)
  if (clearLine(sim.world, eye, at)) return null;
  const dir = { x: (at.x - eye.x) / d, y: (at.y - eye.y) / d, z: (at.z - eye.z) / d };
  const r = fireRound(sim.world, [], L.current, eye, dir, d);
  if (r.stop !== 'range' || !r.layers || r.kept < THROUGH.kept) return null;
  return { m: pick, want: anglesTo(eye, at), d };
}

// a roll from a time and a seed (its own: the bot's rng stream stays as it was)
const rollOf = (t, seed) => { let h = (Math.round(t * 1000) * 2654435761 ^ (seed * 40503)) >>> 0; h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0; return ((h ^ (h >>> 13)) >>> 0) / 4294967296; };

function memOf(bot, id) {
  let m = bot.mem.get(id);
  if (!m) bot.mem.set(id, m = { seenFor: 0, noticed: false, at: -Infinity, pos: null, vx: 0, vz: 0, dealt: 0, reloadingUntil: -1 });
  return m;
}

// what the step's events tell it: its own hits (hitmarkers), a man's reload heard, a respawn (a new round: it starts over)
function news(bot, me, ev, now) {
  if (ev.type === 'shot' && ev.by === bot.id) for (const h of ev.hits) memOf(bot, h.target).dealt += h.damage;
  else if (ev.type === 'spawn') {
    if (ev.id === bot.id) restart(bot, now);
    else { const m = memOf(bot, ev.id); Object.assign(m, { pos: null, dealt: 0, at: -Infinity, noticed: false, seenFor: 0, reloadingUntil: -1 }); }
  } else if (ev.type === 'down' && ev.id !== bot.id) { const m = memOf(bot, ev.id); m.pos = null; m.at = -Infinity; }
  else if (ev.type === 'reload' && ev.phase === 'start' && ev.by !== bot.id && ev.radius && Math.hypot(ev.x - me.x, ev.z - me.z) <= ev.radius) {
    memOf(bot, ev.by).reloadingUntil = now + (ev.time || 1.8);   // it heard the magazine come out
  }
}
function restart(bot, now) {
  bot.mem.clear(); bot.heard = null; bot.target = null; bot.path = null; bot.cover = null; bot.post = null; bot.visited.clear(); bot.recent.length = 0;
  bot.mode = 'hold'; bot.modeAt = now; bot.roundAt = now; bot.look = null; bot.burstLeft = 0; bot.pushing = false;
  bot.peek = null; bot.peeks.length = 0; bot.hunt = null; bot.ambush = null; bot.door = null; bot.slice = null; bot.hurt = null; bot.crouch = false; bot.hp.length = 0;
  bot.holdUntil = now + PLAN.roundHold[0] + bot.rng() * (PLAN.roundHold[1] - PLAN.roundHold[0]);
  bot.stuck.t = 0; bot.stuck.n = 0; bot.stuck.side = 0;
  bot.wantSlot = 2;   // the Draco out first (its slot), if it has one (THE LICK refuses it with a heavy bag: p.oneHand)
}
const setMode = (bot, mode, now) => { if (bot.mode !== mode) { bot.mode = mode; bot.modeAt = now; bot.path = null; bot.look = null; } };

// ---- the aim and the trigger (bot v1) ----
function aimAt(bot, me, best, dt) {
  const T = bot.T, L = me.gun, e = best.e;
  if (bot.target !== e.id) {   // a new target: a fresh miss, a fresh pick of where to aim
    bot.target = e.id;
    const first = (T.error * DEG + 2 * T.spot / Math.max(1, best.d)) * (1 - SMART.placedAim * (best.m.placed || 0));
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
  const tol = T.tol + (g.pellets ? g.cone * 0.6 : 0);   // (a pellet gun's cone forgives: it fires once he's inside it)
  if (g.auto) {
    if (bot.burstLeft > 0 && ready) { bot.burstLeft -= L.count - bot.lastN; bot.lastN = L.count; cmd.fire = bot.burstLeft > 0; }
    else if (ready && off <= tol * DEG && now >= bot.nextPress) { bot.burstLeft = Math.max(1, Math.round(T.burst)); bot.lastN = L.count; cmd.fire = true; bot.nextPress = now + T.tap * 2; }
  } else if (ready && off <= tol * DEG && now >= bot.nextPress) { cmd.fire = true; bot.nextPress = now + T.tap; }
}

// ---- the guns: the Draco first; the pistol when the Draco's dry (mid-fight, instead of a reload, by tier) ----
function gunChoice(bot, me, best) {
  const L = me.gun, A = L.guns[L.current], other = Object.keys(L.guns).find(k => k !== L.current);
  if (!other || L.reload) return;
  if (me.oneHand) { bot.wantSlot = 0; return; }   // THE LICK: one hand on the bag, the pistol only (its own state: it knows)
  const B = L.guns[other];
  const dry = A.mag === 0 && A.spare === 0 && (B.mag > 0 || B.spare > 0);
  const quick = best && A.mag === 0 && B.mag > 0 && best.d < 12 && (bot.swapRoll ??= bot.rng()) < bot.P.swap;
  if (dry || quick) { bot.wantSlot = GUNS[other].slot; bot.swapRoll = undefined; }
  // back to the primary (whatever it bought) when it's quiet and it has rounds; the shotgun too, it fights close anyway
  else {
    const primary = Object.keys(L.guns).find(k => GUNS[k].slot === 2), P = primary && L.guns[primary];
    if (!best && primary && L.current !== primary && (P.mag > 0 || P.spare > 0) && bot.idleFor > 2) bot.wantSlot = GUNS[primary].slot;
  }
}
// the reload: empty, or low with nobody in view a while; R again inside the window by its tier's share
function reloadChoice(bot, me, best) {
  const L = me.gun, g = GUNS[L.current], A = L.guns[L.current], cmd = bot.cmd;
  if (!L.reload) {
    bot.reloadPressed = false;
    if (bot.wantSlot || A.spare <= 0) return;
    if (A.mag === 0) cmd.reload = true;                                                   // dry: at once (walking to cover too)
    else if (!best && bot.cover && A.mag <= Math.ceil(g.mag * 0.15)) cmd.reload = true;   // out of his sight with a few left
    else if (!best && A.mag < g.mag * 0.7 && bot.idleFor > 1.5 && bot.mode !== 'peek' && bot.mode !== 'ambush') cmd.reload = true;   // quiet a while: top up
  } else if (!bot.reloadPressed && g.reload.window) {   // (the 870 loads shells: no window)
    const share = L.reload.t / L.reload.time, w = g.reload.window, mid = w[0] + (w[1] - w[0]) * (0.3 + bot.rng() * 0.4);
    if (share >= mid) { bot.reloadPressed = true; if (bot.rng() < bot.T.fast) cmd.reload = true; }
  }
}

// ---- moving in a fight: crouch, strafe, push, cover to reload, break the line when hurt ----
function fightMove(bot, sim, me, best, now, dt) {
  bot.crouch = false;
  if (!bot.nav) return null;
  const L = me.gun, A = L.guns[L.current], g = GUNS[L.current], e = best.e, m = best.m, P = bot.P;
  const threat = eyeOf(e);
  // hurt (a big loss quickly, or low while he's fresh): break the line, then come back from a new angle (the peek, away from here)
  const lost = bot.hp.length ? bot.hp[0].hp - me.hp : 0;
  const behind = HP_FULL - me.hp > m.dealt + SMART.hurtBehind;   // losing the exchange (its hitmarkers against its own health)
  if (bot.graph && !bot.cover && behind && (lost >= SMART.hurtLoss || (P.low && me.hp <= P.low)) && (bot.hurtRoll ??= bot.rng()) < P.hurt) {
    bot.cover = findCover(bot, sim, me, threat);
    if (bot.cover) { bot.cover.why = 'hurt'; bot.hurt = { at: { x: me.x, y: me.y, z: me.z }, t: now }; bot.stats.hurtBreaks++; bot.path = bot.nav.path(me, bot.cover); bot.pathI = 1; }
  }
  // out of rounds (or nearly) with him in view: cover, by its tier's habit (else it stands and reloads in the open)
  const needs = (A.mag === 0 || A.mag <= Math.ceil(g.mag * 0.15)) && A.spare > 0 && !bot.wantSlot;
  if (needs && !bot.cover && (bot.coverRoll ??= bot.rng()) < P.cover) {
    bot.cover = findCover(bot, sim, me, threat);
    if (bot.cover) { bot.cover.why = 'reload'; bot.path = bot.nav.path(me, bot.cover); bot.pathI = 1; }
  }
  if (bot.cover) {
    if (bot.cover.why === 'reload' && !needs && !L.reload) { bot.cover = null; bot.coverRoll = undefined; }
    else { const mv = follow(bot, me); if (mv) return mv; }
  }
  // push: he's reloading (heard or seen), or its hitmarkers say he's nearly down
  const hurt = m.dealt >= PLAN.hurt, reloading = now < m.reloadingUntil;
  if ((reloading || hurt) && best.d > 2.2 && (bot.pushRoll ??= bot.rng()) < P.push) {
    bot.pushing = true;
    if (!bot.path || now - bot.planAt > 0.5) plan(bot, me, e, now);
    const mv = follow(bot, me); if (mv) return mv;
  } else { bot.pushing = false; if (!reloading && !hurt) bot.pushRoll = undefined; }
  // low and he's fresh: back off out of his sight (step 5's way, for a bot without the room graph)
  if (!bot.graph && P.low && me.hp <= P.low && m.dealt < me.hp && !bot.cover && A.mag > 0 && (bot.backRoll ??= bot.rng()) < 0.5) {
    bot.cover = findCover(bot, sim, me, threat);
    if (bot.cover) { bot.path = bot.nav.path(me, bot.cover); bot.pathI = 1; return follow(bot, me); }
  }
  // crouch behind low cover: if crouched it still sees him (its eye over the cover) while its body hides, it fights crouched
  if (bot.graph && bot.fightRoll < P.crouch) {
    if (now >= (bot.crouchCheck ?? 0)) {
      bot.crouchCheck = now + 0.25;
      const chest = partPoints(e).chest, low = { x: me.x, y: me.y + FOOT.crouch.eye, z: me.z }, body = { x: me.x, y: me.y + 0.7, z: me.z };
      bot.lowCover = clearLine(sim.world, low, chest) && !clearLine(sim.world, threat, body);
    }
    if (bot.lowCover) { bot.crouch = true; return null; }   // planted, crouched behind it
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

// ---- out of a fight ----
function roam(bot, sim, me, now, dt) {
  if (!bot.nav) {   // no map: it stands and turns toward what it last saw or heard (bot v1)
    const lost = [...bot.mem.values()].filter(m => m.pos && now - m.at < SENSE.memory).sort((a, b) => b.at - a.at)[0];
    const look = lost ? { ...lost.pos, y: lost.pos.y + 1.4 } : bot.heard && now - bot.heard.t < 3 ? bot.heard : null;
    if (!look) return {};
    const a = anglesTo(eyeOf(me), look); return { want: { yaw: a.yaw, pitch: a.pitch * 0.5 } };
  }
  bot.pushing = false; bot.coverRoll = undefined; bot.backRoll = undefined; bot.crouch = false;
  // what it knows: where it last saw someone, most recently, and the last sound
  let seen = null;
  for (const [id, m] of bot.mem) if (m.pos && now - m.at < PLAN.search && (!seen || m.at > seen.m.at)) seen = { id, m };
  const heard = bot.heard && now - bot.heard.t < PLAN.heard ? bot.heard : null;
  const fresh = bot.heard && now - bot.heard.t < 0.8 ? bot.heard : null;

  // cover it took in the fight (to reload, or hurt): get there; then a new angle on him (a peek away from where it was hurt)
  if (bot.cover) {
    const mv = follow(bot, me);
    if (mv) return { want: seen ? lookAt(me, { ...seen.m.pos, y: seen.m.pos.y + HEAD }) : lookAlong(bot, me), move: mv };
    const L = me.gun;
    if (L.reload || (bot.cover.since ??= now) > now - 0.8) return { want: seen ? lookAt(me, { ...seen.m.pos, y: seen.m.pos.y + HEAD }) : null };
    bot.cover = null; bot.hurtRoll = undefined;
    if (seen && bot.graph) { startPeek(bot, sim, me, seen, now); }
  }
  if (!bot.graph) return roamStep5(bot, sim, me, now, seen, heard, fresh);
  // a mode's own plan first (THE LICK: src/lick/bots.js): loot, bank, pass, hunt carriers; it hands back to the fight plan (peek,
  // hunt, investigate) when it returns null
  if (bot.lick) { const r = bot.lick.roam(bot, sim, me, now, dt, { seen, heard, fresh }); if (r) return r; }

  // a sound newer than what it saw: it goes after (or waits for) the sound
  const soundFirst = heard && (!seen || heard.t > seen.m.at + 1);
  // PEEK: it just lost him, it peeks the corner (its tier's share; its tier's number of peeks)
  if (bot.mode === 'fight' && seen && !soundFirst) {
    if (bot.rng() < bot.P.peek && now - seen.m.at < SMART.peekWindow) startPeek(bot, sim, me, seen, now);
    if (bot.mode !== 'peek') startHunt(bot, sim, me, seen, now);
  }
  if (bot.mode === 'peek') {
    if (soundFirst && heard.t > bot.modeAt) setMode(bot, 'investigate', now);
    else { const r = doPeek(bot, sim, me, now, seen); if (r) return r; }
  }
  if (bot.mode === 'hunt') {
    if (soundFirst && heard.t > bot.modeAt) setMode(bot, 'investigate', now);
    else { const r = doHunt(bot, sim, me, now); if (r) return r; }
  }
  // AMBUSH / INVESTIGATE: a sound
  if (heard && bot.mode !== 'investigate' && bot.mode !== 'ambush' && heard.t > bot.modeAt && !(bot.mode === 'hunt' && !soundFirst)) {
    if (!tryAmbush(bot, sim, me, heard, now)) { setMode(bot, 'investigate', now); bot.goal = { x: heard.x, y: heard.y - 1.2, z: heard.z }; }
  }
  if (bot.mode === 'ambush') { const r = doAmbush(bot, sim, me, now, heard); if (r) return r; }
  if (bot.mode === 'investigate') {
    if (heard && (!bot.goal || Math.hypot(bot.goal.x - heard.x, bot.goal.z - heard.z) > 1.5) && heard.t > (bot.goalT ?? -1)) { bot.goal = { x: heard.x, y: heard.y - 1.2, z: heard.z }; bot.goalT = heard.t; bot.path = null; bot.look = null; }
    if (bot.goal) {
      if (!bot.path && !bot.look) plan(bot, me, bot.goal, now);
      const w = walk(bot, sim, me, now, fresh);
      if (w) return { ...w, move: w.move && { ...w.move, sprint: bot.P.sprint && pathLeft(bot, me) > 8 && !bot.slice } };
      if (!bot.look) startSweep(bot, me, now, sim);
      const s = sweep(bot, now);
      if (s) return { want: s };
    }
    bot.heard = null; bot.goal = null; setMode(bot, 'patrol', now); bot.post = null;
  }
  // a fresh sound with nothing better to do: turn to it
  if (fresh && bot.mode === 'hold') return { want: lookAt(me, fresh, 0.5) };
  // HOLD (a round's start, or at a post): corners glanced, then the doorways held
  if (bot.mode === 'hold') {
    if (!bot.look) startSweep(bot, me, now, sim);
    const w = sweep(bot, now);
    if (w && (now < bot.holdUntil || bot.lookI < bot.mustLook)) return { want: w };
    if (now < bot.holdUntil && bot.look?.length) return { want: bot.look[bot.look.length - 1] };
    setMode(bot, 'patrol', now); bot.post = null;
  }
  // PATROL: a room picked at random, weighted
  if (bot.mode !== 'patrol') setMode(bot, 'patrol', now);
  if (!bot.post) {
    bot.post = pickRoom(bot, me, now);
    if (!bot.post) return {};
    plan(bot, me, bot.post.at, now);
    if (!bot.path) { bot.visited.set(bot.post.room, now); bot.post = null; return {}; }
  }
  const w = walk(bot, sim, me, now, fresh);
  if (w) return { ...w, move: w.move && { ...w.move, sprint: bot.P.sprint && pathLeft(bot, me) > 6 && !bot.slice } };
  bot.visited.set(bot.post.room, now); bot.recent.push(bot.post.room); if (bot.recent.length > 3) bot.recent.shift();
  setMode(bot, 'hold', now); bot.holdUntil = now + bot.P.hold * (0.7 + 0.6 * bot.rng());
  startSweep(bot, me, now, sim);   // (at the post: its corners, then its doorways)
  bot.post = null;
  return {};
}

// step 5's search and patrol (no room graph): the last-seen spot or the sound, then nearest-first rooms
function roamStep5(bot, sim, me, now, seen, heard, fresh) {
  let clue = seen ? { pos: seen.m.pos, t: seen.m.at, seen: true, m: seen.m } : null;
  if (heard && (!clue || heard.t > clue.t + 1)) clue = { pos: { x: heard.x, y: heard.y - 1.2, z: heard.z }, t: heard.t, seen: false };
  if (clue && (bot.mode !== 'hold' || clue.t > bot.modeAt)) {
    if (bot.mode !== (clue.seen ? 'search' : 'investigate') || !bot.goal || Math.hypot(bot.goal.x - clue.pos.x, bot.goal.z - clue.pos.z) > 1.5) {
      bot.mode = clue.seen ? 'search' : 'investigate'; bot.modeAt = now;
      bot.goal = clue.pos; bot.path = null; bot.look = null;
    }
    if (!bot.path && !bot.look) plan(bot, me, bot.goal, now);
    const mv = follow(bot, me);
    if (mv) {
      const at = fresh ? anglesTo(eyeOf(me), fresh) : lookAlong(bot, me);
      return { want: { yaw: at.yaw, pitch: fresh ? at.pitch * 0.5 : 0 }, move: { ...mv, sprint: !clue.seen && bot.P.sprint && pathLeft(bot, me) > 8 } };
    }
    if (!bot.look) startSweep(bot, me, now, sim);
    const w = sweep(bot, now);
    if (w) return { want: w };
    if (clue.m) clue.m.pos = null; else bot.heard = null;
    bot.mode = 'patrol'; bot.look = null; bot.post = null;
  }
  if (fresh && bot.mode !== 'patrol') return { want: lookAt(me, fresh, 0.5) };
  if (bot.mode === 'hold') {
    if (!bot.look) startSweep(bot, me, now, sim);
    const w = sweep(bot, now);
    if (w && (now < bot.holdUntil || bot.lookI < bot.mustLook)) return { want: w };
    if (now < bot.holdUntil && bot.look?.length) return { want: bot.look[bot.look.length - 1] };
    bot.mode = 'patrol'; bot.post = null; bot.look = null;
  }
  if (!bot.posts?.length) return {};
  if (!bot.post) {
    let left = bot.posts.filter(p => !bot.visited.has(p.room));
    if (!left.length) { bot.visited.clear(); left = bot.posts; }
    left.sort((a, b) => cost(a.at, me) - cost(b.at, me));
    bot.post = left[Math.min(left.length - 1, bot.rng() < 0.25 ? 1 : 0)];
    plan(bot, me, bot.post.at, now);
    if (!bot.path) { bot.visited.set(bot.post.room, now); bot.post = null; return {}; }
  }
  const mv = follow(bot, me);
  if (mv) { const a = fresh ? anglesTo(eyeOf(me), fresh) : lookAlong(bot, me); return { want: { yaw: a.yaw, pitch: fresh ? a.pitch * 0.5 : 0 }, move: { ...mv, sprint: bot.P.sprint && pathLeft(bot, me) > 6 } }; }
  bot.visited.set(bot.post.room, now);
  bot.mode = 'hold'; bot.modeAt = now; bot.look = null; bot.holdUntil = now + bot.P.hold * (0.7 + 0.6 * bot.rng());
  startSweep(bot, me, now, sim);
  bot.post = null;
  return {};
}
const cost = (a, b) => Math.hypot(a.x - b.x, a.z - b.z) + Math.abs(a.y - b.y) * 4;

// PATROL: the next room by weight: its doorways (more ways in, more to watch), the bag's rooms, how long since it checked it,
// how far; never the room it's in nor its last three. A post there: the room's middle or an open spot in it
function pickRoom(bot, me, now) {
  const G = bot.graph, here = G.roomOf(me.x, me.y, me.z);
  const cands = [];
  let sum = 0;
  for (const r of G.rooms) {
    if (!r.post || r.i === here || bot.recent.includes(r.name)) continue;
    // stale: how long since it checked it (a room not checked this round, since the round began, plus a head start): grows
    // without end, so every room comes up in time however few its doorways
    const since = (now - (bot.visited.get(r.name) ?? bot.roundAt - SMART.staleStart)) / SMART.stale;
    const unseen = bot.visited.has(r.name) ? 1 : SMART.unchecked;   // not yet checked this round: well ahead
    const w = unseen * (1 + 0.5 * r.exits.length + (SMART.bag.includes(r.name) ? 1.5 : 0)) * (0.1 + since * since) / (1 + cost(r.post.at, me) / 10);
    cands.push({ r, w }); sum += w;
  }
  if (!cands.length) return null;
  let x = bot.rng() * sum, pick = cands[cands.length - 1].r;
  for (const c of cands) { if ((x -= c.w) <= 0) { pick = c.r; break; } }
  let at = pick.post.at;
  if (pick.spots.length && bot.rng() < 0.5) { const s = pick.spots[Math.floor(bot.rng() * pick.spots.length)]; at = bot.nav.pos(s); }
  return { room: pick.name, i: pick.i, at, angles: pick.post.angles, corners: null, exits: pick.exits };
}

// ---- PEEK: from cover, out to a spot that sees where he was, a moment, and back; never the same angle twice running ----
function startPeek(bot, sim, me, seen, now) {
  const quota = bot.P.peeks;
  const done = bot.peeks.filter(p => now - p.t < 6).length;
  if (done >= quota) return false;
  const target = { x: seen.m.pos.x, y: seen.m.pos.y + 1.2, z: seen.m.pos.z };
  const spot = peekSpot(bot, sim, me, target, now);
  if (!spot) return false;
  setMode(bot, 'peek', now);
  bot.peek = { from: { x: me.x, y: me.y, z: me.z }, to: spot, target, phase: 'out', t: now, foe: seen.id };
  bot.path = bot.nav.path(me, spot); bot.pathI = 1;
  bot.peeks.push({ x: spot.x, z: spot.z, t: now });
  bot.stats.peeks++;
  return true;
}
// a spot near it that sees the target (at eye height), not seen from where it stands now (a corner to come round), not one it
// peeked from lately, and (after being hurt) away from where it was hurt; the nearest such, a little off the line to him
function peekSpot(bot, sim, me, target, now) {
  const [r0, r1] = SMART.peekReach, ids = bot.nav.around(me.x, me.y, me.z, r1);
  let best = null, bd = Infinity;
  const stride = Math.max(1, Math.floor(ids.length / 40));
  for (let k = bot.rng() * stride | 0; k < ids.length; k += stride) {
    const p = bot.nav.pos(ids[k]), d = Math.hypot(p.x - me.x, p.z - me.z);
    if (d < r0 || d >= bd || Math.abs(p.y - me.y) > 0.5) continue;
    if (bot.peeks.some(q => now - q.t < 6 && Math.hypot(q.x - p.x, q.z - p.z) < SMART.repeek)) continue;
    if (bot.hurt && now - bot.hurt.t < 8 && Math.hypot(p.x - bot.hurt.at.x, p.z - bot.hurt.at.z) < SMART.hurtAway) continue;
    if (Math.hypot(p.x - target.x, p.z - target.z) < 2) continue;
    if (!clearLine(sim.world, { x: p.x, y: p.y + FOOT.eye, z: p.z }, target)) continue;
    if (!bot.nav.straight(me, p)) continue;   // a step out, not a walk round
    best = p; bd = d;
  }
  return best;
}
function doPeek(bot, sim, me, now, seen) {
  const K = bot.peek;
  if (!K) { setMode(bot, 'hunt', now); return null; }
  const aim = lookAt(me, K.target);
  if (K.phase === 'out') {
    const mv = follow(bot, me);
    if (mv && now - K.t < 2.5) return { want: aim, move: mv, ads: me.gun.state !== 'LOW' && Math.hypot(K.target.x - me.x, K.target.z - me.z) >= bot.T.ads };
    K.phase = 'hold'; K.until = now + between(bot.rng, SMART.peekHold);
  }
  if (K.phase === 'hold') {
    if (now < K.until) return { want: aim, ads: Math.hypot(K.target.x - me.x, K.target.z - me.z) >= bot.T.ads };
    K.phase = 'back'; bot.path = bot.nav.path(me, K.from); bot.pathI = 1; K.t = now;
  }
  if (K.phase === 'back') {
    const mv = follow(bot, me);
    if (mv && now - K.t < 2.5) return { want: aim, move: mv };
    K.phase = 'wait'; K.until = now + between(bot.rng, SMART.peekWait);
  }
  if (K.phase === 'wait') {
    if (now < K.until) return { want: aim, crouch: false };
    // again from another spot, or (its peeks spent, or no spot) hunt for him
    bot.peek = null;
    if (seen && startPeek(bot, sim, me, seen, now)) return { want: aim };
    if (seen) startHunt(bot, sim, me, seen, now); else setMode(bot, 'patrol', now);
  }
  return null;
}

// ---- HUNT: where he went from where it lost him: the ways out of that room, weighted, each looked through ----
function startHunt(bot, sim, me, seen, now) {
  const G = bot.graph, m = seen.m, P = bot.P;
  setMode(bot, 'hunt', now);
  bot.stats.hunts++;
  const room = G.roomOf(m.pos.x, m.pos.y, m.pos.z), list = [];
  // first where he was (unless it's right here)
  if (Math.hypot(m.pos.x - me.x, m.pos.z - me.z) > 2) list.push({ at: m.pos, look: { x: m.pos.x + (m.vx || 0), y: m.pos.y + HEAD, z: m.pos.z + (m.vz || 0) } });
  if (room >= 0) {
    const speed = Math.hypot(m.vx || 0, m.vz || 0), heard = bot.heard && bot.heard.t > m.at ? bot.heard : null;
    const exits = G.rooms[room].exits.map(x => {
      const dx = x.at.x - m.pos.x, dz = x.at.z - m.pos.z, d = Math.hypot(dx, dz) || 1;
      let w = 1 / (1 + d / 4);
      if (P.weighted) {
        if (speed > 0.5) w *= 1 + 2.5 * Math.max(0, (dx * m.vx + dz * m.vz) / (d * speed));   // the way he was heading
        if (heard) { const far = G.rooms[x.to].post?.at || x.at; if (Math.hypot(heard.x - far.x, heard.z - far.z) < 5 || Math.hypot(heard.x - x.at.x, heard.z - x.at.z) < 3) w *= 4; }
      } else w = bot.rng();
      return { x, w };
    }).sort((a, b) => b.w - a.w).slice(0, P.exits);
    for (const { x } of exits) {
      const beyond = G.rooms[x.to].post?.at || x.at;
      // stand just this side of the way out and look through it at head height
      const dx = x.at.x - m.pos.x, dz = x.at.z - m.pos.z, d = Math.hypot(dx, dz) || 1;
      const stand = { x: x.at.x - dx / d * 0.8, y: m.pos.y, z: x.at.z - dz / d * 0.8 };
      list.push({ at: stand, look: { x: beyond.x, y: beyond.y + HEAD, z: beyond.z }, through: x });
    }
  }
  bot.hunt = { list, i: 0, until: now + SMART.hunt, room };
  if (bot.mem.get(seen.id)) bot.mem.get(seen.id).pos = null;   // spent: the hunt carries it now
}
function doHunt(bot, sim, me, now) {
  const H = bot.hunt;
  if (!H || H.i >= H.list.length || now > H.until) { bot.hunt = null; setMode(bot, 'patrol', now); bot.post = null; return null; }
  const S = H.list[H.i];
  if (!bot.path && !bot.look) { plan(bot, me, S.at, now); if (!bot.path) { H.i++; return { want: lookAt(me, S.look) }; } }
  const w = walk(bot, sim, me, now, null, S.look);
  if (w) return w;
  if (!bot.look) { bot.look = [lookAt(me, S.look)]; bot.lookI = 0; bot.lookT = now + SMART.huntLook * (0.7 + 0.6 * bot.rng()); bot.mustLook = 1; }
  const s = sweep(bot, now);
  if (s) return { want: s, ads: Math.hypot(S.look.x - me.x, S.look.z - me.z) >= bot.T.ads };
  H.i++; bot.look = null; bot.path = null;
  return { want: lookAt(me, S.look) };
}

// ---- AMBUSH: it hears him coming from another room: it holds the doorway he'll come through, at head height ----
function tryAmbush(bot, sim, me, heard, now) {
  const G = bot.graph, d = Math.hypot(heard.x - me.x, heard.z - me.z);
  if (d > SMART.ambushReach || !['step', 'shot', 'creak', 'kick', 'reload'].includes(heard.kind)) return false;
  if ((bot.ambushRoll = bot.rng()) >= bot.P.ambush) return false;
  const here = G.roomOf(me.x, me.y, me.z), there = G.roomOf(heard.x, heard.y - 1.2, heard.z);
  if (here < 0 || there === here) return false;
  // the way in nearest the sound
  let way = null, wd = Infinity;
  for (const x of G.rooms[here].exits) { const dd = Math.hypot(x.at.x - heard.x, x.at.z - heard.z) + Math.abs(x.at.y - (heard.y - 1.2)) * 3; if (dd < wd) { wd = dd; way = x; } }
  if (!way) return false;
  const door = { x: way.at.x, y: way.at.y + HEAD, z: way.at.z };
  // where to wait: a spot in this room 2.5-6 m from the way in that sees it (an angle on it, not in front of it)
  let spot = null, sd = Infinity;
  const ids = bot.nav.around(me.x, me.y, me.z, 5), stride = Math.max(1, Math.floor(ids.length / 40));   // (at most ~40 looked at)
  for (let k = bot.rng() * stride | 0; k < ids.length; k += stride) {
    const s = ids[k];
    if (G.label[s] !== here) continue;
    const p = bot.nav.pos(s), dw = Math.hypot(p.x - way.at.x, p.z - way.at.z);
    if (dw < 2.5 || dw > 6) continue;
    const score = Math.hypot(p.x - me.x, p.z - me.z) + Math.abs(dw - 4) * 0.5;
    if (score >= sd) continue;
    if (!clearLine(sim.world, { x: p.x, y: p.y + FOOT.eye, z: p.z }, door)) continue;
    spot = p; sd = score;
  }
  if (!spot) return false;
  setMode(bot, 'ambush', now);
  // crouched, if its tier does and it still sees the doorway from a crouch
  const crouch = bot.rng() < bot.P.crouch && clearLine(sim.world, { x: spot.x, y: spot.y + FOOT.crouch.eye, z: spot.z }, door);
  bot.ambush = { spot, door, until: now + between(bot.rng, SMART.ambushHold), heardT: heard.t, d, crouch };
  bot.path = bot.nav.path(me, spot); bot.pathI = 1;
  bot.stats.ambushes++;
  return true;
}
function doAmbush(bot, sim, me, now, heard) {
  const A = bot.ambush;
  if (!A) { setMode(bot, 'patrol', now); return null; }
  // still hearing him coming: hold on
  if (heard && heard.t > A.heardT) { A.heardT = heard.t; A.until = Math.max(A.until, now + 1.2); }
  if (now > A.until) { bot.ambush = null; setMode(bot, 'investigate', now); bot.goal = heard ? { x: heard.x, y: heard.y - 1.2, z: heard.z } : null; return null; }
  const aim = lookAt(me, A.door), far = Math.hypot(A.door.x - me.x, A.door.z - me.z);
  const mv = follow(bot, me);
  if (mv) return { want: aim, move: mv };
  return { want: aim, ads: far >= bot.T.ads, crouch: A.crouch };
}

// ---- the look round a spot: at a post a glance into each corner of its room, then its ways in held; anywhere else its four
// longest sight lines (of eight), each a moment ----
function startSweep(bot, me, now, sim) {
  const post = bot.post && Math.hypot(bot.post.at.x - me.x, bot.post.at.z - me.z) < 1 ? bot.post : null;
  let looks;
  if (post && bot.graph) {
    const room = ROOMS[post.i], c = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([a, b]) => ({ x: room.box[a][0], y: room.floor + 0.9, z: room.box[b][1] }));
    looks = [...c.map(p => ({ ...lookAt(me, p), t: PLAN.glance })), ...post.exits.slice().sort((a, b) => b.n - a.n).slice(0, 3).map(x => ({ ...lookAt(me, { x: x.at.x, y: x.at.y + HEAD, z: x.at.z }), t: PLAN.sweep }))];
    bot.mustLook = 4;
  } else if (post) {
    looks = [...post.corners.map(yaw => ({ yaw, pitch: 0, t: PLAN.glance })), ...post.angles.map(yaw => ({ yaw, pitch: 0, t: PLAN.sweep }))];
    bot.mustLook = post.corners.length;
  } else {
    const yaws = [];
    for (let k = 0; k < 8; k++) {
      const yaw = me.yaw + k * Math.PI / 4, d = { x: -Math.sin(yaw), y: 0, z: -Math.cos(yaw) };
      const h = sim.world.castRound(eyeOf(me), d, 20).find(x => x.material !== 'GLASS' && x.material !== 'SEE-THROUGH');
      yaws.push({ yaw, far: h ? h.distance : 20 });
    }
    looks = yaws.sort((a, b) => b.far - a.far).slice(0, 4).map(o => ({ yaw: o.yaw, pitch: 0, t: PLAN.sweep }));
    bot.mustLook = 0;
  }
  bot.look = looks; bot.lookI = 0; bot.lookT = now + looks[0].t * (0.7 + 0.6 * bot.rng());
}
function sweep(bot, now) {
  if (!bot.look || bot.lookI >= bot.look.length) return null;
  if (now >= bot.lookT) {
    bot.lookI++;
    if (bot.lookI >= bot.look.length) return null;
    bot.lookT = now + (bot.look[bot.lookI].t ?? PLAN.sweep) * (0.7 + 0.6 * bot.rng());
  }
  const l = bot.look[bot.lookI];
  return { yaw: l.yaw, pitch: l.pitch ?? 0 };
}
const lookAt = (me, p, pitchK = 1) => { const a = anglesTo(eyeOf(me), p); return { yaw: a.yaw, pitch: a.pitch * pitchK }; };

// ---- walking: the path, the doors on it, and the look (slicing the pie near a doorway; else along the path or at `aimAt`) ----
// { move, want } while it has somewhere to go, or null once there
function walk(bot, sim, me, now, fresh, aimAt = null) {
  const d = doorStep(bot, sim, me, now);
  if (d) return d;
  const mv = follow(bot, me);
  if (!mv) { bot.slice = null; return null; }
  const s = bot.graph ? sliceLook(bot, sim, me, now) : null;
  const want = fresh ? lookAt(me, fresh, 0.5) : s ? lookAt(me, s) : aimAt ? lookAt(me, aimAt) : lookAlong(bot, me);
  return { move: mv, want };
}
// SLICE THE PIE: within SMART.slice m of a doorway on its path into another room, it pre-aims, at head height, the corner or way
// in of that room it can't see yet nearest the doorway's line (the edge it's about to clear); its tier's share of rooms
function sliceLook(bot, sim, me, now) {
  const G = bot.graph, P = bot.path;
  if (!P) return null;
  const here = G.roomOf(me.x, me.y, me.z);
  // the first point on the path in another room, within reach
  let next = -1, along = 0, prev = me, cross = null;
  for (let i = bot.pathI; i < P.length && along < SMART.slice + 3; i++) {
    along += Math.hypot(P[i].x - prev.x, P[i].z - prev.z);
    const r = G.roomOfSpot(P[i].id ?? -1); if (r >= 0 && r !== here) { next = r; cross = { x: (P[i].x + prev.x) / 2, z: (P[i].z + prev.z) / 2 }; break; }
    prev = P[i];
  }
  if (next < 0) { bot.slice = null; return null; }
  // the opening its path goes through (nearest where the path crosses), and only if it lies ahead along its way
  const way = G.rooms[here]?.exits.filter(x => x.to === next).sort((a, b) => Math.hypot(a.at.x - cross.x, a.at.z - cross.z) - Math.hypot(b.at.x - cross.x, b.at.z - cross.z))[0];
  if (!way || Math.hypot(way.at.x - me.x, way.at.z - me.z) > SMART.slice) { bot.slice = null; return null; }
  const t = P[bot.pathI], ahead = Math.atan2(-(t.x - me.x), -(t.z - me.z)), toWay = Math.atan2(-(way.at.x - me.x), -(way.at.z - me.z));
  if (Math.abs(wrap(toWay - ahead)) > SMART.sliceSpan * DEG && Math.hypot(way.at.x - me.x, way.at.z - me.z) > 1) return null;
  if (!bot.slice || bot.slice.room !== next) {
    bot.slice = { room: next, on: bot.rng() < bot.P.slice, at: null, t: 0 };
    if (bot.slice.on) bot.stats.slices++;
  }
  const S = bot.slice;
  if (!S.on) return null;
  S.close = Math.hypot(way.at.x - me.x, way.at.z - me.z) < SMART.sliceNear;
  if (!S.close) return null;   // (further off it looks along its way: holding a doorway from afar cost it fights, 12-18)
  if (now >= S.t) {
    S.t = now + SMART.sliceEvery;
    // what comes into view as it passes the doorway: the room's corners and other ways in that the doorway itself sees; of those
    // it can't see yet, the one nearest the doorway's line (the edge it clears next); all seen, or none: the doorway
    const room = ROOMS[next], eye = eyeOf(me), dir = Math.atan2(-(way.at.x - me.x), -(way.at.z - me.z));
    const door = { x: way.at.x, y: way.at.y + HEAD, z: way.at.z };
    if (!S.cands) {
      const inset = (a, lo, hi) => Math.min(hi - 0.4, Math.max(lo + 0.4, a));
      S.cands = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([a, b]) => ({ x: inset(room.box[a][0], room.box[0][0], room.box[1][0]), y: room.floor + HEAD, z: inset(room.box[b][1], room.box[0][1], room.box[1][1]) }))
        .concat(G.rooms[next].exits.filter(x => x !== way && x.to !== here).map(x => ({ x: x.at.x, y: x.at.y + HEAD, z: x.at.z })))
        .filter(c => clearLine(sim.world, { x: door.x, y: door.y + 0.05, z: door.z }, c));
    }
    // (further than SMART.sliceNear from the doorway it holds the doorway itself; its view cone stays on its way in)
    let pick = null, pa = Infinity;
    if (S.close) for (const c of S.cands) {
      const a = Math.abs(wrap(Math.atan2(-(c.x - me.x), -(c.z - me.z)) - dir));
      if (a > SMART.sliceSpan * DEG || clearLine(sim.world, eye, c)) continue;   // too far off its way, or already in view
      if (a < pa) { pa = a; pick = c; }
    }
    S.at = pick || door;
  }
  return S.at;
}
// DOORS: a shut outside door across its way: stand before it, open it the slow quiet way (hold use) or kick it when it's chasing
// (its tier's share), wait for it to swing, walk on
function doorStep(bot, sim, me, now) {
  const doors = sim.world.doors;
  if (!doors || !bot.path) return null;
  let D = bot.door;
  if (!D) {
    const t = bot.path[Math.min(bot.path.length - 1, bot.pathI)];
    for (const d of doors.list) {
      if (d.state === 'open' || (d.state === 'opening' && d.t > 0.6)) continue;
      if (Math.hypot(d.cx - me.x, d.cz - me.z) > 3 || !crosses(me, t, d)) continue;
      const side = sideOf(d, me), stand = { x: d.cx + side.x * SMART.door.stand, y: me.y, z: d.cz + side.z * SMART.door.stand };
      const chasing = bot.mode === 'hunt' || bot.mode === 'peek' || bot.mode === 'fight' || bot.pushing;
      D = bot.door = { d, stand, kick: d.kind !== 'rollup' && chasing && bot.rng() < bot.P.kick, t: now, phase: 'to' };
      break;
    }
    if (!D) return null;
  }
  const d = D.d, aim = { x: d.cx, y: d.bottom + 1.1, z: d.cz };
  if (d.state === 'open' || (d.state === 'opening' && d.t > (d.kind === 'rollup' ? 0.85 : 0.7)) || now - D.t > SMART.door.wait + 4) { bot.door = null; return null; }
  if (D.phase === 'to') {
    const dx = D.stand.x - me.x, dz = D.stand.z - me.z, l = Math.hypot(dx, dz);
    if (l > 0.3 && now - D.t < 3) return { move: { x: dx / l, z: dz / l }, want: lookAt(me, aim) };
    D.phase = 'open'; D.t = now;
  }
  // facing the leaf: use held (the quiet open), or one kick
  if (D.phase === 'open') {
    const a = lookAt(me, aim), facing = Math.abs(wrap(a.yaw - me.yaw)) < 0.25;
    if (facing) {
      if (D.kick) { bot.cmd.kick = true; D.phase = 'wait'; bot.stats.kicks++; }
      else { bot.cmd.use = true; if (d.state !== 'shut') { D.phase = 'wait'; bot.stats.opens++; } }
    }
    return { want: a };
  }
  return { want: lookAt(me, aim) };
}
// which side of the door's line the bot is on (a unit vector off the door's middle toward it)
function sideOf(d, me) {
  const along = d.yaw0 === 0 ? { x: 1, z: 0 } : { x: 0, z: 1 }, n = { x: -along.z, z: along.x };
  const s = (me.x - d.cx) * n.x + (me.z - d.cz) * n.z >= 0 ? 1 : -1;
  return { x: n.x * s, z: n.z * s };
}
// does the walk from a to b cross the door's shut leaf (its line, from its middle half its length either way)?
function crosses(a, b, d) {
  const along = d.yaw0 === 0 ? { x: 1, z: 0 } : { x: 0, z: 1 }, h = d.len / 2 + 0.2;
  const p = { x: d.cx - along.x * h, z: d.cz - along.z * h }, q = { x: d.cx + along.x * h, z: d.cz + along.z * h };
  const cr = (o, u, v) => (u.x - o.x) * (v.z - o.z) - (u.z - o.z) * (v.x - o.x);
  return cr(a, b, p) * cr(a, b, q) < 0 && cr(p, q, a) * cr(p, q, b) < 0;
}

// ---- walking a path ----
function plan(bot, me, to, now) {
  bot.path = bot.nav.path(me, to); bot.pathI = 1; bot.planAt = now; bot.planned++;
  bot.goal = { x: to.x, y: to.y, z: to.z };
  // a deadline: the path at a slow walk, and some (a door to open on the way); past it the goal is given up (watchStuck)
  bot.dueBy = now + PLAN.late + (bot.path ? pathLength(bot.path) / PLAN.latePace : 0);
}
const pathLength = P => { let d = 0; for (let i = 1; i < P.length; i++) d += Math.hypot(P[i].x - P[i - 1].x, P[i].z - P[i - 1].z) + Math.abs(P[i].y - P[i - 1].y); return d; };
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
  const P = bot.path;
  if (!P) return { yaw: me.yaw, pitch: 0 };
  const t = P[Math.min(P.length - 1, bot.pathI)];
  let x = t.x, z = t.z;
  if (Math.hypot(x - me.x, z - me.z) < 1.2 && bot.pathI + 1 < P.length) { x = P[bot.pathI + 1].x; z = P[bot.pathI + 1].z; }
  return { yaw: Math.atan2(-(x - me.x), -(z - me.z)), pitch: 0 };
}
// with a path and not getting anywhere: re-plan; again: side-step; counted for the tests
function watchStuck(bot, me, now, dt, walking) {
  const S = bot.stuck;
  S.sideT = Math.max(0, S.sideT - dt);
  if (!walking || !bot.path) { S.t = 0; S.x = me.x; S.z = me.z; return; }
  // never there, though it moves (back and forth at a spot the map thinks it can reach and its body can't): give the goal up
  if (bot.dueBy && now > bot.dueBy && (bot.mode === 'patrol' || bot.mode === 'investigate' || bot.mode === 'hunt' || bot.mode === 'lick')) {
    S.late = (S.late || 0) + 1; bot.dueBy = 0;
    if ((S.where ||= []).length < 50) S.where.push({ x: +me.x.toFixed(1), y: +me.y.toFixed(1), z: +me.z.toFixed(1), mode: bot.mode, late: true });
    if (bot.post) bot.visited.set(bot.post.room, now);
    if (bot.hunt) bot.hunt.i++;
    bot.path = null; bot.post = null; bot.goal = null; bot.look = null;
    if (bot.mode === 'investigate') { bot.heard = null; setMode(bot, 'patrol', now); }
    if (bot.lick) bot.lick.overdue?.(bot, now);
    return;
  }
  S.t += dt;
  if (Math.hypot(me.x - S.x, me.z - S.z) > 0.25) { S.t = 0; S.n = 0; S.x = me.x; S.z = me.z; return; }
  if (S.t < PLAN.stuck) return;
  S.n++; S.total++; S.most = Math.max(S.most, S.n); S.t = 0;
  if ((S.where ||= []).length < 50) S.where.push({ x: +me.x.toFixed(1), y: +me.y.toFixed(1), z: +me.z.toFixed(1), mode: bot.mode, n: S.n });
  if (S.n === 1 && bot.goal) { bot.path = bot.nav.path(me, bot.goal); bot.pathI = 1; }
  else { S.side = bot.rng() < 0.5 ? 1 : -1; S.sideT = 0.5; }
  if (S.n >= 4) { bot.path = null; bot.post = null; bot.peek = null; bot.hunt = null; bot.ambush = null; setMode(bot, 'patrol', now); S.n = 0; }   // give that goal up
}

// bots beside a sim: step the sim, then let each bot think on what that step showed it (each think timed: bot.thinkMs). A bot
// with its own `think` (another brain: the tests' frozen step-5 bot) thinks with that
export function createBotRunner(sim, bots = []) {
  const clock = typeof performance !== 'undefined' ? performance : Date;
  return {
    bots,
    step(dt) {
      const from = sim.events.length;
      sim.step(dt);
      const events = sim.events.slice(from);
      for (const b of bots) { const t = clock.now(); (b.think || thinkBot)(b, sim, dt, events); b.thinkMs = clock.now() - t; }
    },
  };
}

// the walking kit for a mode's plan (src/lick/bots.js): the same walk, path, look and modes the bot's own plan uses
export const kit = { walk, plan, lookAt, setMode, follow, pathLeft, startSweep, sweep };
