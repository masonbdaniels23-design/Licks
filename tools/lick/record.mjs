// node tools/lick/record.mjs [seconds 186] [level regular] [mode 1v1|2v2]: THE LICK recorded from your seat in headless Chromium,
// your seat played by a bot too (?lick&watch): .verify/lick/lick.mp4 (H.264) and .verify/lick/strip.png (frames from it).
// The default length is a whole round (3:00, the recap after). Software rendering draws slower than a GPU; the simulation keeps
// time, so the video is real time.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createServer } from 'vite';
import { chromium } from 'playwright';

const SECONDS = Number(process.argv[2] || 186), LEVEL = process.argv[3] || 'regular', MODE = process.argv[4] || '1v1';
const OUT = '.verify/lick';
fs.mkdirSync(OUT, { recursive: true });
const server = await createServer({ logLevel: 'silent', server: { port: 0, hmr: false } });
await server.listen();
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const size = { width: 960, height: 540 };
const context = await browser.newContext({ viewport: size, recordVideo: { dir: OUT, size } });
const page = await context.newPage();
const errors = []; page.on('pageerror', e => errors.push(String(e)));
await page.goto(`${server.resolvedUrls.local[0]}?lick&test&level=${LEVEL}&watch=${LEVEL}${MODE === '2v2' ? '&mode=2v2' : ''}`);
await page.waitForFunction(() => window.__licks?.ready, null, { timeout: 30000 });
const t0 = Date.now();
while (Date.now() - t0 < SECONDS * 1000) {
  await page.waitForTimeout(1000);
  const s = await page.evaluate(() => { const W = window.__licks, L = W.lick.L; return `t ${L.t.toFixed(0)} round ${L.round} ${L.state} banked ${L.crews.map(c => c.banked).join('-')} bag ${L.bagOf('me').value} me ${Math.ceil(W.me.hp)}`; });
  process.stdout.write(`\r${s}    `);
}
console.log();
const video = page.video();
await context.close();
const webm = await video.path();
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', webm, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '30', '-preset', 'veryfast', `${OUT}/lick.mp4`]);
const n = 8, step = SECONDS / n;
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', `${OUT}/lick.mp4`, '-vf', `fps=1/${step},scale=480:-1,tile=4x2`, '-frames:v', '1', `${OUT}/strip.png`]);
fs.rmSync(webm);
console.log(`${OUT}/lick.mp4, ${OUT}/strip.png${errors.length ? `  (page errors: ${errors[0]})` : ''}`);
await browser.close(); await server.close();
