// The tracksuit man drawn: one skinned mesh a man (one draw call; the guns one or two more), its bones written from the pure
// pose (src/body/pose.js) each update. The looks are palette sheets (assets/body/tracksuit-<look>.png, 16 x 8 texels): a man's
// look is his material's map. Shaded per vertex (Lambert) by the body's own two lights (they light only the bodies).
import * as THREE from 'three';
import { fk } from './skeleton.js';

const cache = new Map();   // a look's sheet and geometry, shared by every man

export function bodyGeometry(data) {
  if (cache.has(data)) return cache.get(data);
  const M = data.mesh, g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(M.position, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(M.normal, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(M.uv, 2));
  g.setAttribute('skinIndex', new THREE.BufferAttribute(M.skinIndex, 4));
  g.setAttribute('skinWeight', new THREE.BufferAttribute(M.skinWeight, 4, true));
  g.setIndex(new THREE.BufferAttribute(M.index, 1));
  g.computeBoundingSphere();
  cache.set(data, g);
  return g;
}

const sheets = new Map(), loading = [];
// every look's sheet asked for so far, loaded
export const sheetsLoaded = () => Promise.all(loading);
// a look made in the page (src/front/looks.js: a recolour of a sheet) under its own name, for createMan / setLook to use
export function defineLook(look, texture) { sheets.set(look, texture); }
export function lookSheet(base, look) {
  if (!sheets.has(look)) {
    let done;
    loading.push(new Promise(r => { done = r; }));
    const t = new THREE.TextureLoader().load(`${base}tracksuit-${look}.png`, done, undefined, done);
    t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.encoding = THREE.sRGBEncoding;
    sheets.set(look, t);
  }
  return sheets.get(look);
}

// the bodies' light: added once to a scene (Lambert, per vertex; the house is unlit and ignores it)
export function addBodyLight(scene) {
  if (scene.userData.bodyLight) return;
  const hemi = new THREE.HemisphereLight(0xfff4e6, 0x4a4640, 0.85);
  const sun = new THREE.DirectionalLight(0xffffff, 0.55); sun.position.set(0.5, 1, 0.35);
  scene.add(hemi, sun);
  scene.userData.bodyLight = true;
}

// one man: { root (place it: feet, facing -z at yaw 0), mesh, bones, apply(pose) }
export function buildBodyMesh(data, base, look = 'blue') {
  const s = data.skel, n = s.n;
  const root = new THREE.Group(); root.name = 'body';
  const bones = [];
  for (let i = 0; i < n; i++) {
    const b = new THREE.Bone(); b.name = s.names[i];
    b.position.fromArray(s.restP, i * 3); b.quaternion.fromArray(s.restQ, i * 4);
    (s.parent[i] >= 0 ? bones[s.parent[i]] : root).add(b);
    bones.push(b);
  }
  // the bind: the rest pose's world matrices, inverted
  const wq = new Float32Array(n * 4), wp = new Float32Array(n * 3);
  fk(s, s.restQ, s.restP.subarray(0, 3), wq, wp);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
  const inverses = bones.map((_, i) => m.compose(p.fromArray(wp, i * 3), q.fromArray(wq, i * 4), one).clone().invert());
  const material = new THREE.MeshLambertMaterial({ map: lookSheet(base, look), skinning: true });
  const mesh = new THREE.SkinnedMesh(bodyGeometry(data), material);
  mesh.name = 'body mesh'; mesh.frustumCulled = false;
  root.add(mesh);
  mesh.bind(new THREE.Skeleton(bones, inverses), new THREE.Matrix4());
  return {
    root, mesh, bones, material,
    setLook(l) { material.map = lookSheet(base, l); material.needsUpdate = true; },
    // write a pose's local rotations and the hips' position into the bones
    apply(localQ, hipsP) {
      for (let i = 0; i < n; i++) bones[i].quaternion.fromArray(localQ, i * 4);
      bones[0].position.fromArray(hipsP, 0);
    },
  };
}
