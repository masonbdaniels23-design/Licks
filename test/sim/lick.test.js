// THE LICK v1's rules, headless (src/lick/game.js, docs/LICKS_LICK.md): the vans' equal walk, loot, the bag's costs, banking,
// the spill, throwing (a bag thrown at a van never banks; the arc never goes through a wall), respawns, the wheelman, the round.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lickGame, cmdOf, DT, map, nav } from './lickKit.js';
import { anglesTo, eyeOf } from '../../src/bots/senses.js';
import { damagePlayer } from '../../src/core/sim.js';
import { BAG, LICK, RESPAWN, WHEELMAN, SAFE, STOCK } from '../../src/lick/tuning.js';
import { vanDistance, vanFront, vanRear } from '../../src/lick/world.js';
import { HP, GUNS } from '../../src/weapons/tuning.js';

const lickEvents = sim => { const e = sim.events.filter(x => x.type.startsWith('lick-')); sim.events.length = 0; return e; };
const run = (sim, id, cmd, steps) => { const out = []; for (let i = 0; i < steps; i++) { sim.command(id, cmd); sim.step(DT); out.push(...lickEvents(sim)); } return out; };
const fill = (L, id, items) => { const b = L.bagOf(id); for (const it of items) { b.items.push(it); b.value += it.value; } };
const unshield = (sim, L, id) => { sim.player(id).shield = 0; L.players.get(id).shield = 0; };
// damage as a shot inside a step does it: the game hears it in that step's events
const hit = (sim, L, p, amount, by = 'b') => { const n = sim.events.length; damagePlayer(p, amount, { by, zone: 'body', dir: { x: 1, y: 0, z: 0 } }, sim.events); L.step(0, sim.events.slice(n)); };

test('the map: two vans the same walk from the loot, zones, spawn points, the set loot spots and the four safes', () => {
  const [a, b] = map.meanTrip;
  console.log(`# vans: mean walk to the loot spots ${a.toFixed(1)} m / ${b.toFixed(1)} m; ${map.spots.length} loot spots; zones ${map.zones.map(z => z.length)}; spawns ${map.spawns.map(s => s.length)}`);
  assert.ok(Math.abs(a - b) < 6, 'the vans within 6 m of walk over all the set spots (each round\'s stock is evened: below)');
  for (const i of [0, 1]) {
    assert.ok(map.zones[i].length > 50, 'a van has room to bank at');
    assert.ok(map.spawns[i].length >= 3, 'three spawn points or more');
    assert.ok(map.firstGrab[i] || map.spots.length >= 20, 'a first grab (by the van, or at the set spots)');
    for (const p of map.spawns[i]) assert.ok(map.fields[i][nav.nearest(p.x, p.y, p.z)] < 9, 'a spawn point is a short walk from its van');
  }
  assert.ok(map.spots.length >= 22 && map.spots.filter(s => s.y - (s.upstairs ? 3.5 : 0.5) > 0.3).length >= 16, `the set spots, most on furniture (${map.spots.length})`);
  assert.equal(map.safes.length, 4); assert.ok(map.safes.every(s => s.id >= 0 && s.d.every(Number.isFinite)), 'four safes, each reached');
});

