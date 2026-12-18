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

// the sounds this bot hears from this step's events and its enemies' feet: [{ x, y, z, kind }], each a little off (rng)
export function hears(bot, events, enemies, rng) {
  const heard = [];
  const off = (x, y, z, d, kind) => {
    const e = Math.min(SENSE.hearErrorMax, SENSE.hearError * d), a = rng() * Math.PI * 2, r = e * Math.sqrt(rng());
    heard.push({ x: x + Math.cos(a) * r, y, z: z + Math.sin(a) * r, kind });
  };
  for (const ev of events) {
    if (ev.by === bot.id || ev.x == null || !ev.radius) continue;
    const d = Math.hypot(ev.x - bot.x, ev.z - bot.z);
    if (d <= ev.radius) off(ev.x, ev.y, ev.z, d, ev.type);
  }
  for (const p of enemies) {
    if (p.speed == null) continue;   // a dummy makes no steps
    const d = Math.hypot(p.x - bot.x, p.z - bot.z);
    const loud = p.running ? SENSE.hear.run : p.speed > 1.5 && p.crouch < 0.5 ? SENSE.hear.walk : 0;
    if (d <= loud) off(p.x, p.y + 1.2, p.z, d, 'step');
  }
  return heard;
}
