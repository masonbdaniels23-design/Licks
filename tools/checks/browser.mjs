// The browser checks, in one headless Chromium session (a few seconds):
//   smoke: the game boots, you walk forward with W, F kicks the front door open, a tap of E doesn't open a door, a held E does
//   perf:  House 1 from set viewpoints: draw calls, triangles, frame time; and the load time (docs/PERF_BUDGET.md)
// Exits non-zero on a failure. Writes the numbers to .verify/perf.json.
import fs from 'node:fs';
import { createServer } from 'vite';
import { chromium } from 'playwright';

// headless frame time is printed only: software rendering's time swings with the machine and its load (docs/LESSONS.md)
export const BUDGET = { calls: 150, triangles: 300_000, loadMs: 10_000 };
// eye positions in House 1 (feet x, y, z, look yaw, pitch)
const VIEWS = [
  ['street', 6.75, 0, -3.25, 0.25, 0],
  ['back yard', -3.75, 0, -31, Math.PI, 0.05],
  ['living room', -1, 0.5, -15, 1.2, -0.1],
  ['kitchen', 1.5, 0.5, -19, 2.6, -0.1],
  ['garage', 9, 0.1, -12, 2.9, -0.05],
  ['gallery', 4.0, 3.5, -16.2, 1.57, -0.1],
  ['game room', -3.2, 3.5, -13.5, 2.9, -0.1],
];

const fails = [];
const check = (ok, msg) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${msg}`); if (!ok) fails.push(msg); };

const server = await createServer({ logLevel: 'silent', server: { port: 0, hmr: false } });
await server.listen();
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  await page.goto(server.resolvedUrls.local[0] + '?test');
  await page.waitForFunction(() => window.__licks?.ready, null, { timeout: 20000 });
  check(errors.length === 0, `boots without errors${errors.length ? ': ' + errors[0] : ''}`);
  const at = () => page.evaluate(() => { const m = window.__licks.me; return { x: m.x, y: m.y, z: m.z }; });
  const put = (x, y, z, yaw, pitch = 0) => page.evaluate(([x, y, z, yaw, pitch]) => { const L = window.__licks; Object.assign(L.me, { x, y, z }); L.me.v.x = L.me.v.z = 0; L.input.look.yaw = yaw; L.input.look.pitch = pitch; }, [x, y, z, yaw, pitch]);
  const door = id => page.evaluate(id => window.__licks.world.doors.byId(id).state, id);

  // smoke: walk
  await page.waitForTimeout(300);
  const a = await at();
  await page.keyboard.down('KeyW'); await page.waitForTimeout(1200); await page.keyboard.up('KeyW');
  const b = await at();
  const walked = Math.hypot(b.x - a.x, b.z - a.z);
  check(walked > 1.5, `W walks (${walked.toFixed(2)} m in 1.2 s)`);
  // smoke: F kicks the front door; a tap of E does nothing; a held E opens the back door
  await put(1.27, 0.4, -9.0, 0); await page.waitForTimeout(200);
  await page.keyboard.press('KeyF'); await page.waitForTimeout(300);
  check((await door('front-door')) === 'open', 'F kicks the front door open');
  await put(-6.27, 0.5, -26.0, Math.PI); await page.waitForTimeout(200);
  await page.keyboard.down('KeyE'); await page.waitForTimeout(150); await page.keyboard.up('KeyE'); await page.waitForTimeout(600);
  check((await door('back-door')) === 'shut', 'a tap of E leaves the back door shut');
  await page.keyboard.down('KeyE'); await page.waitForTimeout(800); await page.keyboard.up('KeyE');
  check((await door('back-door')) !== 'shut', 'holding E opens the back door');

  // perf
  const results = [];
  for (const [name, x, y, z, yaw, pitch] of VIEWS) {
    await put(x, y, z, yaw, pitch); await page.waitForTimeout(150);
    results.push({ name, ...(await page.evaluate(() => window.__licks.probe(20))) });
  }
  const loadMs = await page.evaluate(() => window.__licks.perf.loadMs);
  const worst = k => Math.max(...results.map(r => r[k]));
  for (const r of results) console.log(`     ${r.name.padEnd(12)} ${String(r.calls).padStart(3)} calls  ${(r.triangles / 1000).toFixed(0).padStart(4)}k tris  ${r.medianMs.toFixed(1)} ms`);
  check(worst('calls') <= BUDGET.calls, `draw calls ${worst('calls')} <= ${BUDGET.calls}`);
  check(worst('triangles') <= BUDGET.triangles, `triangles ${worst('triangles')} <= ${BUDGET.triangles}`);
  console.log(`info headless frame, worst view ${worst('medianMs').toFixed(1)} ms (software rendering at 480 lines; reported, not checked)`);
  check(loadMs <= BUDGET.loadMs, `load ${Math.round(loadMs)} ms <= ${BUDGET.loadMs}`);
  fs.mkdirSync('.verify', { recursive: true });
  fs.writeFileSync('.verify/perf.json', JSON.stringify({ when: new Date().toISOString(), loadMs, views: results }, null, 1));
} finally {
  await browser.close(); await server.close();
}
if (fails.length) { console.log(`${fails.length} browser check(s) failed`); process.exit(1); }
