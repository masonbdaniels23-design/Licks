// Your own body in first person (the bodies report, option B): the view stays the arms pass (src/arms/), your tracksuit body is
// never drawn, but its pose runs from your state and lays your blob shadow on the floor; the arms' sleeves wear your team's
// tracksuit colour.
//   createOwnBody(data) -> { pose, blob, kick(), update(player, dt) }       tintSleeves(vm, rgb)
import * as THREE from 'three';
import { createPose, stepPose, actPose } from './pose.js';
import { createBlob, stateOf } from './man.js';

export function createOwnBody(data, scene) {
  const pose = createPose(data), blob = createBlob();
  scene.add(blob.mesh);
  return {
    pose, blob,
    kick() { actPose(pose, 'kick.door'); },   // your door kick (its blob follows the leg)
    update(p, dt) { stepPose(pose, stateOf(p), dt); blob.lay(pose, p.x, p.y, p.z, pose.legsYaw); },
  };
}

// the first-person arms' sleeves (SLIDE CITY '04's arms sheet: one texel row, 511 / 1453-1454 of arms.png) repainted in `rgb`
export const SLEEVE_TEXELS = [[511, 1453], [511, 1454]];
export function tintSleeves(vm, rgb) {
  const mat = vm.arms.material, img = mat.map.image;
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
  const g = c.getContext('2d');
  g.drawImage(img, 0, 0);
  g.fillStyle = `rgb(${rgb[0]},${rgb[1]},${rgb[2]})`;
  for (const [x, y] of SLEEVE_TEXELS) g.fillRect(x - 2, y - 2, 5, 5);
  const t = new THREE.CanvasTexture(c);
  Object.assign(t, { magFilter: mat.map.magFilter, minFilter: mat.map.minFilter, generateMipmaps: false, encoding: mat.map.encoding, flipY: mat.map.flipY });
  mat.map = t; mat.needsUpdate = true;
}
