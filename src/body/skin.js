// The mesh skinned on the CPU (linear blend, as the GPU does it): the checks measure the drawn body against the hit capsules.
// Pure; not used while playing.
import { qMul, qConj, qRot } from './math.js';
import { fk } from './skeleton.js';

// the bind pose's world rotations and positions (once per data)
const binds = new WeakMap();
function bindOf(data) {
  if (!binds.has(data)) {
    const s = data.skel, q = new Float32Array(s.n * 4), p = new Float32Array(s.n * 3);
    fk(s, s.restQ, s.restP.subarray(0, 3), q, p);
    binds.set(data, { q, p });
  }
  return binds.get(data);
}

// every vertex's position for a pose (its worldQ / worldP, body frame): a Float32Array of vertices x 3
export function skinPositions(data, worldQ, worldP, out = new Float32Array(data.mesh.vertices * 3)) {
  const s = data.skel, M = data.mesh, B = bindOf(data);
  // per bone: the rotation from the bind to now
  const rel = new Float32Array(s.n * 4), inv = [0, 0, 0, 1];
  for (let b = 0; b < s.n; b++) { qConj(B.q, b * 4, inv, 0); qMul(worldQ, b * 4, inv, 0, rel, b * 4); }
  const v = [0, 0, 0], r = [0, 0, 0];
  for (let i = 0; i < M.vertices; i++) {
    let x = 0, y = 0, z = 0;
    for (let k = 0; k < 4; k++) {
      const w = M.skinWeight[i * 4 + k] / 255;
      if (!w) continue;
      const b = M.skinIndex[i * 4 + k];
      v[0] = M.position[i * 3] - B.p[b * 3]; v[1] = M.position[i * 3 + 1] - B.p[b * 3 + 1]; v[2] = M.position[i * 3 + 2] - B.p[b * 3 + 2];
      qRot(rel, b * 4, v, 0, r, 0);
      x += w * (r[0] + worldP[b * 3]); y += w * (r[1] + worldP[b * 3 + 1]); z += w * (r[2] + worldP[b * 3 + 2]);
    }
    out[i * 3] = x; out[i * 3 + 1] = y; out[i * 3 + 2] = z;
  }
  return out;
}
