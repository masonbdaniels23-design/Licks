// One round, start to end (LICKS_COVER.md): along the line castRound gives, through what passes, into what it hits. Pure, headless.
// fireRound(world, targets, gunId, from, dir) -> { end, distance, stop, surfaces: [...], hits: [...] }
//   surfaces: every surface met, in order, each with `passed` (went through) and `kept` (the share left as it arrived)
//   hits:     every target zone hit: { target, zone, part, point, distance, damage, through }
//   stop:     'SOLID' | 'layers' (a third layer) | 'weak' (under ROUND.wallKeep left) | 'range' (flew its whole distance)
// Every round reports an end point (`end`).
import { GUNS, ROUND } from '../weapons/tuning.js';
import { castRound } from './castRound.js';
import { rayDummy } from './dummy.js';
import { passCover, hitDamage, falloff, MAX_LAYERS, BODY_KEEP } from './damage.js';

export function fireRound(world, targets, gunId, from, dir, maxDist = ROUND.maxDist) {
  const g = GUNS[gunId];
  const surfaces = castRound(world, from, dir, maxDist);
  const marks = surfaces.map(s => ({ kind: 'surface', d: s.distance, s }));
  for (const t of targets) {
    const h = rayDummy(t, from, dir, maxDist);
    if (h) marks.push({ kind: 'target', d: h.distance, t, h });
  }
  marks.sort((a, b) => a.d - b.d);
  let kept = 1, through = false, stop = 'range', end = null, distance = maxDist;
  const layers = new Set();   // a piece counts as one layer however many of its faces the round crosses (the world's rule)
  const hits = [], met = [];
  for (const m of marks) {
    if (m.kind === 'target') {
      const damage = hitDamage(g, m.h.zone, m.d, kept, through);
      hits.push({ target: m.t, zone: m.h.zone, part: m.h.part, point: m.h.point, normal: m.h.normal, distance: m.d, damage, through, kept });
      kept *= BODY_KEEP;
      continue;
    }
    const s = m.s, P = passCover(g, s.material);
    const entry = { ...s, kept, passed: false };
    met.push(entry);
    if (!P.passes) { stop = 'SOLID'; end = s.point; distance = s.distance; break; }
    if (P.layer) {
      const key = s.item == null || s.item < 0 ? s : s.item;
      if (!layers.has(key) && layers.size >= MAX_LAYERS) { stop = 'layers'; end = s.point; distance = s.distance; break; }
      layers.add(key);
      kept *= P.keep; through = true;
    }
    if (g.damage.body * falloff(g, s.distance) * kept < ROUND.wallKeep) { stop = 'weak'; end = s.point; distance = s.distance; break; }
    entry.passed = true;
  }
  if (!end) end = { x: from.x + dir.x * maxDist, y: from.y + dir.y * maxDist, z: from.z + dir.z * maxDist };
  // a target behind where the round stopped wasn't reached
  const reached = hits.filter(h => h.distance <= distance + 1e-6);
  return { end, distance, stop, surfaces: met, hits: reached, layers: layers.size, kept };
}
