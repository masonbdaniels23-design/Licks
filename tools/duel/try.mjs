import { createServer } from 'vite';
import { chromium } from 'playwright';
process.chdir('/home/user/licks');
const server = await createServer({ logLevel: 'silent', server: { port: 0, hmr: false } });
await server.listen();
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = []; page.on('pageerror', e => errors.push(String(e))); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
await page.goto(server.resolvedUrls.local[0] + '?duel&test');
await page.waitForFunction(() => window.__licks?.ready, null, { timeout: 30000 }).catch(async e => { console.log('ERR', errors, await page.evaluate(() => document.body.innerText.slice(0, 2000))); throw e; });
console.log('errors', errors);
const st = () => page.evaluate(() => { const L = window.__licks; return { t: L.sim.time.toFixed(1), round: L.duel.round, score: L.duel.score, me: [L.me.x.toFixed(1), L.me.y.toFixed(1), L.me.z.toFixed(1), L.me.hp], bot: [L.botP.x.toFixed(1), L.botP.y.toFixed(1), L.botP.z.toFixed(1), L.botP.hp, L.bot.mode], load: L.perf.loadMs | 0, bt: L.botTimes.length ? (L.botTimes.reduce((a,b)=>a+b,0)/L.botTimes.length).toFixed(3) + '/' + Math.max(...L.botTimes).toFixed(2) : '' }; });
for (let i = 0; i < 8; i++) { await page.waitForTimeout(2500); console.log(JSON.stringify(await st())); await page.screenshot({ path: `.verify/duel/try${i}.png` }); }
console.log('errors', errors);
await browser.close(); await server.close();
