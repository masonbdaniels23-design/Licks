// THE AIM ASSIST (the controller pass; numbers in tuning.js AIM_ASSIST), pure, headless: for a pad player only (main.js sets it
// on the input; bots and the mouse never get it). It reads only what the player sees: enemies in a clear line from his eye (any
// surface but glass in the way, cover included, and it's off), within reach. Near one it
//   slows the look: x (1 - slow x closeness), closeness 1 on his chest or head line, 0 at the cone's edge;
//   follows him a little: adds `friction` x closeness of his angular drift (he strafes, the look drifts with him).
// It only changes a look the player is steering (the right stick, or walking with the left): no input, no assist. Never a lock-on.
import { AIM_ASSIST } from './tuning.js';
import { eyeOf, anglesTo, wrap, partPoints } from '../bots/senses.js';

const DEG = Math.PI / 180;
// clear for the assist: nothing between but glass
export function seenClear(world, from, to) {
  const a = anglesTo(from, to);
  if (a.dist < 1e-3) return true;
  const d = { x: (to.x - from.x) / a.dist, y: (to.y - from.y) / a.dist, z: (to.z - from.z) / a.dist };
  return !world.castRound(from, d, a.dist - 0.05).some(h => h.material !== 'GLASS');
}

// sim; me: the pad player; enemies(): the bodies he could aim at (players of the other team, dummies, the other van's wheelman)
export function createAimAssist(sim, me, enemies, A = AIM_ASSIST) {
  let last = null;   // { id, yaw, pitch } the target's angles last frame (its drift)
  const state = { closeness: 0, target: null };
  function assist(rates, dt, { moving = false } = {}) {
    state.closeness = 0; state.target = null;
    if (!A.on || !(rates.steering || moving) || !me.alive) { last = null; return rates; }
    const eye = eyeOf(me), aim = me.gun?.aim || { yaw: 0, pitch: 0 };
    const ay = me.yaw + aim.yaw, ap = me.pitch + aim.pitch;
    let best = null;
    for (const q of enemies()) {
      if (!q.alive) continue;
      const parts = partPoints(q);
      for (const [part, cone] of [['chest', A.cone], ['head', A.headCone]]) {
        const p = parts[part]; if (!p) continue;
        const a = anglesTo(eye, p);
        if (a.dist > A.reach) continue;
        const off = Math.hypot(wrap(a.yaw - ay) * Math.cos(ap), a.pitch - ap) / DEG;
        if (off >= cone) continue;
        const c = 1 - off / cone;
        if (best && c <= best.c) continue;
        if (!seenClear(sim.world, eye, p)) continue;
        best = { q, c, yaw: a.yaw, pitch: a.pitch };
      }
    }
    if (!best) { last = null; return rates; }
    const k = (me.gun?.sights ?? 0) > 0.5 ? A.sightsK : 1, c = best.c * k;
    state.closeness = c; state.target = best.q.id;
    let yaw = rates.yaw * (1 - A.slow * c), pitch = rates.pitch * (1 - A.slow * c);
    if (last && last.id === best.q.id && dt > 0) {
      yaw += A.friction * c * wrap(best.yaw - last.yaw) / dt;
      pitch += A.friction * c * (best.pitch - last.pitch) / dt;
    }
    last = { id: best.q.id, yaw: best.yaw, pitch: best.pitch };
    return { ...rates, yaw, pitch };
  }
  assist.state = state;
  return assist;
}