test('loot: stocked mirrored; look at it, hold E, it goes in the bag; the bag costs speed, sprint and noise', () => {
  const { sim, L } = lickGame();
  L.start();
  const total = L.loot.reduce((s, l) => s + l.value, 0);
  assert.ok(total >= STOCK['1v1'] * BAG.cap * 0.95 && total < STOCK['1v1'] * BAG.cap + 1000, `the house holds about ${STOCK['1v1']} bags (${total})`);
  assert.equal(L.loot.filter(l => l.first).length, 2, 'a first grab per van');
  // mirrored: each van's walk to the loot about the same
  const walk = i => L.loot.reduce((s, l) => s + map.fields[i][nav.nearest(l.foot.x, l.foot.y, l.foot.z)] * l.value, 0) / total;
  assert.ok(Math.abs(walk(0) - walk(1)) < 3, `the stock even between the vans (${walk(0).toFixed(1)} / ${walk(1).toFixed(1)} m)`);
  const A = sim.player('a'), item = L.loot.find(l => !l.first && l.value >= 100);
  Object.assign(A, { x: item.foot.x, y: item.foot.y, z: item.foot.z });
  const a = anglesTo(eyeOf(A), { x: item.x, y: item.y + 0.15, z: item.z });
  const ev = run(sim, 'a', cmdOf(a.yaw, a.pitch, { use: true }), 60);
  assert.ok(ev.some(e => e.type === 'lick-grab' && e.value === item.value), 'grabbed');
  assert.equal(L.bagOf('a').value, item.value);
  // the costs, at a full bag
  fill(L, 'a', [{ kind: 'x', value: BAG.cap - item.value }]);
  run(sim, 'a', cmdOf(0, 0), 2);
  assert.ok(Math.abs(A.pace - BAG.slowFull) < 1e-6 && A.noSprint && Math.abs(A.loud - BAG.loudFull) < 1e-6, 'a full bag: 75% pace, no sprint, louder');
  // full: an item won't go in
  const more = L.loot.find(l => !l.first);
  Object.assign(A, { x: more.foot.x, y: more.foot.y, z: more.foot.z });
  const m = anglesTo(eyeOf(A), { x: more.x, y: more.y + 0.15, z: more.z });
  assert.ok(run(sim, 'a', cmdOf(m.yaw, m.pitch, { use: true }), 60).some(e => e.type === 'lick-full'), 'a full bag takes nothing more');
});

test('banking: 0.5 s at your van; damage cancels it; the enemy van banks nothing', () => {
  const { sim, L } = lickGame();
  L.start();
  const A = sim.player('a'), v = L.vanOf(0), w = L.vanOf(1);
  fill(L, 'a', [{ kind: 'cash', value: 100 }]);
  // at the enemy's van: nothing (the wheelman is told to hold fire for this)
  L.wheelmen[1].alive = false; L.wheelmen[1].deadAt = 0;
  Object.assign(A, { x: w.x, y: 0.02, z: w.z + w.house * (w.hz + 1) });
  run(sim, 'a', cmdOf(), 60);
  assert.equal(L.crews[0].banked, 0, 'not at the enemy van');
  // at his own: 0.5 s, with a hit at 0.3 s restarting it
  Object.assign(A, { x: v.x, y: 0.02, z: v.z + v.house * (v.hz + 1) });
  unshield(sim, L, 'a');
  run(sim, 'a', cmdOf(), Math.round(0.3 / DT));
  hit(sim, L, A, 10);
  let ev = run(sim, 'a', cmdOf(), Math.round(0.4 / DT));
  assert.ok(!ev.some(e => e.type === 'lick-bank'), 'damage restarts the bank');
  ev = run(sim, 'a', cmdOf(), Math.round(0.2 / DT));
  assert.ok(ev.some(e => e.type === 'lick-bank' && e.value === 100), 'banked after 0.5 s unhurt');
  assert.equal(L.crews[0].banked, 100);
  assert.equal(L.bagOf('a').value, 0);
});

// Stand on walkable ground by the rear doors, inside the banking zone.
function trunkSpot(i) {
  const rear = vanRear(map.vans[i]);
  const spot = map.zones[i].map(s => nav.pos(s)).find(p => Math.hypot(p.x - rear.x, p.z - rear.z) < 1.4);
  assert.ok(spot, 'the trunk is reachable');
  return spot;
}

test('trunk: rear doors follow the long axis and the configured back end', () => {
  assert.deepEqual(vanRear({ x: 5, z: 2, hx: 2, hz: 1, house: -1 }), { x: 3, z: 2 });
  assert.deepEqual(vanRear({ x: 5, z: 2, hx: 1, hz: 2, face: [1, 0], back: 1 }), { x: 5, z: 4 });
});

