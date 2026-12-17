// The dummy drawn: its zones as one merged mesh (one draw call), the head a different colour so a headshot reads; it flashes
// when hit, topples over when it drops and stands back up when it resets. Presentation only.
import * as THREE from 'three';
import { BufferGeometryUtils } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { PARTS } from './dummy.js';

const COLORS = { head: [0.95, 0.78, 0.25], body: [0.85, 0.55, 0.12], limb: [0.25, 0.25, 0.28] };

function capsule([ax, ay, az, bx, by, bz, r]) {
  const a = new THREE.Vector3(ax, ay, az), b = new THREE.Vector3(bx, by, bz), len = a.distanceTo(b);
  const g = BufferGeometryUtils.mergeBufferGeometries([
    new THREE.CylinderGeometry(r, r, len, 8, 1, true),
    new THREE.SphereGeometry(r, 8, 6).translate(0, len / 2, 0),
    new THREE.SphereGeometry(r, 8, 6).translate(0, -len / 2, 0),
  ].map(x => x.toNonIndexed()));
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
  g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(q)); g.translate((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2);
  return g;
}

export function createDummyView(scene, dummy) {
  const geos = PARTS.map(P => {
    const g = P.sphere ? new THREE.SphereGeometry(P.sphere[3], 10, 8).toNonIndexed().translate(P.sphere[0], P.sphere[1], P.sphere[2]) : capsule(P.capsule);
    const n = g.attributes.position.count, c = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) c.set(COLORS[P.zone], i * 3);
    g.setAttribute('color', new THREE.BufferAttribute(c, 3));
    if (g.attributes.uv) g.deleteAttribute('uv');
    return g;
  });
  // a face: two eyes on the head, so which way it faces reads
  for (const x of [-0.045, 0.045]) {
    const e = new THREE.SphereGeometry(0.018, 6, 4).toNonIndexed().translate(x, 1.66, -0.105);
    e.deleteAttribute('uv');
    e.setAttribute('color', new THREE.BufferAttribute(new Float32Array(e.attributes.position.count * 3), 3));
    geos.push(e);
  }
  const geo = BufferGeometryUtils.mergeBufferGeometries(geos);
  geo.computeVertexNormals();
  // flat and readable like the house (unlit): a fixed light baked into the colours
  const nrm = geo.attributes.normal, col = geo.attributes.color;
  for (let i = 0; i < col.count; i++) { const k = 0.55 + 0.45 * Math.max(0, nrm.getY(i) * 0.6 + nrm.getZ(i) * -0.3 + nrm.getX(i) * 0.4); col.setXYZ(i, col.getX(i) * k, col.getY(i) * k, col.getZ(i) * k); }
  const mat = new THREE.MeshBasicMaterial({ vertexColors: true });
  const mesh = new THREE.Mesh(geo, mat); mesh.name = `dummy ${dummy.id}`;
  const pivot = new THREE.Group(); pivot.add(mesh); scene.add(pivot);
  let flash = 0, fall = 0, lastHits = 0;
  return {
    mesh,
    update(dt) {
      if (dummy.hits !== lastHits) { flash = 0.12; lastHits = dummy.hits; }
      flash = Math.max(0, flash - dt);
      mat.color.setRGB(1, flash > 0 ? 0.35 : 1, flash > 0 ? 0.35 : 1);
      fall = dummy.alive ? Math.max(0, fall - dt * 3) : Math.min(1, fall + dt * 3.5);
      pivot.position.set(dummy.x, dummy.y, dummy.z);
      pivot.rotation.set(0, dummy.yaw, 0);
      mesh.rotation.x = (fall * fall) * Math.PI / 2;   // over backwards
    },
  };
}
