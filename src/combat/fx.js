// What a round leaves in the world, drawn cheaply (one instanced mesh each, so a whole round costs a handful of draw calls):
//   impacts by material (LICKS_COVER.md "Readable at a glance"): plaster puffs (WALL), wood chips (WOOD), fluff (SOFT),
//     sparks (SOLID), glints (GLASS); a short burst of particles at each surface a round meets
//   bullet holes: decals that stay for the round, on the way in and (through cover) on the way out; no destruction
//   brass: thrown from the port, bouncing once or twice, then lying on the floor for the round
//   tracers: a short streak from the visible muzzle to where the round ended
//   a fumbled magazine: dropped from the gun, left on the floor
// clear() at a round's start. Presentation only: nothing here reaches the simulation.
import * as THREE from 'three';

export const FX = {
  holes: 600, particles: 400, casings: 400, tracers: 24,
  hole: { size: 0.03, lift: 0.004 },   // m across: the dark hole about 1 cm, its broken rim to 3 cm
  tracer: { time: 0.06 },
  brass: { gravity: 9.8, bounce: 0.35, spin: 22, speed: [1.6, 2.4] },
  // per material: particle colour, count, speed, gravity, life, size
  impact: {
    WALL: { color: 0xc9c4b8, n: 10, speed: 1.4, gravity: 1.5, life: 0.45, size: 0.02, grow: 1.2 },   // (12-18: was white, 3.5 cm growing 2.5x over 0.7 s)
    WOOD: { color: 0x7a5230, n: 9, speed: 3.2, gravity: 9.8, life: 0.6, size: 0.02, grow: 0 },
    HEDGE: { color: 0x2f5a24, n: 8, speed: 1.6, gravity: 4, life: 0.7, size: 0.025, grow: 0 },   // (leaves)
    SOFT: { color: 0xd8d2c4, n: 8, speed: 0.9, gravity: 0.8, life: 0.6, size: 0.018, grow: 0.4 },
    SOLID: { color: 0xffc860, n: 8, speed: 5, gravity: 9.8, life: 0.2, size: 0.012, grow: 0 },
    GLASS: { color: 0xcfe8ff, n: 8, speed: 2.5, gravity: 9.8, life: 0.5, size: 0.015, grow: 0 },
    'SEE-THROUGH': { color: 0x5a8a3a, n: 5, speed: 1.2, gravity: 3, life: 0.6, size: 0.02, grow: 0 },
    BODY: { color: 0x9a1010, n: 8, speed: 1.6, gravity: 6, life: 0.45, size: 0.03, grow: 0.5 },
  },
  // a hole's rim (the texture's dark centre is multiplied by it): the surface broken round the hole, darker than the surface
  holeColor: { WALL: 0x8a857c, WOOD: 0x5a3a1c, SOFT: 0x6a645c, SOLID: 0x4a4a4a, GLASS: 0xbfd0dd, 'SEE-THROUGH': 0x3a5a2a, HEDGE: 0x24401c },
};

const _o = new THREE.Object3D(), _c = new THREE.Color(), _n = new THREE.Vector3(), _z = new THREE.Vector3(0, 0, 1);

