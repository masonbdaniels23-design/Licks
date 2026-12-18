// The look test's burglars (look.html?men): the game's tracksuit man (src/body), two of them in the living room, to judge three
// treatments from the @gardensoon PSX breakdown (docs/LICKS_LOOK.md):
//   stepped poses   his pose updates N times a second; his position still moves every frame (the hit capsules never lead him)
//   smooth normals  his normals averaged across faces under 52 degrees, so he shades round instead of faceted
//   (banded light is the house shader's, page.js)
// His light: the body's own two lights (src/body/view.js), retinted per preset so he sits in the scene's light.
import * as THREE from 'three';
import { readBody } from '../../src/body/bodyData.js';
import { createMan } from '../../src/body/man.js';
import { addBodyLight, bodyGeometry, sheetsLoaded } from '../../src/body/view.js';
import { loadGunPacks } from '../../src/arms/gunModels.js';

// normals averaged over the vertices at the same spot whose faces bend less than `deg`
function smoothNormals(pos, nrm, deg) {
  const out = new Float32Array(nrm.length), cos = Math.cos(deg * Math.PI / 180), spots = new Map();
  const key = i => `${Math.round(pos[i * 3] * 1e4)},${Math.round(pos[i * 3 + 1] * 1e4)},${Math.round(pos[i * 3 + 2] * 1e4)}`;
  for (let i = 0; i < pos.length / 3; i++) { const k = key(i); (spots.get(k) || spots.set(k, []).get(k)).push(i); }
  for (const list of spots.values()) for (const i of list) {
    let x = 0, y = 0, z = 0;
    for (const j of list) {
      const d = nrm[i * 3] * nrm[j * 3] + nrm[i * 3 + 1] * nrm[j * 3 + 1] + nrm[i * 3 + 2] * nrm[j * 3 + 2];
      if (d >= cos) { x += nrm[j * 3]; y += nrm[j * 3 + 1]; z += nrm[j * 3 + 2]; }
    }
    const l = Math.hypot(x, y, z) || 1;
    out[i * 3] = x / l; out[i * 3 + 1] = y / l; out[i * 3 + 2] = z / l;
  }
  return out;
}

export async function createMen(scene) {
  const [h, b, packs] = await Promise.all([
    fetch('/body/body.json').then(r => r.json()), fetch('/body/body.bin').then(r => r.arrayBuffer()), loadGunPacks('/guns/'),
  ]);
  const data = readBody(h, b);
  addBodyLight(scene);
  const hemi = scene.children.find(o => o.isHemisphereLight), dir = scene.children.find(o => o.isDirectionalLight);
  const geo = bodyGeometry(data);
  const flatN = geo.attributes.normal.array.slice(), smoothN = smoothNormals(geo.attributes.position.array, flatN, 52);
  const gunState = (sights, current = 'draco') => ({ current, hip: 1 - sights, sights, reload: null });

  // the living room (feet at 0.5): red runs back and forth across the view, blue stands by the window, aiming at the camera (both on clear floor)
  const A = [-6.6, -13.2], B = [-6.6, -16.4], speed = 3.2, len = Math.hypot(B[0] - A[0], B[1] - A[1]);
  const red = t => {
    const lap = (t * speed) % (2 * len), back = lap > len, s = back ? 2 * len - lap : lap;
    const ux = (B[0] - A[0]) / len, uz = (B[1] - A[1]) / len, sx = back ? -ux : ux, sz = back ? -uz : uz;
    return { x: A[0] + ux * s, y: 0.5, z: A[1] + uz * s, st: { vx: sx * speed, vz: sz * speed, yaw: Math.atan2(-sx, -sz), pitch: 0, crouch: 0, gun: gunState(0), alive: true } };
  };
  const blue = () => ({ x: -4.4, y: 0.5, z: -16.9, st: { vx: 0, vz: 0, yaw: Math.atan2(-(-1 + 4.4), -(-15 + 16.9)), pitch: 0.02, crouch: 0, gun: gunState(1, 'c9'), alive: true } });
  const men = [
    { man: createMan(data, '/body/', packs, { look: 'red', name: 'red' }).addTo(scene), path: red, acc: 0 },
    { man: createMan(data, '/body/', packs, { look: 'blue', name: 'blue' }).addTo(scene), path: blue, acc: 0 },
  ];
  await sheetsLoaded();

  return {
    // retint the body's lights to the preset (night: a cool moon and a dim fill; the house's light is baked, his is live)
    setLighting(p, name) {
      const night = name === 'night';
      hemi.color.setRGB(...(night ? [0.55, 0.62, 0.85] : [1, 0.9, 0.8])); hemi.groundColor.setRGB(...(night ? [0.25, 0.2, 0.17] : [0.35, 0.28, 0.24]));
      hemi.intensity = night ? 0.09 : 0.4;
      const s = p.sun, m = Math.max(...s, 1e-3);
      dir.color.setRGB(s[0] / m, s[1] / m, s[2] / m); dir.intensity = night ? 0.4 : 0.7;
      dir.position.set(...p.sunDir);
    },
    setSmooth(on) { geo.attributes.normal.array.set(on ? smoothN : flatN); geo.attributes.normal.needsUpdate = true; },
    setVisible(on) { for (const m of men) { m.man.root.visible = on; m.man.blob.mesh.visible = on; } },
    // t: the clock (s); fps: the pose's rate (0: every frame). His position follows t every frame either way.
    update(t, dt, fps) {
      for (const m of men) {
        const { x, y, z, st } = m.path(t);
        m.acc += dt;
        if (!fps || m.acc >= 1 / fps) { m.man.update(x, y, z, st, fps ? m.acc : dt); m.acc = fps ? m.acc % (1 / fps) : 0; }
        else { m.man.root.position.set(x, y, z); m.man.blob.lay(m.man.pose, x, y, z, m.man.pose.legsYaw); }
      }
    },
    warm(t) { for (let k = 0; k < 40; k++) for (const m of men) { const { x, y, z, st } = m.path(t - (40 - k) / 30); m.man.update(x, y, z, st, 1 / 30); } },
  };
}
