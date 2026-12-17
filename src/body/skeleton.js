// The tracksuit man's skeleton as plain arrays (no three.js): Mixamo's Standard Skeleton, the 52 bones the mesh is skinned to,
// baked facing -z in metres (tools/body/export.mjs). Forward kinematics in the body's own frame: feet on y = 0, facing -z, x to
// his right. Bone translations never change but the hips'.
import { qMul, qRot } from './math.js';

// what the pose code needs by name (Mixamo's names without the `mixamorig` prefix)
export const BONE = {
  hips: 'Hips', spine: 'Spine', spine1: 'Spine1', spine2: 'Spine2', neck: 'Neck', head: 'Head',
  shoulderL: 'LeftShoulder', armL: 'LeftArm', foreL: 'LeftForeArm', handL: 'LeftHand',
  shoulderR: 'RightShoulder', armR: 'RightArm', foreR: 'RightForeArm', handR: 'RightHand',
  thighL: 'LeftUpLeg', shinL: 'LeftLeg', footL: 'LeftFoot', toeL: 'LeftToeBase',
  thighR: 'RightUpLeg', shinR: 'RightLeg', footR: 'RightFoot', toeR: 'RightToeBase',
};

// { names, parent: Int16Array, restQ, restP, index: {name: i}, upper: Uint8Array (1 for the waist up), n, ...bone indices }
export function makeSkeleton(bones) {
  const n = bones.length, names = bones.map(b => b.name);
  const s = { n, names, parent: new Int16Array(n), restQ: new Float32Array(n * 4), restP: new Float32Array(n * 3), index: {} };
  bones.forEach((b, i) => {
    s.index[b.name] = i; s.parent[i] = b.parent;
    s.restQ.set(b.q, i * 4); s.restP.set(b.p, i * 3);
    if (b.parent >= i) throw new Error('makeSkeleton: a parent must come before its children');
  });
  for (const [key, name] of Object.entries(BONE)) s[key] = s.index[name];
  // the upper body: the spine and everything under it (the layer masked at the waist)
  s.upper = new Uint8Array(n);
  for (let i = 0; i < n; i++) s.upper[i] = i === s.spine || (s.parent[i] >= 0 && s.upper[s.parent[i]]) ? 1 : 0;
  return s;
}

// world (body-frame) rotations and positions from local rotations and the hips' position
export function fk(s, localQ, hipsP, worldQ, worldP) {
  for (let i = 0; i < s.n; i++) {
    const p = s.parent[i];
    if (p < 0) {
      worldQ[i * 4] = localQ[i * 4]; worldQ[i * 4 + 1] = localQ[i * 4 + 1]; worldQ[i * 4 + 2] = localQ[i * 4 + 2]; worldQ[i * 4 + 3] = localQ[i * 4 + 3];
      worldP[i * 3] = hipsP[0]; worldP[i * 3 + 1] = hipsP[1]; worldP[i * 3 + 2] = hipsP[2];
      continue;
    }
    qMul(worldQ, p * 4, localQ, i * 4, worldQ, i * 4);
    qRot(worldQ, p * 4, s.restP, i * 3, worldP, i * 3);
    worldP[i * 3] += worldP[p * 3]; worldP[i * 3 + 1] += worldP[p * 3 + 1]; worldP[i * 3 + 2] += worldP[p * 3 + 2];
  }
}

// a point given in a bone's frame, into the body's frame
export function boneToBody(s, worldQ, worldP, bone, local, out = [0, 0, 0]) {
  qRot(worldQ, bone * 4, local, 0, out, 0);
  out[0] += worldP[bone * 3]; out[1] += worldP[bone * 3 + 1]; out[2] += worldP[bone * 3 + 2];
  return out;
}
