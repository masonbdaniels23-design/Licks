// The browser checks, in one headless Chromium session (a few seconds):
//   smoke: the game boots, you walk forward with W, F kicks the front door open, a tap of E doesn't open a door, a held E does
//   gun:   the arms and both guns load; the C9 drops the kitchen dummy (200 HP: six body hits), it stands back up, 2 swaps to the
//          Draco and a burst drops it again; every round reports where it ended; a settled gun points where the dot does; a
//          shot leaves a hole and brass that lands and stays; each gun raises to the sights on the right mouse button and fires
//          one round from a short left press
//   body:  the dummy is the tracksuit man (one skinned mesh), he drops into a death clip and stands back up
//   perf:  House 1 from set viewpoints, both passes (the world, then the gun): draw calls, triangles, frame time; and the load
//          time (docs/PERF_BUDGET.md); four tracksuit men in the kitchen in view: their draw calls and their poses' CPU time
//   duel:  ?duel boots with the bot (its walk map built), the bot walks, its thinking well under 1 ms a step, the bot in view
//          within the budget, a death ends the round, the score counts it and both come back at 200 HP
//   lick:  ?lick boots with its loot and bot (and on a pad: Y grabs, the prompts show its buttons, RT fires), the bot goes looting, you look at an item (its price shows), hold E and it's in
//          your bag, at your van it banks and the score shows it, the trunk refills the pistol, the world markers are up, their van in view within budget;
//          launched from the menu (by keyboard), Esc pauses the clock, a won match's post-match screen crosses a Rep level and
//          RUN IT BACK starts another
//   menus: the title focuses QUICK LICK; by keyboard and by a fake pad (D-pad, A, B, LB / RB tabs, prompts in its buttons);
//          a setting and a rebind kept over a reload (docs/LICKS_FRONTEND.md)
// Exits non-zero on a failure. Writes the numbers to .verify/perf.json.
import fs from 'node:fs';
import { createServer } from 'vite';
import { chromium } from 'playwright';

// headless frame time is printed only: software rendering's time swings with the machine and its load (docs/LESSONS.md)
export const BUDGET = { calls: 150, triangles: 300_000, loadMs: 10_000 };
// eye positions in House 1 (feet x, y, z, look yaw, pitch)
const VIEWS = [
  ['street', 1.25, 0, -3.0, 0, 0],
  ['back yard', -3.75, 0, -31, Math.PI, 0.05],
  ['living room', -1, 0.5, -15, 1.2, -0.1],
  ['kitchen', 1.5, 0.5, -19, 2.6, -0.1],
  ['garage', 9, 0.1, -12, 2.9, -0.05],
  ['gallery', 4.0, 3.5, -16.2, 1.57, -0.1],
  ['west room', -3.2, 3.5, -13.5, 2.9, -0.1],
  ['kitchen men', 2.25, 0.5, -19.0, Math.PI / 2, -0.05],   // four tracksuit men in view (added below; the dummy now behind the counter)
];
const BOT_MS = 1;    // the bot's think, a step's mean (CPU, ms)
const BODY_MS = 4;   // the seven men's poses (three dummies, four more) a frame (CPU, ms): checked, since it's JavaScript time, not rendering

