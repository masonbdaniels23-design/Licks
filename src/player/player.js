// A player is STATE plus COMMANDS. The keyboard writes commands for yours, a bot's brain for its own, later the network for a
// remote one; stepPlayer runs every player the same way. No three.js: it runs headless in Node.
import { FOOT } from './tuning.js';
import { sprintAllowed, footPace, stepVelocity, easeCrouch } from './move.js';
import { clampPitch } from './look.js';
import { GUNS } from '../weapons/tuning.js';

// what a player asks for this step; yaw / pitch are the absolute look (rad), so every command source works the same way
export function emptyCommand() {
  // fire / ads held; reload, slot (1, 2..; -1 the other gun; 0 none) and throw (THE LICK's bag) are presses, used once (the gun: src/weapons/gun.js)
  return { f: 0, s: 0, yaw: 0, pitch: 0, sprint: false, crouch: false, use: false, kick: false, fire: false, ads: false, reload: false, slot: 0, throw: false };
}

export function createPlayer({ id = 'p1', x = 0, y = 0, z = 0, yaw = 0, pitch = 0 } = {}) {
  return {
    id, x, y, z, yaw, pitch,
    v: { x: 0, z: 0 }, vy: 0,
    crouch: 0, onGround: true, running: false, speed: 0,
    useHold: 0, useDoor: null, prompt: null,
  };
}

export const eyeHeight = p => FOOT.eye + (FOOT.crouch.eye - FOOT.eye) * p.crouch;
export const bodyHeight = p => FOOT.height + (FOOT.crouch.height - FOOT.height) * p.crouch;

// one step of movement: look, crouch, pace, then out of every collider and onto the floor
export function stepPlayer(p, cmd, colliders, dt) {
  p.yaw = cmd.yaw;
  p.pitch = clampPitch(cmd.pitch);
  // standing up needs headroom
  let wantCrouch = cmd.crouch;
  if (!wantCrouch && p.crouch > 0.01) {
    const roof = colliders.ceilingAt(p.x, p.z, FOOT.radius * 0.9, p.y + bodyHeight(p) - 0.02);
    if (roof < p.y + FOOT.height) wantCrouch = true;
  }
  p.crouch = easeCrouch(p.crouch, wantCrouch, dt);
  if (p.crouch < 1e-3) p.crouch = 0;
  const f = Math.max(-1, Math.min(1, cmd.f)), s = Math.max(-1, Math.min(1, cmd.s));
  // the trigger or the sights end a sprint (the gun comes up from LOW); down the sights you walk slower
  const sights = p.gun ? p.gun.sights : 0;
  // a mode's carry costs (THE LICK's bag: src/lick/game.js): p.pace x the pace, p.noSprint no sprint
  p.running = sprintAllowed(f, { sprint: cmd.sprint && !p.noSprint, adsAlpha: cmd.ads ? 1 : 0, firing: !!cmd.fire }) && p.crouch < 0.5;
  stepVelocity(p.v, f, s, p.yaw, footPace(p.running, p.crouch, sights) * (p.pace ?? 1) * (p.gun ? GUNS[p.gun.current]?.weight ?? 1 : 1), dt);   // (the gun in hand's weight)
  p.x += p.v.x * dt; p.z += p.v.z * dt;
  const x0 = p.x, z0 = p.z;
  colliders.pushOut(p, FOOT.radius, p.y + FOOT.step, p.y + bodyHeight(p));
  // walking into a wall kills the speed into it; a push out never adds speed
  const px = p.x - x0, pz = p.z - z0, pl = Math.hypot(px, pz);
  if (pl > 1e-9) {
    const nx = px / pl, nz = pz / pl, into = p.v.x * nx + p.v.z * nz;
    if (into < 0) { p.v.x -= into * nx; p.v.z -= into * nz; }
  }
  // the floor: step up onto anything within a step, else fall onto what's below
  const floor = colliders.floorAt(p.x, p.z, FOOT.radius * 0.6, p.y + FOOT.step);
  if (floor >= p.y - 1e-4) { p.y = floor; p.vy = 0; p.onGround = true; }
  else {
    p.vy -= FOOT.gravity * dt;
    p.y = Math.max(floor === -Infinity ? -50 : floor, p.y + p.vy * dt);
    p.onGround = p.y <= floor + 1e-4;
    if (p.onGround) p.vy = 0;
  }
  p.speed = Math.hypot(p.v.x, p.v.z);
  return p;
}
