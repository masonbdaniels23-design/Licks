// THE VAN BUY (src/lick/buy.js, src/lick/game.js's buy): the shelf and the budgets, a buy's toggles, the van's 15 s before each
// round (frozen, the clock waiting), the loadouts it gives, and the bots' buys at every tier.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SHELF, BUDGET, TIER_ORDER, SUGGEST, fits, costOf, createBuy, botBuy } from '../../src/lick/buy.js';
import { LICK } from '../../src/lick/tuning.js';
import { lickGame, lickMatch, cmdOf, DT } from './lickKit.js';

test('every tier suggestion fits and spends most of it; every bot buy fits', () => {
  for (const t of TIER_ORDER) {
    assert.ok(fits(t, SUGGEST[t]), t);
    assert.ok(costOf(SUGGEST[t]) > BUDGET[t] * 0.75, `${t} spends ${costOf(SUGGEST[t])}`);
    for (const s of ['looter', 'camper', 'mixed']) for (let i = 0; i < 20; i++) { let x = i * 0.05; assert.ok(fits(t, botBuy(t, s, () => (x = (x + 0.37) % 1)))); }
  }
  // the 870 isn't at BROKE, the Draco and the vest only at HEIST
  assert.ok(!fits('broke', { pistol: 'c9', primary: 'shotgun', armour: false }));
  assert.ok(!fits('hustle', { pistol: 'c9', primary: 'draco', armour: false }));
  assert.ok(!fits('hustle', { pistol: 'c9', primary: null, armour: true }));
  assert.equal(SHELF.find(s => s.id === 'c9').price, 0);
});

test('a buy: toggles within the money, a pistol replaces the pistol, last round carries when it fits', () => {
  const b = createBuy('hustle');
  assert.deepEqual(b.buy, SUGGEST.hustle);
  assert.equal(b.toggle('glock'), false, 'the Glock and the 870 are over $1,000');
  assert.ok(b.toggle('shotgun') && b.buy.primary === null, 'buying what you have sells it');
  assert.ok(b.toggle('glock') && b.buy.pistol === 'glock' && b.left === 550);
  assert.ok(b.toggle('revolver') && b.buy.pistol === 'revolver' && b.left === 750);
  assert.equal(b.toggle('draco'), false, 'not sold at HUSTLE');
  assert.deepEqual(createBuy('hustle', b.buy).buy, b.buy);
  assert.deepEqual(createBuy('broke', { pistol: 'c9', primary: 'shotgun', armour: false }).buy, SUGGEST.broke);
});

test('the van: 15 s frozen before each round, then the loadouts bought; ready early closes the doors', () => {
  const { sim, L } = lickGame([['a'], ['b']], 3, {}, 'heist');
  L.start();
  assert.equal(L.state, 'buy');
  const a = sim.player('a'), x0 = a.x, z0 = a.z;
  assert.ok(L.players.get('a').buyer.set({ pistol: 'c9', primary: 'shotgun', armour: true }));
  assert.ok(!L.players.get('a').buyer.set({ pistol: 'c9', primary: 'draco', armour: true }), 'the Draco or the vest');
  for (let t = 0; t < 5; t += DT) { sim.command('a', cmdOf(0, 0, { f: 1, fire: true })); sim.command('b', cmdOf()); sim.step(DT); }
  assert.equal(L.state, 'buy');
  assert.ok(Math.hypot(a.x - x0, a.z - z0) < 0.01, 'frozen in the van');
  assert.equal(L.t, 0, 'the clock waits');
  for (let t = 5; t < LICK.buy + 0.1; t += DT) { sim.command('a', cmdOf()); sim.command('b', cmdOf()); sim.step(DT); }
  assert.equal(L.state, 'live');
  assert.deepEqual(Object.keys(a.gun.guns).sort(), ['c9', 'shotgun']);
  assert.equal(a.gun.current, 'shotgun');
  assert.ok(a.vest > 0);
  const b = sim.player('b');
  assert.deepEqual(Object.keys(b.gun.guns).sort(), ['draco', 'revolver'], 'b took the suggestion');
  // ready
  const g = lickGame([['a'], ['b']], 4, {}, 'broke');
  g.L.start(); g.L.ready('a'); assert.equal(g.L.state, 'buy'); g.L.ready('b'); assert.equal(g.L.state, 'live');
  assert.deepEqual(Object.keys(g.sim.player('a').gun.guns), ['glock']);
});

test('bots buy and play a round at each tier', () => {
  for (const tier of TIER_ORDER) {
    const { L, sim } = lickMatch({ seed: 5, rounds: 1, limit: 400, tier, strategies: { a: 'camper', b: 'looter' } });
    assert.equal(L.rounds.length, 1, tier);
    const gunsA = Object.keys(sim.player('a').gun.guns);
    assert.ok(gunsA.length >= 1 && gunsA.every(id => SHELF.some(s => s.id === id)), `${tier}: ${gunsA}`);
    if (tier !== 'broke') assert.ok(gunsA.includes('shotgun'), `${tier}: the camper takes the 870`);
  }
});
