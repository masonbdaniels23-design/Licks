// Browser side of tools/house1/compare.mjs: one scene, many cameras. `licks()` builds House 1 as the game draws it
// (assets/maps/house1 through src/world/mapView.js, doors shut); `synty(file)` builds Synty's whole Town demo scene through
// drill-city's own preview loader (tools/unity/preview-page.js, linked into .verify/). `shot(cam)` renders one camera:
//   { w, h, eye, at, fov }                     a perspective view
//   { w, h, plan: [x0, x1, z0, z1], cut }      a top-down orthographic plan, everything above y `cut` left out (a storey)
import * as THREE from 'three';
import { buildMapView } from '/src/world/mapView.js';
import { loadMapFiles, readMap } from '/src/world/map.js';

let scene, renderer;

export async function licks() {
  const loaded = await loadMapFiles('house1', { text: p => fetch(`/maps/${p}`).then(r => r.text()), buffer: p => fetch(`/maps/${p}`).then(r => r.arrayBuffer()) });
  const world = readMap(loaded), { header, buffer } = loaded;
  const view = buildMapView(header, buffer, '/maps/house1/textures/');
  view.bindDoors(world.doors);
  view.update();
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x8fb4cc);
  scene.add(view.root);
  renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.outputEncoding = THREE.sRGBEncoding;
  document.body.appendChild(renderer.domElement);
  await new Promise(r => setTimeout(r, 1500));   // the textures
}

export async function synty(file) {
  const m = await import('/.verify/preview-page.js');
  await m.load('town', file, null, { ground: '#3a3631' });
  ({ scene, renderer } = m.internals());
  renderer.outputEncoding = THREE.sRGBEncoding;
  await new Promise(r => setTimeout(r, 1500));
}

export function shot(c) {
  renderer.setPixelRatio(1);
  renderer.setSize(c.w, c.h);
  let cam;
  if (c.plan) {
    const [x0, x1, z0, z1] = c.plan;
    cam = new THREE.OrthographicCamera(x0 - (x0 + x1) / 2, x1 - (x0 + x1) / 2, (z1 - z0) / 2, -(z1 - z0) / 2, 0.01, c.cut + 5);
    cam.position.set((x0 + x1) / 2, c.cut, (z0 + z1) / 2);
    cam.up.set(0, 0, -1);
    cam.lookAt((x0 + x1) / 2, -5, (z0 + z1) / 2);
  } else {
    cam = new THREE.PerspectiveCamera(c.fov ?? 70, c.w / c.h, 0.05, 400);
    cam.position.fromArray(c.eye);
    cam.lookAt(new THREE.Vector3().fromArray(c.at));
  }
  renderer.render(scene, cam);
  return renderer.domElement.toDataURL('image/png');
}

// two shots side by side under their labels, one JPEG
export async function pair(a, b, left, right, title) {
  const load = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = src; });
  const [A, B] = await Promise.all([load(a), load(b)]);
  const bar = 34, cv = document.createElement('canvas');
  cv.width = A.width + B.width + 8; cv.height = Math.max(A.height, B.height) + bar;
  const g = cv.getContext('2d');
  g.fillStyle = '#111'; g.fillRect(0, 0, cv.width, cv.height);
  g.drawImage(A, 0, bar); g.drawImage(B, A.width + 8, bar);
  g.fillStyle = '#fff'; g.font = 'bold 18px sans-serif';
  g.fillText(`${left}`, 10, 23); g.fillText(`${right}`, A.width + 18, 23);
  g.font = '16px sans-serif'; g.fillStyle = '#ffd24a';
  const tw = g.measureText(title).width; g.fillText(title, cv.width - tw - 10, 23);
  return cv.toDataURL('image/jpeg', 0.88);
}
