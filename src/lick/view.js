// THE LICK drawn (the page's; flat and readable, step 6): the vans as their shot boxes in the crew's colour, each wheelman's
// painted 6 m ring, the loot as small props where it lies (cash stacks, jewelry, laptops: one instanced draw a shape, a subtle
// glint over them; placeholders until Synty's props), THE SAFE's four bodies (the live one lit), the loose and thrown bags (one
// instanced draw), and the wheelmen as tracksuit men in the driver's seat. About a dozen draw calls for all of it.
import * as THREE from 'three';
import { vanPieces, driverSeat, safePieces } from './world.js';
import { WHEELMAN } from './tuning.js';

const CREW = [0x3d7bd9, 0xd9453d];   // blue (yours), red
const MAX_LOOT = 160, MAX_BAGS = 24;

// boxes { x0..z1 } as one non-indexed geometry with flat normals
// (each vertex's `roof` flag: 1 on a box marked roof, for the van's paint)
function boxesGeometry(boxes) {
  const pos = [], nor = [], roof = [];
  const quad = (a, b, c, d, n) => { for (const p of [a, b, c, a, c, d]) pos.push(...p); for (let i = 0; i < 6; i++) nor.push(...n); };
  for (const b of boxes) {
    const n0 = pos.length;
    const { x0, x1, y0, y1, z0, z1 } = b;
    quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1]);
    quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [0, 0, -1]);
    quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [1, 0, 0]);
    quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0]);
    quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], [0, 1, 0]);
    for (let i = n0; i < pos.length; i += 3) roof.push(b.roof ? 1 : 0);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(pos.length), 3));
  g.userData.roof = roof;
  return g;
}
// a van's colours: its body `body`, its roof (above the windows) `roof`
function paintVan(mesh, body, roof) {
  const c = mesh.geometry.attributes.color, R = mesh.geometry.userData.roof, a = new THREE.Color(body), b = new THREE.Color(roof);
  for (let i = 0; i < R.length; i++) { const k = R[i] ? b : a; c.setXYZ(i, k.r, k.g, k.b); }
  c.needsUpdate = true;
}

