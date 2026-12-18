// LICKS, step 3: the House 1 sandbox with the gun and the body. Walk the lot, open or kick the outside doors, shoot the dummies (on the
// stairs, behind the kitchen counter, in the living room: tracksuit men in the other team's red) with the C9 (1) or the Draco (2).
// The page: the renderer at a low internal resolution (480 lines, nearest-scaled up), House 1, one local player whose
// keyboard and mouse write its commands, the fixed-step simulation, the first-person view pass after the world (depth cleared),
// the rounds' marks, placeholder sounds. window.__licks is the checks' handle.
import * as THREE from 'three';
import { readHouse1 } from './world/house1Data.js';
import { buildHouse1View } from './world/house1View.js';
import { createSim } from './core/sim.js';
import { createLoop } from './core/loop.js';
import { createInput } from './core/input.js';
import { eyeHeight } from './player/player.js';
import { createHud } from './ui/hud.js';
import { playEvent, unlockAudio } from './audio/sounds.js';
import { gunAudio } from './audio/guns.js';
import { loadArms } from './arms/armsRig.js';
import { loadGunPacks } from './arms/gunModels.js';
import { createViewmodel } from './arms/viewmodel.js';
import { createReticle } from './ui/reticle.js';
import { spreadDir } from './weapons/gun.js';
import { presentPlayer } from './core/present.js';
import { createFx } from './combat/fx.js';
import { DUMMIES, dummyFloor } from './combat/dummy.js';
import { readBody } from './body/bodyData.js';
import { createMan, stateOf } from './body/man.js';
import { addBodyLight } from './body/view.js';
import { createOwnBody, tintSleeves } from './body/firstPerson.js';
import { GUNS } from './weapons/tuning.js';
import { createBot, createBotRunner } from './bots/bot.js';

const LINES = 480;              // internal resolution: rows
const RESPAWN = 3;              // s down before the sandbox puts you (or a bot) back up
// on the front sidewalk at the garden gate, facing up the path to the front door (markers.json's front start)
export const SPAWN = { x: 1.25, y: 0, z: -3.0, yaw: 0 };
// the looks (assets/body/tracksuit-<look>.png): your team's and the other's
const TEAMS = { me: 'blue', them: 'red' };

const params = new URLSearchParams(location.search);
// assets/ is served at the site's root (vite.config.js publicDir)
const BASE = import.meta.env.BASE_URL;
const HOUSE = `${BASE}house1/`;