const GUNS_DRACO_RELOAD = 2.2;   // src/weapons/tuning.js GUNS.draco.reload.time
const fails = [];
const check = (ok, msg) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${msg}`); if (!ok) fails.push(msg); };

const server = await createServer({ logLevel: 'silent', server: { port: 0, hmr: false } });
await server.listen();
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  if (process.env.THROTTLE) { // THROTTLE=4: a CPU four times slower, to try the checks as a slow machine runs them
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: Number(process.env.THROTTLE) });
  }
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  // the duel, on a page of its own beside the sandbox's (the checks' longest waits overlap)
  async function duelChecks() {
    // the duel: you against the bot
    const duelPage = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    const derr = [];
    duelPage.on('pageerror', e => derr.push(String(e)));
    await duelPage.goto(server.resolvedUrls.local[0] + '?duel&test&nodraw');
    await duelPage.waitForFunction(() => window.__licks?.ready, null, { timeout: 30000 });
    const dsim = () => duelPage.evaluate(() => window.__licks.sim.time);
    const dwait = async s => { const t = await dsim(); await duelPage.waitForFunction(end => window.__licks.sim.time >= end, t + s, { timeout: 60000, polling: 16 }); };
    const D = () => duelPage.evaluate(() => { const L = window.__licks; return { round: L.duel.round, score: { ...L.duel.score }, state: L.duel.state, bot: { x: L.botP.x, z: L.botP.z, hp: L.botP.hp, alive: L.botP.alive, mode: L.bot.mode }, me: { hp: L.me.hp, alive: L.me.alive }, nav: L.nav.count, load: L.perf.loadMs, death: L.botMan.pose.death?.clip, ms: L.botTimes.reduce((a, b) => a + b, 0) / Math.max(1, L.botTimes.length) }; });
    let d0 = await D();
    check(derr.length === 0 && d0.nav > 5000 && d0.round === 1, `the duel boots: the bot's walk map ${d0.nav} spots, round ${d0.round}, load ${Math.round(d0.load)} ms${derr.length ? ': ' + derr[0] : ''}`);
    await duelPage.evaluate(() => { const L = window.__licks; L.me.hp = 1e6; });   // you stand still and can't go down: the bot comes looking
    await dwait(6);
    let d1 = await D();
    check(Math.hypot(d1.bot.x - d0.bot.x, d1.bot.z - d0.bot.z) > 1.0 || d1.bot.mode === 'fight', `the bot moves (${d0.bot.x.toFixed(1)}, ${d0.bot.z.toFixed(1)} -> ${d1.bot.x.toFixed(1)}, ${d1.bot.z.toFixed(1)}: ${d1.bot.mode})`);
    check(d1.ms < BOT_MS, `the bot thinks in ${(d1.ms * 1000).toFixed(0)} us a step (mean) < ${BOT_MS} ms`);
    // the bot in view: put him 5 m in front of you in the hall and look
    const view = await duelPage.evaluate(() => {
      const L = window.__licks; Object.assign(L.botP, { x: 1.2, y: 0.5, z: -19.5 }); Object.assign(L.me, { x: 1.2, y: 0.5, z: -14.5 });
      L.input.look.yaw = 0; L.input.look.pitch = -0.05; L.paused = true; return true;
    });
    await duelPage.waitForTimeout(100);
    const dv = await duelPage.evaluate(() => { const L = window.__licks; L.paused = false; L.botMan.update(L.botP.x, L.botP.y, L.botP.z, { vx: 0, vz: 0, yaw: 0, pitch: 0, crouch: 0, gun: { current: 'draco', hip: 1, sights: 0, reload: null }, act: null, alive: true }, 0.016, L.camera); return { ...L.probe(10), seen: L.botMan.root.visible }; });
    check(view && dv.calls <= BUDGET.calls && dv.triangles <= BUDGET.triangles, `the hall with the bot in view: ${dv.calls} calls, ${(dv.triangles / 1000).toFixed(0)}k triangles (bot drawn: ${dv.seen})`);
    // a death ends the round: the score counts it, he plays a death clip, then both come back at 200 HP
    await duelPage.evaluate(() => { const L = window.__licks; L.me.hp = 200; L.botP.hp = 0; L.botP.alive = false; L.botP.lastHit = { zone: 'head', dir: { x: 0, y: 0, z: -1 } }; });
    await dwait(0.8);
    const d2 = await D();
    check(d2.state === 'over' && d2.score.me === d0.score.me + 1 && d2.death, `a death ends the round: YOU ${d2.score.me} - ${d2.score.bot} BOT (he plays ${d2.death})`);
    await dwait(2.5);
    const d3 = await D();
    check(d3.round === 2 && d3.state === 'live' && d3.bot.alive && d3.bot.hp === 200 && d3.me.hp === 200, `round ${d3.round}: both back at 200 HP`);
    await duelPage.close();   // (its software rendering no longer slows the sandbox's page)
    return { botMs: d1.ms, view: dv };
  }
  // THE LICK: you against a bot; after the duel's page, on its own (the machine's cores are busy enough with two)
  async function lickChecks() {
    const lp = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    const lerr = [];
    lp.on('pageerror', e => lerr.push(String(e)));
    // launched from the menu (src/front/): the title, PLAY, the bots to REGULAR, START, all by keyboard
    await lp.goto(server.resolvedUrls.local[0] + '?menu&test&nodraw');
    await lp.waitForSelector('.front .fbtn.focus');
    for (const k of ['ArrowDown', 'Enter', 'ArrowDown', 'ArrowRight', 'ArrowDown', 'ArrowDown', 'Enter']) { await lp.keyboard.press(k); await lp.waitForTimeout(30); }
    // THE VAN BUY: the round opens in the van (BROKE: the suggestion is the Glock); 2 buys the .357 instead, E is ready, the bot
    // has bought and is ready too, so the doors close at once and you carry the .357
    await lp.waitForFunction(() => window.__licks?.ready && window.__licks.lick?.L.state === 'buy', null, { timeout: 30000 });
    await lp.waitForFunction(() => !document.querySelector('.buypanel').hidden && window.__licks.lick.L.players.get('bot')?.ready, null, { timeout: 5000 });
    await lp.keyboard.press('Digit2'); await lp.waitForTimeout(30); await lp.keyboard.press('KeyE');
    await lp.waitForFunction(() => window.__licks.lick?.L.state === 'live', null, { timeout: 5000 });
    // (the panel hides on the page's next frame: wait for it, don't read it once)
    const panelHid = await lp.waitForFunction(() => document.querySelector('.buypanel').hidden, null, { timeout: 5000 }).then(() => true, () => false);
    const bought = await lp.evaluate(() => ({ guns: Object.keys(window.__licks.me.gun.guns || {}), cur: window.__licks.me.gun.current }));
    bought.panel = panelHid;
    check(bought.cur === 'revolver' && bought.panel, `the van buy: 2 then E, the doors close and you carry the .357 (${bought.cur}; ${bought.guns.join(', ')})`);
    const launched = await lp.evaluate(() => ({ url: location.search, from: window.__licks.fromMenu, level: window.__licks.level(), menu: window.__licks.front.open }));
    check(launched.from && launched.url.startsWith('?lick') && launched.level === 'regular' && !launched.menu, `a match launched from the menu: ${launched.url}, ${launched.level} bots`);
    const lsim = () => lp.evaluate(() => window.__licks.sim.time);
    const lwait = async s => { const t = await lsim(); await lp.waitForFunction(end => window.__licks.sim.time >= end, t + s, { timeout: 60000, polling: 16 }); };
    const G = () => lp.evaluate(() => { const W = window.__licks, L = W.lick.L, b = W.sim.player('bot'); return { round: L.round, state: L.state, loot: L.loot.length, lootValue: L.loot.reduce((v, l) => v + l.value, 0), banked: L.crews.map(c => c.banked), bag: L.bagOf('me').value, bot: { x: b.x, z: b.z }, me: { x: W.me.x, z: W.me.z }, load: W.perf.loadMs, marks: [...document.querySelectorAll('.hud.lick .mark')].filter(m => !m.hidden).length, you: document.querySelector('.hud.lick .top .you').textContent }; });
    const g0 = await G();
    check(lerr.length === 0 && g0.round === 1 && g0.lootValue >= 2800, `THE LICK boots: round ${g0.round}, ${g0.loot} items of loot worth $${g0.lootValue}, load ${Math.round(g0.load)} ms${lerr.length ? ': ' + lerr[0] : ''}`);
    await lp.evaluate(() => { window.__licks.me.hp = 1e6; });
    await lwait(4);
    const g1 = await G();
    check(Math.hypot(g1.bot.x - g0.bot.x, g1.bot.z - g0.bot.z) > 2, `the bot goes looting (${g0.bot.x.toFixed(1)}, ${g0.bot.z.toFixed(1)} -> ${g1.bot.x.toFixed(1)}, ${g1.bot.z.toFixed(1)})`);
    // grab: beside an item, looking at it, E held; its price shows while you look
    const nearItem = () => lp.evaluate(() => {
      const W = window.__licks, L = W.lick.L, nav = W.nav;
      // (the bot held still meanwhile: it can't take the item first; a spot of the walk map 0.8 m off it with a clear look)
      const bot = W.lick.bots[0]; bot.think = () => {}; W.sim.command('bot', { f: 0, s: 0, yaw: 0, pitch: 0 });
      // (the ground floor's, on the floor or a furniture top: the floor under it is its grab spot's)
      for (const it of L.loot) {
        const fy = it.foot ? it.foot.y : it.y;
        if (it.first || Math.abs(fy) > 1) continue;
        for (let k = 0; k < 8; k++) {
          const a = k * Math.PI / 4, x = it.x + Math.cos(a) * 0.8, z = it.z + Math.sin(a) * 0.8, s = nav.nearest(x, fy, z, 0.15);
          if (s < 0) continue;
          const eye = { x: nav.X[s], y: nav.Y[s] + 1.6, z: nav.Z[s] }, dx = it.x - eye.x, dy = it.y + 0.15 - eye.y, dz = it.z - eye.z, d = Math.hypot(dx, dy, dz);
          if (W.world.castRound(eye, { x: dx / d, y: dy / d, z: dz / d }, d - 0.05).some(h => h.material !== 'SEE-THROUGH' && h.material !== 'GLASS')) continue;
          Object.assign(W.me, { x: nav.X[s], y: nav.Y[s], z: nav.Z[s] }); W.me.v.x = W.me.v.z = 0;
          W.input.look.yaw = Math.atan2(-dx, -dz); W.input.look.pitch = Math.atan2(dy, Math.hypot(dx, dz));
          return { name: it.name, value: it.value };
        }
      }
      return null;
    });
    const item = await nearItem();
    await lwait(0.2);
    const label = await lp.evaluate(() => { const e = document.querySelector('.hud.lick .lookat'); return e.hidden ? null : e.textContent; });
    await lp.keyboard.down('KeyE'); await lwait(1.0); await lp.keyboard.up('KeyE');
    const g2 = await G();
    check(item && label && label.includes(item.name) && g2.bag >= item.value, `look at ${item?.name} ($${item?.value}): "${label}"; held E, the bag holds $${g2.bag}`);
    await lp.evaluate(() => { delete window.__licks.lick.bots[0].think; });
    // bank: at your van, 0.5 s
    await lp.evaluate(() => { const W = window.__licks, L = W.lick.L, v = L.vans[L.crews[0].van]; Object.assign(W.me, { x: v.x, y: 0.05, z: v.z + v.house * (v.hz + 1) }); W.me.v.x = W.me.v.z = 0; W.input.look.yaw = v.house > 0 ? 0 : Math.PI; W.input.look.pitch = 0; });
    await lwait(1.0);
    const g3 = await G();
    check(g3.banked[0] >= g2.bag && g3.bag === 0 && g3.you.includes(String(g2.bag)), `banked at your van: ${g3.you}`);
    check(g3.marks >= 2, `the world markers: ${g3.marks} on screen (both vans at least)`);
    // Walk up to the street van's rear doors with an empty bag and a partially loaded .357.
    await lp.evaluate(() => {
      const W = window.__licks, v = W.lick.L.vanOf(0);
      Object.assign(W.me, { x: v.x - v.hx - 0.43, y: 0.05, z: v.z - 2.4 });
      W.me.v.x = W.me.v.z = 0; W.input.look.yaw = Math.PI;
      Object.assign(W.me.gun.guns.revolver, { mag: 5, spare: 2 });
    });
    const ammo = () => lp.evaluate(() => {
      const pickup = document.querySelector('.hud .pickup');
      return { count: document.querySelector('.hud .ammo .count').textContent, pickup: pickup.hidden ? '' : pickup.textContent };
    });
    await lwait(0.1);
    const before = await ammo();
    await lp.keyboard.down('KeyW'); await lwait(0.7); await lp.keyboard.up('KeyW');
    const after = await ammo();
    check(before.count === '5 / 2' && after.count === '5 / 18' && after.pickup === '+16 .357 REVOLVER',
      `trunk refill: ${before.count} to ${after.count}, "${after.pickup}"`);
    await lp.keyboard.press('KeyR'); await lwait(2.8);
    const reloaded = await ammo();
    check(reloaded.count === '6 / 17', `reloading at the trunk still spends reserves: ${reloaded.count}`);
    // THE PAD (a fake one: the Gamepad API's standard mapping): Y held grabs, the prompts turn to the pad's buttons (Xbox letters,
    // PlayStation shapes for a Sony pad), RT fires
    await lp.evaluate(() => {
      const mk = () => ({ pressed: false, value: 0 });
      window.__pad = { id: 'Xbox Wireless Controller (STANDARD GAMEPAD Vendor: 045e Product: 0b13)', connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, mk) };
      window.__realPads = navigator.getGamepads.bind(navigator);
      navigator.getGamepads = () => [window.__pad];
    });
    const padBtn = (i, on) => lp.evaluate(([i, on]) => { window.__pad.buttons[i] = { pressed: on, value: on ? 1 : 0 }; }, [i, on]);
    const padItem = await nearItem();
    await padBtn(3, true); await lwait(0.1);
    const padLabel = await lp.evaluate(() => document.querySelector('.hud.lick .lookat').textContent);
    await lwait(1.0); await padBtn(3, false); await lwait(0.1);
    const g4 = await G();
    const xboxThrow = await lp.evaluate(() => document.querySelector('.hud.lick .bstate').textContent);
    check(padItem && padLabel.includes('HOLD Y') && g4.bag >= padItem.value && xboxThrow.includes('RB'), `the pad: "${padLabel}", Y held grabbed it ($${g4.bag} in the bag); "${xboxThrow}"`);
    await lp.evaluate(() => { delete window.__licks.lick.bots[0].think; window.__pad.id = 'DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)'; });
    await padBtn(6, true); await lwait(0.1); await padBtn(6, false);
    const psThrow = await lp.evaluate(() => document.querySelector('.hud.lick .bstate').textContent);
    const shots0 = await lp.evaluate(() => window.__licks.stats.shots);
    await padBtn(7, true); await lwait(0.15); await padBtn(7, false); await lwait(0.3);
    const shots1 = await lp.evaluate(() => window.__licks.stats.shots);
    check(psThrow.includes('R1') && shots1 > shots0, `a Sony pad: "${psThrow}"; RT (R2) fired ${shots1 - shots0}`);
    // ...and plays: the left stick walks a bag into the van (it banks), the right stick turns the look, Menu pauses (the D-pad
    // moves in it, B leaves it), and the pad rumbles on its shots
    const padAxes = (lx, ly, rx, ry) => lp.evaluate(a => { window.__pad.axes = a; }, [lx, ly, rx, ry]);
    const walk = await lp.evaluate(() => {
      const W = window.__licks, L = W.lick.L, v = L.vans[L.crews[0].van];
      Object.assign(W.me, { x: v.x, y: 0.05, z: v.z + v.house * (v.hz + 4.5) }); W.me.v.x = W.me.v.z = 0;
      W.input.look.yaw = v.house > 0 ? 0 : Math.PI; W.input.look.pitch = 0;   // (facing the van)
      return { bag: L.bagOf('me').value, banked: L.crews[0].banked, x: W.me.x, z: W.me.z };
    });
    await padAxes(0, -1, 0, 0); await lwait(2.0); await padAxes(0, 0, 0, 0); await lwait(0.8);
    const walked = await lp.evaluate(() => { const W = window.__licks, L = W.lick.L; return { banked: L.crews[0].banked, x: W.me.x, z: W.me.z, yaw: W.input.look.yaw }; });
    await padAxes(0, 0, 1, 0); await lwait(0.4); await padAxes(0, 0, 0, 0);
    const turned = await lp.evaluate(() => window.__licks.input.look.yaw);
    check(walk.bag > 0 && walked.banked >= walk.banked + walk.bag && turned < walked.yaw - 0.3,
      `the pad plays: the left stick walked ${Math.hypot(walked.x - walk.x, walked.z - walk.z).toFixed(1)} m to the van and banked $${walk.bag}; the right stick turned ${((walked.yaw - turned) * 180 / Math.PI).toFixed(0)} deg`);
    await padBtn(9, true); await lp.waitForTimeout(150); await padBtn(9, false); await lp.waitForTimeout(150);   // (paused: wall time from here)
    const paused = await lp.evaluate(() => ({ open: window.__licks.menuPaused && window.__licks.front.current?.name, t: window.__licks.sim.time, focus: document.querySelector('.front .focus')?.textContent.trim() }));
    await padBtn(13, true); await lp.waitForTimeout(150); await padBtn(13, false);
    await lp.waitForTimeout(250);
    const sel = await lp.evaluate(() => document.querySelector('.front .focus')?.textContent.trim() || '');
    const still = await lp.evaluate(() => window.__licks.sim.time);
    await padBtn(1, true); await lp.waitForTimeout(150); await padBtn(1, false); await lp.waitForTimeout(250);
    const resumed = await lp.evaluate(() => window.__licks.menuPaused);
    const rumbled = await lp.evaluate(() => window.__licks.rumbleLog.slice());
    check(paused.open === 'pause' && still === paused.t && sel && sel !== paused.focus && !resumed && rumbled.length > 0,
      `the pad's pause: Menu paused it (the match waits), the D-pad moved from "${paused.focus}" to "${sel}", B left it; it rumbled for ${[...new Set(rumbled)].join(', ')}`);
    await lp.evaluate(() => { navigator.getGamepads = window.__realPads; });
    // a shot into the bot (held still, 4 m up the hall): his man takes the hit, nothing breaks
    await lp.evaluate(() => {
      const W = window.__licks, b = W.sim.player('bot'), bot = W.lick.bots[0];
      bot.think = () => {}; W.sim.command('bot', { f: 0, s: 0, yaw: 0, pitch: 0 });
      Object.assign(W.me, { x: 1.2, y: 0.5, z: -14.5 }); Object.assign(b, { x: 1.2, y: 0.5, z: -18.5, yaw: 0 }); W.me.v.x = W.me.v.z = b.v.x = b.v.z = 0;
      b.shield = 0; W.lick.L.players.get('bot').shield = 0; W.input.look.yaw = 0; W.input.look.pitch = -0.02;
    });
    await lwait(0.6);
    for (let k = 0; k < 3; k++) { await lp.mouse.down(); await lwait(0.05); await lp.mouse.up(); await lwait(0.35); }
    const shot = await lp.evaluate(() => { const W = window.__licks; delete W.lick.bots[0].think; return { shots: W.stats.shots, hits: W.stats.hits, hp: W.sim.player('bot').hp }; });
    check(lerr.length === 0 && shot.shots > 0 && shot.hits > 0, `shots at the bot: ${shot.shots} fired, ${shot.hits} hit (his HP ${Math.ceil(shot.hp)})${lerr.length ? ': ' + lerr[0] : ''}`);
    // in view: their van, its wheelman and ring, the loot and the bot
    const lv = await lp.evaluate(() => { const W = window.__licks, L = W.lick.L, v = L.vans[L.crews[1].van]; Object.assign(W.me, { x: v.x, y: 0.05, z: v.z + v.house * 12 }); W.input.look.yaw = v.house > 0 ? 0 : Math.PI; W.input.look.pitch = -0.05; return true; });
    await lwait(0.3);
    const lprobe = await lp.evaluate(() => window.__licks.probe(8));
    check(lv && lprobe.calls <= BUDGET.calls && lprobe.triangles <= BUDGET.triangles, `their van and wheelman in view: ${lprobe.calls} calls, ${(lprobe.triangles / 1000).toFixed(0)}k triangles`);
    // the sandbox's two busiest views, with THE LICK's vans, rings, loot and men added
    for (const [name, x, y, z, yaw, pitch] of VIEWS.slice(0, 2)) {
      await lp.evaluate(([x, y, z, yaw, pitch]) => { const W = window.__licks; Object.assign(W.me, { x, y, z }); W.me.v.x = W.me.v.z = 0; W.input.look.yaw = yaw; W.input.look.pitch = pitch; }, [x, y, z, yaw, pitch]);
      await lwait(0.2);
      const r = await lp.evaluate(() => window.__licks.probe(4));
      check(r.calls <= BUDGET.calls && r.triangles <= BUDGET.triangles, `THE LICK, the ${name}: ${r.calls} calls, ${(r.triangles / 1000).toFixed(0)}k triangles`);
    }
    // the pause (Esc) stops the clock; Enter resumes
    await lp.keyboard.press('Escape'); await lp.waitForTimeout(300);
    const ps = await lp.evaluate(() => ({ paused: window.__licks.menuPaused, screen: window.__licks.front.current?.name, t: window.__licks.sim.time }));
    await lp.waitForTimeout(300);
    const pt = await lsim();
    await lp.keyboard.press('Enter'); await lwait(0.1);
    check(ps.paused && ps.screen === 'pause' && pt === ps.t && !(await lp.evaluate(() => window.__licks.menuPaused)), `Esc pauses (the clock held at ${ps.t.toFixed(2)} s), Enter resumes`);
    // the match's end: your crew wins it, the post-match screen counts the Street Cred and the Rep bar crosses a level
    await lp.evaluate(() => { localStorage.setItem('licks.profile', JSON.stringify({ v: 1, cred: 3900, banked: 0, matches: 1, wins: 0, streak: 0, bestStreak: 0, history: [] })); const L = window.__licks.lick.L; L.score = [2, 0]; L.crews[0].banked = 5000; L.crews[1].banked = 0; L.t = 179.95; for (const id of ['me', 'bot']) L.bagOf(id).value = 0; });
    await lp.waitForFunction(() => window.__licks.postShown, null, { timeout: 15000, polling: 50 });
    await lp.waitForTimeout(1600);
    const post = await lp.evaluate(() => ({ p: JSON.parse(localStorage.getItem('licks.profile')), rep: document.querySelector('.front .post .flv')?.textContent, un: document.querySelectorAll('.front .fun').length, head: document.querySelector('.front h1')?.textContent }));
    check(post.p.cred > 3900 && post.p.wins === 1 && post.p.streak === 1 && post.rep === '2' && post.un >= 1, `after the match: "${post.head}", cred $${post.p.cred} (from $3,900), REP ${post.rep}, ${post.un} unlocked, streak ${post.p.streak}`);
    await lp.keyboard.press('Enter'); await lwait(0.2);   // RUN IT BACK
    const again = await lp.evaluate(() => ({ post: window.__licks.postShown, round: window.__licks.lick.L.round, score: window.__licks.lick.L.score.join('-') }));
    check(!again.post && again.round === 1 && again.score === '0-0', `RUN IT BACK: a new match (round ${again.round}, ${again.score})`);
    check(lerr.length === 0, `THE LICK runs without errors${lerr.length ? ': ' + lerr[0] : ''}`);
    await lp.close();
    return { view: lprobe, load: g0.load };
  }
  // a graybox map from a plan (docs/LICKS_MAPS.md): THE LICK on the sample boots, draws its room labels, stays in the budget
  async function mapChecks() {
    const mp = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    const merr = [];
    mp.on('pageerror', e => merr.push(String(e)));
    await mp.goto(server.resolvedUrls.local[0] + '?map=sample&lick&test&nodraw');
    await mp.waitForFunction(() => window.__licks?.ready && ['buy', 'live'].includes(window.__licks.lick.L.state), null, { timeout: 30000 });
    const m = await mp.evaluate(() => { const W = window.__licks; W.paused = true; return { name: W.world.map.name, rooms: W.world.map.rooms.length, labels: !!W.scene.getObjectByName('room-labels'), loot: W.lick.L.loot.length, load: W.perf.loadMs, probe: W.probe(5) }; });
    check(merr.length === 0 && m.name === 'sample' && m.labels && m.loot >= 6, `the sample map (a plan's graybox) boots in THE LICK: ${m.rooms} rooms, ${m.loot} items, labels drawn, load ${Math.round(m.load)} ms${merr.length ? ': ' + merr[0] : ''}`);
    check(m.probe.calls <= BUDGET.calls && m.probe.triangles <= BUDGET.triangles, `the sample map: ${m.probe.calls} calls, ${(m.probe.triangles / 1000).toFixed(0)}k triangles`);
    await mp.close();
    return { load: m.load, calls: m.probe.calls, triangles: m.probe.triangles };
  }
  // THE MENUS (src/front/), on a page of their own after THE LICK's (no WebGL until a match): by keyboard and by a fake pad; settings and a rebind
  // kept over a reload
  async function frontChecks() {
    const fp = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    const ferr = [];
    fp.on('pageerror', e => ferr.push(String(e)));
    await fp.addInitScript(() => {   // a fake pad, standard mapping (an Xbox one)
      const mk = () => ({ pressed: false, value: 0 });
      window.__pad = { id: 'Xbox Wireless Controller (STANDARD GAMEPAD Vendor: 045e Product: 0b13)', connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, mk) };
      navigator.getGamepads = () => [window.__pad];
    });
    await fp.goto(server.resolvedUrls.local[0]);
    await fp.waitForSelector('.front .fbtn.focus');
    const F = () => fp.evaluate(() => ({ screen: window.__licks.front.current?.name, focus: document.querySelector('.front .focus')?.textContent.trim().slice(0, 24), prompts: document.querySelector('.front .fprompts').textContent }));
    const key = async (...ks) => { for (const k of ks) { await fp.keyboard.press(k); await fp.waitForTimeout(25); } };
    // a press held for two of the page's frames, then released for two (the menus read the pad once a frame: src/front/nav.js),
    // so a slow, loaded machine never misses one (was 70 ms each way: 1 run in 3 missed a press)
    const frames = () => fp.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
    const pad = async (...bs) => { for (const b of bs) { await fp.evaluate(b => { window.__pad.buttons[b] = { pressed: true, value: 1 }; }, b); await frames(); await fp.evaluate(b => { window.__pad.buttons[b] = { pressed: false, value: 0 }; }, b); await frames(); } };
    const f0 = await F();
    check(f0.screen === 'main' && f0.focus.includes('QUICK LICK'), `the title: QUICK LICK focused (one press into a match)`);
    // keyboard: PLAY, the mode to 2V2, back (the choice kept)
    await key('ArrowDown', 'Enter', 'ArrowRight', 'Escape');
    const f1 = await F(), play = await fp.evaluate(() => JSON.parse(localStorage.getItem('licks.play')));
    check(f1.screen === 'main' && f1.focus.startsWith('PLAY') && play?.mode === '2v2', `keyboard: PLAY, 2V2 picked and kept (${JSON.stringify(play)}), back to the menu on PLAY`);
    // the pad: D-pad down to SETTINGS, A; RB to the KEYBOARD tab and back with LB; the prompts in its buttons; B back
    await pad(13, 13, 0);
    const f2 = await F();
    await pad(5, 5, 4, 4);   // RB RB: KEYBOARD; LB LB: back to GAME
    const tab = await fp.evaluate(() => document.querySelector('.front .ftab.on')?.textContent);
    await pad(13, 15, 15);   // down to MOUSE SENSITIVITY, right twice
    const sens = await fp.evaluate(() => window.__licks.settings.get().mouseSens);
    await pad(1);
    const f3 = await F();
    check(f2.screen === 'settings' && tab === 'GAME' && sens > 1 && f3.screen === 'main' && f2.prompts.includes('A SELECT') && f2.prompts.includes('B BACK'), `a pad: settings (${f2.prompts.replace(/\s+/g, ' ')}), RB / LB tabs (${tab}), D-pad right: mouse sensitivity ${sens.toFixed(2)}, B back to ${f3.screen}`);
    // a rebind by keyboard: SETTINGS, KEYBOARD, MOVE FORWARD = I
    await key('Enter', 'KeyE', 'KeyE', 'ArrowDown', 'Enter', 'KeyI');
    const bound = await fp.evaluate(() => document.querySelector('.front .fkey[data-action="forward"] .fval')?.textContent);
    // kept over a reload: the sensitivity, the rebind, the mode
    await fp.reload(); await fp.waitForSelector('.front .fbtn.focus');
    const kept = await fp.evaluate(() => { const s = window.__licks.settings.get(); return { sens: s.mouseSens, fwd: s.keys.forward?.[0], play: document.querySelector('.front .quick small')?.textContent }; });
    check(bound === 'I' && kept.fwd === 'KeyI' && Math.abs(kept.sens - sens) < 1e-6 && kept.play.startsWith('2V2'), `settings kept over a reload: forward rebound to ${kept.fwd}, sensitivity ${kept.sens.toFixed(2)}, quick start ${kept.play}`);
    check(ferr.length === 0, `the menus run without errors${ferr.length ? ': ' + ferr[0] : ''}`);
    await fp.close();
  }
  // perf, on a page of its own after the menus (the duel's lane is idle by then; the sandbox's is the long one): eight views'
  // draw calls and triangles, the load time, seven tracksuit men's poses
  async function perfChecks() {
    const pp = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    await pp.goto(server.resolvedUrls.local[0] + '?test&nodraw');   // (probe() draws its views itself)
    await pp.waitForFunction(() => window.__licks?.ready, null, { timeout: 20000 });
    const putP = (x, y, z, yaw, pitch = 0) => pp.evaluate(([x, y, z, yaw, pitch]) => { const L = window.__licks; Object.assign(L.me, { x, y, z }); L.me.v.x = L.me.v.z = 0; L.input.look.yaw = yaw; L.input.look.pitch = pitch; }, [x, y, z, yaw, pitch]);
    const waitP = async seconds => { const t = await pp.evaluate(() => window.__licks.sim.time); await pp.waitForFunction(end => window.__licks.sim.time >= end, t + seconds, { timeout: 30000, polling: 16 }); };
    await pp.evaluate(() => { const L = window.__licks; L.addMan(-1.0, -19.1, -Math.PI / 2); L.addMan(-1.6, -18.2, -1.3); L.addMan(-0.4, -20.3, -1.9, 'blue'); L.addMan(-2.2, -19.6, -1.6); });
    const results = [];
    for (const [name, x, y, z, yaw, pitch] of VIEWS) {
      await putP(x, y, z, yaw, pitch); await waitP(0.1);
      results.push({ name, ...(await pp.evaluate(() => window.__licks.probe(3))) });   // (draw calls and triangles exact; the time a median of 3: reported, not checked, and each software frame costs the run 50-80 ms)
    }
    const loadMs = await pp.evaluate(() => window.__licks.perf.loadMs);
    const worst = k => Math.max(...results.map(r => r[k]));
    for (const r of results) console.log(`     ${r.name.padEnd(12)} ${String(r.calls).padStart(3)} calls  ${(r.triangles / 1000).toFixed(0).padStart(4)}k tris  ${r.medianMs.toFixed(1)} ms`);
    check(worst('calls') <= BUDGET.calls, `draw calls ${worst('calls')} <= ${BUDGET.calls}`);
    check(worst('triangles') <= BUDGET.triangles, `triangles ${worst('triangles')} <= ${BUDGET.triangles}`);
    console.log(`info headless frame, worst view ${worst('medianMs').toFixed(1)} ms (software rendering at 480 lines; reported, not checked)`);
    check(loadMs <= BUDGET.loadMs, `load ${Math.round(loadMs)} ms <= ${BUDGET.loadMs}`);
    await putP(2.25, 0.5, -19.0, Math.PI / 2, -0.05); await waitP(0.5);
    const bodyMs = await pp.evaluate(() => window.__licks.perf.bodyMs);
    check(bodyMs <= BODY_MS, `seven tracksuit men's poses ${bodyMs.toFixed(2)} ms a frame <= ${BODY_MS} (headless CPU)`);
    await pp.close();
    return { results, loadMs, bodyMs };
  }
  const T0 = Date.now(), lap = n => process.env.LAPS && console.log(`lap ${n} ${((Date.now() - T0) / 1000).toFixed(1)} s`);
  // (the duel and THE LICK side by side, beside the sandbox; the sample map and the menus after the duel: no WebGL in the menus, 3 s)
  // (the sample map and the menus follow the duel, the shorter lane, so THE LICK's van buy doesn't stretch the run)
  const duelRun = Promise.all([duelChecks().then(async d => { lap('duel'); const sample = await mapChecks(); lap('sample map'); await frontChecks(); lap('menus'); const perf = await perfChecks(); lap('perf'); return [d, sample, perf]; }), lickChecks().then(l => { lap('lick'); return l; })]).then(([[duel, sample, perf], lick]) => ({ duel, lick, sample, perf }));
  await page.goto(server.resolvedUrls.local[0] + '?test&nodraw');   // (?nodraw: the frames aren't drawn, the checks that count draw calls render their own)
  await page.waitForFunction(() => window.__licks?.ready, null, { timeout: 20000 });
  check(errors.length === 0, `boots without errors${errors.length ? ': ' + errors[0] : ''}`);
  const at = () => page.evaluate(() => { const m = window.__licks.me; return { x: m.x, y: m.y, z: m.z }; });
  const put = (x, y, z, yaw, pitch = 0) => page.evaluate(([x, y, z, yaw, pitch]) => { const L = window.__licks; Object.assign(L.me, { x, y, z }); L.me.v.x = L.me.v.z = 0; L.input.look.yaw = yaw; L.input.look.pitch = pitch; }, [x, y, z, yaw, pitch]);
  // waits measured in simulation time, so a slow machine (fewer frames) waits longer in wall-clock terms, never less in game terms
  const simTime = () => page.evaluate(() => window.__licks.sim.time);
  const waitSim = async seconds => { const t = await simTime(); await page.waitForFunction(end => window.__licks.sim.time >= end, t + seconds, { timeout: 30000, polling: 16 }); };
  const door = id => page.evaluate(id => window.__licks.world.doors.byId(id).state, id);

  // smoke: walk
  await put(8, 0, -1.5, Math.PI / 2);   // along the front sidewalk, open for 10 m
  await waitSim(0.3);
  const a = await at(), ta = await simTime();
  await page.keyboard.down('KeyW'); await waitSim(1.2);
  const speed = await page.evaluate(() => window.__licks.me.speed);   // the simulation's own pace, held W, after 1.2 s of game time
  await page.keyboard.up('KeyW');
  const b = await at(), tb = await simTime();
  const walked = Math.hypot(b.x - a.x, b.z - a.z);
  check(speed > 2.0 && walked > 1.5, `W walks (${speed.toFixed(2)} m/s at full pace, ${walked.toFixed(2)} m in ${(tb - ta).toFixed(2)} s of game time)`);
  // smoke: F kicks the front door; a tap of E does nothing; a held E opens the back door
  await put(1.27, 0.4, -9.0, 0); await waitSim(0.2);
  await page.evaluate(() => {   // note when the kick is asked for and when the door really goes
    const L = window.__licks, D = L.world.doors, kick = D.kick.bind(D);
    L.kickLog = []; D.kick = (d, by, after = 0) => { L.kickLog.push({ after, t: L.sim.time }); return kick(d, by, after); };
  });
  await page.keyboard.press('KeyF');
  // (the kick asked for and landed: waited for, not a fixed wait; under load the page's steps come late)
  await page.waitForFunction(() => window.__licks.kickLog.length >= 2, null, { timeout: 10000, polling: 16 }).catch(() => {});
  await waitSim(0.3);   // (the leaf's swing)
  const log = await page.evaluate(() => window.__licks.kickLog), lag = log.length === 2 ? log[1].t - log[0].t : NaN;
  check((await door('front-door')) === 'open' && Math.abs(lag - log[0]?.after) < 0.03,
    `F kicks the front door open when the foot lands (${lag.toFixed(2)} s after the press; the clip's contact ${log[0]?.after})`);
  await put(-6.27, 0.5, -26.0, Math.PI); await waitSim(0.2);
  // a tap of E, through the simulation itself (the page's loop frozen): use held for exactly 9 steps (0.15 s), then let go for 36.
  // The keyboard can't time a tap: under load the page runs several 8-step frames before it sees the key go up (12-18: it flaked
  // 2 runs in 10). The held E below goes through the real keyboard: slowness only makes a hold longer.
  await page.evaluate(() => {
    const L = window.__licks, me = L.me, cmd = { f: 0, s: 0, yaw: me.yaw, pitch: me.pitch, sprint: false, crouch: false, use: true, kick: false, fire: false, ads: false, reload: false, slot: 0 };
    L.paused = true;
    for (let i = 0; i < 45; i++) { L.sim.command('me', { ...cmd, use: i < 9 }); L.sim.step(1 / 60); }
    L.paused = false;
  });
  check((await door('back-door')) === 'shut', 'a tap of E leaves the back door shut');
  await page.keyboard.down('KeyE'); await waitSim(0.8); await page.keyboard.up('KeyE');
  check((await door('back-door')) !== 'shut', 'holding E opens the back door');

  // the gun
  const L = () => page.evaluate(() => { const L = window.__licks, d = L.dummy, G = L.me.gun; return { hp: d.hp, alive: d.alive, gun: G.current, state: G.state, mag: G.guns[G.current].mag, shots: L.stats.shots, hits: L.stats.hits, end: L.stats.lastShot?.end ?? null, fx: L.fx.counts(), arms: !!L.vm.arms.meshes.R, gunOn: L.vm.guns[G.current].root.visible }; });
  // stand 3 m in front of the kitchen dummy (he's behind the counter, facing the hall) and aim at his chest (`y` m over his feet)
  const aimDummy = async (y = 1.2) => {   // the chest (his forearms in front of it count as the body)
    await page.evaluate(([y]) => {
      const L = window.__licks, d = L.dummy, me = L.me;
      Object.assign(me, { x: d.x - 3 * Math.sin(d.yaw) - 0.1, y: d.y, z: d.z - 3 * Math.cos(d.yaw) }); me.v.x = me.v.z = 0;
      const dx = d.x - me.x, dz = d.z - me.z, dy = d.y + y - (me.y + 1.62);
      L.input.look.yaw = Math.atan2(-dx, -dz); L.input.look.pitch = Math.atan2(dy, Math.hypot(dx, dz));
    }, [y]);
  };
  const click = async () => { await page.evaluate(() => window.__licks.input.buttons.add(0)); await waitSim(0.05); await page.evaluate(() => window.__licks.input.buttons.delete(0)); };
  await aimDummy(); await waitSim(0.8);
  let g = await L();
  check(g.arms && g.gunOn && g.gun === 'c9' && g.state === 'HIP', `the arms and the C9 are up (${g.gun} ${g.state})`);
  const settled = await page.evaluate(() => {
    const L = window.__licks, me = L.me, G = me.gun, cam = L.camera, gun = L.vm.guns[G.current];
    const q = gun.root.getWorldQuaternion(cam.quaternion.clone()).premultiply(cam.quaternion);
    const f = cam.position.clone().set(0, 0, -1).applyQuaternion(q);
    const a = cam.position.clone().set(-Math.sin(me.yaw + G.aim.yaw) * Math.cos(me.pitch + G.aim.pitch), Math.sin(me.pitch + G.aim.pitch), -Math.cos(me.yaw + G.aim.yaw) * Math.cos(me.pitch + G.aim.pitch));
    return Math.acos(Math.min(1, f.dot(a))) * 180 / Math.PI;
  });
  check(settled < 0.5, `the settled gun points where the dot does (${settled.toFixed(2)} deg off)`);
  const hp0 = g.hp;
  let taps = 0;   // from the hip: a round can miss inside the spread, so tap until he drops (two magazines at most: a reload after the first eight)
  for (; taps < 16; taps++) { if (taps === 8) { await page.keyboard.press('KeyR'); await waitSim(2.2); } await click(); await waitSim(0.35); if (!(await L()).alive) { taps++; break; } }
  g = await L();
  check(!g.alive && g.hits >= 6 && hp0 === 200, `six C9 body hits drop the dummy (${taps} taps, hits ${g.hits}, hp ${g.hp})`);
  check(g.end && [g.end.x, g.end.y, g.end.z].every(Number.isFinite), 'the round reports where it ended');
  check(g.fx.holes > 0 && g.fx.brass === taps, `holes ${g.fx.holes}, brass ${g.fx.brass} out`);
  await waitSim(3.2);
  g = await L();
  check(g.alive && g.hp === 200, 'the dummy stands back up');
  check(g.fx.brassResting === taps, `the brass lies on the floor (${g.fx.brassResting} of ${taps})`);
  await page.keyboard.press('Digit2'); await waitSim(1.2);
  g = await L();
  check(g.gun === 'draco' && g.state === 'HIP', `2 swaps to the Draco (${g.gun} ${g.state})`);
  // down the sights (from the hip a held burst climbs off him: the 2x hip kick), held until he drops
  await aimDummy(1.1); await page.evaluate(() => window.__licks.input.buttons.add(2)); await waitSim(0.9);
  // controlled bursts (at 200 HP a full held magazine climbs off him before the sixth hit): 0.3 s on, 0.35 s off
  for (let k = 0; k < 12 && (await L()).alive && (await L()).mag > 0; k++) {
    await page.evaluate(() => window.__licks.input.buttons.add(0)); await waitSim(0.3);
    await page.evaluate(() => window.__licks.input.buttons.delete(0)); await waitSim(0.35);
  }
  await page.evaluate(() => { window.__licks.input.buttons.delete(0); window.__licks.input.buttons.delete(2); });
  g = await L();
  check(!g.alive && g.mag < 30, `Draco bursts down the sights drop it (${30 - g.mag} rounds, hp ${g.hp})`);
  await page.keyboard.press('KeyR'); await waitSim(GUNS_DRACO_RELOAD + 0.2);
  g = await L();
  check(g.mag === 30, `R reloads the Draco (${g.mag})`);
