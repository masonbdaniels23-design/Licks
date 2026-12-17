// LICKS, step 1: the House 1 sandbox. Walk the lot, open or kick the outside doors.
// The page: the renderer at a low internal resolution (480 lines, nearest-scaled up), House 1, one local player whose
// keyboard writes its commands, the fixed-step simulation, placeholder sounds. window.__licks is the checks' handle.
import * as THREE from 'three';
import { readHouse1 } from './world/house1Data.js';
import { buildHouse1View } from './world/house1View.js';
import { createSim } from './core/sim.js';
import { createLoop } from './core/loop.js';
import { createInput } from './core/input.js';
import { eyeHeight } from './player/player.js';
import { createHud } from './ui/hud.js';
import { playEvent, unlockAudio } from './audio/sounds.js';

const LINES = 480;              // internal resolution: rows
// on the front sidewalk, facing the front door (markers.json's front start, 6.75 / -3.25, stands in a rubbish bin)
export const SPAWN = { x: 4.5, y: 0, z: -1.5, yaw: 0.36 };

const params = new URLSearchParams(location.search);
// assets/ is served at the site's root (vite.config.js publicDir)
const HOUSE = `${import.meta.env.BASE_URL}house1/`;

async function boot() {
  const host = document.getElementById('game');
  const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(1);
  renderer.outputEncoding = THREE.sRGBEncoding;
  host.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x8fb4cc);
  const camera = new THREE.PerspectiveCamera(75, 16 / 9, 0.05, 200);
  camera.rotation.order = 'YXZ';
  const resize = () => {
    const aspect = innerWidth / Math.max(1, innerHeight);
    renderer.setSize(Math.round(LINES * aspect), LINES, false);
    camera.aspect = aspect; camera.updateProjectionMatrix();
  };
  addEventListener('resize', resize); resize();

  const [header, buffer] = await Promise.all([fetch(`${HOUSE}house1.json`).then(r => r.json()), fetch(`${HOUSE}house1.bin`).then(r => r.arrayBuffer())]);
  const world = readHouse1(header, buffer);
  const view = buildHouse1View(header, buffer, `${HOUSE}textures/`);
  view.bindDoors(world.doors);
  scene.add(view.root);

  const sim = createSim(world);
  const me = sim.addPlayer({ id: 'me', ...SPAWN });
  const input = createInput(renderer.domElement);
  input.look.yaw = SPAWN.yaw;
  const hud = createHud(document.body);
  renderer.domElement.addEventListener('click', unlockAudio);

  const loop = createLoop({ hz: 60, step: dt => sim.step(dt) });
  const perf = { frames: 0, cpu: 0, last: performance.now(), loadMs: 0 };
  const frameTimes = [];
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.25, (now - last) / 1000); last = now;
    const c0 = performance.now();
    sim.command('me', input.read(dt));
    loop.advance(dt);
    for (const ev of sim.events) playEvent(ev, { x: me.x, y: me.y + 1.6, z: me.z, yaw: me.yaw });
    sim.events.length = 0;
    view.update();
    camera.position.set(me.x, me.y + eyeHeight(me), me.z);
    camera.rotation.set(me.pitch, me.yaw, 0);
    renderer.render(scene, camera);
    hud.update(me, input.locked() || params.has('test'));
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
  perf.loadMs = performance.now();   // since the page started loading
  // the checks' handle
  window.__licks = {
    ready: true, sim, me, world, renderer, scene, camera, input, loop, perf,
    // the perf probe: render the view from here n times, timing each (tools/checks: perf budget)
    probe(n = 30) {
      const times = [];
      const gl = renderer.getContext(), px = new Uint8Array(4);
      for (let k = 0; k < n; k++) {   // reading a pixel back waits for the frame to finish drawing
        const a = performance.now(); renderer.render(scene, camera); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); times.push(performance.now() - a);
      }
      const i = renderer.info.render;
      times.sort((a, b) => a - b);
      return { calls: i.calls, triangles: i.triangles, medianMs: times[Math.floor(n / 2)], loadMs: perf.loadMs };
    },
  };
  requestAnimationFrame(frame);
}

boot().catch(e => { console.error(e); document.body.insertAdjacentHTML('beforeend', `<pre style="color:#f66">${e.stack || e}</pre>`); });
