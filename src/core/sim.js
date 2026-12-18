// The simulation: every player stepped the same way from its command (movement, then the gun), then the world (the doors, the
// targets). One step is one fixed tick (core/loop.js). Its sounds and other happenings go to `events` for whoever presents them
// (audio, the view's effects, later the network). No three.js.
import { createPlayer, emptyCommand, stepPlayer, eyeHeight } from '../player/player.js';
import { lookDir } from '../player/look.js';
import { DOOR } from '../world/doors.js';
import { createLoadout, stepGun, dirOf } from '../weapons/gun.js';
import { snapshot } from './present.js';
import { DEFAULT_GUNS, SANDBOX, HP, VEST, GUNS, CORPSE_AMMO, isRifle } from '../weapons/tuning.js';
import { fireRound } from '../combat/fire.js';
import { createDummy, stepDummy, damageDummy, resetDummy } from '../combat/dummy.js';
import { ACTS } from '../body/acts.js';

export const SHOT_HEARD = 80;   // m a gunshot carries (the whole lot)
// m the gun's quieter sounds carry (a bot hears them as a player would): a reload's magazine, a dry click, a swap
export const GUN_HEARD = { reload: 8, dry: 5, swap: 4 };

export function createSim(world) {
  const { colliders, doors } = world;
  const sim = {
    world, players: [], targets: [], commands: new Map(), events: [], tick: 0, time: 0, shots: 0,
    corpses: [],   // the dead lying where they fell, until they're back up: their ammo (CORPSE_AMMO), taken once
    mods: [],   // a mode's rules (THE LICK: src/lick/game.js): { command(p, cmd) before a player's step (a mode's limits on it), player(p, cmd, dt) per player before its presses are spent, step(dt, events) after }
    friendlyFire: true,   // false: a round passes a teammate (and his side's targets: THE LICK's wheelman) untouched
    seed: 0x1c45,   // the match's seed (the hip spread's rounds; later the host's)
    addPlayer(opts) {
      const p = createPlayer(opts);
      p.team = opts.team ?? p.id; p.hp = HP; p.alive = true; p.lastHit = null;   // 200 HP, no regeneration (tuning.js HP)
      p.gun = createLoadout(opts.guns || DEFAULT_GUNS, undefined, { infinite: opts.infiniteSpare ?? SANDBOX.infiniteSpare });
      p.gun.phase = hashPhase(p.id); p.gun.seed = sim.seed ^ Math.round(hashPhase(p.id) * 1e6);   // the spread's generator
      sim.players.push(p); sim.commands.set(p.id, { ...emptyCommand(), yaw: p.yaw, pitch: p.pitch }); return p;
    },
    addDummy(opts) { const d = createDummy(opts); sim.targets.push(d); return d; },
    player: id => sim.players.find(p => p.id === id),
    // a command source (keyboard, bot, network) sets a player's command; it holds until replaced
    command(id, cmd) { sim.commands.set(id, cmd); },
    step(dt) {
      const e0 = sim.events.length;
      for (const p of sim.players) snapshot(p);   // (the frame interpolates from here: present.js)
      // (the order alternates each step: on a shot fired at once by two players, neither is always first; THE LICK's bots measured
      // crew 0, listed first, 3-5 points ahead before)
      const order = sim.tick % 2 ? [...sim.players].reverse() : sim.players;
      for (const p of order) {
        if (!p.alive) { p.v.x = p.v.z = 0; p.speed = 0; p.running = false; p.prompt = null; continue; }   // down: still until respawned
        const cmd = sim.commands.get(p.id) || emptyCommand();
        for (const m of sim.mods) m.command?.(p, cmd, dt);
        stepPlayer(p, cmd, colliders, dt);
        interact(p, cmd, dt);
        shoot(p, cmd, dt);
        for (const m of sim.mods) m.player?.(p, cmd, dt);
        cmd.kick = false; cmd.reload = false; cmd.slot = 0; cmd.throw = false;   // presses, used once
      }
      corpseAmmo();
      doors.update(dt);
      if (doors.events.length) { sim.events.push(...doors.events); doors.events.length = 0; }
      for (const d of sim.targets) if (d.kind === 'dummy') stepDummy(d, dt, sim.events);
      sim.tick++; sim.time += dt;
      for (const m of sim.mods) m.step?.(dt, sim.events.slice(e0));
    },
    // a player back on his feet at `at` ({ x, y, z, yaw }): full health, a fresh loadout coming up from LOW, standing
    spawn(p, at) {
      Object.assign(p, { x: at.x, y: at.y, z: at.z, yaw: at.yaw ?? 0, pitch: 0, vy: 0, crouch: 0, onGround: true, running: false, speed: 0, useHold: 0, useDoor: null, prompt: null, act: null });
      p.v.x = p.v.z = 0; p.hp = HP; p.alive = true; p.lastHit = null; p.prev = null;
      sim.corpses = sim.corpses.filter(c => c.id !== p.id);
      const { phase, seed, count } = p.gun;
      p.gun = freshLoadout(p); Object.assign(p.gun, { phase, seed, count }); p.vest = p.armour ? VEST.absorbs : 0;
      sim.commands.set(p.id, { ...emptyCommand(), yaw: p.yaw, pitch: 0 });
      sim.events.push({ type: 'spawn', id: p.id, x: p.x, y: p.y, z: p.z });
    },
    // a round's start: every door shut, the targets up, everyone's guns full
    resetRound() {
      doors.reset();
      sim.corpses.length = 0;
      for (const d of sim.targets) resetDummy(d);
      for (const p of sim.players) { p.act = null; const { phase, seed, count } = p.gun; p.gun = freshLoadout(p); Object.assign(p.gun, { phase, seed, count }); p.vest = p.armour ? VEST.absorbs : 0; }
    },
  };
  // a player's guns, full, for a new life or round: his loadout (THE LICK's van buy: p.loadout, ids) or what he carried; the gun in
  // hand the primary if he has one, else what he held
  function freshLoadout(p) {
    const ids = p.loadout?.length ? p.loadout : Object.keys(p.gun.guns);
    const primary = ids.find(id => GUNS[id].slot === 2);
    const current = p.loadout?.length ? (primary || ids[0]) : (ids.includes(p.gun.current) ? p.gun.current : ids[0]);
    return createLoadout(ids, current, { infinite: p.gun.infinite });
  }
  // THE BODY'S AMMO: a man down leaves a body where he fell; the first other man on his feet to walk over it who has room takes
  // its magazines (CORPSE_AMMO) for each gun he carries, and it's spent. It goes when its man gets up (a respawn, a new round).
  function corpseAmmo() {
    for (const p of sim.players) if (!p.alive && !sim.corpses.some(c => c.id === p.id)) sim.corpses.push({ id: p.id, x: p.x, y: p.y, z: p.z, taken: false });
    for (const c of sim.corpses) {
      if (c.taken) continue;
      for (const p of sim.players) {
        if (!p.alive || p.id === c.id || Math.hypot(p.x - c.x, p.z - c.z) > CORPSE_AMMO.radius || Math.abs(p.y - c.y) > 1.2) continue;
        const got = takeAmmo(p);
        if (!got) continue;
        c.taken = true;
        sim.events.push({ type: 'ammo', id: p.id, from: c.id, got, x: c.x, y: c.y + 0.3, z: c.z, radius: GUN_HEARD.reload });
        break;
      }
    }
  }
  // a body's magazines into p's reserves: rounds added per gun ({ id: n }), or null when he had no room
  function takeAmmo(p) {
    const L = p.gun, got = {};
    if (L.infinite) return null;
    for (const [id, A] of Object.entries(L.guns)) {
      const g = GUNS[id], most = CORPSE_AMMO.most[g.slot] * g.mag;
      const add = Math.min((isRifle(id) ? CORPSE_AMMO.rifleMags : CORPSE_AMMO.mags) * g.mag, most - A.spare);
      if (add > 0) { A.spare += add; got[id] = add; }
    }
    return Object.keys(got).length ? got : null;
  }
  const eye = { x: 0, y: 0, z: 0 }, dir = { x: 0, y: 0, z: 0 };
  function interact(p, cmd, dt) {
    eye.x = p.x; eye.y = p.y + eyeHeight(p); eye.z = p.z;
    lookDir(p.yaw, p.pitch, dir);
    const door = doors.looked(colliders, eye, dir);
    // F kicks: the body's kick plays (p.act: his drawn pose and his hit capsules follow it) and the door goes when his foot
    // lands; no second kick until this one's over
    if (p.act && (p.act.t += dt) >= ACTS[p.act.name].duration) p.act = null;
    if (door && cmd.kick && !p.act) {
      p.act = { name: 'kick', t: 0 };
      doors.kick(door, p.id, ACTS.kick.contact);
      sim.events.push({ type: 'kick-start', by: p.id, door: door.id });
    }
    if (door && door.state === 'shut' && cmd.use && door.id === (p.useDoor ?? door.id)) {
      p.useDoor = door.id; p.useHold += dt;
      if (p.useHold >= DOOR.hold) { doors.open(door, p.id); p.useHold = 0; }
    } else if (!cmd.use || !door || door.id !== p.useDoor) { p.useHold = 0; p.useDoor = null; }
    p.prompt = door && door.state === 'shut' ? { door: door.id, kind: door.kind, progress: p.useHold / DOOR.hold } : null;
  }
  // the gun: its step, then each round it fires from the eye along the true aim (the dot), hit-tested through castRound
  function shoot(p, cmd, dt) {
    const e0 = sim.events.length;
    const shots = stepGun(p.gun, cmd, p, dt, sim.time, sim.events);
    // the gun's own sounds where it is, as far as they carry (GUN_HEARD)
    for (let i = e0; i < sim.events.length; i++) {
      const ev = sim.events[i], r = GUN_HEARD[ev.type];
      if (r && ev.x == null && (ev.type !== 'reload' || ev.phase === 'start')) Object.assign(ev, { x: p.x, y: p.y + 1.2, z: p.z, radius: r });
    }
    for (const s of shots) {
      const from = { x: p.x, y: p.y + eyeHeight(p), z: p.z }, d = dirOf(s.yaw, s.pitch);
      // what a round can hit: the dummies and every other player on his feet (the same capsules: src/body/hitbox.js)
      const friend = t => !sim.friendlyFire && t.team != null && t.team === p.team;
      const targets = [...sim.targets.filter(t => t.id !== p.id && !friend(t)), ...sim.players.filter(q => q !== p && q.alive && !friend(q))];
      const r = fireRound(world, targets, p.gun.current, from, d);
      for (const h of r.hits) {
        const info = { by: p.id, zone: h.zone, part: h.part, gun: p.gun.current, through: h.through, dir: d };
        h.dropped = h.target.hurt ? h.target.hurt(h.damage, info, sim.events) : h.target.kind === 'dummy' ? damageDummy(h.target, h.damage, info, sim.events) : damagePlayer(h.target, h.damage, info, sim.events);
      }
      sim.shots++;
      sim.events.push({
        type: 'shot', by: p.id, gun: p.gun.current, n: s.n, from, dir: d, end: r.end, distance: r.distance, stop: r.stop,
        surfaces: r.surfaces.map(({ box: _b, ...rest }) => rest),
        hits: r.hits.map(h => ({ target: h.target.id, zone: h.zone, part: h.part, point: h.point, damage: h.damage, through: h.through, dropped: h.dropped })),
        x: from.x, y: from.y, z: from.z, radius: SHOT_HEARD,
        ...(s.pellet != null ? { pellet: s.pellet, of: s.of } : {}),   // (a shotgun's pellets: one shot, `of` rounds; the first carries the sound and the kick)
      });
    }
  }
  return sim;
}

