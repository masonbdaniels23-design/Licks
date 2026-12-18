// The first-person view pass: the arms and the gun in their own scene, drawn after the world with the depth cleared, so the gun
// never clips into a wall. One FOV and one offset for everyone. The pose comes from the simulation (the gun's state, its raise,
// the sights, the reload, the true aim) plus the LOOK layer (src/arms/handling.js: the wild buck, flip, cant and twist, the
// camera's punch, roll and shake), which never reaches the dot or a round.
//
// The gun points along the true aim: the view's root is turned onto the aim as seen from the (shaken) world camera, so once the
// handling settles the barrel lines up with the dot. The sprint's tuck and the idle and walk sway are SLIDE CITY '04's
// (combat.js / TUNING.onFoot), the gun's springs its GUN_FEEL turned up (LICKS_GAMEPLAY.md 3.3).
import * as THREE from 'three';
import { GUNS, STATE } from '../weapons/tuning.js';
import { buildArms, updateArms, armsShot, armsDraw, armsPump } from './armsRig.js';
import { buildGun } from './gunModels.js';
import { createHandling, kickHandling, stepHandling } from './handling.js';

export const VIEW = {
  fov: 68,                                   // hip FOV (deg), everyone's; down the sights each gun's view.fov
  tuck: { pos: [-0.05, -0.07, 0.05], rot: [-0.28, 0.55, 0.32] },   // LOW (sprint, after a swap): the gun low and canted across
  sway: { idle: 0.0024, walk: { x: 0.016, y: 0.009, roll: 0.045 } },
  flash: { time: 0.05, size: 0.16 },
  bolt: { back: 0.07, home: 26 },            // the Draco's bolt per shot (m, 1/s back home)
  pump: { back: 0.09, rate: 2.8 },            // the 870's pump: m it comes back, its rack's speed (1/s)
  fumble: { dip: 0.12, roll: 0.5 },          // a fumbled reload: the gun dropped low and rolled while the hand fetches a magazine
};

const smooth = x => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };

