// node tools/house1/export.mjs [drill-city checkout]: rebuilds House 1's runtime files from its layout (Synty's demo house as built,
// tools/house1/take_synty.py: tools/house1/source/layout.json) and Synty's POLYGON Town (+ Shops) FBX, which live only in drill-city's
// assets/incoming (default ../drill-city):
//   assets/maps/house1/geometry.json + .bin  merged geometry per material, the outside doors' leaves, the colliders
//   assets/maps/house1/textures/             the textures those materials use
// (the map's own map.json, its rooms, doors, vans and spawns, is set by hand: docs/LICKS_MAPS.md)
// Runs tools/house1/export-page.js in headless Chromium (FBXLoader needs a browser). Only needed when the layout changes.
import fs from 'node:fs';
import path from 'node:path';
import { createServer } from 'vite';
import { chromium } from 'playwright';

const drill = path.resolve(process.argv[2] || '../drill-city');
const town = path.join(drill, 'assets/incoming/Synty-town-pack');
const shops = path.join(drill, 'assets/incoming/Humble Bundle/Synty Shops Pack/POLYGON_Shops_SourceFiles_v5/SourceFiles/Shops');
for (const p of [town, shops]) if (!fs.existsSync(p)) { console.error(`missing ${p}: pass the drill-city checkout`); process.exit(1); }
fs.mkdirSync('.verify', { recursive: true });
for (const [link, to] of [['.verify/town', town], ['.verify/shops', shops]]) { try { fs.unlinkSync(link); } catch { /* none */ } fs.symlinkSync(to, link); }
fs.writeFileSync('.verify/blank.html', '<!doctype html><title>export</title>');

const server = await createServer({ logLevel: 'silent', configFile: false, server: { host: '127.0.0.1', port: 0, hmr: false, fs: { strict: false } } });
await server.listen();
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--use-angle=swiftshader', '--js-flags=--max-old-space-size=6000'] });
const page = await browser.newPage();
page.on('pageerror', e => console.log('page error', String(e)));
page.on('console', m => { if (m.type() === 'error') console.log('page:', m.text()); });
await page.goto(server.resolvedUrls.local[0] + '.verify/blank.html');
const t0 = Date.now();
const { header, bin } = await page.evaluate(() => import('/tools/house1/export-page.js').then(m => m.run('/tools/house1/source/layout.json', '/.verify/town/')));
await browser.close(); await server.close();

const out = 'assets/maps/house1';
fs.mkdirSync(`${out}/textures`, { recursive: true });
const usedMats = new Set(header.groups.map(g => g.material));
header.materials.forEach((m, i) => {
  if (!m.tex || !usedMats.has(i)) { m.tex = null; return; }
  const src = path.join(m.tex.startsWith('../shops/') ? shops : town, m.tex.replace(/^\.\.\/shops\//, ''));
  const name = path.basename(src);
  fs.copyFileSync(src, `${out}/textures/${name}`);
  m.tex = name;
});
fs.writeFileSync(`${out}/geometry.bin`, Buffer.from(bin, 'base64'));
fs.writeFileSync(`${out}/geometry.json`, JSON.stringify(header, null, 1));
console.log(`${header.triangles} triangles, ${header.groups.length} groups, ${header.colliders.count} colliders, ` +
  `${(fs.statSync(`${out}/geometry.bin`).size / 1e6).toFixed(1)} MB, ${Date.now() - t0} ms; failed: ${header.failed.join(', ') || 'none'}`);