test('trunk: only the rear of your own van tops up the pistol, once per approach, even without loot', () => {
  const { sim, L } = lickGame();
  L.start();
  const a = sim.player('a'), v = L.vanOf(0);
  const { c9, draco } = a.gun.guns;
  a.gun.current = 'draco';
  c9.mag = 2; c9.spare = 5; draco.spare = 0;
  const stepAt = pos => {
    Object.assign(a, { y: 0.02, ...pos });
    sim.events.length = 0; sim.step(DT);
    return sim.events.filter(e => e.type === 'ammo' && e.id === 'a');
  };
  const home = trunkSpot(0), side = vanFront(v, 1);
  stepAt(trunkSpot(1));
  stepAt(side);
  assert.ok(L.inZone(0, a));
  assert.equal(c9.spare, 5, 'neither the enemy trunk nor the side of your van supplies ammo');
  assert.deepEqual(stepAt(home).map(e => e.got), [{ c9: 19 }]);
  assert.equal(c9.spare, 24);
  assert.equal(c9.mag, 2);
  assert.equal(draco.spare, 0);
  assert.equal(a.gun.current, 'draco');
  c9.spare = 16;
  stepAt(home);
  assert.equal(c9.spare, 16, 'standing at the trunk does not keep refilling');
  stepAt(side); stepAt(home);
  assert.equal(c9.spare, 24, 'coming back supplies another refill');
  c9.spare = 32;
  stepAt(side);
  assert.deepEqual(stepAt(home), []);
  assert.equal(c9.spare, 32, 'keep extra rounds picked up from a body');
});

test('trunk: purchased pistols use their own magazine sizes and follow the crew when vans swap', () => {
  const { sim, L } = lickGame([['a'], ['b']], 3, {}, 'broke');
  for (const pistol of ['glock', 'revolver']) {
    L.start();
    L.players.get('a').buyer.set({ pistol, primary: null, armour: false });
    L.ready('a'); L.ready('b');
    const a = sim.player('a'), gun = a.gun.guns[pistol];
    gun.spare = 0;
    fill(L, 'a', [{ kind: 'cash', value: 100 }]);
    Object.assign(a, trunkSpot(L.crews[0].van));
    sim.step(DT);
    assert.equal(gun.spare, GUNS[pistol].mag * 3);
    assert.equal(L.crews[0].banked, 0, 'ammo is immediate, banking still takes time');
    run(sim, 'a', cmdOf(), 35);
    assert.equal(L.crews[0].banked, 100);
  }
});

test('death: half the bag spills as loose items, the rest lies in the bag; anyone can pick either up', () => {
  const { sim, L } = lickGame();
  L.start();
  const A = sim.player('a'), B = sim.player('b');
  fill(L, 'a', [100, 100, 60, 40, 150, 250].map(value => ({ kind: 'x', value })));
  Object.assign(A, { x: 1.0, y: 0.02, z: -28 }); unshield(sim, L, 'a');   // (the back yard's open lawn)
  hit(sim, L, A, HP + 1);
  const spilled = L.loot.filter(l => l.spill).reduce((s, l) => s + l.value, 0), bag = L.bags[0];
  assert.ok(spilled > 0 && spilled <= 350, `half (or a little under) spills: ${spilled}`);
  assert.equal(spilled + bag.value, 700, 'nothing is lost');
  // B (the enemy) picks the bag up: an interception (the spills cleared first, so it's the bag he looks at)
  for (const l of L.loot.filter(x => x.spill)) L.loot.splice(L.loot.indexOf(l), 1);
  Object.assign(B, { x: bag.x - 0.8, y: bag.y, z: bag.z }); unshield(sim, L, 'b');
  const a = anglesTo(eyeOf(B), { x: bag.x, y: bag.y + 0.2, z: bag.z });
  const inBag = bag.value;
  run(sim, 'b', cmdOf(a.yaw, a.pitch, { use: true }), 30);
  assert.equal(L.bagOf('b').value, inBag);
  assert.equal(L.bags.length, 0, 'the bag is gone from the floor');
  assert.equal(L.stats.intercepted, 1);
});

