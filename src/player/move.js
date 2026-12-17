// How you walk, sprint and crouch: ported from SLIDE CITY '04's src/foot/move.js (pure functions, no state of their own; the
// caller keeps velocity and crouch). No three.js.
//   sprintAllowed(f, input)                 W held (forward or diagonally forward) with sprint, the sights down, not firing
//   footPace(run, crouch, adsAlpha)         the pace the stance and sights allow (m/s)
//   stepVelocity(v, f, s, yaw, pace, dt)    eased toward the pace along the look (back x pace.back, a pure strafe x pace.strafe)
//   easeCrouch(c, want, dt)                 toward 1 crouched, 0 standing
import { FOOT } from './tuning.js';

const lerp = (a, b, t) => a + (b - a) * t;

export function sprintAllowed(f, { sprint, adsAlpha = 0, firing = false }) {
  return !!sprint && f > 0 && adsAlpha < 0.2 && !firing;
}
export function footPace(run, crouch, adsAlpha = 0) {
  const k = FOOT;
  const stand = run ? k.run : k.walk * (1 - 0.4 * adsAlpha);
  return lerp(stand, k.crouch.walk * (1 - 0.3 * adsAlpha), crouch);
}
export function stepVelocity(v, f, s, yaw, pace, dt) {
  const k = FOOT, sin = Math.sin(yaw), cos = Math.cos(yaw), len = Math.hypot(f, s) || 1;
  const dirK = f < 0 ? k.pace.back : f === 0 && s ? k.pace.strafe : 1;
  const wx = (-sin * f + cos * s) / len * pace * dirK, wz = (-cos * f - sin * s) / len * pace * dirK;
  const a = Math.min(1, (f || s ? k.accel : k.pace.decel) * dt);
  v.x += ((f || s ? wx : 0) - v.x) * a; v.z += ((f || s ? wz : 0) - v.z) * a;
  return v;
}
export function easeCrouch(c, want, dt) { return c + ((want ? 1 : 0) - c) * Math.min(1, FOOT.crouch.ease * dt); }
