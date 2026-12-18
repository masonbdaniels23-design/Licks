// Photographs the look test (look.html) from each view in each mode, and puts them side by side.
//   node tools/look/shots.mjs [outDir] [--modes a,b] [--views a,b] [--tall]
// Starts its own Vite server. Writes <view>-<mode>.png and grid-<view>.png (the modes in a row, labelled) to outDir
// (default .verify/look). --tall shoots 9:16 (a phone clip) instead of 16:9.
import fs from 'node:fs';
import path from 'node:path';
import { createServer } from 'vite';
import { chromium } from 'playwright';

const args = process.argv.slice(2);
const opt = name => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : null; };
const out = args[0] && !args[0].startsWith('--') ? args[0] : '.verify/look';
const tall = args.includes('--tall');
fs.mkdirSync(out, { recursive: true });

const server = await createServer({ server: { port: 0 }, logLevel: 'error' });
await server.listen();
const url = server.resolvedUrls.local[0];

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: tall ? { width: 360, height: 640 } : { width: 960, height: 540 }, deviceScaleFactor: 2 });
page.on('pageerror', e => console.error('page:', e.message));
page.on('console', m => { if (m.type() === 'error') console.error('console:', m.text()); });
await page.goto(`${url}look.html?still`);
await page.waitForFunction(() => window.__look && window.__look.ready(), null, { timeout: 60000 });
const modes = opt('--modes')?.split(',') ?? await page.evaluate(() => window.__look.modes);
const views = opt('--views')?.split(',') ?? await page.evaluate(() => window.__look.views);

const suffix = tall ? '-tall' : '';
for (const v of views) {
  const shots = [];
  for (const m of modes) {
    await page.evaluate(([m, v]) => window.__look.set(m, v), [m, v]);
    await page.waitForTimeout(150);
    const file = path.join(out, `${v}-${m}${suffix}.png`);
    await page.screenshot({ path: file });
    shots.push({ m, data: fs.readFileSync(file).toString('base64') });
  }
  // the row: each mode labelled under it
  const grid = await browser.newPage();
  const png = await grid.evaluate(async ({ shots, v }) => {
    const imgs = await Promise.all(shots.map(s => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = `data:image/png;base64,${s.data}`; })));
    const w = imgs[0].width / 2, h = imgs[0].height / 2, cols = shots.length <= 3 ? shots.length : Math.ceil(shots.length / 2);
    const rows = Math.ceil(shots.length / cols), pad = 8, label = 34;
    const c = document.createElement('canvas'); c.width = cols * (w + pad) + pad; c.height = rows * (h + label + pad) + pad + 30;
    const g = c.getContext('2d'); g.fillStyle = '#111'; g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = '#ddd'; g.font = '20px sans-serif'; g.fillText(`House 1 · ${v}`, pad, 24);
    imgs.forEach((im, k) => {
      const x = pad + (k % cols) * (w + pad), y = 30 + pad + Math.floor(k / cols) * (h + label + pad);
      g.drawImage(im, x, y, w, h);
      g.fillStyle = '#eee'; g.font = '18px sans-serif'; g.fillText(`${k + 1}. ${shots[k].m}`, x + 4, y + h + 24);
    });
    return c.toDataURL('image/png').split(',')[1];
  }, { shots, v });
  fs.writeFileSync(path.join(out, `grid-${v}${suffix}.png`), Buffer.from(png, 'base64'));
  await grid.close();
  console.log(v, 'done');
}
await browser.close();
await server.close();