test('throwing: G throws the bag in an arc, 10 m nearly empty, 6 m full; it never banks at a van; never through a wall', () => {
  const { sim, L } = lickGame();
  L.start();
  const B = sim.player('b'), v = L.vanOf(1);
  const flight = (value, from, yaw) => {
    L.bags.length = 0; L.bagOf('b').items = []; L.bagOf('b').value = 0;
    fill(L, 'b', [{ kind: 'x', value }]);
    Object.assign(B, from);
    run(sim, 'b', cmdOf(yaw, 0, { throw: true }), 1);
    const ev = run(sim, 'b', cmdOf(yaw, 0), 120);
    return { bag: L.bags[0], ev, d: Math.hypot(L.bags[0].x - from.x, L.bags[0].z - from.z) };
  };
  // range on the open street (west to east along z 1.5)
  const near = flight(50, { x: -8, y: 0.02, z: 1.6 }, -Math.PI / 2), far = flight(BAG.cap, { x: -8, y: 0.02, z: 1.6 }, -Math.PI / 2);
  console.log(`# throw: nearly empty ${near.d.toFixed(1)} m, full ${far.d.toFixed(1)} m`);
  assert.ok(Math.abs(near.d - 10) < 1.5 && Math.abs(far.d - 6) < 1.2, 'about 10 m and 6 m');
  // at his own van from 4 m: it snaps back out of the van's reach, nothing banks
  const from = { x: v.x, y: 0.02, z: v.z + v.house * (v.hz + 4) };
  const a = anglesTo(eyeOf({ ...B, ...from }), { x: v.x, y: 1, z: v.z });
  const t = flight(100, from, a.yaw);
  assert.ok(t.ev.some(e => e.type === 'lick-snap' && e.why === 'van'), 'a bag landing at the van snaps back');
  assert.ok(vanDistance(v, t.bag.x, t.bag.z) > BAG.vanReach, 'out of the van\'s reach');
  assert.equal(L.crews[1].banked, 0, 'nothing banked');
  // into the house's wall from outside, at point blank: it drops on the thrower's side
  const wall = flight(100, { x: 3.5, y: 0.02, z: -9.0 }, 0);   // facing -z: the front wall (z -9.8)
  assert.ok(wall.bag.z > -9.8, `it stays outside (${wall.bag.z.toFixed(2)})`);
});

test('respawns: 5 s at your van with protection; in 2v2 one timer for the crew; none in the cops\' last 30 s', () => {
  const { sim, L } = lickGame([['a1', 'a2'], ['b1', 'b2']]);
  L.start();
  const kill = id => { unshield(sim, L, id); hit(sim, L, sim.player(id), HP + 1, 'b1'); };
  for (const id of ['a1', 'a2']) Object.assign(sim.player(id), { x: 0.5, y: 0.05, z: -15 });
  kill('a1');
  run(sim, 'b1', cmdOf(), Math.round(2 / DT));
  kill('a2');
  let ev = run(sim, 'b1', cmdOf(), Math.round(3.1 / DT));
  const back = ev.filter(e => e.type === 'lick-respawn').map(e => e.id).sort();
  assert.deepEqual(back, ['a1', 'a2'], 'both back on the first death\'s timer');
  const p = sim.player('a2'), v = L.vanOf(0);
  assert.ok(vanDistance(v, p.x, p.z) < 7, 'at his van');
  assert.ok(p.shield > 0, 'protected');
  // protection: a shot at him does nothing
  const hp = p.hp;
  hit(sim, L, p, 30, 'b1');
  assert.equal(p.hp, hp, 'protection stops damage');
  // the cops: no respawns
  L.t = LICK.round - LICK.cops + 1; L.cops = true;
  Object.assign(sim.player('a1'), { x: 0.5, y: 0.05, z: -15 });
  kill('a1');
  ev = run(sim, 'b1', cmdOf(), Math.round((RESPAWN.time + 1) / DT));
  assert.ok(!sim.player('a1').alive, 'no respawn once the cops are coming');
});

