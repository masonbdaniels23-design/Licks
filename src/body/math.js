// Small quaternion and vector helpers on flat arrays (x, y, z, w), so the body's pose, aim, hit boxes and checks run headless
// with no three.js. Quaternions are stored 4 to a bone, vectors 3 to a bone; `o` is an offset into the array.

export function qMul(a, ao, b, bo, out, oo) {   // out = a * b
  const ax = a[ao], ay = a[ao + 1], az = a[ao + 2], aw = a[ao + 3], bx = b[bo], by = b[bo + 1], bz = b[bo + 2], bw = b[bo + 3];
  out[oo] = ax * bw + aw * bx + ay * bz - az * by;
  out[oo + 1] = ay * bw + aw * by + az * bx - ax * bz;
  out[oo + 2] = az * bw + aw * bz + ax * by - ay * bx;
  out[oo + 3] = aw * bw - ax * bx - ay * by - az * bz;
  return out;
}
export function qConj(a, ao, out, oo) { out[oo] = -a[ao]; out[oo + 1] = -a[ao + 1]; out[oo + 2] = -a[ao + 2]; out[oo + 3] = a[ao + 3]; return out; }
export function qAxis(x, y, z, angle, out = [0, 0, 0, 1], oo = 0) {   // (x, y, z) a unit axis
  const s = Math.sin(angle / 2);
  out[oo] = x * s; out[oo + 1] = y * s; out[oo + 2] = z * s; out[oo + 3] = Math.cos(angle / 2);
  return out;
}
export function qNorm(q, o = 0) {
  const l = Math.hypot(q[o], q[o + 1], q[o + 2], q[o + 3]) || 1;
  q[o] /= l; q[o + 1] /= l; q[o + 2] /= l; q[o + 3] /= l;
  return q;
}
// v rotated by q: out may be v
export function qRot(q, qo, v, vo, out, oo) {
  const x = v[vo], y = v[vo + 1], z = v[vo + 2], qx = q[qo], qy = q[qo + 1], qz = q[qo + 2], qw = q[qo + 3];
  const ix = qw * x + qy * z - qz * y, iy = qw * y + qz * x - qx * z, iz = qw * z + qx * y - qy * x, iw = -qx * x - qy * y - qz * z;
  out[oo] = ix * qw + iw * -qx + iy * -qz - iz * -qy;
  out[oo + 1] = iy * qw + iw * -qy + iz * -qx - ix * -qz;
  out[oo + 2] = iz * qw + iw * -qz + ix * -qy - iy * -qx;
  return out;
}
// out += w * q, on q's hemisphere nearest `ref` (a weighted sum normalised later: a blend of many poses)
export function qAccum(out, oo, q, qo, w) {
  const d = out[oo] * q[qo] + out[oo + 1] * q[qo + 1] + out[oo + 2] * q[qo + 2] + out[oo + 3] * q[qo + 3];
  const s = d < 0 ? -w : w;
  out[oo] += q[qo] * s; out[oo + 1] += q[qo + 1] * s; out[oo + 2] += q[qo + 2] * s; out[oo + 3] += q[qo + 3] * s;
}
export function qSlerp(a, ao, b, bo, t, out, oo) {
  let bx = b[bo], by = b[bo + 1], bz = b[bo + 2], bw = b[bo + 3];
  let d = a[ao] * bx + a[ao + 1] * by + a[ao + 2] * bz + a[ao + 3] * bw;
  if (d < 0) { d = -d; bx = -bx; by = -by; bz = -bz; bw = -bw; }
  let k0 = 1 - t, k1 = t;
  if (d < 0.9995) { const th = Math.acos(d), s = Math.sin(th); k0 = Math.sin(k0 * th) / s; k1 = Math.sin(t * th) / s; }
  out[oo] = a[ao] * k0 + bx * k1; out[oo + 1] = a[ao + 1] * k0 + by * k1; out[oo + 2] = a[ao + 2] * k0 + bz * k1; out[oo + 3] = a[ao + 3] * k0 + bw * k1;
  return qNorm(out, oo);
}
// the yaw (about +y) of a rotation's forward (-z) direction
export function qYaw(q, o = 0) {
  const f = qRot(q, o, [0, 0, -1], 0, [0, 0, 0], 0);
  return Math.atan2(-f[0], -f[2]);
}
// the quaternion turning unit vector a onto unit vector b
export function qBetween(a, b, out = [0, 0, 0, 1]) {
  const d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  let x = a[1] * b[2] - a[2] * b[1], y = a[2] * b[0] - a[0] * b[2], z = a[0] * b[1] - a[1] * b[0], w = 1 + d;
  if (w < 1e-6) { x = Math.abs(a[0]) > 0.9 ? 0 : 1; y = Math.abs(a[0]) > 0.9 ? 1 : 0; z = 0; w = 0; }
  out[0] = x; out[1] = y; out[2] = z; out[3] = w;
  return qNorm(out, 0);
}
export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
export const wrapAngle = a => Math.atan2(Math.sin(a), Math.cos(a));
// the rotation whose columns are the unit axes x, y, z
export function qFromBasis(x, y, z, out = [0, 0, 0, 1]) {
  const m00 = x[0], m10 = x[1], m20 = x[2], m01 = y[0], m11 = y[1], m21 = y[2], m02 = z[0], m12 = z[1], m22 = z[2];
  const tr = m00 + m11 + m22;
  if (tr > 0) { const s = 0.5 / Math.sqrt(tr + 1); out[3] = 0.25 / s; out[0] = (m21 - m12) * s; out[1] = (m02 - m20) * s; out[2] = (m10 - m01) * s; }
  else if (m00 > m11 && m00 > m22) { const s = 2 * Math.sqrt(1 + m00 - m11 - m22); out[3] = (m21 - m12) / s; out[0] = 0.25 * s; out[1] = (m01 + m10) / s; out[2] = (m02 + m20) / s; }
  else if (m11 > m22) { const s = 2 * Math.sqrt(1 + m11 - m00 - m22); out[3] = (m02 - m20) / s; out[0] = (m01 + m10) / s; out[1] = 0.25 * s; out[2] = (m12 + m21) / s; }
  else { const s = 2 * Math.sqrt(1 + m22 - m00 - m11); out[3] = (m10 - m01) / s; out[0] = (m02 + m20) / s; out[1] = (m12 + m21) / s; out[2] = 0.25 * s; }
  return qNorm(out, 0);
}
