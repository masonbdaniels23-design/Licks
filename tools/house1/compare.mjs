// node tools/house1/compare.mjs [drill-city checkout] [out dir]: House 1 beside Synty's own Town demo, from the same cameras.
// Left: Synty's whole demo scene (drill-city's tools/unity/scene.py placements of PolygonTown/Scenes/Demo.unity, drawn by
// drill-city's own preview loader, tools/unity/preview-page.js, lit, each mesh where Unity draws it: tools/house1/unityMesh.js). Right: House 1 as the game draws it (assets/maps/house1 through
// src/world/mapView.js: flat face shades, doors shut). One JPEG per camera into docs/house1/synty/ (default):
// the outside from four sides, every room on both floors, the stairs from the foot and the top, the ceiling over the stairs, and a
// top-down plan of each storey. First, in drill-city (docs/house1/README.md):
//   python3 -I tools/unity/scene.py town .verify/unity/town/PolygonTown/Scenes/Demo.unity .verify/licks/town-demo.json
import fs from 'node:fs';
import path from 'node:path';
import { createServer } from 'vite';
import { chromium } from 'playwright';
import { markOwn } from './unityMesh.js';

const drill = path.resolve(process.argv[2] || '../drill-city');
const outDir = process.argv[3] || 'docs/house1/synty';
const demo = path.join(drill, '.verify/licks/town-demo.json');
if (!fs.existsSync(demo)) { console.error(`missing ${demo}: run scene.py in drill-city first (see the header)`); process.exit(1); }
fs.mkdirSync('.verify/unity', { recursive: true });
fs.mkdirSync(outDir, { recursive: true });
try { fs.unlinkSync('.verify/unity/town'); } catch { /* none */ }
fs.symlinkSync(path.join(drill, 'assets/incoming/Synty-town-pack'), '.verify/unity/town');
// drill-city's loader, each mesh moved where Unity draws it (tools/house1/unityMesh.js), as the export does
const preview = fs.readFileSync(path.join(drill, 'tools/unity/preview-page.js'), 'utf8');
const fixed = preview.replace("g.applyMatrix4(o.matrixWorld); // in the model's own space",
  "g.applyMatrix4(unityNodeFix(THREE, o, fbx.split('/').pop().replace(/\\.fbx$/i, ''), data.meshes[i].own).multiply(o.matrixWorld)); //");
if (fixed === preview) { console.error('preview-page.js changed: its node transform line was not found'); process.exit(1); }
fs.writeFileSync('.verify/preview-page.js', "import { unityNodeFix } from '/tools/house1/unityMesh.js';\n" + fixed);
const town = JSON.parse(fs.readFileSync(demo, 'utf8'));
console.log(`the demo: ${markOwn(town)} parts placed on their own`);
fs.writeFileSync('.verify/town-demo.json', JSON.stringify(town));
fs.writeFileSync('.verify/blank.html', '<!doctype html><link rel="icon" href="data:,"><title>compare</title><body style="margin:0">');

const W = 960, H = 600;   // eye heights in tools/house1/cameras.json: 2.12 downstairs, 5.12 upstairs (1.62 over each floor)
const v = (name, eye, at, fov = 74) => ({ name, w: W, h: H, eye, at, fov });
export const CAMERAS = [
  // the outside, from the four sides (front is +z, the street; back is -z), inside the lot's edge (the game draws it dark)
  v('out-front', [1.5, 5.5, -0.6], [1.5, 3, -17], 78),
  v('out-back', [1.5, 5.5, -39.4], [1.5, 3, -17], 78),
  v('out-west', [-14.4, 5.5, -17.5], [1.5, 3, -17.5], 78),
  v('out-east', [14.4, 5.5, -17.5], [1.5, 3, -17.5], 78),
  ...JSON.parse(fs.readFileSync('tools/house1/cameras.json', 'utf8')).map(c => v(...c)),
  { name: 'plan-ground', w: 900, h: 1200, plan: [-15, 15, -40, 0], cut: 3.25 },
  { name: 'plan-upper', w: 900, h: 1200, plan: [-15, 15, -40, 0], cut: 6.3 },
];

const server = await createServer({ logLevel: 'silent', server: { host: '127.0.0.1', port: 0, hmr: false, fs: { strict: false } } });
await server.listen();
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium',
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--js-flags=--max-old-space-size=8000'] });
const only = process.env.ONLY ? new RegExp(process.env.ONLY) : null;
const cams = CAMERAS.filter(c => !only || only.test(c.name));
const shots = {};
for (const side of ['synty', 'licks']) {
  const page = await browser.newPage({ viewport: { width: W, height: H } });
  page.on('pageerror', e => console.log(side, 'page error', String(e)));
  await page.goto(server.resolvedUrls.local[0] + '.verify/blank.html');
  const t0 = Date.now();
  await page.evaluate(s => import('/tools/house1/views-page.js').then(m => s === 'synty' ? m.synty('/.verify/town-demo.json') : m.licks()), side);
  console.log(`${side}: loaded in ${Date.now() - t0} ms`);
  for (const c of cams) shots[`${side}:${c.name}`] = await page.evaluate(c => import('/tools/house1/views-page.js').then(m => m.shot(c)), c);
  await page.close();
}
const page = await browser.newPage();
await page.goto(server.resolvedUrls.local[0] + '.verify/blank.html');
for (const c of cams) {
  const png = await page.evaluate(([a, b, t]) => import('/tools/house1/views-page.js').then(m => m.pair(a, b, "Synty's Town demo", 'LICKS House 1', t)),
    [shots[`synty:${c.name}`], shots[`licks:${c.name}`], c.name]);
  fs.writeFileSync(path.join(outDir, `${c.name}.jpg`), Buffer.from(png.split(',')[1], 'base64'));
}
await browser.close(); await server.close();
console.log(`${cams.length} views into ${outDir}/`);