// a round hit a player: his HP down; at none he drops (a 'down' event); returns true if it dropped him
export function damagePlayer(p, amount, info, events) {
  if (!p.alive) return false;
  // spawn protection (THE LICK): no damage, and the shooter is told so (a shield cue, never a bug)
  if (p.shield > 0) { events.push({ type: 'shielded', id: p.id, by: info.by, x: p.x, y: p.y + 1.2, z: p.z }); return false; }
  if (p.vest > 0 && info.zone && info.zone !== 'head') {   // the vest (THE LICK's HEIST armour): its share of a body hit, until it's spent
    const soak = Math.min(p.vest, amount * VEST.share);
    p.vest -= soak; amount -= soak;
  }
  p.hp = Math.max(0, p.hp - amount); p.lastHit = info;
  events.push({ type: 'hurt', id: p.id, by: info.by, damage: amount, zone: info.zone, hp: p.hp, x: p.x, y: p.y + 1.2, z: p.z });
  if (p.hp <= 0) { p.alive = false; p.gun.reload = null; p.gun.trigger = false; events.push({ type: 'down', id: p.id, by: info.by, zone: info.zone, gun: info.gun }); return true; }
  return false;
}

// a player's own sway phase from its id (so two players never sway in step)
function hashPhase(id) {
  let h = 2166136261;
  for (const c of String(id)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return ((h >>> 0) % 6283) / 1000;
}
