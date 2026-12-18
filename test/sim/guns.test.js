// The van buy's guns (step 8, src/weapons/tuning.js; docs/LICKS_BUY.md), headless: the brief's rules for each (no one-hit kill,
// two heads never kill), the shotgun's pellets, falloff, pump and shells, the switch's full auto, the vest, and a loadout bought
// for a round.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GUNS, HP, VEST } from '../../src/weapons/tuning.js';
import { zoneDamage, falloff } from '../../src/combat/damage.js';
import { loadMapNode } from '../../src/world/mapNode.js';
import { createSim, damagePlayer } from '../../src/core/sim.js';
import { emptyCommand } from '../../src/player/player.js';

const DT = 1 / 60;
const NEW = ['glock', 'revolver', 'shotgun'];
const world = loadMapNode();
// a player aiming down the hall at another `d` m away (the hall runs -z from the entry: clear 5-10 m)
function range(gun, d, opts = {}) {
  const sim = createSim(world);
  const me = sim.addPlayer({ id: 'me', x: 1.2, y: 0.5, z: -12.0, guns: [gun], infiniteSpare: false });
  const foe = sim.addPlayer({ id: 'foe', x: 1.2, y: 0.5, z: -12.0 - d, guns: ['c9'], ...opts });
  const cmd = (keys = {}) => ({ ...emptyCommand(), yaw: 0, pitch: -0.02, ...keys });
  for (let i = 0; i < 40; i++) { sim.command('me', cmd()); sim.step(DT); }   // up to the hip
  sim.events.length = 0;
  return { sim, me, foe, cmd };
}
const fire = (R, keys = {}) => { R.sim.command('me', R.cmd({ fire: true, ...keys })); R.sim.step(DT); R.sim.command('me', R.cmd(keys)); R.sim.step(DT); };

test('the van buy\'s guns: no one-hit kill at any range (a shotgun\'s whole shot counted), two heads never kill', () => {
  for (const id of NEW) {
    const g = GUNS[id], per = g.pellets || 1;
    for (const d of [0, 2, 4, 8, 20]) {
      assert.ok(zoneDamage(id, 'head') * per * falloff(id, d) < HP, `${id}: no one-shot kill at ${d} m`);
      if (!g.pellets) assert.ok(2 * zoneDamage(id, 'head') * falloff(id, d) < HP, `${id}: two heads don't kill at ${d} m`);
    }
    assert.ok(g.price > 0 && g.slot && g.mag > 0, `${id}: priced, slotted`);
  }
  assert.ok(GUNS.shotgun.pellets * GUNS.shotgun.damage.body * 2 >= HP, 'two full shotgun shots kill');
  assert.equal(falloff('shotgun', 4), 1); assert.ok(falloff('shotgun', 12) <= 0.21, 'the shotgun falls to 20% by 12 m');
});

test('the shotgun: 8 pellets a shot; close it takes most of a life, far it barely scratches; the pump between shots', () => {
  const near = range('shotgun', 2);
  fire(near);
  const shots = near.sim.events.filter(e => e.type === 'shot');
  assert.equal(shots.length, GUNS.shotgun.pellets, 'one trigger pull, 8 pellets');
  assert.equal(shots.filter(e => e.pellet === 0).length, 1, 'the first pellet carries the shot');
  const lostNear = HP - near.foe.hp;
  console.log(`# the 870 at 2 m: -${lostNear} of ${HP}`);
  assert.ok(lostNear >= 75 && near.foe.alive, `close: a big hit, not a kill (${lostNear})`);
  // the pump: nothing fires before it's racked
  let more = 0;
  for (let i = 0; i < Math.round(0.6 / DT); i++) { near.sim.command('me', near.cmd({ fire: i % 2 === 0 })); near.sim.step(DT); }
  more = near.sim.events.filter(e => e.type === 'shot').length - shots.length;
  assert.equal(more, 0, 'no second shot inside the pump');
  assert.ok(near.sim.events.some(e => e.type === 'pump'), 'the pump racks');
  const far = range('shotgun', 9);
  fire(far);
  const lostFar = HP - far.foe.hp;
  console.log(`# the 870 at 9 m: -${lostFar.toFixed(0)}`);
  assert.ok(lostFar < 45, `far: a scratch (${lostFar})`);
});

test('the shotgun\'s shells: one at a time, and the trigger stops the reload when one is in', () => {
  const R = range('shotgun', 6);
  const A = R.me.gun.guns.shotgun;
  A.mag = 1;
  R.sim.command('me', R.cmd({ reload: true })); R.sim.step(DT);
  for (let i = 0; i < Math.round((GUNS.shotgun.reload.start + 2 * GUNS.shotgun.reload.shell + 0.05) / DT); i++) { R.sim.command('me', R.cmd()); R.sim.step(DT); }
  assert.equal(A.mag, 3, 'two shells in');
  assert.ok(R.me.gun.reload, 'still loading');
  fire(R);
  assert.ok(!R.me.gun.reload && A.mag === 2, 'the trigger stopped it and fired');
});