export function createFx(scene, world) {
  const C = world.colliders;
  // bullet holes
  const holeGeo = new THREE.PlaneGeometry(FX.hole.size, FX.hole.size);
  const holes = new THREE.InstancedMesh(holeGeo, new THREE.MeshBasicMaterial({ map: holeTexture(), transparent: true, depthWrite: false, alphaTest: 0.04, polygonOffset: true, polygonOffsetFactor: -2 }), FX.holes);
  holes.count = 0; holes.frustumCulled = false; holes.name = 'bullet holes';
  holes.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  // impact particles
  const parts = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, transparent: true, opacity: 0.9, depthWrite: false }), FX.particles);
  parts.count = 0; parts.frustumCulled = false; parts.name = 'impact particles';
  parts.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  const P = [];
  // the per-instance colours exist from the start: three compiles a material's shader once, at its first draw, and one drawn
  // before any colour was set never takes them (every hole and puff came out pure white)
  for (const m of [holes, parts]) { for (let i = 0; i < m.instanceMatrix.count; i++) m.setColorAt(i, _c.set(0xffffff)); m.instanceColor.needsUpdate = true; }
  // brass
  const brassGeo = new THREE.CylinderGeometry(0.0048, 0.0048, 0.019, 6).rotateZ(Math.PI / 2);
  const brass = new THREE.InstancedMesh(brassGeo, new THREE.MeshBasicMaterial({ color: 0xc8a046 }), FX.casings);
  brass.count = 0; brass.frustumCulled = false; brass.name = 'brass';
  brass.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  const B = [];
  // tracers
  const trPos = new Float32Array(FX.tracers * 6);
  const trGeo = new THREE.BufferGeometry(); trGeo.setAttribute('position', new THREE.BufferAttribute(trPos, 3));
  const tracers = new THREE.LineSegments(trGeo, new THREE.LineBasicMaterial({ color: 0xfff0a0, transparent: true, opacity: 0.85 }));
  tracers.frustumCulled = false; tracers.name = 'tracers';
  const T = [];
  // dropped magazines
  const mags = new THREE.Group(); mags.name = 'dropped magazines';
  const M = [];
  scene.add(holes, parts, brass, tracers, mags);
  let holeNext = 0;

  function hole(p, n, material) {
    _n.set(n.x, n.y, n.z);
    _o.position.set(p.x + n.x * FX.hole.lift, p.y + n.y * FX.hole.lift, p.z + n.z * FX.hole.lift);
    _o.quaternion.setFromUnitVectors(_z, _n);
    _o.rotateZ(holeNext * 1.7);
    _o.scale.setScalar(material === 'GLASS' ? 1.6 : 1);
    _o.updateMatrix();
    const i = holeNext % FX.holes;
    holes.setMatrixAt(i, _o.matrix);
    holes.setColorAt(i, _c.set(FX.holeColor[material] ?? 0x222222));
    holeNext++;
    holes.count = Math.min(FX.holes, holeNext);
    holes.instanceMatrix.needsUpdate = true; if (holes.instanceColor) holes.instanceColor.needsUpdate = true;
  }
  function burst(p, n, material, seed) {
    const K = FX.impact[material] || FX.impact.SOLID;
    for (let k = 0; k < K.n; k++) {
      if (P.length >= FX.particles) P.shift();
      const r = hash(seed * 31 + k), r2 = hash(seed * 17 + k * 7), r3 = hash(seed * 7 + k * 13);
      const sp = K.speed * (0.4 + 0.6 * r);
      P.push({ x: p.x + n.x * 0.01, y: p.y + n.y * 0.01, z: p.z + n.z * 0.01,
        vx: (n.x + (r2 - 0.5) * 1.2) * sp, vy: (n.y + (r3 - 0.5) * 1.2 + 0.3) * sp, vz: (n.z + (r - 0.5) * 1.2) * sp,
        t: 0, life: K.life * (0.6 + 0.4 * r2), size: K.size * (0.6 + 0.8 * r3), grow: K.grow, g: K.gravity, color: K.color });
    }
  }
  const fx = {
    // a round: every surface it met (holes in, and out when it went through), the impacts, the hits on bodies, a tracer
    shot(ev, muzzle) {
      ev.surfaces.forEach((s, i) => {
        hole(s.point, s.normal, s.material);
        burst(s.point, s.normal, s.material, ev.n * 13 + i);
        if (s.passed && s.exit) { hole(s.exit, s.exitNormal, s.material); burst(s.exit, { x: ev.dir.x, y: ev.dir.y, z: ev.dir.z }, s.material, ev.n * 29 + i); }
      });
      ev.hits.forEach((h, i) => burst(h.point, { x: -ev.dir.x, y: -ev.dir.y, z: -ev.dir.z }, 'BODY', ev.n * 41 + i));
      if (muzzle) {
        if (T.length >= FX.tracers) T.shift();
        T.push({ a: muzzle.clone(), b: new THREE.Vector3(ev.end.x, ev.end.y, ev.end.z), t: 0 });
      }
    },
    // a casing from the port: p the port (world), axes the gun's (right, up, back)
    eject(p, axes, seed) {
      if (B.length >= FX.casings) { B.shift(); }
      const r = hash(seed), sp = FX.brass.speed[0] + (FX.brass.speed[1] - FX.brass.speed[0]) * r;
      const v = axes.right.clone().multiplyScalar(sp).addScaledVector(axes.up, 1.2 + r).addScaledVector(axes.back, 0.4 + 0.5 * hash(seed + 1));
      B.push({ p: p.clone(), v, rot: new THREE.Euler(r * 6, hash(seed + 2) * 6, 0), spin: FX.brass.spin * (0.5 + r), rest: false, bounces: 0 });
    },
    // a fumbled magazine: a copy of the gun's, dropped from `p` (world), left on the floor
    dropMag(magGroup, p, q) {
      const m = magGroup.clone(true); m.position.copy(p); m.quaternion.copy(q);
      mags.add(m);
      M.push({ o: m, v: new THREE.Vector3(0, -0.5, 0), rest: false, spin: 4 });
      if (M.length > 8) { const old = M.shift(); mags.remove(old.o); }
    },
    update(dt) {
      // particles
      let n = 0;
      for (let i = P.length - 1; i >= 0; i--) { if ((P[i].t += dt) >= P[i].life) P.splice(i, 1); }
      for (const q of P) {
        q.vy -= q.g * dt; q.vx *= 1 - 2 * dt; q.vz *= 1 - 2 * dt;
        q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt;
        const k = q.t / q.life, s = q.size * (1 + q.grow * k) * (1 - 0.6 * k * k);
        _o.position.set(q.x, q.y, q.z); _o.rotation.set(q.t * 7, q.t * 5, 0); _o.scale.setScalar(s); _o.updateMatrix();
        parts.setMatrixAt(n, _o.matrix); parts.setColorAt(n, _c.set(q.color)); n++;
      }
      parts.count = n; parts.instanceMatrix.needsUpdate = true; if (parts.instanceColor) parts.instanceColor.needsUpdate = true;
      // brass: falls, bounces off the floor under it, then lies still for the round
      n = 0;
      for (const b of B) {
        if (!b.rest) {
          b.v.y -= FX.brass.gravity * dt;
          b.p.addScaledVector(b.v, dt);
          b.rot.x += b.spin * dt; b.rot.y += b.spin * 0.6 * dt;
          const floor = C.floorAt(b.p.x, b.p.z, 0.01, b.p.y + 0.05);
          if (b.p.y <= floor + 0.005) {
            b.p.y = floor + 0.005;
            if (b.bounces === 0) fx.onLand?.(b);
            if (b.bounces < 2 && Math.abs(b.v.y) > 0.6) { b.v.y = -b.v.y * FX.brass.bounce; b.v.x *= 0.5; b.v.z *= 0.5; b.bounces++; b.spin *= 0.5; }
            else { b.rest = true; b.rot.x = 0; b.rot.z = 0; }
          }
          if (b.p.y < -20) b.rest = true;
        }
        _o.position.copy(b.p); _o.rotation.copy(b.rot); _o.scale.setScalar(1); _o.updateMatrix();
        brass.setMatrixAt(n++, _o.matrix);
      }
      brass.count = n; brass.instanceMatrix.needsUpdate = true;
      // dropped magazines
      for (const m of M) {
        if (m.rest) continue;
        m.v.y -= 9.8 * dt; m.o.position.addScaledVector(m.v, dt); m.o.rotation.x += m.spin * dt;
        const floor = C.floorAt(m.o.position.x, m.o.position.z, 0.02, m.o.position.y + 0.1);
        if (m.o.position.y <= floor + 0.012) { m.o.position.y = floor + 0.012; m.rest = true; m.o.rotation.set(Math.PI / 2, m.o.rotation.y, 0); }
      }
      // tracers
      for (let i = T.length - 1; i >= 0; i--) if ((T[i].t += dt) > FX.tracer.time) T.splice(i, 1);
      trPos.fill(0);
      T.forEach((t, i) => {
        const k = t.t / FX.tracer.time, a = t.a.clone().lerp(t.b, Math.min(1, k * 1.5)), b = t.a.clone().lerp(t.b, Math.min(1, k * 1.5 + 0.35));
        trPos.set([a.x, a.y, a.z, b.x, b.y, b.z], i * 6);
      });
      trGeo.attributes.position.needsUpdate = true;
      trGeo.setDrawRange(0, T.length * 2);
    },
    // a round's start: holes, brass and magazines gone
    clear() { holeNext = 0; holes.count = 0; B.length = 0; brass.count = 0; P.length = 0; for (const m of M) mags.remove(m.o); M.length = 0; },
    counts: () => ({ holes: holes.count, brass: B.length, brassResting: B.filter(b => b.rest).length, particles: P.length, mags: M.length }),
  };
  return fx;
}

// a bullet hole: a dark core about a third of its width, a broken rim (white here: tinted per material by the instance colour),
// a soft ragged edge fading out
function holeTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 32;
  const x = c.getContext('2d'), g = x.createRadialGradient(16, 16, 0, 16, 16, 16);
  g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.28, 'rgba(10,10,10,1)'); g.addColorStop(0.36, 'rgba(150,150,150,0.95)');
  g.addColorStop(0.7, 'rgba(255,255,255,0.75)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 32, 32);
  const t = new THREE.CanvasTexture(c); t.magFilter = THREE.LinearFilter; return t;
}

function hash(n) { const s = Math.sin(n * 12.9898 + 78.233) * 43758.5453; return s - Math.floor(s); }