export function createViewmodel(renderer, packs, armsBaked) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(VIEW.fov, 16 / 9, 0.01, 10);
  scene.add(new THREE.HemisphereLight(0xfff4e0, 0x404858, 1.0));
  const sun = new THREE.DirectionalLight(0xffffff, 0.6); sun.position.set(0.4, 1, 0.6); scene.add(sun);
  const root = new THREE.Group(); root.rotation.order = 'YXZ'; scene.add(root);
  const weaponRig = new THREE.Group(); weaponRig.rotation.order = 'YXZ'; root.add(weaponRig);
  const arms = buildArms(armsBaked, weaponRig);
  const guns = {};
  for (const id of Object.keys(packs)) { guns[id] = buildGun(id, packs[id]); guns[id].root.visible = false; weaponRig.add(guns[id].root); }
  const flash = makeFlash();
  const H = createHandling();
  const st = { current: null, swayClock: 0, stride: 0, bolt: 0, flashT: 0, fumble: 0 };

  const _dir = new THREE.Vector3(), _inv = new THREE.Quaternion(), _v = new THREE.Vector3();
  const vm = {
    scene, camera, handling: H, guns, arms,
    // a happening from the simulation for this player
    event(ev, L) {
      if (ev.type === 'shot') {
        kickHandling(H, ev.gun, ev.n, L.sights);
        armsShot(arms);
        st.bolt = VIEW.bolt.back; st.flashT = VIEW.flash.time;
        flash.material.rotation = (ev.n * 2.39996) % (Math.PI * 2);
        const g = guns[ev.gun]; flash.position.copy(g.muzzle); flash.scale.setScalar(VIEW.flash.size * GUNS[ev.gun].look.flash * (0.85 + 0.3 * ((ev.n * 0.618) % 1)));
        g.root.add(flash);
      } else if (ev.type === 'pump') {
        armsPump(arms); st.pump = 1;
      } else if (ev.type === 'swap') {
        const g = GUNS[ev.gun];
        armsDraw(arms, ev.gun, 0.25 + g.raise.hip);
      }
    },
    // per frame: pose from the player and its gun; worldCam is the world's camera this frame (after the look layer's shake)
    update(me, L, worldCam, dt) {
      const g = GUNS[L.current], gun = guns[L.current];
      if (st.current !== L.current) { for (const k in guns) guns[k].root.visible = k === L.current; if (st.current === null) armsDraw(arms, L.current, 0.25 + g.raise.hip); st.current = L.current; }
      stepHandling(H, dt);
      const adsA = smooth(L.sights), hipA = smooth(L.hip), tuck = 1 - hipA;
      st.swayClock += dt * 3.2;
      st.stride += dt * (2 + me.speed * 2.2);
      const swayMag = (1 - adsA * 0.85) * VIEW.sway.idle, walk = Math.min(1, me.speed / 2.4) * (1 - 0.75 * adsA);
      const P = weaponRig.position, R = weaponRig.rotation;
      P.fromArray(g.view.hip).lerp(_v.fromArray(g.view.ads), adsA);
      P.y -= (gun.sightY - 0.052) * adsA;
      P.x += Math.cos(st.swayClock) * swayMag + Math.sin(st.stride) * VIEW.sway.walk.x * walk;
      P.y += Math.sin(st.swayClock * 2) * swayMag + (-Math.cos(st.stride * 2) - 1) * VIEW.sway.walk.y * walk;
      P.z += H.x.back; P.x += H.x.side;
      R.set(H.x.flip, H.x.twist, H.x.cant + Math.sin(st.stride) * VIEW.sway.walk.roll * walk);
      const T = VIEW.tuck;
      P.x += T.pos[0] * tuck; P.y += T.pos[1] * tuck; P.z += T.pos[2] * tuck;
      R.x += T.rot[0] * tuck; R.y += T.rot[1] * tuck; R.z += T.rot[2] * tuck;
      // a fumble: the gun dips and rolls while the hand goes for a fresh magazine
      const Rl = L.reload, fum = Rl && Rl.fumbleAt !== undefined && Rl.t >= Rl.fumbleAt && Rl.t < Rl.fumbleAt + g.reload.fumble ? Math.sin(Math.PI * (Rl.t - Rl.fumbleAt) / g.reload.fumble) : 0;
      P.y -= VIEW.fumble.dip * fum; R.z += VIEW.fumble.roll * fum;
      // the root turned onto the true aim, seen from the world camera (so a settled gun points at the dot)
      _dir.set(-Math.sin(me.yaw + L.aim.yaw) * Math.cos(me.pitch + L.aim.pitch), Math.sin(me.pitch + L.aim.pitch), -Math.cos(me.yaw + L.aim.yaw) * Math.cos(me.pitch + L.aim.pitch));
      _dir.applyQuaternion(_inv.copy(worldCam.quaternion).invert());
      root.rotation.set(Math.asin(Math.max(-1, Math.min(1, _dir.y))), Math.atan2(-_dir.x, -_dir.z), 0);
      // the reload's clip: scrubbed by the simulation's reload (a fumble holds it where it was pressed)
      let reload = -1;
      if (Rl) {
        const extra = Rl.fumbleAt !== undefined ? g.reload.fumble : 0, t = Rl.fumbleAt !== undefined && Rl.t > Rl.fumbleAt ? Math.max(Rl.fumbleAt, Rl.t - extra) : Rl.t;
        reload = Math.min(1, t / (Rl.shells ? Rl.time : g.reload.time));   // (a shell at a time: each shell its own pass of the clip)
      }
      const A = L.guns[L.current];
      updateArms(arms, gun, dt, { reload, ads: adsA, locked: A.locked });
      st.bolt = Math.max(0, st.bolt - st.bolt * Math.min(1, VIEW.bolt.home * dt));
      if (L.current === 'draco') gun.slide.position.z = A.locked ? VIEW.bolt.back : st.bolt;
      // the 870's pump: back and home over the pump's rack
      st.pump = Math.max(0, (st.pump || 0) - dt * VIEW.pump.rate);
      if (L.current === 'shotgun') gun.slide.position.z = Math.sin(Math.PI * (1 - st.pump)) * (st.pump > 0 ? VIEW.pump.back : 0);
      flash.visible = st.flashT > 0; st.flashT -= dt;   // at least one frame, however slow
      // one FOV for both passes: the hip's, each gun's down the sights, less the shot's punch
      const fov = VIEW.fov + (g.view.fov - VIEW.fov) * adsA - H.punch;
      if (Math.abs(camera.fov - fov) > 0.01) { camera.fov = fov; camera.updateProjectionMatrix(); }
      if (Math.abs(worldCam.fov - fov) > 0.01) { worldCam.fov = fov; worldCam.updateProjectionMatrix(); }
      if (camera.aspect !== worldCam.aspect) { camera.aspect = worldCam.aspect; camera.updateProjectionMatrix(); }
      scene.updateMatrixWorld(true);
    },
    // a point on the gun (gun space) in the world: through the view pass's camera space into the world camera's
    toWorld(local, worldCam, out = new THREE.Vector3()) {
      const gun = guns[st.current];
      gun.root.localToWorld(out.copy(local));
      return worldCam.localToWorld(out);
    },
    muzzleWorld(worldCam, out) { return vm.toWorld(guns[st.current].muzzle, worldCam, out); },
    ejectWorld(worldCam, out) { return vm.toWorld(guns[st.current].eject, worldCam, out); },
    // the gun's right, up and back in the world (for brass)
    gunAxes(worldCam) {
      const q = guns[st.current].root.getWorldQuaternion(new THREE.Quaternion()).premultiply(worldCam.quaternion);
      return { right: new THREE.Vector3(1, 0, 0).applyQuaternion(q), up: new THREE.Vector3(0, 1, 0).applyQuaternion(q), back: new THREE.Vector3(0, 0, 1).applyQuaternion(q) };
    },
    render() {
      renderer.autoClear = false;
      renderer.clearDepth();
      renderer.render(scene, camera);
      renderer.autoClear = true;
    },
    isLow: L => L.state === STATE.LOW,
  };
  return vm;
}

function makeFlash() {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,230,1)'); g.addColorStop(0.25, 'rgba(255,210,90,0.95)'); g.addColorStop(0.6, 'rgba(255,120,20,0.35)'); g.addColorStop(1, 'rgba(255,80,0,0)');
  x.fillStyle = g;
  x.beginPath();
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, r = i % 2 ? 12 : 32; x.lineTo(32 + Math.cos(a) * r, 32 + Math.sin(a) * r); }
  x.closePath(); x.fill();
  const tex = new THREE.CanvasTexture(c);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, transparent: true }));
  s.visible = false; s.renderOrder = 10; s.name = 'muzzle flash';
  return s;
}
