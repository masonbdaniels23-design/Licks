// The hit boxes' shapes (src/body/hitPoses.js), from the pose code itself (src/body/pose.js templatePose): for each gun family,
// gun state, stance and pitch, the capsules' ends (src/body/hitbox.js CAPSULES) in the body's frame, in mm; and each capsule's
// radius, measured off the mesh in its bind pose (the share HIT_RADIUS_SHARE of its vertices inside). Run by
// `npm run export:body` after the bake, or alone (node tools/body/hitposes.mjs) after a change to the pose code; the checks
// fail while the file is stale (test/sim/body.test.js).
import fs from 'node:fs';
import { readBody } from '../../src/body/bodyData.js';
import { templatePose, createPose } from '../../src/body/pose.js';
import { boneToBody, fk } from '../../src/body/skeleton.js';
import { CAPSULES, STATES, FAMILIES, segmentDistance } from '../../src/body/hitbox.js';
import { FOOT } from '../../src/player/tuning.js';

export const HIT_RADIUS_SHARE = { head: 0.9, chest: 0.8, belly: 0.8, default: 0.9 };
const RADIUS_MAX = { head: 0.125 };   // the head's own vertices take in the collar; the mask is about 25 cm across
// the vertices each capsule answers for, by the bone that weighs most on them
const OWNERS = {
  head: ['Head'], chest: ['Spine2', 'Neck', 'LeftShoulder', 'RightShoulder'], belly: ['Hips', 'Spine', 'Spine1'],
  upperArmL: ['LeftArm'], upperArmR: ['RightArm'], foreArmL: ['LeftForeArm', 'LeftHand*'], foreArmR: ['RightForeArm', 'RightHand*'],
  thighL: ['LeftUpLeg'], thighR: ['RightUpLeg'], shinL: ['LeftLeg'], shinR: ['RightLeg'], footL: ['LeftFoot', 'LeftToeBase'], footR: ['RightFoot', 'RightToeBase'],
};
export const owns = (part, name) => OWNERS[part].some(o => (o.endsWith('*') ? name.startsWith(o.slice(0, -1)) : name === o));

export function loadBodyData() {
  const header = JSON.parse(fs.readFileSync('assets/body/body.json', 'utf8')), b = fs.readFileSync('assets/body/body.bin');
  return readBody(header, b.buffer.slice(b.byteOffset, b.byteOffset + b.length));
}

// the capsules' ends (body frame) on a pose
export function capsuleEnds(data, P, out = new Float32Array(CAPSULES.length * 6)) {
  const s = data.skel;
  CAPSULES.forEach((C, i) => {
    for (const [k, at] of [['a', 0], ['b', 3]]) {
      const [bone, off] = C[k], p = boneToBody(s, P.worldQ, P.worldP, s.index[bone], off);
      out[i * 6 + at] = p[0]; out[i * 6 + at + 1] = p[1]; out[i * 6 + at + 2] = p[2];
    }
  });
  return out;
}

export const PITCH = { from: -FOOT.look.pitch, step: 0.25 };

export function buildHitPoses(data) {
  const s = data.skel, M = data.mesh;
  // radii: in the bind pose, each capsule's own vertices
  const bind = createPose(data);
  fk(s, s.restQ, s.restP.subarray(0, 3), bind.worldQ, bind.worldP);
  const restEnds = capsuleEnds(data, bind);
  const dominant = new Int16Array(M.vertices);
  for (let v = 0; v < M.vertices; v++) {
    let best = 0;
    for (let k = 1; k < 4; k++) if (M.skinWeight[v * 4 + k] > M.skinWeight[v * 4 + best]) best = k;
    dominant[v] = M.skinIndex[v * 4 + best];
  }
  const radius = CAPSULES.map((C, i) => {
    const d = [];
    for (let v = 0; v < M.vertices; v++) {
      if (!owns(C.part, s.names[dominant[v]])) continue;
      d.push(segmentDistance([M.position[v * 3], M.position[v * 3 + 1], M.position[v * 3 + 2]], restEnds.subarray(i * 6, i * 6 + 3), restEnds.subarray(i * 6 + 3, i * 6 + 6)));
    }
    d.sort((a, b) => a - b);
    return Math.min(RADIUS_MAX[C.part] ?? 1, Math.round(d[Math.floor((d.length - 1) * (HIT_RADIUS_SHARE[C.part] ?? HIT_RADIUS_SHARE.default))] * 1000) / 1000);
  });
  const pitches = Math.round((2 * FOOT.look.pitch) / PITCH.step) + 1;
  const ends = [];
  const P = createPose(data);
  for (const fam of FAMILIES) for (const st of STATES) for (const crouch of [0, 1]) for (let k = 0; k < pitches; k++) {
    templatePose(data, fam, st, crouch, PITCH.from + k * PITCH.step, P);
    for (const v of capsuleEnds(data, P)) ends.push(Math.round(v * 1000));
  }
  return { pitch0: PITCH.from, pitchStep: PITCH.step, pitches, radius, ends };
}

export function writeHitPoses(H, file = 'src/body/hitPoses.js') {
  const rows = [];
  for (let i = 0; i < H.ends.length; i += 78) rows.push(H.ends.slice(i, i + 78).join(','));
  fs.writeFileSync(file, `// Written by tools/body/hitposes.mjs (npm run export:body) from src/body/pose.js: do not edit. The hit capsules' ends (mm, the
// body's frame) per gun family x gun state x stance x pitch (src/body/hitbox.js), and their radii (m).
export default {
  pitch0: ${H.pitch0}, pitchStep: ${H.pitchStep}, pitches: ${H.pitches},
  radius: [${H.radius.join(', ')}],
  ends: new Int16Array([
${rows.join(',\n')},
  ]),
};
`);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const H = buildHitPoses(loadBodyData());
  writeHitPoses(H);
  console.log(`hitPoses.js: ${H.ends.length / 78} templates, radii ${CAPSULES.map((C, i) => `${C.part} ${H.radius[i]}`).join(', ')}`);
}
