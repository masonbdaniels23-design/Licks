// The rig check page (?rigcheck): the tracksuit man in his bind pose and a clip's frame, lit flat, for close looks at the hands,
// cuffs and mask. window.__rig: { show(clip, t), cam(x, y, z, tx, ty, tz, fov) } for tools/body/shots.mjs.
import * as THREE from 'three';
import { readBody, sampleClip } from './bodyData.js';
import { buildBodyMesh, addBodyLight, sheetsLoaded } from './view.js';

export async function rigCheck(BASE) {
  const base = `${BASE}body/`;
  const [header, bin] = await Promise.all([fetch(`${base}body.json`).then(r => r.json()), fetch(`${base}body.bin`).then(r => r.arrayBuffer())]);
  const data = readBody(header, bin);
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.outputEncoding = THREE.sRGBEncoding; renderer.setPixelRatio(1);
  renderer.setSize(innerWidth, innerHeight); document.body.appendChild(renderer.domElement);
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0xb8c4cc);
  addBodyLight(scene);
  const cam = new THREE.PerspectiveCamera(30, innerWidth / innerHeight, 0.01, 50);
  const men = ['blue', 'red'].map((look, k) => { const b = buildBodyMesh(data, base, look); b.root.position.x = k ? 0.6 : -0.6; scene.add(b.root); return b; });
  await sheetsLoaded();
  const q = new Float32Array(data.skel.n * 4), h = new Float32Array(3);
  window.__rig = {
    data, men,
    show(clip, t = 0, which = [0, 1]) {
      for (const k of which) {
        if (!clip) men[k].apply(data.skel.restQ, data.skel.restP.subarray(0, 3));
        else { sampleClip(data.clips[clip], t, q, h); men[k].apply(q, h); }
      }
    },
    place(k, x, z, yaw) { men[k].root.position.set(x, 0, z); men[k].root.rotation.y = yaw; },
    cam(x, y, z, tx, ty, tz, fov = 30) { cam.position.set(x, y, z); cam.fov = fov; cam.updateProjectionMatrix(); cam.lookAt(tx, ty, tz); renderer.render(scene, cam); },
  };
  window.__rig.show(null); window.__rig.cam(0, 1.2, -5, 0, 0.95, 0);
  window.__rig.ready = true;
}
