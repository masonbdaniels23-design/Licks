// A map drawn (House 1, or a plan's graybox): the merged static house (one mesh per material), the outside doors as moving
// pieces, the lot's edge, a graybox's room labels on the floor.
// Flat and readable: unlit materials over the export's fixed face shade, textures nearest-filtered (the PS2 look comes later).
import * as THREE from 'three';
import { EDGE_WALLS } from './map.js';

// labels: a graybox's room names ([{ text, x, y, z, w (m), along: 'x' | 'z' }]: src/maps/plan.js), drawn flat on the floors in one draw
export function buildMapView(header, buffer, textureBase, { labels = [] } = {}) {
  const root = new THREE.Group();
  root.name = 'map';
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
  // the lot's edge: a dark see-through wall, so the walled-off edge reads (the same boxes walking and rounds meet)
  const edgeMat = new THREE.MeshBasicMaterial({ color: 0x1b1f2a, transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide });
  const edge = new THREE.Group();
  for (const b of EDGE_WALLS) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(b.x1 - b.x0, b.y1 - b.y0, b.z1 - b.z0), edgeMat);
    m.position.set((b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, (b.z0 + b.z1) / 2); edge.add(m);
  }
  root.add(edge);
  if (labels.length) root.add(buildLabels(labels));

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

// the room names on the floors: one canvas (a band per name), one mesh of flat quads, read from above with north up (a name
// along z reads from the west)
function buildLabels(labels) {
  const band = 64, W = 1024, H = 2 ** Math.ceil(Math.log2(Math.max(band, labels.length * band)));
  const canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H;
  const g = canvas.getContext('2d');
  g.font = 'bold 46px sans-serif'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  const pos = [], uv = [], index = [];
  labels.forEach((l, i) => {
    const tw = Math.min(W - 16, g.measureText(l.text).width + 16), y = i * band + band / 2;
    g.lineWidth = 8; g.strokeStyle = 'rgba(20,20,24,0.85)'; g.strokeText(l.text, 8, y, W - 16);
    g.fillStyle = l.outside ? '#e9f2d0' : '#ffffff'; g.fillText(l.text, 8, y, W - 16);
    const len = Math.min(l.w, tw / band * 1.1), wid = len * band / tw, v = 4 * i;
    const a = l.along === 'z' ? [[0, -len / 2], [0, len / 2]] : [[-len / 2, 0], [len / 2, 0]];   // the text's run
    const n = l.along === 'z' ? [wid / 2, 0] : [0, -wid / 2];   // the text's up (north, or east for a run along z)
    for (const [s, t] of [[0, 1], [1, 1], [1, 0], [0, 0]]) {   // corners: (start/end, bottom/top)
      const [ax, az] = a[s], k = t ? 1 : -1;
      pos.push(l.x + ax + n[0] * k, l.y, l.z + az + n[1] * k);
      uv.push(s ? tw / W : 0, 1 - (i * band + (t ? 0 : band)) / H);
    }
    index.push(v, v + 1, v + 2, v, v + 2, v + 3);
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(index);
  const tex = new THREE.CanvasTexture(canvas); tex.encoding = THREE.sRGBEncoding;
  const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  mesh.name = 'room-labels';
  return mesh;
}
