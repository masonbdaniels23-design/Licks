// House 1 drawn: the merged static house (one mesh per material), the outside doors as moving pieces, the lot's edge.
// Flat and readable: unlit materials over the export's fixed face shade, textures nearest-filtered (the PS2 look comes later).
import * as THREE from 'three';
import { LOT } from './house1Data.js';

export function buildHouse1View(header, buffer, textureBase) {
  const root = new THREE.Group();
  root.name = 'house1';
  const loader = new THREE.TextureLoader();
  const textures = new Map();
  const mats = header.materials.map(m => {
    let map = null;
    if (m.tex) {
      if (!textures.has(m.tex)) {
        const t = loader.load(textureBase + m.tex);
        t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestMipmapNearestFilter;
        t.encoding = THREE.sRGBEncoding;
        textures.set(m.tex, t);
      }
      map = textures.get(m.tex);
    }
    const glass = m.transparent || /glass/i.test(m.name);
    return new THREE.MeshBasicMaterial({
      map, vertexColors: true, color: new THREE.Color(m.color[0], m.color[1], m.color[2]),
      transparent: glass, opacity: glass ? Math.max(0.3, m.color[3] ?? 0.4) : 1, depthWrite: !glass, side: THREE.DoubleSide,
    });
  });
  const pivots = new Map();
  for (const g of header.groups) {
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(buffer, g.pos, g.vertices * 3);
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(buffer, g.uv, g.vertices * 2), 2));
    geo.setAttribute('color', new THREE.BufferAttribute(new Uint8Array(buffer, g.col, g.vertices * 4), 4, true));
    geo.setIndex(new THREE.BufferAttribute(new Uint32Array(buffer, g.index, g.indices), 1));
    const mesh = new THREE.Mesh(geo, mats[g.material]);
    mesh.matrixAutoUpdate = false;
    if (g.piece == null) { root.add(mesh); continue; }
    let pivot = pivots.get(g.piece);
    if (!pivot) { pivot = new THREE.Group(); pivot.name = `piece-${g.piece}`; pivots.set(g.piece, pivot); root.add(pivot); }
    pivot.add(mesh);
  }
  // the lot's edge: a dark see-through wall, so the walled-off edge reads
  const edgeMat = new THREE.MeshBasicMaterial({ color: 0x1b1f2a, transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide });
  const [x0, x1] = LOT.x, [z0, z1] = LOT.z, H = 3;
  const edge = new THREE.Group();
  for (const [w, d, x, z] of [[x1 - x0, 0.1, (x0 + x1) / 2, z0], [x1 - x0, 0.1, (x0 + x1) / 2, z1], [0.1, z1 - z0, x0, (z0 + z1) / 2], [0.1, z1 - z0, x1, (z0 + z1) / 2]]) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, H, d), edgeMat);
    m.position.set(x, H / 2 - 0.3, z); edge.add(m);
  }
  root.add(edge);

  // doors: each leaf's geometry moved to turn about its hinge (or rise, the roll-up)
  const doorViews = [];
  function bindDoors(doors) {
    for (const d of doors.list) {
      const pivot = pivots.get(d.item);
      if (!pivot) continue;
      if (d.kind === 'swing') {
        for (const m of pivot.children) m.geometry.translate(-d.hingeX, 0, -d.hingeZ);
        pivot.position.set(d.hingeX, 0, d.hingeZ);
      }
      doorViews.push({ d, pivot });
    }
    update();
  }
  function update() {
    for (const { d, pivot } of doorViews) {
      if (d.kind === 'swing') pivot.rotation.y = d.angle; else pivot.position.y = d.lift;
    }
  }
  return { root, bindDoors, update };
}