// paint: your crew's van body (THE LOCKER; its roof keeps the crew's blue, so a van still reads as yours); wheelLook: your
// crew's wheelman's look (a name src/front/looks.js made; null: the crew's blue)
export function createLickView(scene, L, { makeMan, paint = null, wheelLook = null, propsUrl = 'lick/props.json' }) {
  const root = new THREE.Group(); root.name = 'the lick';
  scene.add(root);
  // the vans: what the rounds meet (src/lick/world.js vanPieces), the window band open
  const { shots } = vanPieces(L.vans);
  const vans = L.vans.map((v, i) => {
    const mine = shots.filter(b => b.item === -10 - i).map(b => ({ ...b, roof: b.y0 > 1.5 }));
    const mesh = new THREE.Mesh(boxesGeometry(mine), new THREE.MeshLambertMaterial({ color: 0xffffff, vertexColors: true }));
    mesh.userData.paint = '';
    mesh.name = `van ${v.id}`;
    root.add(mesh);
    return mesh;
  });
  // the wheelman's ring: WHEELMAN.fire round his seat, painted on the ground (on top of everything near it, a flat line)
  const rings = L.vans.map(v => {
    const s = driverSeat(v), g = new THREE.RingGeometry(WHEELMAN.fire - 0.25, WHEELMAN.fire, 96);
    g.rotateX(-Math.PI / 2);
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.75, depthWrite: false }));
    m.position.set(s.x, 0.04, s.z); m.renderOrder = 2;
    root.add(m);
    return m;
  });
  // THE SAFE: the map's four safes (steel boxes, what rounds meet), and a gold light round the live one
  // THE SAFE: the map's four (Town's safe, turned to face its cracker; a steel box till the props load), and a gold light round
  // the live one
  const safes = L.map.safes || [];
  const safeMesh = new THREE.Mesh(boxesGeometry(safePieces(safes)), new THREE.MeshLambertMaterial({ color: 0xffffff, vertexColors: true }));
  { const c = safeMesh.geometry.attributes.color; for (let i = 0; i < c.count; i++) c.setXYZ(i, 0.24, 0.25, 0.28); }
  safeMesh.name = 'the safes'; root.add(safeMesh);
  const safeGlow = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.1, 0.9), new THREE.MeshBasicMaterial({ color: 0xffd76a, transparent: true, opacity: 0.25, blending: THREE.AdditiveBlending, depthWrite: false }));
  safeGlow.visible = false; safeGlow.renderOrder = 3; root.add(safeGlow);
  // the loot: Synty's props where it lies (assets/lick/props.json: npm run export:props), one instanced draw a prop, and a subtle
  // glint over each (one draw); plain shapes till the props load
  const PROP = l => (l.kind === 'cash' ? `cash-${l.size || 's'}` : l.kind === 'rolex' ? 'watch' : l.kind);
  const PROP_IDS = ['cash-s', 'cash-m', 'cash-l', 'watch', 'chain', 'necklace', 'rings', 'laptop'];
  const stand = { cash: new THREE.BoxGeometry(0.17, 0.05, 0.11).translate(0, 0.025, 0), jewel: new THREE.TorusGeometry(0.06, 0.016, 6, 14).rotateX(Math.PI / 2).translate(0, 0.016, 0), laptop: new THREE.BoxGeometry(0.34, 0.025, 0.24).translate(0, 0.0125, 0) };
  const standIn = id => (id.startsWith('cash') ? stand.cash : id === 'laptop' ? stand.laptop : stand.jewel);
  const tint = l => (l.kind === 'rolex' ? 0x9a8f78 : 0xffffff);   // (the fake: a duller gold)
  const shapeMeshes = Object.fromEntries(PROP_IDS.map(id => [id, new THREE.InstancedMesh(standIn(id), new THREE.MeshLambertMaterial({ color: 0xffffff }), MAX_LOOT)]));
  fetch(propsUrl).then(r => (r.ok ? r.json() : null)).then(data => {
    if (!data) return;
    const geo = p => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p.position, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(p.normal, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(p.color.map(v => v / 255), 3)); return g; };
    for (const id of PROP_IDS) if (data.props[id]) { const m = shapeMeshes[id]; m.geometry = geo(data.props[id]); m.material.vertexColors = true; m.material.needsUpdate = true; }
    if (data.props.safe && safes.length) {   // the safes: Town's, each turned to its cracker
      const sm = new THREE.InstancedMesh(geo(data.props.safe), new THREE.MeshLambertMaterial({ vertexColors: true }), safes.length), M2 = new THREE.Matrix4();
      safes.forEach((sf, i) => { const yaw = Math.atan2(sf.stand.x - sf.x, sf.stand.z - sf.z); sm.setMatrixAt(i, M2.makeRotationY(yaw).setPosition(sf.x, sf.y, sf.z)); });
      sm.name = 'the safes'; root.add(sm); safeMesh.visible = false;
    }
  }).catch(() => {});
  const glowMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(0.05, 6, 4), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false }), MAX_LOOT);
  const bagMesh = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.26, 0), new THREE.MeshLambertMaterial({ color: 0xffffff }), MAX_BAGS);
  const bagGlow = new THREE.InstancedMesh(new THREE.SphereGeometry(0.5, 10, 6), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false }), MAX_BAGS);
  // (each colour set once before the first draw: the shader is built with the instances' colours only if they exist then)
  const white = new THREE.Color(0xffffff);
  for (const m of [...Object.values(shapeMeshes), glowMesh, bagMesh, bagGlow]) {
    for (let i = 0; i < m.count; i++) m.setColorAt(i, white);
    m.count = 0; m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); root.add(m);
  }
  glowMesh.renderOrder = bagGlow.renderOrder = 3;
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), P = new THREE.Vector3(), C = new THREE.Color(), UP = new THREE.Vector3(0, 1, 0);
  // the wheelmen: tracksuit men in the crew's look, in the driver's seat, the Draco at the hip
  const wheelmen = L.wheelmen.map(w => ({ w, man: makeMan(w.crew === 0 ? 'blue' : 'red', `wheelman ${w.i}`), look: null }));
  let t = 0;
  return {
    root, vans, rings, wheelmen, safeMesh,
    // per frame: colours by crew (yours blue), the loot and bags where they are, the wheelmen posed
    update(dt, myCrew, camera) {
      t += dt;
      L.vans.forEach((v, i) => {
        const crew = L.crews.findIndex(c => c.van === i), color = CREW[crew === myCrew ? 0 : 1], body = crew === myCrew && paint != null ? paint : color;
        if (vans[i].userData.paint !== `${body}/${color}`) { vans[i].userData.paint = `${body}/${color}`; paintVan(vans[i], body, color); }
        const w = L.wheelmen[i];
        rings[i].material.color.setHex(w.alive ? (crew === myCrew ? 0x9cc8ff : 0xff5040) : 0x666666);
        rings[i].material.opacity = w.alive ? (w.state === 'rack' || w.state === 'fired' ? 1 : 0.8) : 0.3;
      });
      // the safe: the live one lit (pulsing faster while someone's on it)
      const SF = L.safe;
      safeGlow.visible = !!SF && SF.state === 'live';
      if (safeGlow.visible) { safeGlow.position.set(SF.x, SF.y + 0.55, SF.z); safeGlow.material.opacity = 0.05 + 0.09 * Math.abs(Math.sin(t * (SF.cracking ? 9 : 2.5))); }
      let n = 0;
      const counts = Object.fromEntries(PROP_IDS.map(id => [id, 0]));
      for (const l of L.loot) {
        if (n >= MAX_LOOT) break;
        const sh = PROP(l), mesh = shapeMeshes[sh] || shapeMeshes['cash-s'], k = counts[sh in counts ? sh : 'cash-s']++;
        Q.setFromAxisAngle(UP, l.id * 2.39996);   // (lying where it lies, each turned its own way: no spin, no bob)
        M.compose(P.set(l.x, l.y, l.z), Q, S.setScalar(1)); mesh.setMatrixAt(k, M);
        C.setHex(tint(l)); mesh.setColorAt(k, C);
        // the glint: a small spark over it, now and then (dearer items more often)
        const g = Math.pow(Math.max(0, Math.sin(t * (1.3 + l.value / 400) + l.id * 1.7)), 12);
        M.compose(P.set(l.x, l.y + 0.12, l.z), Q, S.setScalar(0.3 + g)); glowMesh.setMatrixAt(n, M);
        C.setHex(l.kind === 'cash' ? 0xc8ffb0 : 0xfff2c0); glowMesh.setColorAt(n, C);
        n++;
      }
      for (const [k, m] of Object.entries(shapeMeshes)) { m.count = counts[k]; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
      glowMesh.count = n; glowMesh.instanceMatrix.needsUpdate = true;
      if (glowMesh.instanceColor) glowMesh.instanceColor.needsUpdate = true;
      let b = 0;
      for (const bag of L.bags) {
        if (b >= MAX_BAGS) break;
        const s = 0.8 + Math.min(1, bag.value / 1200) * 0.6;
        Q.setFromAxisAngle(UP, bag.id);
        M.compose(P.set(bag.x, bag.y + 0.22 * s, bag.z), Q, S.set(s, s * 0.8, s)); bagMesh.setMatrixAt(b, M);
        M.compose(P, Q, S.setScalar(s * (0.9 + 0.12 * Math.sin(t * 5 + bag.id)))); bagGlow.setMatrixAt(b, M);
        C.setHex(bag.crew === myCrew ? 0x5d8f3a : 0x8f5a3a); bagMesh.setColorAt(b, C);
        C.setHex(0xffd84a); bagGlow.setColorAt(b, C);
        b++;
      }
      bagMesh.count = bagGlow.count = b;
      bagMesh.instanceMatrix.needsUpdate = bagGlow.instanceMatrix.needsUpdate = true;
      if (bagMesh.instanceColor) bagMesh.instanceColor.needsUpdate = bagGlow.instanceColor.needsUpdate = true;
      return { loot: n, bags: b };
    },
    // the wheelmen's pose (stateOf their body), each frame
    poseWheelmen(stateOf, dt, camera, myCrew, posOf) {
      for (const W of wheelmen) {
        const look = W.w.crew === myCrew ? wheelLook ?? 'blue' : 'red';
        if (W.look !== look) { W.look = look; W.man.setLook(look); }
        const b = W.w.body;
        // he faces whom he's aiming at (racking or firing), else out of his window toward the house
        const tgt = W.w.target && (W.w.state === 'rack' || W.w.state === 'fired') ? posOf(W.w.target) : null;
        const st = stateOf(b);
        if (tgt) st.yaw = Math.atan2(-(tgt.x - b.x), -(tgt.z - b.z));   // (the view's only: his hit boxes stay the sim's)
        W.man.update(b.x, b.y, b.z, st, dt, camera);
      }
    },
  };
}
