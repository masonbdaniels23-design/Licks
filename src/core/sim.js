// The simulation: every player stepped the same way from its command (movement, then the gun), then the world (the doors, the
// targets). One step is one fixed tick (core/loop.js). Its sounds and other happenings go to `events` for whoever presents them
// (audio, the view's effects, later the network). No three.js.
import { createPlayer, emptyCommand, stepPlayer, eyeHeight } from '../player/player.js';
import { lookDir } from '../player/look.js';
import { DOOR } from '../world/doors.js';
import { createLoadout, stepGun, dirOf } from '../weapons/gun.js';
import { snapshot } from './present.js';
import { GUN_ORDER, SANDBOX, HP } from '../weapons/tuning.js';
import { fireRound } from '../combat/fire.js';
import { createDummy, stepDummy, damageDummy, resetDummy } from '../combat/dummy.js';
import { ACTS } from '../body/acts.js';

export const SHOT_HEARD = 80;   // m a gunshot carries (the whole lot)

export function createSim(world) {
  const { colliders, doors } = world;
  const sim = {
    world, players: [], targets: [], commands: new Map(), events: [], tick: 0, time: 0, shots: 0,
    seed: 0x1c45,   // the match's seed (the hip spread's rounds; later the host's)
    addPlayer(opts) {
      const p = createPlayer(opts);
      p.gun = createLoadout(opts.guns || GUN_ORDER, undefined, { infinite: opts.infiniteSpare ?? SANDBOX.infiniteSpare });
      p.gun.phase = hashPhase(p.id); p.gun.seed = sim.seed ^ Math.round(hashPhase(p.id) * 1e6);   // the spread's generator
      sim.players.push(p); sim.commands.set(p.id, { ...emptyCommand(), yaw: p.yaw, pitch: p.pitch }); return p;
    },
    addDummy(opts) { const d = createDummy(opts); sim.targets.push(d); return d; },
    player: id => sim.players.find(p => p.id === id),
    // a command source (keyboard, bot, network) sets a player's command; it holds until replaced
    command(id, cmd) { sim.commands.set(id, cmd); },
    step(dt) {
      for (const p of sim.players) snapshot(p);   // (the frame interpolates from here: present.js)
      for (const p of sim.players) {
        let cmd = sim.commands.get(p.id) || emptyCommand();
        if (!p.alive) { p.down += dt; cmd = { ...emptyCommand(), yaw: p.yaw, pitch: p.pitch }; }   // down: he lies where he fell
        stepPlayer(p, cmd, colliders, dt);
        if (p.alive) { interact(p, cmd, dt); shoot(p, cmd, dt); }
        cmd.kick = false; cmd.reload = false; cmd.slot = 0;   // presses, used once
      }
      doors.update(dt);
      if (doors.events.length) { sim.events.push(...doors.events); doors.events.length = 0; }
      for (const d of sim.targets) stepDummy(d, dt, sim.events);
      sim.tick++; sim.time += dt;
    },
    // a player back on his feet at `at` ({ x, y, z, yaw }; else where he lies): full HP, his guns full
    respawn(p, at = {}) {
      Object.assign(p, { hp: HP, alive: true, down: 0, lastHit: null, crouch: 0, act: null, vy: 0 }, at);
      p.v.x = p.v.z = 0;
      const { phase, seed, count } = p.gun;
      p.gun = createLoadout(Object.keys(p.gun.guns), p.gun.current, { infinite: p.gun.infinite }); Object.assign(p.gun, { phase, seed, count });
      const cmd = sim.commands.get(p.id); if (cmd) { cmd.yaw = p.yaw; cmd.pitch = p.pitch; }
      sim.events.push({ type: 'player-up', id: p.id });
    },
    // a round's start: every door shut, the targets up, everyone on his feet, everyone's guns full
    resetRound() {
      doors.reset();
      for (const d of sim.targets) resetDummy(d);
      for (const p of sim.players) if (!p.alive || p.hp < HP) Object.assign(p, { hp: HP, alive: true, down: 0, lastHit: null });
      for (const p of sim.players) { p.act = null; const { phase, seed, count } = p.gun; p.gun = createLoadout(Object.keys(p.gun.guns), p.gun.current, { infinite: p.gun.infinite }); Object.assign(p.gun, { phase, seed, count }); }
    },
  };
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
    const shots = stepGun(p.gun, cmd, p, dt, sim.time, sim.events);
    for (const s of shots) {
      const from = { x: p.x, y: p.y + eyeHeight(p), z: p.z }, d = dirOf(s.yaw, s.pitch);
      // every body but his own: the dummies and the other players (a round is a round: a teammate in the way is hit too)
      const targets = [...sim.targets, ...sim.players.filter(o => o !== p && o.alive)];
      const r = fireRound(world, targets, p.gun.current, from, d);
      for (const h of r.hits) {
        const info = { by: p.id, zone: h.zone, part: h.part, gun: p.gun.current, through: h.through, dir: d, from, damage: h.damage };
        h.dropped = sim.players.includes(h.target) ? damagePlayer(h.target, h.damage, info, sim.events) : damageDummy(h.target, h.damage, info, sim.events);
      }
      sim.shots++;
      sim.events.push({
        type: 'shot', by: p.id, gun: p.gun.current, n: s.n, from, dir: d, end: r.end, distance: r.distance, stop: r.stop,
        surfaces: r.surfaces.map(({ box: _b, ...rest }) => rest),
        hits: r.hits.map(h => ({ target: h.target.id, zone: h.zone, part: h.part, point: h.point, damage: h.damage, through: h.through, dropped: h.dropped })),
        x: from.x, y: from.y, z: from.z, radius: SHOT_HEARD,
      });
    }
  }
  return sim;
}

// a round into a player: his HP down by its damage (the same table as everyone's), down at 0
export function damagePlayer(p, amount, info, events) {
  if (!p.alive) return false;
  p.hp = Math.max(0, p.hp - amount); p.lastHit = info;
  events.push({ type: 'player-hit', id: p.id, by: info.by, zone: info.zone, damage: amount, hp: p.hp, from: info.from, dir: info.dir, through: info.through });
  if (p.hp <= 0) { p.alive = false; p.down = 0; events.push({ type: 'player-down', id: p.id, by: info.by, zone: info.zone }); return true; }
  return false;
}

// a player's own sway phase from its id (so two players never sway in step)
function hashPhase(id) {
  let h = 2166136261;
  for (const c of String(id)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return ((h >>> 0) % 6283) / 1000;
}
