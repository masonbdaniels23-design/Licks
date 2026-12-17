// The mouse's turn: ported from SLIDE CITY '04's src/foot/look.js. Base speeds (hip, down the sights) x the player's settings,
// one pitch limit. Pure. Positive pitch looks up; yaw 0 looks down -z, positive yaw turns left (three.js rotation order YXZ).
import { FOOT } from './tuning.js';

const L = FOOT.look;
export function lookDelta(dx, dy, ads, sens = { x: 1, y: 1 }, out = { yaw: 0, pitch: 0 }) {
  const base = ads ? L.ads : L.hip;
  out.yaw = -dx * base * sens.x;
  out.pitch = -dy * base * sens.y;
  return out;
}
export const clampPitch = p => Math.max(-L.pitch, Math.min(L.pitch, p));
// the look's direction as a unit vector
export function lookDir(yaw, pitch, out = { x: 0, y: 0, z: 0 }) {
  const c = Math.cos(pitch);
  out.x = -Math.sin(yaw) * c; out.y = Math.sin(pitch); out.z = -Math.cos(yaw) * c;
  return out;
}
