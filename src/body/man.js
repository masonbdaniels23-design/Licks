// A tracksuit man in the world: the pose (src/body/pose.js) driven by a player's (or the dummy's) state, drawn as one skinned
// mesh plus the gun in his hands and a blob shadow laid from his bones. The view only: nothing here reaches the simulation.
//   createMan(data, base, packs, { look }) -> man: { root, update(state, dt, camera), event(ev), setLook(look), pose }
//   stateOf(player) -> the pose's input from a simulation player (or the dummy)
// Off screen (or far), a man's pose is worked out at a lower rate (MAN.offscreenHz / farHz); his blob always follows.
import * as THREE from 'three';
import { buildBodyMesh } from './view.js';
import { createPose, stepPose, kickPose, actPose, GUN_FIT } from './pose.js';
import { buildGun } from '../arms/gunModels.js';
import { createHandling, kickHandling, stepHandling } from '../arms/handling.js';

export const MAN = { offscreenHz: 8, farHz: 20, far: 14, blob: { size: 0.95, opacity: 0.42 } };

let blobTex = null;
function blobTexture() {
  if (blobTex) return blobTex;
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 2, 32, 32, 31);
  r.addColorStop(0, 'rgba(0,0,0,1)'); r.addColorStop(0.55, 'rgba(0,0,0,0.6)'); r.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  blobTex = new THREE.CanvasTexture(c);
  return blobTex;
}
// a blob shadow on the floor, laid from a pose's bones (hips and both feet): the first-person body's presence and every man's
export function createBlob() {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ map: blobTexture(), transparent: true, opacity: MAN.blob.opacity, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  m.name = 'blob shadow'; m.renderOrder = 1; m.matrixAutoUpdate = false;
  const v = new THREE.Vector3();
  return {
    mesh: m,
    // P: a pose; x, y, z, yaw: where his body frame is in the world
    lay(P, x, y, z, yaw) {
      const s = P.skel, W = P.worldP, c = Math.cos(yaw), si = Math.sin(yaw);
      let cx = 0, cz = 0, minx = Infinity, maxx = -Infinity, minz = Infinity, maxz = -Infinity;
      for (const b of [s.hips, s.footL, s.footR, s.head]) {
        const bx = W[b * 3], bz = W[b * 3 + 2];
        cx += bx; cz += bz; minx = Math.min(minx, bx); maxx = Math.max(maxx, bx); minz = Math.min(minz, bz); maxz = Math.max(maxz, bz);
      }
      cx /= 4; cz /= 4;
      const sx = MAN.blob.size * 0.6 + (maxx - minx), sz = MAN.blob.size * 0.6 + (maxz - minz);
      v.set(x + cx * c + cz * si, y + 0.015, z - cx * si + cz * c);
      m.matrix.makeRotationY(yaw).scale(new THREE.Vector3(sx, 1, sz)).setPosition(v);
      m.matrixWorldNeedsUpdate = true;
    },
  };
}

export function stateOf(p) {
  const L = p.gun;
  return {
    vx: p.v ? p.v.x : 0, vz: p.v ? p.v.z : 0, yaw: p.yaw, pitch: p.pitch || 0, crouch: p.crouch || 0,
    gun: L ? { current: L.current, hip: L.hip, sights: L.sights, reload: L.reload } : { current: p.gunId || 'c9', hip: 1, sights: 0, reload: null },
    act: p.act || null,
    alive: p.alive !== false, deathHit: p.lastHit ? { zone: p.lastHit.zone, dir: p.lastHit.dir } : null,
  };
}

export function createMan(data, base, packs, { look = 'blue', name = 'man' } = {}) {
  const body = buildBodyMesh(data, base, look);
  const root = new THREE.Group(); root.name = name;
  root.add(body.root);
  // the guns: one model each, the shown one in his hands
  const guns = {};
  const gunRoot = new THREE.Group(); gunRoot.name = `${name} gun`; root.add(gunRoot);
  for (const id of Object.keys(packs)) {
    const g = buildGun(id, packs[id]);
    const G = GUN_FIT[id].grip;   // the gun's origin onto the pose's gun frame (the fist's hollow)
    g.root.position.set(-G[0], -G[1], -G[2]);
    const holder = new THREE.Group(); holder.add(g.root); holder.visible = false; gunRoot.add(holder);
    guns[id] = { ...g, holder };
  }
  const P = createPose(data);
  P.buck = createHandling();
  const blob = createBlob();
  let shown = null, acc = 0;
  const box = new THREE.Sphere(), q = new THREE.Quaternion(), v = new THREE.Vector3(), frustum = new THREE.Frustum(), pm = new THREE.Matrix4();
  const man = {
    root, body, pose: P, guns, blob,
    setLook: l => body.setLook(l),
    addTo(scene) { scene.add(root, blob.mesh); return man; },
    // his own shot bucks the gun (the look layer, as in first person)
    shot(ev) { kickHandling(P.buck, ev.gun, ev.n, 0); },
    // he kicks (the rifle kick clip, whatever he holds): by hand, for the viewer; a player's kick comes from his state
    kick() { actPose(P, 'kick.door'); },
    // a round hit him: the part it hit kicks (dir: the round's travel, world)
    hit(part, dir, gun) {
      const c = Math.cos(P.legsYaw), s = Math.sin(P.legsYaw);
      kickPose(P, part, { x: dir.x * c - dir.z * s, y: dir.y || 0, z: dir.x * s + dir.z * c }, gun);
    },
    // per frame: x, y, z the feet; st the pose's input (stateOf); camera for the off-screen rate (optional)
    update(x, y, z, st, dt, camera) {
      acc += dt;
      let hz = 0, seen = true;
      if (camera) {
        // off screen he isn't drawn (his skinned mesh can't be culled by its own bounds) and his pose runs slower
        box.center.set(x, y + 0.9, z); box.radius = 1.6;
        frustum.setFromProjectionMatrix(pm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
        seen = frustum.intersectsSphere(box);
        if (!seen) hz = MAN.offscreenHz;
        else if (camera.position.distanceTo(box.center) > MAN.far) hz = MAN.farHz;
      }
      root.visible = seen; blob.mesh.visible = seen;
      if (!hz || acc >= 1 / hz) {
        stepHandling(P.buck, Math.min(acc, 0.1));
        stepPose(P, st, Math.min(acc, 0.1));
        acc = 0;
        body.apply(P.localQ, P.hipsP);
        // the gun: in the aim's frame while he lives, in his hand once he's dead
        const id = st.gun.current;
        if (shown !== id) { for (const k in guns) guns[k].holder.visible = k === id; shown = id; }
        const g = guns[id].holder;
        if (P.death) {
          const h = P.skel.handR, hq = q.fromArray(P.worldQ, h * 4);
          g.position.fromArray(P.gun.inHandP).applyQuaternion(hq).add(v.fromArray(P.worldP, h * 3));
          g.quaternion.copy(hq).multiply(new THREE.Quaternion().fromArray(P.gun.inHandQ));
        } else { g.position.fromArray(P.gun.p); g.quaternion.fromArray(P.gun.q); }
      }
      root.position.set(x, y, z);
      root.rotation.set(0, P.legsYaw, 0);
      blob.lay(P, x, y, z, P.legsYaw);
    },
  };
  return man;
}