test('the wheelman: warns at 10 m (a honk), racks, then about 65% of Health; the second shot kills; 20 s to come back', () => {
  const { sim, L } = lickGame();
  L.start();
  const B = sim.player('b'), v = L.vanOf(0);
  Object.assign(B, { x: v.x, y: 0.02, z: v.z + v.house * 14 }); unshield(sim, L, 'b');
  const seen = []; let first = null;
  for (let i = 0; i < 60 * 8 && B.alive; i++) {
    const a = anglesTo(eyeOf(B), { x: v.x, y: 1.5, z: v.z });
    sim.command('b', cmdOf(a.yaw, 0, { f: 1 })); sim.step(DT);
    for (const e of sim.events) {
      if (e.type === 'lick-warn' || e.type === 'lick-rack' || e.type === 'lick-blast') seen.push({ type: e.type, d: Math.hypot(B.x - v.x, B.z - v.z), t: L.t, honk: e.honk });
      if (e.type === 'hurt' && e.id === 'b' && first == null) first = e.damage;
    }
    sim.events.length = 0;
  }
  const warn = seen.find(e => e.type === 'lick-warn'), rack = seen.find(e => e.type === 'lick-rack'), blast = seen.find(e => e.type === 'lick-blast');
  assert.ok(warn && warn.honk && warn.d <= WHEELMAN.warn + 1.5, `warned at ${warn?.d.toFixed(1)} m with a honk`);
  assert.ok(rack && blast && blast.t - rack.t >= WHEELMAN.rack - 1e-6, 'a rack before the shot');
  assert.ok(first > HP * 0.55 && first < HP * 0.9, `the first shot: ${first} of ${HP}`);
  assert.ok(!B.alive, 'the second kills');
  // he can be shot down, and comes back in 20 s
  const w = L.wheelmen[0];
  w.body.hurt(WHEELMAN.hp + 1, { by: 'b' }, sim.events);
  assert.ok(!w.alive);
  for (let i = 0; i < Math.round((WHEELMAN.back + 0.5) / DT); i++) sim.step(DT);
  assert.ok(w.alive, 'back after 20 s');
});

test('the round: nothing spawns later, the cops, 3:00, the winner by cash; first to 3, the vans swapping', () => {
  const { sim, L } = lickGame();
  L.start();
  L.safe = null;   // (a round without the safe)
  const seen = new Set(), before = L.loot.length;
  const until = t => { while (L.t < t && L.state !== 'over') { sim.step(DT); for (const e of lickEvents(sim)) seen.add(e.type); } };
  until(SAFE.at + 1);
  assert.equal(L.loot.length, before, 'no loot spawns during the round');
  L.crews[1].banked = 300; L.crews[1].bankedAt = 50;
  until(LICK.round + 1);
  assert.ok(seen.has('lick-cops') && seen.has('lick-round-over'));
  assert.equal(L.rounds[0].winner, 1);
  // the next round: vans swapped
  for (let i = 0; i < Math.round((LICK.after + 0.2) / DT); i++) sim.step(DT);
  assert.equal(L.round, 2);
  assert.deepEqual(L.crews.map(c => c.van), [1, 0], 'the vans swap');
  // first to 3
  L.score = [2, 1]; L.crews[0].banked = 100; L.crews[0].bankedAt = 1;
  L.t = LICK.round; sim.step(DT);
  assert.ok(L.matchOver && L.matchWinner === 0);
});

test('the pistol matters: the Draco in hand is 90% pace; with a half-full bag only the pistol fires (bagOneHand)', () => {
  const { sim, L } = lickGame();
  L.start();
  const A = sim.player('a');
  Object.assign(A, { x: -8, y: 0.02, z: 1.6 }); unshield(sim, L, 'a');
  const pace = gun => {
    run(sim, 'a', cmdOf(-Math.PI / 2, 0, { slot: GUNS[gun].slot }), 1);
    run(sim, 'a', cmdOf(-Math.PI / 2, 0), 30);
    Object.assign(A, { x: -8, z: 1.6 }); A.v.x = A.v.z = 0;
    run(sim, 'a', cmdOf(-Math.PI / 2, 0, { f: 1 }), 60);
    return A.speed;
  };
  const pistol = pace('c9'), draco = pace('draco');
  console.log(`# pace: C9 ${pistol.toFixed(2)} m/s, Draco ${draco.toFixed(2)} m/s`);
  assert.ok(Math.abs(draco / pistol - GUNS.draco.weight) < 0.02, 'the Draco is 90%');
  // the Draco out; the bag crosses half: the pistol comes out
  fill(L, 'a', [{ kind: 'x', value: BAG.cap * BAG.oneHandAt }]);
  const ev = run(sim, 'a', cmdOf(0, 0), 2);
  assert.equal(A.gun.current, 'c9', 'swapped to the pistol');
  assert.ok(ev.some(e => e.type === 'lick-onehand' && e.swapped));
  // asking for the Draco (2, or the pad's "other gun") is refused, with a cue
  const refused = run(sim, 'a', cmdOf(0, 0, { slot: 2 }), 1).concat(run(sim, 'a', cmdOf(0, 0), 40), run(sim, 'a', cmdOf(0, 0, { slot: -1 }), 1));
  assert.equal(A.gun.current, 'c9', 'the primary stays away');
  assert.ok(refused.some(e => e.type === 'lick-onehand' && e.refused));
  // the switch off: the Draco comes out
  const off = lickGame([['a'], ['b']], 1, { bagOneHand: false });
  off.L.start();
  fill(off.L, 'a', [{ kind: 'x', value: BAG.cap }]);
  run(off.sim, 'a', cmdOf(0, 0, { slot: 2 }), 1);
  assert.equal(off.sim.player('a').gun.current, 'draco', 'bagOneHand off: any gun');
});

