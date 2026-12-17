// The body viewer (?body): the tracksuit man in blue and red, walking every direction, each gun state, the aim sweep, a hit
// kick and a death, seen from the front, the side and 10 m away. Buttons on the page; window.__body drives it for the
// screenshots (tools/body/shots.mjs). The men are driven by a scripted state, the same input a player's state gives the pose.
import * as THREE from 'three';
import { readBody } from './bodyData.js';
import { createMan } from './man.js';
import { addBodyLight, sheetsLoaded } from './view.js';
import { loadGunPacks } from '../arms/gunModels.js';
import { hitCapsules } from './hitbox.js';
import { FOOT } from '../player/tuning.js';
import { ACTS } from './acts.js';
import { GUNS } from '../weapons/tuning.js';

const DIR = { idle: null, f: 0, fr: 45, r: 90, br: 135, b: 180, bl: -135, l: -90, fl: -45 };

export async function bodyViewer(BASE) {
  const base = `${BASE}body/`;
  const [header, bin, packs] = await Promise.all([
    fetch(`${base}body.json`).then(r => r.json()), fetch(`${base}body.bin`).then(r => r.arrayBuffer()), loadGunPacks(`${BASE}guns/`),
  ]);
  const data = readBody(header, bin);
  document.body.style.margin = '0';
  const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
  renderer.outputEncoding = THREE.sRGBEncoding; renderer.setPixelRatio(1);
  document.body.appendChild(renderer.domElement);
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x9fb3c2);
  addBodyLight(scene);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x8a8378 }));
  scene.add(floor);
  const grid = new THREE.GridHelper(40, 40, 0x6d665c, 0x7a7368); grid.position.y = 0.002; scene.add(grid);
  const camera = new THREE.PerspectiveCamera(50, 1, 0.05, 100);
  const LINES = new URLSearchParams(location.search).has('lowres') ? 480 : 0;
  const resize = () => {
    const a = innerWidth / Math.max(1, innerHeight);
    if (LINES) renderer.setSize(Math.round(LINES * a), LINES, false), Object.assign(renderer.domElement.style, { width: '100vw', height: '100vh', imageRendering: 'pixelated' });
    else renderer.setSize(innerWidth, innerHeight);
    camera.aspect = a; camera.updateProjectionMatrix();
  };
  addEventListener('resize', resize); resize();
  await sheetsLoaded();

  // the men: blue on the left, red on the right (as the camera looks at their fronts)
  const men = ['blue', 'red'].map((look, k) => {
    const m = createMan(data, base, packs, { look, name: look }).addTo(scene);
    return { man: m, look, home: { x: k ? -0.9 : 0.9, z: 0 }, x: k ? -0.9 : 0.9, y: 0, z: 0, st: null };
  });
  const capsGroup = new THREE.Group(); scene.add(capsGroup);
  // the scripted state both men share
  const S = {
    gun: 'draco', state: 'HIP', dir: 'idle', gait: 'walk', crouch: 0, yaw: 0, pitch: 0, sweep: false, alive: true, deathHit: null,
    showCaps: false, time: 0, paused: false, view: 'front', walkRange: 3,
  };
  const gunFor = () => {
    const sights = S.state === 'SIGHTS' ? 1 : 0, hip = S.state === 'LOW' ? 0 : 1;
    const T = GUNS[S.gun].reload.time, u = S.reloadAt ?? (S.time / T) % 1;   // the reload's share: looped, or held for a shot
    const reload = S.state === 'RELOAD' ? { t: u * T, time: T } : null;
    return { current: S.gun, hip, sights, reload };
  };
  const speedFor = () => {
    if (S.dir === 'idle') return 0;
    const crouch = S.crouch > 0.5;
    const sights = S.state === 'SIGHTS' ? 1 : 0;
    if (S.gait === 'sprint' && !crouch && (S.dir === 'f' || S.dir === 'fr' || S.dir === 'fl')) return FOOT.run;
    const base = crouch ? FOOT.crouch.walk * (1 - 0.3 * sights) : FOOT.walk * (1 - 0.4 * sights);
    const a = DIR[S.dir];
    return base * (Math.abs(a) > 90 ? FOOT.pace.back : Math.abs(a) === 90 ? FOOT.pace.strafe : 1);
  };
  function step(dt) {
    S.time += dt;
    if (S.actT != null && (S.actT += dt) >= ACTS.kick.duration) S.actT = null;   // the kick, as the simulation runs it
    const pitch = S.sweep ? Math.sin(S.time * 1.3) * 0.9 : S.pitch;
    const yaw = S.yaw + (S.sweep ? Math.sin(S.time * 0.7) * 0.6 : 0);
    const sp = speedFor(), a = DIR[S.dir] == null ? 0 : DIR[S.dir] * Math.PI / 180;
    // the move direction in the world: the look's frame turned by the direction (+ right)
    const mx = sp * (-Math.sin(S.yaw) * Math.cos(a) + Math.cos(S.yaw) * Math.sin(a)), mz = sp * (-Math.cos(S.yaw) * Math.cos(a) - Math.sin(S.yaw) * Math.sin(a));
    for (const M of men) {
      if (S.alive) {
        M.x += mx * dt; M.z += mz * dt;
        const dx = M.x - M.home.x, dz = M.z - M.home.z;
        if (Math.hypot(dx, dz) > S.walkRange) { M.x = M.home.x - dx * 0.999; M.z = M.home.z - dz * 0.999; }
      }
      M.st = { vx: S.alive ? mx : 0, vz: S.alive ? mz : 0, yaw, pitch, crouch: S.crouch, gun: gunFor(), alive: S.alive, deathHit: S.deathHit, act: S.actT == null ? null : { name: 'kick', t: S.actT } };
      M.man.update(M.x, M.y, M.z, M.st, dt, null);
    }
    if (S.showCaps) drawCaps();
  }
  // the hit capsules, drawn as wireframes
  const capMat = new THREE.MeshBasicMaterial({ color: 0xffee33, wireframe: true });
  function drawCaps() {
    capsGroup.clear();
    for (const M of men) {
      if (!S.alive) continue;
      const p = { x: M.x, y: M.y, z: M.z, yaw: M.st.yaw, pitch: M.st.pitch, crouch: M.st.crouch, gun: M.st.gun, act: M.st.act };
      for (const c of hitCapsules(p)) {
        const a = new THREE.Vector3(...c.a), b = new THREE.Vector3(...c.b), L = a.distanceTo(b);
        const g = new THREE.CylinderGeometry(c.r, c.r, Math.max(1e-3, L), 8, 1, true);
        const m = new THREE.Mesh(g, capMat); m.position.copy(a).add(b).multiplyScalar(0.5);
        if (L > 1e-4) m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
        capsGroup.add(m);
        for (const e of [a, b]) { const s = new THREE.Mesh(new THREE.SphereGeometry(c.r, 8, 6), capMat); s.position.copy(e); capsGroup.add(s); }
      }
    }
  }
  const look = (view) => {
    S.view = view;
    const c = view === 'close' || view === 'closeL' || view === 'hand' ? new THREE.Vector3(men[0].x, 0, men[0].z) : men.reduce((acc, M) => acc.add(new THREE.Vector3(M.x, 0, M.z)), new THREE.Vector3()).multiplyScalar(0.5);
    const f = new THREE.Vector3(-Math.sin(S.yaw), 0, -Math.cos(S.yaw)), r = new THREE.Vector3(Math.cos(S.yaw), 0, -Math.sin(S.yaw));
    const V = {
      front: [f.clone().multiplyScalar(4.2), 1.25, 0.95, 40], side: [r.clone().multiplyScalar(4.4), 1.2, 0.95, 40],
      far: [f.clone().multiplyScalar(10).add(r.clone().multiplyScalar(1.5)), 1.62, 1.0, 50], back: [f.clone().multiplyScalar(-4.2), 1.3, 0.95, 40],
      three: [f.clone().multiplyScalar(3).add(r.clone().multiplyScalar(2.6)), 1.5, 0.95, 40],
      close: [f.clone().multiplyScalar(1.6).add(r.clone().multiplyScalar(0.9)), 1.55, 1.25, 40],
      hand: [r.clone().multiplyScalar(1.3).add(f.clone().multiplyScalar(-0.1)), 1.4, 1.3, 40],
      closeL: [f.clone().multiplyScalar(1.6).add(r.clone().multiplyScalar(-0.9)), 1.55, 1.25, 40],
    }[view];
    camera.position.set(c.x + V[0].x, V[1], c.z + V[0].z); camera.fov = V[3]; camera.updateProjectionMatrix();
    camera.lookAt(c.x, V[2], c.z);
  };
  // the page's buttons
  const ui = document.createElement('div');
  Object.assign(ui.style, { position: 'fixed', left: '8px', top: '8px', font: '12px monospace', color: '#fff', display: 'flex', flexDirection: 'column', gap: '4px' });
  document.body.appendChild(ui);
  const row = (label, opts, set) => {
    const r = document.createElement('div'); r.textContent = `${label} `;
    for (const o of opts) { const b = document.createElement('button'); b.textContent = o; b.onclick = () => set(o); b.style.font = '11px monospace'; r.appendChild(b); }
    ui.appendChild(r);
  };
  const B = window.__body = {
    S, men, data, scene, camera, renderer, ui,
    set(o) { Object.assign(S, o); if (o.alive) for (const M of men) { M.x = M.home.x; M.z = M.home.z; } return B; },
    hit(part, gun = 'draco', from = 'front') {
      const f = { x: -Math.sin(S.yaw), z: -Math.cos(S.yaw) }, r = { x: Math.cos(S.yaw), z: -Math.sin(S.yaw) };
      const w = from === 'front' ? { x: -f.x, z: -f.z } : from === 'back' ? f : from === 'right' ? { x: -r.x, z: -r.z } : r;
      for (const M of men) M.man.hit(part, w, gun);
      return w;
    },
    kick() { S.actT = 0; return B; },
    kill(zone = 'body', from = 'front') { const w = B.hit(zone === 'head' ? 'head' : 'chest', 'draco', from); S.alive = false; S.deathHit = { zone, dir: w }; return B; },
    revive() { S.alive = true; S.deathHit = null; for (const M of men) { M.man.pose.death = null; M.x = M.home.x; M.z = M.home.z; } return B; },
    run(seconds, dt = 1 / 60) { for (let t = 0; t < seconds; t += dt) step(dt); return B; },
    view(v) { look(v); renderer.render(scene, camera); return B; },
    render() { renderer.render(scene, camera); return B; },
  };
  row('gun', ['c9', 'draco'], g => B.set({ gun: g }));
  row('state', ['LOW', 'HIP', 'SIGHTS', 'RELOAD'], s => B.set({ state: s }));
  row('move', Object.keys(DIR), d => B.set({ dir: d }));
  row('gait', ['walk', 'sprint', 'crouch', 'stand'], g => (g === 'crouch' ? B.set({ crouch: 1 }) : g === 'stand' ? B.set({ crouch: 0 }) : B.set({ gait: g })));
  row('aim', ['sweep', 'level', 'up', 'down'], a => B.set(a === 'sweep' ? { sweep: true } : { sweep: false, pitch: a === 'up' ? 0.7 : a === 'down' ? -0.7 : 0 }));
  row('hit', ['head', 'chest', 'upperArmL', 'thighR'], p => B.hit(p));
  row('kick', ['door'], () => B.kick());
  row('death', ['front', 'back', 'right', 'head', 'revive'], d => (d === 'revive' ? B.revive() : B.kill(d === 'head' ? 'head' : 'body', d === 'head' ? 'front' : d)));
  row('view', ['front', 'side', 'far', 'back', 'three', 'close'], v => look(v));
  row('caps', ['on', 'off'], o => { S.showCaps = o === 'on'; if (!S.showCaps) capsGroup.clear(); });
  look('front');
  let last = performance.now();
  const frame = now => {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!S.paused) step(dt);
    if (S.view !== 'fixed') look(S.view);
    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
  B.ready = true;
}