// each gun from the real mouse: the right button raises it to the sights, a short left press fires one round into the dummy
  for (const [key, id] of [['Digit1', 'c9'], ['Digit2', 'draco']]) {
    await page.keyboard.press(key); await waitSim(1.0);
    await page.evaluate(() => { const d = window.__licks.dummy; d.hp = 200; d.alive = true; d.down = 0; });
    await aimDummy(); await waitSim(0.2);
    await page.mouse.move(640, 360);
    await page.mouse.down({ button: 'right' }); await waitSim(1.0);
    const up = await L();
    await page.mouse.down({ button: 'left' }); await waitSim(0.07); await page.mouse.up({ button: 'left' }); await waitSim(0.2);
    const shot = await L();
    await page.mouse.up({ button: 'right' }); await waitSim(0.2);
    const fired = up.mag - shot.mag;   // the C9 one a press; the Draco is full auto, so a press held a few frames may fire more
    check(up.gun === id && up.state === 'SIGHTS', `${id}: the right mouse raises it to the sights (${up.gun} ${up.state})`);
    check((id === 'c9' ? fired === 1 : fired >= 1) && shot.hp < 200, `${id}: a left press fires into the dummy (${fired} fired, hp ${shot.hp})`);
  }
  await page.keyboard.press('Digit1'); await waitSim(0.6);
  await page.keyboard.press('KeyR'); await waitSim(2.2);   // at 200 HP the C9's magazine can be spent by now

  // body: the dummy is a tracksuit man; dropped, he plays a death clip and lies on the floor
  const man = await page.evaluate(() => { const m = window.__licks.dummyMan; return { skinned: m.body.mesh.isSkinnedMesh, bones: m.body.mesh.skeleton.bones.length, tris: m.body.mesh.geometry.index.count / 3 }; });
  check(man.skinned && man.bones === 52, `the dummy is the tracksuit man (${man.bones} bones, ${man.tris} triangles)`);
  await page.evaluate(() => { const d = window.__licks.dummy; d.hp = 1; d.alive = true; d.down = 0; });
  await aimDummy(); await waitSim(0.3);
  // from the hip a round can land anywhere inside the spread (its seeded offset follows the shot count): tap until he drops
  for (let k = 0; k < 5 && (await L()).alive; k++) { await click(); await waitSim(0.35); }
  // Sample the clip at 1.7 s. Under load the pose advances at most 0.1 s per frame and can lag the dummy's respawn clock.
  await page.waitForFunction(() => { const L = window.__licks; return L.dummy.alive || L.dummyMan.pose.death?.t >= 1.7; }, null, { timeout: 30000, polling: 16 });
  const dead = await page.evaluate(() => { const m = window.__licks.dummyMan, P = m.pose, L = window.__licks, G = L.me.gun; return { clip: P.death?.clip, hips: P.worldP[P.skel.hips * 3 + 1], alive: L.dummy.alive, hp: L.dummy.hp, gun: G.current, state: G.state, mag: G.guns[G.current].mag, reload: !!G.reload, shots: L.stats.shots }; });
  check(!dead.alive && dead.clip && dead.hips < 0.35, `shot dead, he plays ${dead.clip} and lies on the floor (hips at ${dead.hips?.toFixed(2)} m; ${JSON.stringify({ alive: dead.alive, hp: dead.hp, gun: dead.gun, state: dead.state, mag: dead.mag, reload: dead.reload, shots: dead.shots })})`);
  await page.evaluate(() => { window.__licks.dummy.down = 2.9; }); await waitSim(0.2);   // his 3 s down, skipped to the end
  check(await page.evaluate(() => window.__licks.dummy.alive && !window.__licks.dummyMan.pose.death), 'and stands back up');

  lap('sandbox');
  const { duel: duelOut, lick: lickOut, sample: sampleOut, perf: { results, loadMs, bodyMs } } = await duelRun;   // (run beside the rest, on their own pages: above)
  fs.mkdirSync('.verify', { recursive: true });
  fs.writeFileSync('.verify/perf.json', JSON.stringify({ when: new Date().toISOString(), loadMs, bodyMs, views: results, duel: duelOut, lick: lickOut, sample: sampleOut }, null, 1));
} finally {
  await browser.close(); await server.close();
}
if (fails.length) { console.log(`${fails.length} browser check(s) failed`); process.exit(1); }
