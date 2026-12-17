// node tools/body/gameshots.mjs: the game itself (?test) photographed into .verify/body/game-*.png: the kitchen dummy (a
// tracksuit man in red) at 3 and 5 m, hit and dead, with your blue sleeves on the gun, and your blob shadow looking down.
import fs from 'node:fs';
import { createServer } from 'vite';
import { chromium } from 'playwright';

const OUT = '.verify/body';
fs.mkdirSync(OUT, { recursive: true });
const server = await createServer({ logLevel: 'silent', server: { port: 0, hmr: false } });
await server.listen();
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = []; page.on('pageerror', e => errors.push(String(e.stack || e)));
  await page.goto(server.resolvedUrls.local[0] + '?test');
  await page.waitForFunction(() => window.__licks?.ready, null, { timeout: 30000 });
  const simTime = () => page.evaluate(() => window.__licks.sim.time);
  const waitSim = async s => { const t = await simTime(); await page.waitForFunction(e => window.__licks.sim.time >= e, t + s, { timeout: 30000, polling: 16 }); };
  const stand = (dist, side = 0, pitch = -0.03) => page.evaluate(([dist, side, pitch]) => {
    const L = window.__licks, d = L.dummy, me = L.me;
    Object.assign(me, { x: d.x + dist, y: d.y, z: d.z + side }); me.v.x = me.v.z = 0;
    L.input.look.yaw = Math.atan2(-(d.x - me.x), -(d.z - me.z)); L.input.look.pitch = pitch;
  }, [dist, side, pitch]);
  const shot = async name => { await page.evaluate(() => { window.__licks.paused = true; }); await page.screenshot({ path: `${OUT}/game-${name}.png` }); await page.evaluate(() => { window.__licks.paused = false; }); };
  await stand(3); await waitSim(1.2); await shot('dummy-3m');
  await page.evaluate(() => { const L = window.__licks; L.dummy.yaw = 0.3; L.dummy.home.yaw = 0.3; });
  await waitSim(0.6); await shot('dummy-3m-turned');
  await page.evaluate(() => { const L = window.__licks; L.dummy.yaw = L.DUMMY_AT.yaw; L.dummy.home.yaw = L.DUMMY_AT.yaw; });
  await stand(3.2, 0.1, 0.02); await waitSim(0.5);
  await page.evaluate(() => window.__licks.input.buttons.add(0)); await waitSim(0.05); await page.evaluate(() => window.__licks.input.buttons.delete(0));
  await waitSim(0.04); await shot('dummy-hit-head');
  await waitSim(0.5);
  await page.evaluate(() => { const d = window.__licks.dummy; d.hp = 1; d.alive = true; d.down = 0; });
  await stand(3.2, 0.1, -0.19); await waitSim(0.8);
  await page.evaluate(() => window.__licks.input.buttons.add(0)); await waitSim(0.05); await page.evaluate(() => window.__licks.input.buttons.delete(0));
  await stand(3.2, 0.1, -0.35); await waitSim(1.6); await shot('dummy-dead');
  await waitSim(1.2);
  await page.keyboard.press('Digit2'); await stand(3); await waitSim(1.2); await shot('sleeves-draco');
  await page.evaluate(() => { const L = window.__licks; Object.assign(L.me, { x: 8, y: 0, z: -1.5 }); L.input.look.yaw = 0; L.input.look.pitch = -1.1; });
  await waitSim(0.6); await shot('own-blob');
  await page.evaluate(() => { const L = window.__licks; L.addMan(-1.6, -18.2, -1.3); L.addMan(-0.4, -20.3, -1.9, 'blue'); L.addMan(-2.2, -19.6, -1.6); });
  await page.keyboard.press('Digit1'); await stand(5.2, 0.3); await waitSim(1.2); await shot('four-men-5m');
  if (errors.length) { console.log('errors:\n' + errors.slice(0, 3).join('\n')); process.exitCode = 1; }
  console.log('wrote game shots to', OUT);
} finally { await browser.close(); await server.close(); }
