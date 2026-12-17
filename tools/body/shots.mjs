// node tools/body/shots.mjs [only]: the body viewer (?body) photographed into .verify/body/: the men in blue and red walking
// every direction, each gun state for both gun families, the aim sweep, a hit kick and the deaths, from the front, the side and
// 10 m away. Each shot steps the viewer a set time in simulation (never wall clock) and freezes it.
import fs from 'node:fs';
import { createServer } from 'vite';
import { chromium } from 'playwright';

const OUT = '.verify/body';
fs.mkdirSync(OUT, { recursive: true });
const only = process.argv[2] ? new RegExp(process.argv[2]) : null;
const SHOTS = [];
const add = (name, js) => { if (!only || only.test(name)) SHOTS.push([name, js]); };
for (const gun of ['c9', 'draco']) for (const st of ['LOW', 'HIP', 'SIGHTS', 'RELOAD']) for (const v of ['front', 'side'])
  add(`state-${gun}-${st}-${v}`, `B.revive().set({ gun: '${gun}', state: '${st}', dir: 'idle', crouch: 0, sweep: false, pitch: 0 }).run(1.2).view('${v}')`);
for (const gun of ['c9', 'draco']) for (const st of ['LOW', 'HIP', 'SIGHTS']) add(`far-${gun}-${st}`, `B.revive().set({ gun: '${gun}', state: '${st}', dir: 'idle', crouch: 0, pitch: 0, sweep: false }).run(1.2).view('far')`);
for (const d of ['f', 'fr', 'r', 'br', 'b', 'bl', 'l', 'fl']) add(`walk-${d}`, `B.revive().set({ gun: 'draco', state: 'HIP', dir: '${d}', gait: 'walk', crouch: 0, sweep: false, pitch: 0 }).run(1.37).view('side')`);
add('sprint', `B.revive().set({ gun: 'c9', state: 'LOW', dir: 'f', gait: 'sprint', crouch: 0, sweep: false, pitch: 0 }).run(1.3).view('side')`);
for (const d of ['idle', 'f', 'r']) add(`crouch-${d}`, `B.revive().set({ gun: 'c9', state: 'HIP', dir: '${d}', gait: 'walk', crouch: 1, sweep: false, pitch: 0 }).run(1.3).view('side')`);
for (const [p, v] of [[0.9, 'up'], [-0.9, 'down']]) for (const gun of ['c9', 'draco']) add(`aim-${gun}-${v}`, `B.revive().set({ gun: '${gun}', state: 'SIGHTS', dir: 'idle', crouch: 0, sweep: false, pitch: ${p} }).run(1.2).view('side')`);
add('aim-yaw', `B.revive().set({ gun: 'draco', state: 'SIGHTS', dir: 'idle', crouch: 0, sweep: false, pitch: 0, yaw: 0 }).run(1.0); B.set({ yaw: 0.7 }).run(0.15).view('three')`);
for (const p of ['head', 'chest', 'upperArmL', 'thighR']) add(`kick-${p}`, `B.revive().set({ gun: 'draco', state: 'HIP', dir: 'idle', crouch: 0, sweep: false, pitch: 0, yaw: 0 }).run(1.0); B.hit('${p}', 'draco', 'front'); B.run(0.1).view('three')`);
for (const from of ['front', 'back', 'left', 'right']) add(`flinch-${from}`, `B.revive().set({ gun: 'c9', state: 'HIP', dir: 'idle', crouch: 0, sweep: false, pitch: 0, yaw: 0 }).run(1.0); B.hit('chest', 'c9', '${from}'); B.run(0.12).view('front')`);
add('flinch-calm', `B.revive().set({ gun: 'c9', state: 'HIP', dir: 'idle', crouch: 0, sweep: false, pitch: 0, yaw: 0 }).run(1.0).view('front')`);
for (const [d, z] of [['front', 'body'], ['back', 'body'], ['right', 'body'], ['front', 'head'], ['back', 'head']]) add(`death-${z}-${d}`, `B.revive().set({ gun: 'draco', state: 'HIP', dir: 'idle', crouch: 0, sweep: false, pitch: 0, yaw: 0 }).run(0.8).kill('${z}', '${d}').run(4.5).view('three')`);
for (const gun of ['c9', 'draco']) for (const st of ['LOW', 'HIP', 'SIGHTS', 'RELOAD']) add(`close-${gun}-${st}`, `B.revive().set({ gun: '${gun}', state: '${st}', dir: 'idle', crouch: 0, sweep: false, pitch: 0, yaw: 0 }).run(1.2).view('close')`);
for (const gun of ['c9', 'draco']) for (const st of ['HIP', 'SIGHTS']) add(`hand-${gun}-${st}`, `B.revive().set({ gun: '${gun}', state: '${st}', dir: 'idle', crouch: 0, sweep: false, pitch: 0, yaw: 0 }).run(1.2).view('hand')`);
for (const gun of ['c9', 'draco']) for (const u of [0.2, 0.32, 0.5, 0.62, 0.74, 0.86]) add(`reload-${gun}-${Math.round(u * 100)}`, `B.revive().set({ gun: '${gun}', state: 'RELOAD', reloadAt: ${u}, dir: 'idle', crouch: 0, sweep: false, pitch: 0, yaw: 0 }).run(0.6).view('close')`);
for (const t of [0.35, 0.6, 0.85, 1.1]) add(`kick-door-${Math.round(t * 100)}`, `B.revive().set({ gun: 'draco', state: 'HIP', reloadAt: null, dir: 'idle', crouch: 0, sweep: false, pitch: 0, yaw: 0 }).run(0.5).kick().run(${t}).view('side')`);
add('caps-kick', `B.revive().set({ gun: 'draco', state: 'HIP', dir: 'idle', crouch: 0, showCaps: true, sweep: false, pitch: 0, yaw: 0 }).run(0.5).kick().run(0.33).view('side')`);
add('caps-draco', `B.revive().set({ gun: 'draco', state: 'SIGHTS', dir: 'idle', crouch: 0, showCaps: true, sweep: false, pitch: 0 }).run(1.0).view('three')`);
add('caps-c9-crouch', `B.revive().set({ gun: 'c9', state: 'HIP', dir: 'idle', crouch: 1, showCaps: true, sweep: false, pitch: 0 }).run(1.0).view('three')`);

const server = await createServer({ logLevel: 'silent', server: { port: 0, hmr: false } });
await server.listen();
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 640 } });
  const errors = []; page.on('pageerror', e => errors.push(String(e)));
  await page.goto(server.resolvedUrls.local[0] + '?body' + (process.env.LOWRES ? '&lowres' : ''));
  await page.waitForFunction(() => window.__body?.ready, null, { timeout: 30000 });
  await page.evaluate(() => { window.__body.S.paused = true; window.__body.S.view = 'fixed'; window.__body.ui.style.display = 'none'; });
  for (const [name, js] of SHOTS) {
    await page.evaluate(`{ const B = window.__body; B.set({ showCaps: false }); B.scene.children.find(c => c.type === 'Group' && !c.name)?.clear(); ${js}; }`);
    await page.screenshot({ path: `${OUT}/${name}.png` });
  }
  if (errors.length) { console.log('errors:\n' + errors.slice(0, 5).join('\n')); process.exitCode = 1; }
  console.log(`wrote ${SHOTS.length} shots to ${OUT}`);
} finally { await browser.close(); await server.close(); }
