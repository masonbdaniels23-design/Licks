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

// [--layout <file> --out <dir>]: another layout (the reference foyer's: tools/maps/ref-foyer.mjs), its meshes' fbx relative to the
// Town pack, or under ../shops/, ../heist/, ../construction/
const argv = process.argv.slice(2), opt = k => { const i = argv.indexOf(k); return i >= 0 ? argv.splice(i, 2)[1] : null; };
const LAYOUT = opt('--layout') || 'tools/house1/source/layout.json', OUT = opt('--out') || 'assets/maps/house1';
const drill = path.resolve(argv[0] || '../drill-city');
const town = path.join(drill, 'assets/incoming/Synty-town-pack');
const shops = path.join(drill, 'assets/incoming/Humble Bundle/Synty Shops Pack/POLYGON_Shops_SourceFiles_v5/SourceFiles/Shops');
for (const p of [town, shops]) if (!fs.existsSync(p)) { console.error(`missing ${p}: pass the drill-city checkout`); process.exit(1); }
fs.mkdirSync('.verify', { recursive: true });
const heist = path.join(drill, 'assets/incoming/hiest/POLYGON_Heist_SourceFiles_v5'), construction = path.join(drill, 'assets/incoming/Construction-pack-synty/POLYGON_Construction_SourceFiles_v5');
const ROOTS = { shops, heist, construction };
for (const [link, to] of [['.verify/town', town], ['.verify/shops', shops], ['.verify/heist', heist], ['.verify/construction', construction]]) { try { fs.unlinkSync(link); } catch { /* none */ } if (fs.existsSync(to)) fs.symlinkSync(to, link); }
fs.writeFileSync('.verify/blank.html', '<!doctype html><title>export</title>');

const server = await createServer({ logLevel: 'silent', configFile: false, server: { host: '127.0.0.1', port: 0, hmr: false, fs: { strict: false } } });
await server.listen();
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--use-angle=swiftshader', '--js-flags=--max-old-space-size=6000'] });
const page = await browser.newPage();
page.on('pageerror', e => console.log('page error', String(e)));
page.on('console', m => { if (m.type() === 'error') console.log('page:', m.text()); });
await page.goto(server.resolvedUrls.local[0] + '.verify/blank.html');
const t0 = Date.now();
const { header, bin } = await page.evaluate(l => import('/tools/house1/export-page.js').then(m => m.run(l, '/.verify/town/')), '/' + LAYOUT);
await browser.close(); await server.close();

const out = OUT;
fs.mkdirSync(`${out}/textures`, { recursive: true });
const usedMats = new Set(header.groups.map(g => g.material));
header.materials.forEach((m, i) => {
  if (!m.tex || !usedMats.has(i)) { m.tex = null; return; }
  const pre = /^\.\.\/(shops|heist|construction)\//.exec(m.tex), src = pre ? path.join(ROOTS[pre[1]], m.tex.slice(pre[0].length)) : path.join(town, m.tex);
  const name = path.basename(src);
  fs.copyFileSync(src, `${out}/textures/${name}`);
  m.tex = name;
});
fs.writeFileSync(`${out}/geometry.bin`, Buffer.from(bin, 'base64'));
fs.writeFileSync(`${out}/geometry.json`, JSON.stringify(header, null, 1));
console.log(`${header.triangles} triangles, ${header.groups.length} groups, ${header.colliders.count} colliders, ` +
  `${(fs.statSync(`${out}/geometry.bin`).size / 1e6).toFixed(1)} MB, ${Date.now() - t0} ms; failed: ${header.failed.join(', ') || 'none'}`);
