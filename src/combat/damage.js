// What a round does (LICKS_GAMEPLAY.md 4.1, the brief's "No one-shot headshots", LICKS_COVER.md). Pure, headless.
//   zoneDamage(gun, zone)          body, head (about 2x, never 100), arm (1x body, the owner 12-17) or limb (the legs, 0.75x)
//   falloff(gun, d)                1 to the gun's range, then down in a line to FALLOFF.floor over FALLOFF.fade m
//   passCover(gun, cover)          what share a round keeps through one layer of a material, and whether it counts as one
import { GUNS, LIMB, ARM, FALLOFF } from '../weapons/tuning.js';
import { COVER, MAX_LAYERS } from '../world/cover.js';

export { MAX_LAYERS };
export const BODY_KEEP = 0.8;   // a round through a body keeps this (LICKS_COVER.md BODY)

export function zoneDamage(gun, zone) {
  const g = typeof gun === 'string' ? GUNS[gun] : gun;
  if (zone === 'head') return g.damage.head;
  if (zone === 'limb') return g.damage.body * LIMB;
  if (zone === 'arm') return g.damage.body * ARM;
  return g.damage.body;
}

export function falloff(gun, d) {
  const g = typeof gun === 'string' ? GUNS[gun] : gun, F = g.falloff || FALLOFF;   // (a gun's own: the shotgun's steep one)
  if (d <= g.range) return 1;
  return Math.max(F.floor, 1 - (1 - F.floor) * (d - g.range) / F.fade);
}

// { keep, layer, passes } for one surface of `cover`; an unknown cover stops it
export function passCover(gun, cover) {
  const g = typeof gun === 'string' ? GUNS[gun] : gun;
  const c = COVER[cover];
  if (!c) return { keep: 0, layer: false, passes: false };
  return { keep: c.kept[g.pen] ?? 0, layer: c.layer, passes: c.passes };
}

// The damage a hit on `zone` does after `d` m and the cover it came through: `kept` the share left (product of the layers),
// `through` whether any layer was passed (then the head counts as the body: a wallbang never gets the head bonus).
export function hitDamage(gun, zone, d, kept = 1, through = false) {
  const z = through && zone === 'head' ? 'body' : zone;
  return zoneDamage(gun, z) * falloff(gun, d) * kept;
}