test('THE SAFE: about 2 rounds in 5, never two running; live at 1:00; 8 s of E cracks it (a hit pauses it, 5 s away loses it); it spills $1,500', () => {
  // which rounds: over many matches' rounds, never two running, and a tied last round always
  const { L: M } = lickGame([['a'], ['b']], 3);
  let live = 0, n = 0, runs = 0;
  for (let k = 0; k < 200; k++) { M.score = [0, 0]; M.start(); n++; if (M.safe) { live++; if (M.safeRounds.at(-2)) runs++; } }
  assert.ok(live / n > 0.3 && live / n < 0.55 && runs === 0, `${live} of ${n} rounds, ${runs} twice running`);
  M.score = [LICK.winRounds - 1, LICK.winRounds - 1]; M.start(); assert.ok(M.safe, 'the last round of a tied match has it');
  // a round with it: live at SAFE.at, one of the four, announced
  const { sim, L } = lickGame();
  L.start(); L.safe = { state: 'due' };
  const seen = [];
  while (L.t < SAFE.at + 0.1) { sim.step(DT); seen.push(...lickEvents(sim)); }
  const S = L.safe;
  assert.ok(S.state === 'live' && seen.some(e => e.type === 'lick-safe' && e.room === S.room) && map.safes.some(q => q.room === S.room), `live in the ${S.room}`);
  // a at its door, looking at it, holding E
  const A = sim.player('a'); unshield(sim, L, 'a');
  Object.assign(A, { x: S.stand.x, y: S.stand.y, z: S.stand.z }); A.v.x = A.v.z = 0;
  const look = anglesTo(eyeOf(A), { x: S.front.x, y: S.y + 0.6, z: S.front.z });
  let ev = run(sim, 'a', cmdOf(look.yaw, look.pitch, { use: true }), Math.round(3 / DT));
  assert.ok(Math.abs(S.progress - 3) < 0.1 && ev.some(e => e.type === 'lick-drill' && e.radius === SAFE.drill.heard), `3 s in: ${S.progress.toFixed(2)} s, the drill heard`);
  // a hit pauses it
  hit(sim, L, A, 1);
  run(sim, 'a', cmdOf(look.yaw, look.pitch, { use: true }), Math.round(0.3 / DT));
  assert.ok(S.progress < 3.1, 'a hit pauses it');
  // let go: it holds for SAFE.keep s, then it's lost
  run(sim, 'a', cmdOf(look.yaw, look.pitch), Math.round((SAFE.keep - 1) / DT));
  assert.ok(S.progress > 2.5, 'it holds a while (a teammate takes over)');
  run(sim, 'a', cmdOf(look.yaw, look.pitch), Math.round(1.5 / DT));
  assert.equal(S.progress, 0, 'then it is lost');
  // all the way: it opens and spills more than a bag
  ev = run(sim, 'a', cmdOf(look.yaw, look.pitch, { use: true }), Math.round((SAFE.crack + 0.7) / DT));
  const spilled = L.loot.filter(l => l.safe).reduce((s, l) => s + l.value, 0);
  assert.ok(S.state === 'open' && ev.some(e => e.type === 'lick-safe-open') && spilled >= SAFE.value && spilled > BAG.cap, `open: $${spilled} on the floor`);
  assert.ok(L.loot.filter(l => l.safe).every(l => l.kind !== 'laptop'), 'cash and jewelry');
});
