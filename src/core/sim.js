// The simulation: every player stepped the same way from its command, then the world (the doors). One step is one fixed tick
// (core/loop.js). Its sounds and other happenings go to `events` for whoever presents them (audio, later the network). No three.js.
import { createPlayer, emptyCommand, stepPlayer, eyeHeight } from '../player/player.js';
import { lookDir } from '../player/look.js';
import { DOOR } from '../world/doors.js';

export function createSim(world) {
  const { colliders, doors } = world;
  const sim = {
    world, players: [], commands: new Map(), events: [], tick: 0, time: 0,
    addPlayer(opts) { const p = createPlayer(opts); sim.players.push(p); sim.commands.set(p.id, { ...emptyCommand(), yaw: p.yaw, pitch: p.pitch }); return p; },
    player: id => sim.players.find(p => p.id === id),
    // a command source (keyboard, bot, network) sets a player's command; it holds until replaced
    command(id, cmd) { sim.commands.set(id, cmd); },
    step(dt) {
      for (const p of sim.players) {
        const cmd = sim.commands.get(p.id) || emptyCommand();
        stepPlayer(p, cmd, colliders, dt);
        interact(p, cmd, dt);
        cmd.kick = false;   // a kick is a press, used once
      }
      doors.update(dt);
      if (doors.events.length) { sim.events.push(...doors.events); doors.events.length = 0; }
      sim.tick++; sim.time += dt;
    },
    // a round's start: every door shut
    resetRound() { doors.reset(); },
  };
  const eye = { x: 0, y: 0, z: 0 }, dir = { x: 0, y: 0, z: 0 };
  function interact(p, cmd, dt) {
    eye.x = p.x; eye.y = p.y + eyeHeight(p); eye.z = p.z;
    lookDir(p.yaw, p.pitch, dir);
    const door = doors.looked(colliders, eye, dir);
    if (door && cmd.kick) doors.kick(door, p.id);
    if (door && door.state === 'shut' && cmd.use && door.id === (p.useDoor ?? door.id)) {
      p.useDoor = door.id; p.useHold += dt;
      if (p.useHold >= DOOR.hold) { doors.open(door, p.id); p.useHold = 0; }
    } else if (!cmd.use || !door || door.id !== p.useDoor) { p.useHold = 0; p.useDoor = null; }
    p.prompt = door && door.state === 'shut' ? { door: door.id, kind: door.kind, progress: p.useHold / DOOR.hold } : null;
  }
  return sim;
}