test('the Glock with the switch: full auto, a magazine in under a second', () => {
  const R = range('glock', 6);
  let t = 0;
  while (R.me.gun.guns.glock.mag > 0 && t < 2) { R.sim.command('me', R.cmd({ fire: true })); R.sim.step(DT); t += DT; }
  console.log(`# the switch: 17 rounds in ${t.toFixed(2)} s`);
  assert.ok(t < 1.1, 'a magazine under a second');
});

test('the vest: half of a body hit until it has taken 100; heads go round it', () => {
  const sim = createSim(world);
  const p = sim.addPlayer({ id: 'p', x: 0, y: 0, z: 0 });
  p.armour = true; sim.resetRound();
  assert.equal(p.vest, VEST.absorbs);
  damagePlayer(p, 40, { by: 'x', zone: 'body' }, sim.events);
  assert.equal(p.hp, HP - 20, 'half');
  damagePlayer(p, 40, { by: 'x', zone: 'head' }, sim.events);
  assert.equal(p.hp, HP - 60, 'the head: all of it');
  for (let i = 0; i < 5; i++) damagePlayer(p, 40, { by: 'x', zone: 'body' }, sim.events);
  assert.equal(p.vest, 0, 'spent');
});

test('a loadout bought for the round: its guns, full, the primary in hand', () => {
  const sim = createSim(world);
  const p = sim.addPlayer({ id: 'p', x: 0, y: 0, z: 0 });
  p.loadout = ['revolver', 'shotgun']; sim.resetRound();
  assert.deepEqual(Object.keys(p.gun.guns).sort(), ['revolver', 'shotgun']);
  assert.equal(p.gun.current, 'shotgun');
  assert.equal(p.gun.guns.revolver.mag, GUNS.revolver.mag);
});

// THE BODY'S AMMO (the owner, 12-18): walking over a dead man takes 2 magazines for each gun (1 for a rifle), up to 4 in reserve
// for a sidearm and 3 for a longarm; once; only while he lies there
import { CORPSE_AMMO } from '../../src/weapons/tuning.js';
test("a dead man's magazines: 2 a gun, 1 for the Draco, capped at 4 / 3 in reserve, taken once, gone when he's up", async () => {
  const { createSim, damagePlayer } = await import('../../src/core/sim.js');
  const { loadMapNode } = await import('../../src/world/mapNode.js');
  const sim = createSim(loadMapNode());
  const a = sim.addPlayer({ id: 'a', infiniteSpare: false, guns: ['glock', 'draco'] });
  const b = sim.addPlayer({ id: 'b', infiniteSpare: false, guns: ['c9', 'draco'] });
  const c = sim.addPlayer({ id: 'c', infiniteSpare: false, guns: ['revolver', 'shotgun'] });
  const put = (p, x, z) => Object.assign(p, { x, y: 0.4, z, vy: 0 });
  put(a, 8, -1.5); put(b, 12, -1.5); put(c, 16, -1.5);
  const step = () => { sim.events.length = 0; sim.step(1 / 60); return sim.events.filter(e => e.type === 'ammo'); };
  step();
  // a spends: the Glock to no reserve, the Draco to 10
  a.gun.guns.glock.spare = 0; a.gun.guns.draco.spare = 10;
  damagePlayer(b, 1e3, { by: 'a', zone: 'body' }, sim.events);
  assert.equal(step().length, 0, 'not yet over him');
  put(a, b.x + 0.5, b.z);
  const got = step();
  assert.equal(got.length, 1);
  assert.deepEqual(got[0].got, { glock: 34, draco: 30 });   // 2 Glock magazines; 1 Draco magazine
  assert.equal(a.gun.guns.glock.spare, 34); assert.equal(a.gun.guns.draco.spare, 40);
  // the cap: a sidearm 4 magazines, a longarm 3
  const d = sim.addPlayer({ id: 'd', infiniteSpare: false, guns: ['glock', 'draco'] });
  put(d, 20, -1.5); d.gun.guns.glock.spare = 60; d.gun.guns.draco.spare = 80;
  damagePlayer(c, 1e3, { by: 'd', zone: 'body' }, sim.events); step();
  put(d, c.x, c.z);
  assert.deepEqual(step()[0].got, { glock: 4 * 17 - 60, draco: 3 * 30 - 80 });
  // taken once: a, walking over c's body after, gets nothing
  put(a, c.x, c.z + 0.3); a.gun.guns.glock.spare = 0;
  assert.equal(step().length, 0, 'spent');
  // a full man leaves it for the next; it goes when its man is up
  put(a, 40, -1.5); step();
  damagePlayer(d, 1e3, { by: 'a', zone: 'body' }, sim.events); step();
  Object.assign(a.gun.guns.glock, { spare: 68 }); a.gun.guns.draco.spare = 90;   // full
  put(a, d.x, d.z);
  assert.equal(step().length, 0, 'full: nothing taken');
  assert.ok(sim.corpses.some(k => k.id === 'd' && !k.taken), 'left for the next');
  sim.spawn(d, { x: 30, y: 0.4, z: -1.5 });
  assert.ok(!sim.corpses.some(k => k.id === 'd'), "d's body went when he got up");
  assert.equal(CORPSE_AMMO.most[1], 4); assert.equal(CORPSE_AMMO.most[2], 3);
});