async function boot() {
  const host = document.getElementById('game');
  const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(1);
  renderer.outputEncoding = THREE.sRGBEncoding;
  host.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x8fb4cc);
  const camera = new THREE.PerspectiveCamera(68, 16 / 9, 0.05, 200);
  camera.rotation.order = 'YXZ';
  const resize = () => {
    const aspect = innerWidth / Math.max(1, innerHeight);
    renderer.setSize(Math.round(LINES * aspect), LINES, false);
    camera.aspect = aspect; camera.updateProjectionMatrix();
  };
  addEventListener('resize', resize); resize();

  const [header, buffer, armsBaked, packs, bodyHeader, bodyBin] = await Promise.all([
    fetch(`${HOUSE}house1.json`).then(r => r.json()), fetch(`${HOUSE}house1.bin`).then(r => r.arrayBuffer()),
    loadArms(`${BASE}arms/`), loadGunPacks(`${BASE}guns/`),
    fetch(`${BASE}body/body.json`).then(r => r.json()), fetch(`${BASE}body/body.bin`).then(r => r.arrayBuffer()),
  ]);
  const bodyData = readBody(bodyHeader, bodyBin);
  const world = readHouse1(header, buffer);
  const view = buildHouse1View(header, buffer, `${HOUSE}textures/`);
  view.bindDoors(world.doors);
  scene.add(view.root);

  const sim = createSim(world);
  const me = sim.addPlayer({ id: 'me', ...SPAWN });
  // ?bots: three bots stand where the dummies would (src/bots/: standing still for now), LOOKOUT on the stairs, CREW behind
  // the kitchen counter, OG in the living room, and shoot you; down, each is back up at its spot RESPAWN s later, and so are you
  const BOTS = params.has('bots');
  const TIER_AT = { stairs: 'LOOKOUT', dummy: 'CREW', living: 'OG' };
  const botPlayers = BOTS ? DUMMIES.map(at => {
    const p = sim.addPlayer({ id: `bot-${at.id}`, x: at.x, y: dummyFloor(world.colliders, at), z: at.z, yaw: at.yaw });
    p.home = { x: p.x, y: p.y, z: p.z, yaw: p.yaw }; p.label = TIER_AT[at.id]; p.crouchAt = !!at.crouch;
    return p;
  }) : [];
  const bots = botPlayers.map((p, k) => createBot({ id: p.id, tier: p.label, seed: k + 1, crouch: p.crouchAt }));
  // the practice dummies (src/combat/dummy.js DUMMIES): on the stairs, behind the kitchen counter, in the living room
  const dummies = BOTS ? [] : DUMMIES.map(at => sim.addDummy({ ...at, y: dummyFloor(world.colliders, at) }));
  const dummy = dummies.find(d => d.id === 'dummy');   // the kitchen's (the checks shoot him)
  // the bodies (src/body/): each dummy a tracksuit man in the other team's red; yours unseen, its blob shadow on the floor
  addBodyLight(scene);
  const dummyMen = new Map(dummies.map(d => [d.id, createMan(bodyData, `${BASE}body/`, packs, { look: TEAMS.them, name: d.id }).addTo(scene)]));
  const dummyMan = dummy && dummyMen.get(dummy.id);
  const botMen = new Map(botPlayers.map(p => [p.id, createMan(bodyData, `${BASE}body/`, packs, { look: TEAMS.them, name: p.id }).addTo(scene)]));
  const own = createOwnBody(bodyData, scene);
  // more tracksuit men for the checks' perf run (window.__licks.addMan): standing, the Draco at the hip
  const crowd = [];
  const addMan = (x, z, yaw, look = TEAMS.them) => {
    const y = world.colliders.floorAt(x, z, 0.3, 1.2);
    const p = { x, y, z, yaw, pitch: 0, crouch: 0, v: { x: 0, z: 0 }, gun: { current: 'draco', hip: 1, sights: 0, reload: null } };
    crowd.push({ p, man: createMan(bodyData, `${BASE}body/`, packs, { look, name: `man ${crowd.length}` }).addTo(scene) });
    return crowd.at(-1);
  };
  const input = createInput(renderer.domElement, { unlocked: params.has('test') });
  input.look.yaw = SPAWN.yaw;
  const hud = createHud(document.body, { bots: BOTS });
  hud.respawn = RESPAWN;
  renderer.domElement.addEventListener('click', unlockAudio);
  const vm = createViewmodel(renderer, packs, armsBaked);
  const reticle = createReticle(host);
  const _r = new THREE.Vector3(), _rd = new THREE.Vector3(), _pv = { aim: { yaw: 0, pitch: 0 } };
  tintSleeves(vm, bodyData.looks[TEAMS.me].suit);   // your sleeves in your team's tracksuit
  const fx = createFx(scene, world);
  fx.onLand = () => gunAudio.brass(0.6 + 0.4 * Math.random(), me.gun.current === 'draco');
  const stats = { shots: 0, hits: 0, brassOut: 0, lastShot: null, lastHit: null };

  const runner = createBotRunner(sim, bots);
  const loop = createLoop({ hz: 60, step: dt => {
    runner.step(dt);
    // the sandbox's respawns: you at the spawn, a bot at its spot
    if (!me.alive && me.down >= RESPAWN) { sim.respawn(me, { ...SPAWN }); input.look.yaw = SPAWN.yaw; input.look.pitch = 0; }
    for (const p of botPlayers) if (!p.alive && p.down >= RESPAWN) sim.respawn(p, { ...p.home });
  } });
  const perf = { frames: 0, cpu: 0, last: performance.now(), loadMs: 0, bodyMs: 0 };
  const frameTimes = [];
  const _m = new THREE.Vector3(), _e = new THREE.Vector3(), _q = new THREE.Quaternion(), _a = new THREE.Vector3();
  let last = performance.now();
  function present(ev, listener) {
    if (ev.type === 'shot') {
      stats.shots++;
      const mine = ev.by === me.id;
      if (mine) vm.event(ev, me.gun);
      fx.shot(ev, mine ? vm.muzzleWorld(camera, _m).clone() : new THREE.Vector3(ev.x, ev.y, ev.z));
      if (mine) { fx.eject(vm.ejectWorld(camera, _e), vm.gunAxes(camera), stats.shots); stats.brassOut++; }
      gunAudio.shot(ev, listener);
      for (const s of ev.surfaces.slice(0, 2)) gunAudio.impact(s, listener);
      for (const h of ev.hits) {
        (dummyMen.get(h.target) || botMen.get(h.target))?.hit(h.part, ev.dir, ev.gun);
        if (mine) { stats.hits++; stats.lastHit = h; const d = dummies.find(t => t.id === h.target) || sim.player(h.target); if (d) hud.hit(h, d); gunAudio.hit(h); }
      }
      stats.lastShot = ev;
    } else if (ev.type === 'player-hit') { if (ev.id === me.id) { hud.hurt(ev.damage); stats.hurt = (stats.hurt || 0) + ev.damage; } }
    else if (ev.type === 'player-down' || ev.type === 'player-up') { /* the body shows it (stateOf: alive, lastHit) */ }
    else if (ev.type === 'dry') gunAudio.dry(ev, listener);
    else if (ev.type === 'reload') {
      gunAudio.reload(ev, listener, ev.phase === 'start' ? ev.time : GUNS[ev.gun].reload.time);
      if (ev.phase === 'fumble' && ev.by === me.id) { // the magazine dropped from the gun
        const g = vm.guns[me.gun.current];
        g.mag.getWorldPosition(_a); camera.localToWorld(_a);
        g.mag.getWorldQuaternion(_q).premultiply(camera.quaternion);
        fx.dropMag(g.mag, _a, _q);
      }
    } else if (ev.type === 'swap') { if (ev.by === me.id) vm.event(ev, me.gun); gunAudio.reload({ ...ev, phase: 'cancel' }, listener); }
    else playEvent(ev, listener);
  }
  function frame(now) {
    const dt = Math.min(0.25, (now - last) / 1000); last = now;
    if (window.__licks?.paused) { requestAnimationFrame(frame); return; }   // the checks' freeze-frame
    const c0 = performance.now();
    sim.command('me', input.read(dt));
    loop.advance(dt);
    const listener = { id: me.id, x: me.x, y: me.y + 1.6, z: me.z, yaw: me.yaw };
    for (const ev of sim.events) present(ev, listener);
    sim.events.length = 0;
    view.update();
    // the world camera on the look, plus the LOOK layer's roll and kick (never the aim)
    // everything this frame draws of you from one moment between the last two steps (src/core/present.js): the camera on the
    // input's newest look, the gun, the dot and the brackets
    const H = vm.handling, pv = presentPlayer(me, loop.alpha, input.look, _pv);
    const Lv = Object.assign(Object.create(me.gun), { aim: pv.aim, spread: pv.spread, sights: pv.sights, hip: pv.hip });
    camera.position.set(pv.x, pv.y + eyeHeight(pv), pv.z);
    camera.rotation.set(pv.pitch + H.x.shake, pv.yaw, H.x.roll);
    if (!me.alive) {   // down: the eye sinks to the floor and tips over, the gun gone
      const k = Math.min(1, me.down / 0.6);
      camera.position.y = pv.y + eyeHeight(pv) * (1 - k) + 0.3 * k; camera.rotation.z = 0.9 * k; camera.rotation.x = pv.pitch * (1 - k) - 0.2 * k;
    }
    camera.updateMatrixWorld();
    vm.update(pv, Lv, camera, dt);
    const b0 = performance.now();
    for (const d of dummies) dummyMen.get(d.id).update(d.x, d.y, d.z, stateOf(d), dt, camera);
    for (const c of crowd) c.man.update(c.p.x, c.p.y, c.p.z, stateOf(c.p), dt, camera);
    for (const p of botPlayers) botMen.get(p.id).update(p.x, p.y, p.z, stateOf(p), dt, camera);
    own.update(me, dt);
    perf.bodyMs += (performance.now() - b0 - perf.bodyMs) * 0.1;   // the bodies' poses, all of them (a running mean)
    fx.update(dt);
    renderer.render(scene, camera);
    if (me.alive) vm.render();   // down: no gun in your hands
    // the dot: where the true aim meets the screen
    const ay = pv.yaw + pv.aim.yaw, ap = pv.pitch + pv.aim.pitch;
    const ad = _a.set(-Math.sin(ay) * Math.cos(ap), Math.sin(ap), -Math.cos(ay) * Math.cos(ap));
    const p = _m.copy(camera.position).addScaledVector(ad, 30).project(camera);
    const rect = renderer.domElement.getBoundingClientRect();
    // the hip's bracket reticle: the simulation's spread round the dot, fading as the sights come up
    // (drawn at the display's full resolution; the dot too)
    const low = me.gun.state === 'LOW' ? 0.35 : 1, dotCss = { x: rect.left + (p.x + 1) / 2 * rect.width, y: rect.top + (1 - p.y) / 2 * rect.height };
    const project = (R, a) => { const d = spreadDir(ay, ap, { r: R, a }), q = _r.copy(camera.position).addScaledVector(_rd.set(-Math.sin(d.yaw) * Math.cos(d.pitch), Math.sin(d.pitch), -Math.cos(d.yaw) * Math.cos(d.pitch)), 30).project(camera);
      return { x: rect.left + (q.x + 1) / 2 * rect.width, y: rect.top + (1 - q.y) / 2 * rect.height }; };
    const up = me.alive ? 1 : 0;   // down: no reticle
    reticle.draw(dotCss, pv.spread, project, camera.fov, rect, (1 - pv.sights) * low * up, low * up, dt);
    hud.update(me, input.locked() || params.has('test'), { x: rect.left + (p.x + 1) / 2 * rect.width, y: rect.top + (1 - p.y) / 2 * rect.height }, dt);
    const cpu = performance.now() - c0;
    frameTimes.push(cpu); if (frameTimes.length > 120) frameTimes.shift();
    perf.frames++;
    if (perf.frames % 15 === 0) {
      const i = renderer.info.render, ms = frameTimes.reduce((a, b) => a + b, 0) / frameTimes.length;
      hud.perf(`${(1000 / Math.max(1, (now - perf.last) / 15)).toFixed(0)} fps  cpu ${ms.toFixed(1)} ms\n${i.calls} calls  ${(i.triangles / 1000).toFixed(0)}k tris\n` +
        `x ${me.x.toFixed(1)} y ${me.y.toFixed(1)} z ${me.z.toFixed(1)}`);
      perf.last = now;
    }
    requestAnimationFrame(frame);
  }
  // the world pass and the view pass both count: renderer.info is reset once a frame, not per render
  renderer.info.autoReset = false;
  perf.loadMs = performance.now();   // since the page started loading
  // the checks' handle
  window.__licks = {
    reticle,
    ready: true, sim, me, world, bots, botPlayers, runner, renderer, scene, camera, input, loop, perf, vm, fx, dummy, dummies, dummyMen, stats, dummyMan, own, bodyData, crowd, addMan,
    // the perf probe: render the view from here n times (both passes), timing each (tools/checks: perf budget)
    probe(n = 30) {
      const times = [];
      const gl = renderer.getContext(), px = new Uint8Array(4);
      for (let k = 0; k < n; k++) {   // reading a pixel back waits for the frame to finish drawing
        const a = performance.now(); renderer.info.reset(); renderer.render(scene, camera); vm.render(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); times.push(performance.now() - a);
      }
      const i = renderer.info.render;
      times.sort((a, b) => a - b);
      return { calls: i.calls, triangles: i.triangles, medianMs: times[Math.floor(n / 2)], loadMs: perf.loadMs };
    },
  };
  // the perf readout sums both passes: reset once a frame
  const rafReset = () => { renderer.info.reset(); requestAnimationFrame(rafReset); };
  requestAnimationFrame(rafReset);
  requestAnimationFrame(frame);
}

// the body's pages (src/body/): ?rigcheck the bare rig, ?body the viewer
const page = params.has('rigcheck') ? import('./body/rigcheck.js').then(m => m.rigCheck(BASE))
  : params.has('body') ? import('./body/viewer.js').then(m => m.bodyViewer(BASE)) : boot();
page.catch(e => { console.error(e); document.body.insertAdjacentHTML('beforeend', `<pre style="color:#f66">${e.stack || e}</pre>`); });
