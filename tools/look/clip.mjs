// A side-by-side clip of the look test's burglars (look.html?men): the same seconds drawn twice, poses every frame and poses
// stepped, then joined with ffmpeg. Frames are drawn on a fixed clock (not real time), so both halves match exactly.
//   node tools/look/clip.mjs [out.mp4] [--fps 14] [--seconds 4] [--view living] [--preset night] [--mode baked-crt] [--tall]
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createServer } from 'vite';
import { chromium } from 'playwright';

const args = process.argv.slice(2);
const opt = (name, d) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : d; };
const out = args[0] && !args[0].startsWith('--') ? args[0] : '.verify/look/clip.mp4';
const stepFps = Number(opt('--fps', 14)), seconds = Number(opt('--seconds', 4)), rate = 30;
const view = opt('--view', 'living'), preset = opt('--preset', 'night'), mode = opt('--mode', 'baked-crt');
const tall = args.includes('--tall');
const tmp = path.join(path.dirname(out), 'clip-frames');
fs.rmSync(tmp, { recursive: true, force: true }); fs.mkdirSync(tmp, { recursive: true });

const server = await createServer({ server: { port: 0 }, logLevel: 'error' });
await server.listen();
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: tall ? { width: 405, height: 720 } : { width: 960, height: 540 } });
page.on('pageerror', e => console.error('page:', e.message));
await page.goto(`${server.resolvedUrls.local[0]}look.html?still&men&preset=${preset}&mode=${mode}&view=${view}`);
await page.waitForFunction(() => window.__look && window.__look.ready(), null, { timeout: 60000 });
await page.evaluate(([m, v, p]) => window.__look.set(m, v, p), [mode, view, preset]);

for (const [name, fps] of [['smooth', 0], ['stepped', stepFps]]) {
  await page.evaluate(() => window.__look.restart(2.0));
  for (let i = 0; i < seconds * rate; i++) {
    await page.evaluate(([dt, f]) => window.__look.advance(dt, f), [1 / rate, fps]);
    await page.screenshot({ path: path.join(tmp, `${name}-${String(i).padStart(4, '0')}.jpg`), type: 'jpeg', quality: 92 });
  }
  console.log(name, 'drawn');
}
await browser.close();
await server.close();

const font = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf';
const label = t => `drawtext=fontfile=${font}:text='${t}':x=16:y=h-44:fontsize=26:fontcolor=white:box=1:boxcolor=black@0.55:boxborderw=8`;
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(rate), '-i', path.join(tmp, 'smooth-%04d.jpg'),
  '-framerate', String(rate), '-i', path.join(tmp, 'stepped-%04d.jpg'),
  '-filter_complex', `[0:v]${label('every frame')}[a];[1:v]${label(`stepped ${stepFps}/s`)}[b];[a][b]${tall ? 'hstack' : 'vstack'}=inputs=2,format=yuv420p[v]`,
  '-map', '[v]', '-c:v', 'libx264', '-crf', '20', '-movflags', '+faststart', out]);
console.log('wrote', out);
