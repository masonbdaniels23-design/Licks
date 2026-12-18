// What a bot knows: only what a player could (principle 2). Sight: in its view cone (or close all round) and an open line from
// its eye to a part of you through the drawn house (glass and see-through clutter don't hide you). Hearing: the sim's sounds
// (shots, kicks, doors: each its own radius) and footsteps, each heard a little off. Memory: where it last saw or heard you.
// Pure, headless.
import { eyeHeight } from '../player/player.js';
import { hitCapsules } from '../body/hitbox.js';
import { SENSE } from './tuning.js';

const SEE_THROUGH = new Set(['GLASS', 'SEE-THROUGH']);
const PARTS = ['head', 'chest', 'belly', 'thighR'];

export const eyeOf = p => ({ x: p.x, y: p.y + eyeHeight(p), z: p.z });
// the look's angles toward a direction (src/player/look.js: yaw 0 looks down -z, positive yaw turns left, positive pitch up)
export const anglesTo = (from, to) => {
  const dx = to.x - from.x, dy = to.y - from.y, dz = to.z - from.z;
  return { yaw: Math.atan2(-dx, -dz), pitch: Math.atan2(dy, Math.hypot(dx, dz)), dist: Math.hypot(dx, dy, dz) };
};
export const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

// the middles of a body's parts (head, chest, belly, a thigh) from its hit capsules (src/body/hitbox.js)
export function partPoints(t) {
  const out = {};
  for (const c of hitCapsules(t)) if (PARTS.includes(c.part)) out[c.part] = { x: (c.a[0] + c.b[0]) / 2, y: (c.a[1] + c.b[1]) / 2, z: (c.a[2] + c.b[2]) / 2 };
  return out;
}

// is anything that hides you between the eye and this point?
export function clearLine(world, from, to) {
  const a = anglesTo(from, to), L = a.dist;
  if (L < 1e-3) return true;
  const d = { x: (to.x - from.x) / L, y: (to.y - from.y) / L, z: (to.z - from.z) / L };
  return !world.castRound(from, d, L - 0.05).some(h => !SEE_THROUGH.has(h.material));
}

// which of a target's parts this bot sees now (none: [])
export function sees(world, bot, t) {
  const eye = eyeOf(bot), pts = partPoints(t), seen = [];
  const half = SENSE.fov / 2 * Math.PI / 180;
  for (const [part, pt] of Object.entries(pts)) {
    const a = anglesTo(eye, pt);
    const off = Math.acos(Math.max(-1, Math.min(1, Math.cos(wrap(a.yaw - bot.yaw)) * Math.cos(a.pitch) * Math.cos(bot.pitch) + Math.sin(a.pitch) * Math.sin(bot.pitch))));
    if (off > half && Math.hypot(t.x - bot.x, t.z - bot.z) > SENSE.near) continue;
    if (clearLine(world, eye, pt)) seen.push(part);
  }
  return seen;
}

// the sounds this bot hears from this step's events and its enemies' feet: [{ x, y, z, kind, walls }], each a little off (rng).
// With `world`, through walls (12-18): each wall between (counted along the line from its ear) cuts how far the sound carries
// and makes where it seems vaguer; a shut door less so; a doorway nothing
export function hears(bot, events, enemies, rng, world = null) {
  const heard = [], ear = { x: bot.x, y: bot.y + 1.5, z: bot.z };
  const take = (x, y, z, radius, kind) => {
    const d = Math.hypot(x - bot.x, z - bot.z);
    if (d > radius) return;
    let walls = 0, carry = 1;
    if (world) ({ walls, carry } = between(world, ear, { x, y, z }));
    if (d > radius * carry) return;
    const e = Math.min(SENSE.hearErrorMax * (1 + walls), SENSE.hearError * d * (1 + SENSE.wallError * walls)), a = rng() * Math.PI * 2, r = e * Math.sqrt(rng());
    heard.push({ x: x + Math.cos(a) * r, y, z: z + Math.sin(a) * r, kind, walls });
  };
  for (const ev of events) {
    if (ev.by === bot.id || ev.x == null || !ev.radius) continue;
    take(ev.x, ev.y, ev.z, ev.radius, ev.type);
  }
  for (const p of enemies) {
    if (p.speed == null) continue;   // a dummy makes no steps
    const loud = (p.running ? SENSE.hear.run : p.speed > 1.5 && p.crouch < 0.5 ? SENSE.hear.walk : 0) * (p.loud ?? 1);   // (a full bag: louder)
    if (loud) take(p.x, p.y + 1.2, p.z, loud, 'step');
  }
  return heard;
}

// what lies between two points for a sound: the walls (pieces that stop a round: SOLID, WALL; each piece once) and shut doors
// along the line; { walls, carry } (carry: the share of its reach a sound keeps)
const STOPS = new Set(['SOLID', 'WALL']);
export function between(world, a, b) {
  const d = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z);
  if (d < 0.05 || !world.shots) return { walls: 0, carry: 1 };
  const dir = { x: (b.x - a.x) / d, y: (b.y - a.y) / d, z: (b.z - a.z) / d };
  const pieces = new Set(), doors = new Set();
  for (const h of world.shots.trace(a, dir, d)) {
    if (h.door) doors.add(h.door);
    else if (STOPS.has(h.cover)) pieces.add(h.item);
  }
  const walls = pieces.size + doors.size;
  return { walls, carry: SENSE.wallCarry ** pieces.size * SENSE.doorCarry ** doors.size };
}
