// node tools/body/rigshots.mjs: renders the bare rig (?rigcheck) into .verify/body/rig-*.png: the bind pose front and back,
// the hands, cuffs and mask close up, and the rifle idle's frame 0. For checking Mixamo's weights by eye.
import fs from 'node:fs';
import { createServer } from 'vite';
import { chromium } from 'playwright';

const OUT = '.verify/body';
fs.mkdirSync(OUT, { recursive: true });
const server = await createServer({ logLevel: 'silent', server: { port: 0, hmr: false } });
await server.listen();
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
try {
  const page = await browser.newPage({ viewport: { width: 900, height: 700 } });
  const errors = []; page.on('pageerror', e => errors.push(String(e))); page.on('console', m => m.type() === 'error' && errors.push(m.text()));
  await page.goto(server.resolvedUrls.local[0] + '?rigcheck');
  await page.waitForFunction(() => window.__rig?.ready, null, { timeout: 20000 });
  const shot = async (name, js) => { await page.evaluate(js); await page.waitForTimeout(50); await page.screenshot({ path: `${OUT}/rig-${name}.png` }); };
  const shots = JSON.parse(process.argv[2] || 'null') || [
    ['bind-front', 'R.show(null); R.cam(0, 1.0, -5.5, 0, 0.95, 0)'],
    ['bind-back', 'R.show(null); R.cam(0, 1.0, 5.5, 0, 0.95, 0)'],
    ['hand-right-top', 'R.show(null); R.cam(-1.25, 1.75, -0.6, -1.25, 1.42, 0, 30)'],
    ['hands-front', 'R.show(null); R.cam(-1.3, 1.45, -1.0, -1.3, 1.42, 0, 30)'],
    ['head', 'R.show(null); R.cam(-0.3, 1.72, -1.0, -0.6, 1.68, 0, 30)'],
    ['idle', 'R.show("rifle.idle", 0); R.cam(0.8, 1.2, -4.5, 0, 0.9, 0)'],
    ['idle-hands', 'R.show("rifle.aim", 0); R.cam(-0.2, 1.5, -1.6, -0.6, 1.3, 0, 35)'],
    ['pistol-hands', 'R.show("pistol.idle", 0); R.cam(-0.2, 1.5, -1.6, -0.6, 1.2, 0, 35)'],
  ];
  for (const [name, js] of shots) await shot(name, `{ const R = window.__rig; ${js} }`);
  if (errors.length) console.log('errors:', errors.slice(0, 5).join('\n'));
  console.log(`wrote ${shots.length} shots to ${OUT}`);
} finally { await browser.close(); await server.close(); }
