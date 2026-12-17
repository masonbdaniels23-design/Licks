// The tracksuit man's baked data (assets/body/body.json + body.bin, tools/body/export.mjs), read into plain typed arrays: the
// skeleton, the mesh's arrays and the clips. No three.js, so the pose code and the checks run headless.
//   readBody(header, buffer) -> { skel, scale, eye, mesh, clips, palette }
//   sampleClip(clip, t, outQ, outHips)   the clip's pose at t s (a loop wraps; a once-clip holds its ends)
import { makeSkeleton } from './skeleton.js';
import { qNorm } from './math.js';

export function readBody(header, buffer) {
  const skel = makeSkeleton(header.bones);
  const view = (T, [at, n]) => new T(buffer, at, n);
  const M = header.mesh;
  const mesh = {
    vertices: M.vertices, triangles: M.triangles,
    position: view(Float32Array, M.position), normal: view(Float32Array, M.normal), uv: view(Float32Array, M.uv),
    skinIndex: view(Uint8Array, M.skinIndex), skinWeight: view(Uint8Array, M.skinWeight), index: view(Uint16Array, M.index),
  };
  const clips = {};
  for (const [name, c] of Object.entries(header.clips)) {
    clips[name] = {
      name, kind: c.kind, frames: c.frames, duration: c.duration, speed: c.speed, turn: c.turn, phase0: c.phase0, contact: c.contact,
      loop: c.kind !== 'once',
      // the stride: metres a whole cycle covers (0 standing still)
      stride: Math.hypot(c.speed[0], c.speed[1]) * c.duration,
      q: view(Int16Array, c.q), tracks: c.tracks, hips: view(Float32Array, c.hips),
    };
  }
  return { skel, scale: header.scale, eye: header.eye, mesh, clips, palette: header.palette, looks: header.looks, fps: header.fps };
}

const K = 1 / 32767;
// a clip's pose at time t: local rotations (n x 4) and the hips' position (3)
export function sampleClip(clip, t, outQ, outHips) {
  const F = clip.frames, last = F - 1;
  let x = (t / clip.duration) * last;
  if (clip.loop) { x %= last; if (x < 0) x += last; } else x = Math.max(0, Math.min(last, x));
  const f0 = Math.floor(x), f1 = Math.min(last, f0 + 1), a = x - f0;
  const q = clip.q, tr = clip.tracks;
  for (let b = 0; b < tr.length; b++) {
    const [at, n] = tr[b], o = b * 4;
    if (n === 1) { outQ[o] = q[at] * K; outQ[o + 1] = q[at + 1] * K; outQ[o + 2] = q[at + 2] * K; outQ[o + 3] = q[at + 3] * K; continue; }
    const i0 = at + f0 * 4, i1 = at + f1 * 4;
    // the bake keeps neighbouring frames on one hemisphere: a straight lerp, normalised
    outQ[o] = (q[i0] + (q[i1] - q[i0]) * a) * K; outQ[o + 1] = (q[i0 + 1] + (q[i1 + 1] - q[i0 + 1]) * a) * K;
    outQ[o + 2] = (q[i0 + 2] + (q[i1 + 2] - q[i0 + 2]) * a) * K; outQ[o + 3] = (q[i0 + 3] + (q[i1 + 3] - q[i0 + 3]) * a) * K;
    qNorm(outQ, o);
  }
  if (outHips) {
    const h = clip.hips;
    for (let k = 0; k < 3; k++) outHips[k] = h[f0 * 3 + k] + (h[f1 * 3 + k] - h[f0 * 3 + k]) * a;
  }
}
