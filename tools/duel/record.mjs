// node tools/duel/record.mjs [seconds] [level] [watch level]: a duel recorded from your seat in headless Chromium, your seat
// played by a bot too (?duel&watch): .verify/duel/duel.mp4 (H.264) and .verify/duel/strip.png (a strip of frames from it).
// Software rendering (SwiftShader) draws slower than a real GPU; the simulation keeps time, so the video is real time.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createServer } from 'vite';
import { chromium } from 'playwright';

const SECONDS = Number(process.argv[2] || 40), LEVEL = process.argv[3] || 'regular', WATCH = process.argv[4] || 'regular';
const OUT = '.verify/duel';
fs.mkdirSync(OUT, { recursive: true });
const server = await createServer({ logLevel: 'silent', server: { port: 0, hmr: false } });
await server.listen();
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const size = { width: 960, height: 540 };
const context = await browser.newContext({ viewport: size, recordVideo: { dir: OUT, size } });
const page = await context.newPage();
const errors = []; page.on('pageerror', e => errors.push(String(e)));
await page.goto(`${server.resolvedUrls.local[0]}?duel&test&level=${LEVEL}&watch=${WATCH}`);
await page.waitForFunction(() => window.__licks?.ready, null, { timeout: 30000 });
await page.keyboard.press('F3');
const t0 = Date.now();
while (Date.now() - t0 < SECONDS * 1000) {
  await page.waitForTimeout(1000);
  const s = await page.evaluate(() => { const L = window.__licks; return `t ${L.sim.time.toFixed(0)} round ${L.duel.round} ${L.duel.score.me}-${L.duel.score.bot} me ${Math.ceil(L.me.hp)} bot ${Math.ceil(L.botP.hp)} ${L.bot.mode}`; });
  process.stdout.write(`\r${s}    `);
}
console.log();
const video = page.video();
await context.close();
const webm = await video.path();
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', webm, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '28', `${OUT}/duel.mp4`]);
// a strip: a frame every few seconds, in two rows
const n = 8, step = SECONDS / n;
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', `${OUT}/duel.mp4`, '-vf', `fps=1/${step},scale=480:-1,tile=4x2`, '-frames:v', '1', `${OUT}/strip.png`]);
fs.rmSync(webm);
console.log(`${OUT}/duel.mp4, ${OUT}/strip.png${errors.length ? `  (page errors: ${errors[0]})` : ''}`);
await browser.close(); await server.close();
