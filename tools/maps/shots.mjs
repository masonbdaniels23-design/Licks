// node tools/maps/shots.mjs [map] [out dir]: a map photographed in the game's own page (headless Chromium): from above, and from
// eye height in every room (its post's middle, looking along its longest side), into .verify/maps/<map>/shots/ (or out dir).
// For looking at a graybox before a playtest ("does it read").
import fs from 'node:fs';
import { createServer } from 'vite';
import { chromium } from 'playwright';

const MAP = process.argv[2] || 'sample', OUT = process.argv[3] || `.verify/maps/${MAP}/shots`;
fs.mkdirSync(OUT, { recursive: true });
const server = await createServer({ logLevel: 'silent', server: { port: 0, hmr: false } });
await server.listen();
const url = server.resolvedUrls.local[0];
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined, args: ['--use-gl=swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
const errors = [];
page.on('pageerror', e => errors.push(String(e)));
page.on('response', r => { if (r.status() >= 400 && !/favicon/.test(r.url())) errors.push(`${r.status()} ${r.url()}`); });
await page.goto(`${url}?map=${MAP}&test`);
await page.waitForFunction(() => window.__licks?.ready, null, { timeout: 60000 });
await page.evaluate(() => { window.__licks.paused = true; });
await page.addStyleTag({ content: 'body > :not(#game) { display: none !important; }' });
const rooms = await page.evaluate(() => window.__licks.world.map.rooms.map(r => ({ name: r.name, floor: r.floor, box: r.box, boxes: r.boxes, outside: !!r.outside })));
const shoot = async (file, cam) => {
  await page.evaluate(c => {
    const L = window.__licks, k = L.camera;
    k.position.set(c.x, c.y, c.z); k.rotation.set(c.pitch, c.yaw, 0); k.updateMatrixWorld();
    L.vm.root && (L.vm.root.visible = false);
    const V = k.position.constructor;
    L.renderer.clippingPlanes = c.cut != null ? [{ normal: new V(0, -1, 0), constant: c.cut }] : [];
    L.renderer.render(L.scene, k);
  }, cam);
  await page.screenshot({ path: `${OUT}/${file}` });
};
const lot = await page.evaluate(() => window.__licks.world.map.lot);
const cx = (lot.x[0] + lot.x[1]) / 2, cz = (lot.z[0] + lot.z[1]) / 2, span = Math.max(lot.x[1] - lot.x[0], lot.z[1] - lot.z[0]);
await shoot('above.png', { x: cx, y: span * 0.95, z: cz + span * 0.55, pitch: -1.05, yaw: 0 });
await shoot('above-west.png', { x: cx - span * 0.6, y: span * 0.7, z: cz, pitch: -0.85, yaw: -Math.PI / 2 });
// each level cut away 2.4 m over its floor, from above
const levels = await page.evaluate(() => window.__licks.world.map.levels);
for (const lv of levels) await shoot(`level-${lv.name}.png`, { x: cx, y: lv.y + span * 0.95, z: cz + span * 0.5, pitch: -1.1, yaw: 0, cut: lv.y + 2.4 });
for (const r of rooms) {
  const b = (r.boxes || [r.box]).reduce((a, q) => ((q[1][0] - q[0][0]) * (q[1][1] - q[0][1]) > (a[1][0] - a[0][0]) * (a[1][1] - a[0][1]) ? q : a));
  const w = b[1][0] - b[0][0], d = b[1][1] - b[0][1];
  // from one end of its biggest part, looking to the other
  const cam = w >= d ? { x: b[0][0] + 0.6, z: (b[0][1] + b[1][1]) / 2, yaw: -Math.PI / 2 } : { x: (b[0][0] + b[1][0]) / 2, z: b[1][1] - 0.6, yaw: 0 };
  await shoot(`${r.name.toLowerCase().replace(/\W+/g, '-')}.png`, { ...cam, y: r.floor + 1.62, pitch: -0.12 });
}
console.log(`${rooms.length + 2 + levels.length} shots of ${MAP} in ${OUT}/${errors.length ? `; page errors:\n${errors.join('\n')}` : ''}`);
await browser.close(); await server.close();
process.exit(errors.length ? 1 : 0);
