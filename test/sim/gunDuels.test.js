// The van buy's guns in bots' hands (step 8): two regular bots stand off at a fixed distance in House 1's open hall, no walk map
// (they hold still), one with the 870, the other the Draco, many seeds. The 870 wins close (under 4 m) and loses far (past 6 m).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSim } from '../../src/core/sim.js';
import { createBot, createBotRunner } from '../../src/bots/bot.js';
import { clearLine, eyeOf } from '../../src/bots/senses.js';
import { world, DT, LONG } from './duelKit.js';
import { TIER_ORDER, loadoutOf, fits } from '../../src/lick/buy.js';

// the hallway the browser check duels in (x 1.2), facing along z
const X = 1.2, Z0 = -19.5;
// a buy: a gun id, or { guns: [pistol, primary?], armour } (src/lick/buy.js loadoutOf)
export function standOff(gunA, gunB, dist, seed, { level = 'regular', limit = 12 } = {}) {
  const sim = createSim(world);
  for (const [id, buy] of [['a', gunA], ['b', gunB]]) {
    const p = sim.addPlayer({ id, team: id, infiniteSpare: false }), lo = typeof buy === 'string' ? { guns: [buy], armour: false } : buy;
    p.loadout = lo.guns; p.armour = lo.armour;
  }
  sim.resetRound();
  const a = sim.player('a'), b = sim.player('b');
  Object.assign(a, { x: X, y: 0.5, z: Z0, yaw: Math.PI, alive: true });
  Object.assign(b, { x: X, y: 0.5, z: Z0 + dist, yaw: 0, alive: true });
  const bots = ['a', 'b'].map((id, k) => createBot({ id, level, seed: seed * 13 + k, nav: null }));
  const run = createBotRunner(sim, bots);
  while (sim.time < limit && a.alive && b.alive) {
    run.step(DT);
    for (const p of [a, b]) { p.x = X; p.z = p === a ? Z0 : Z0 + dist; }   // (they hold their spot)
    sim.events.length = 0;
  }
  return a.alive && !b.alive ? 'a' : b.alive && !a.alive ? 'b' : null;
}

test('the 870 beats the Draco under 4 m and loses to it past 6 m (regular bots standing off)', () => {
  const a = { x: X, y: 0.5, z: Z0 }, b = { x: X, y: 0.5, z: Z0 + 8 };
  assert.ok(clearLine(world, eyeOf(a), eyeOf(b)), 'the hall is clear for 8 m');
  const share = dist => {
    let w = 0, n = 0;
    for (let s = 1; s <= 16; s++) {
      // each gun on each side
      const r1 = standOff('shotgun', 'draco', dist, s), r2 = standOff('draco', 'shotgun', dist, s + 100);
      if (r1) { n++; if (r1 === 'a') w++; }
      if (r2) { n++; if (r2 === 'b') w++; }
    }
    return { share: w / Math.max(1, n), n };
  };
  const close = share(3), far = share(8);
  console.log(`# the 870 against the Draco: at 3 m wins ${(close.share * 100).toFixed(0)}% of ${close.n}, at 8 m ${(far.share * 100).toFixed(0)}% of ${far.n}`);
  assert.ok(close.n >= 20 && far.n >= 20, 'most stand-offs end');
  assert.ok(close.share > 0.6, `close ${close.share}`);
  assert.ok(far.share < 0.3, `far ${far.share}`);
});

// each tier's sensible buys (what the bots pick: src/lick/buy.js botBuy), stood off at 2 to 12 m: the best wins at most 60% of
// its duels against the next best (no buy everyone must make). BOTS_LONG=1 (about 20 s).
export const BUYS = {
  broke: [{ pistol: 'glock' }, { pistol: 'revolver' }, { pistol: 'c9' }],
  hustle: [{ pistol: 'c9', primary: 'shotgun' }, { pistol: 'glock' }, { pistol: 'revolver' }],
  heist: [{ pistol: 'revolver', primary: 'draco' }, { pistol: 'c9', primary: 'shotgun', armour: true }, { pistol: 'glock', primary: 'shotgun' }],
};
export function tierTable(tier, seeds = 6, dists = [2, 4, 6, 9, 12]) {
  const buys = BUYS[tier].map(b => ({ primary: null, armour: false, ...b }));
  const win = buys.map(() => buys.map(() => 0)), n = buys.map(() => buys.map(() => 0));
  for (let i = 0; i < buys.length; i++) for (let j = i + 1; j < buys.length; j++) for (const d of dists) for (let s = 1; s <= seeds; s++) {
    for (const [x, y] of [[i, j], [j, i]]) {
      const r = standOff(loadoutOf(buys[x]), loadoutOf(buys[y]), d, s * 17 + d + x);
      if (!r) continue;
      n[x][y]++; n[y][x]++;
      if (r === 'a') win[x][y]++; else win[y][x]++;
    }
  }
  const total = buys.map((_, i) => buys.reduce((w, _2, j) => w + win[i][j], 0) / Math.max(1, buys.reduce((m, _2, j) => m + n[i][j], 0)));
  return { buys, win, n, total };
}
test('no tier has a buy that wins over 60% against its next best (BOTS_LONG=1)', { skip: !LONG && 'a long sweep: BOTS_LONG=1' }, () => {
  for (const tier of TIER_ORDER) {
    const T = tierTable(tier);
    for (const b of T.buys) assert.ok(fits(tier, b), `${tier} ${JSON.stringify(b)}`);
    const order = T.total.map((t, i) => [t, i]).sort((a, b) => b[0] - a[0]), [best, next] = [order[0][1], order[1][1]];
    const share = T.win[best][next] / Math.max(1, T.n[best][next]);
    const name = b => [b.pistol, b.primary, b.armour && 'vest'].filter(Boolean).join('+');
    console.log(`# ${tier}: ${order.map(([t, i]) => `${name(T.buys[i])} ${(t * 100).toFixed(0)}%`).join(', ')}; the best against the next ${(share * 100).toFixed(0)}% of ${T.n[best][next]}`);
    assert.ok(share <= 0.6, `${tier}: ${name(T.buys[best])} beats ${name(T.buys[next])} ${share}`);
  }
});
