// Rounds, headless: the damage table, falloff, no one-shot headshot, penetration per cover material and the two-layer cap, the
// head bonus lost through cover, the dummy's zones, and every round in House 1 reporting where it ended.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ColliderSet } from '../../src/world/colliders.js';
import { COVER } from '../../src/world/cover.js';
import { GUNS, HP, LIMB, ARM, FALLOFF } from '../../src/weapons/tuning.js';
import { zoneDamage, falloff, BODY_KEEP } from '../../src/combat/damage.js';
import { fireRound } from '../../src/combat/fire.js';
import { castRound } from '../../src/combat/castRound.js';
import { createDummy } from '../../src/combat/dummy.js';
import { loadMapNode } from '../../src/world/mapNode.js';
import { createSim } from '../../src/core/sim.js';
import { dirOf } from '../../src/weapons/gun.js';

const IDS = ['c9', 'draco'];   // (the two the brief's numbers decided; the van buy's guns have their own rules: test/sim/guns.test.js)

test('the damage table: C9 34 / 68, Draco 37 / 74 (head 2x), arms 1x (the body\'s), legs 0.75x; 200 HP', () => {
  assert.equal(HP, 200);
  assert.equal(ARM, 1);
  assert.deepEqual([zoneDamage('c9', 'body'), zoneDamage('c9', 'head'), zoneDamage('c9', 'arm'), zoneDamage('c9', 'limb')], [34, 68, 34, 34 * LIMB]);
  assert.deepEqual([zoneDamage('draco', 'body'), zoneDamage('draco', 'head'), zoneDamage('draco', 'arm'), zoneDamage('draco', 'limb')], [37, 74, 37, 37 * LIMB]);
  for (const id of IDS) assert.ok(Math.abs(zoneDamage(id, 'head') / zoneDamage(id, 'body') - 2) < 0.01);
});

test('no gun kills with one hit, head included, at any range; six to the body in range, five don\'t; two heads don\'t (the owner 12-18)', () => {
  for (const id of IDS) {
    for (const d of [0, 1, 5, 12, 20, 40, 100]) for (const z of ['head', 'body', 'arm', 'limb']) {
      assert.ok(zoneDamage(id, z) * falloff(id, d) < HP, `${id} ${z} at ${d} m`);
    }
    assert.ok(6 * zoneDamage(id, 'body') >= HP && 5 * zoneDamage(id, 'body') < HP, `${id}: six body hits`);
    assert.ok(2 * zoneDamage(id, 'head') < HP, `${id}: two heads don't kill`);
    assert.ok(2 * zoneDamage(id, 'head') + 2 * zoneDamage(id, 'body') >= HP, `${id}: two heads and two bodies do`);
  }
});

test('falloff: full to the range, then down to a 70% floor', () => {
  for (const id of IDS) {
    const g = GUNS[id];
    assert.equal(falloff(id, g.range), 1);
    assert.ok(falloff(id, g.range + FALLOFF.fade / 2) < 1 && falloff(id, g.range + FALLOFF.fade / 2) > FALLOFF.floor);
    assert.equal(falloff(id, g.range + FALLOFF.fade), FALLOFF.floor);
    assert.equal(falloff(id, 500), FALLOFF.floor);
  }
});

// a test range: slabs across the line at x = 2, 4, 6 (each 0.1 m thick), a dummy at x = 10, the shooter at the origin facing +x
function range(covers) {
  const set = new ColliderSet();
  covers.forEach((c, i) => set.add({ cx: 2 + 2 * i, cy: 1.5, cz: 0, hx: 0.05, hy: 1.5, hz: 2, cover: c, item: 100 + i }));
  set.build();
  return { colliders: set };
}
const FROM = { x: 0, y: 1.2, z: 0 };
const dummy = () => createDummy({ x: 10, y: 0, z: 0, yaw: Math.PI / 2 });
const toward = (y = 1.2) => { const d = { x: 10, y: y - FROM.y, z: 0 }, l = Math.hypot(d.x, d.y); return { x: d.x / l, y: d.y / l, z: 0 }; };

test('penetration by material: what each keeps through one layer, per gun', () => {
  for (const id of IDS) {
    const g = GUNS[id];
    for (const cover of ['WOOD', 'SOFT', 'SEE-THROUGH', 'GLASS']) {
      const r = fireRound(range([cover]), [dummy()], id, FROM, toward());
      const keep = COVER[cover].kept[g.pen];
      assert.equal(r.hits.length, 1, `${id} through ${cover}`);
      assert.ok(Math.abs(r.hits[0].damage - g.damage.body * keep) < 1e-9, `${id} ${cover}: ${r.hits[0].damage}`);
      assert.equal(r.hits[0].through, COVER[cover].layer, `${id} ${cover}: through cover`);
    }
    const solid = fireRound(range(['SOLID']), [dummy()], id, FROM, toward());
    assert.equal(solid.hits.length, 0, `${id}: SOLID stops it`);
    assert.equal(solid.stop, 'SOLID');
    assert.ok(Math.abs(solid.end.x - 1.95) < 1e-6, 'it ends on the solid face');
    // inside walls stop rounds like the outside ones (the owner, 12-18): no wallbangs through drywall
    const wall = fireRound(range(['WALL']), [dummy()], id, FROM, toward());
    assert.equal(wall.hits.length, 0, `${id}: an inside WALL stops it`);
    assert.equal(wall.stop, 'SOLID');
    assert.equal(wall.surfaces[0].material, 'WALL', 'met as WALL (its plaster puff and hole)');
  }
});

test('at most two layers: a third stops the round; glass and see-through don\'t count', () => {
  const two = fireRound(range(['SOFT', 'SOFT']), [dummy()], 'draco', FROM, toward());
  assert.equal(two.hits.length, 1);
  const three = fireRound(range(['SOFT', 'SOFT', 'SOFT']), [dummy()], 'draco', FROM, toward());
  assert.equal(three.hits.length, 0); assert.equal(three.stop, 'layers');
  const glass = fireRound(range(['GLASS', 'SOFT', 'SEE-THROUGH']), [dummy()], 'draco', FROM, toward());
  assert.equal(glass.hits.length, 1);
  // weak: a pistol through two wooden pieces keeps 34 x 0.5 x 0.5 = 8.5, under 10: stopped
  const weak = fireRound(range(['WOOD', 'WOOD']), [dummy()], 'c9', FROM, toward());
  assert.equal(weak.hits.length, 0); assert.equal(weak.stop, 'weak');
});

test('a round through cover loses its head bonus; in the open a head is a head', () => {
  const head = toward(1.63);
  const open = fireRound(range([]), [dummy()], 'draco', FROM, head);
  assert.equal(open.hits[0].zone, 'head'); assert.equal(open.hits[0].damage, 74);
  const wall = fireRound(range(['WOOD']), [dummy()], 'draco', FROM, head);
  assert.equal(wall.hits[0].zone, 'head');
  assert.ok(Math.abs(wall.hits[0].damage - 37 * COVER.WOOD.kept.draco) < 1e-9, `wood then head: ${wall.hits[0].damage}`);
  assert.equal(wall.hits[0].through, true);
});

// the dummy is the tracksuit man with the C9 at the hip (src/body/hitbox.js): his forearms are out in front of his chest, and
// they count as the body (the owner, 12-17); a leg is 0.75x
test('the dummy\'s zones: head, body, arms (as the body), legs; a body passes the round on at 0.8', () => {
  const zone = (y, z = 0) => fireRound(range([]), [dummy()], 'c9', FROM, (() => { const d = { x: 10, y: y - FROM.y, z }, l = Math.hypot(d.x, d.y, d.z); return { x: d.x / l, y: d.y / l, z: d.z / l }; })()).hits[0]?.zone;
  assert.equal(zone(1.63), 'head');
  assert.equal(zone(1.0), 'body');
  assert.equal(zone(1.5, 0.2), 'body');
  assert.equal(zone(0.5, 0.1), 'limb');
  assert.equal(zone(1.3), 'arm');
  assert.equal(zone(1.4, 0.3), 'arm');
  const dmg = (y, z = 0) => fireRound(range([]), [dummy()], 'c9', FROM, (() => { const d = { x: 10, y: y - FROM.y, z }, l = Math.hypot(d.x, d.y, d.z); return { x: d.x / l, y: d.y / l, z: d.z / l }; })()).hits[0]?.damage;
  assert.equal(dmg(1.3), 34, 'a forearm in front of the chest: body damage');
  assert.equal(dmg(0.5, 0.1), 34 * LIMB, 'a thigh: 0.75x');
  assert.equal(dmg(0.25, 0.1), 34 * LIMB, 'a shin: 0.75x');
  assert.equal(zone(1.2, 0.6), undefined);
  const two = fireRound(range([]), [dummy(), createDummy({ x: 12, y: 0, z: 0, yaw: Math.PI / 2 })], 'draco', FROM, toward());
  assert.equal(two.hits.length, 2);
  assert.ok(Math.abs(two.hits[1].damage - 37 * BODY_KEEP) < 1e-9);
});

const world = loadMapNode();

test('House 1: castRound merges a wall\'s boxes into one layer and reports point, normal, distance, material', () => {
  // from the living room toward the kitchen, level, through whatever is there
  const from = { x: -1, y: 1.6, z: -15 };
  for (let a = 0; a < 16; a++) {
    const d = dirOf(a / 16 * Math.PI * 2, 0);
    const s = castRound(world, from, d, 60);
    assert.ok(s.length > 0, `something in direction ${a}`);
    for (const h of s) {
      assert.ok(Number.isFinite(h.point.x + h.point.y + h.point.z + h.distance), 'a finite point');
      assert.ok(Math.abs(Math.hypot(h.normal.x, h.normal.y, h.normal.z) - 1) < 1e-6, 'a unit normal');
      assert.ok(h.normal.x * d.x + h.normal.y * d.y + h.normal.z * d.z <= 1e-9, 'the normal faces the round');
      assert.ok(typeof h.material === 'string');
    }
    for (let i = 1; i < s.length; i++) assert.ok(s[i].distance >= s[i - 1].distance);
  }
});

test('House 1: every round reports where it ended; none flies off unless out through a window (or a collider gap)', () => {
  const sim = createSim(world);
  const spots = [[-1, 0.55, -15], [1.5, 0.55, -19], [4, 3.5, -16.2], [-3.2, 3.5, -13.5], [9, 0.1, -12]];
  let n = 0;
  const gaps = [];
  for (const [x, y, z] of spots) {
    const p = sim.addPlayer({ id: `s${n++}`, x, y, z, guns: ['draco'] });
    p.gun.low = 0;
    for (let k = 0; k < 24; k++) {
      sim.command(p.id, { yaw: k * 0.7, pitch: Math.sin(k) * 0.9, fire: false });
      for (let i = 0; i < 30; i++) sim.step(1 / 60);
      sim.events.length = 0;
      sim.command(p.id, { yaw: k * 0.7, pitch: Math.sin(k) * 0.9, fire: true });
      sim.step(1 / 60);
      const shots = sim.events.filter(e => e.type === 'shot');
      assert.equal(shots.length, 1, 'one shot');
      const e = shots[0];
      assert.ok(Number.isFinite(e.end.x + e.end.y + e.end.z), 'an end point');
      if (e.stop === 'range' && !e.surfaces.some(s => s.material === 'GLASS')) gaps.push(`${x}, ${z} dir ${k}: ${e.surfaces.map(s => `${s.material}@${s.distance.toFixed(1)}`).join(' ')}`);
      sim.command(p.id, { yaw: k * 0.7, pitch: 0, fire: false });
      sim.step(1 / 60);
      p.gun.guns.draco.mag = 30;
    }
  }
  // over the garage a round fired steeply up meets one wooden face and then the sky: no roof is drawn there (House 1's export)
  if (gaps.length) console.log(`  rounds out through a collider gap: ${gaps.join('; ')}`);
  assert.ok(gaps.length <= 4, `${gaps.length} rounds left the house through no window`);   // (the hip spread's seeded rounds pick which few of 120 find the garage's gap)
});

test('House 1: the dummy in the kitchen drops to six C9 body hits and to two heads and two bodies from the Draco; it stands back up', () => {
  const sim = createSim(world);
  const d = sim.addDummy({ id: 'dummy', x: -1.0, y: 0.5, z: -19.1, yaw: -Math.PI / 2 });
  const p = sim.addPlayer({ id: 'me', x: 2.25, y: 0.5, z: -19.0, yaw: Math.PI / 2 });
  const aimAt = (y) => { const dy = d.y + y - (p.y + 1.62), dz = d.z - p.z; return { yaw: Math.atan2(-(d.x - p.x), -dz), pitch: Math.atan2(dy, Math.hypot(dz, d.x - p.x)) }; };
  // down the sights (no hip spread: the damage table is what's tested here)
  const tap = (y, gunSlot = 0) => {
    for (let i = 0; i < 100; i++) { sim.command('me', { ...aimAt(y), ads: i > 25, fire: false, slot: i === 0 ? gunSlot : 0 }); sim.step(1 / 60); }   // (a swap to the Draco: 1.2 s to its sights)
    sim.command('me', { ...aimAt(y), ads: true, fire: true }); sim.step(1 / 60);
    sim.command('me', { ...aimAt(y), ads: true, fire: false }); sim.step(1 / 60);
  };
  for (let i = 0; i < 60; i++) { sim.command('me', { yaw: 0, pitch: 0 }); sim.step(1 / 60); }
  for (let k = 0; k < 5; k++) tap(1.2);
  assert.equal(d.hp, HP - 5 * 34);
  assert.ok(d.alive);
  tap(1.2);
  assert.equal(d.alive, false, `down (hp ${d.hp})`);
  assert.ok(sim.events.some(e => e.type === 'dummy-down'));
  for (let i = 0; i < 200; i++) sim.step(1 / 60);
  assert.equal(d.alive, true, 'back up');
  assert.equal(d.hp, HP);
  tap(1.63, 2); tap(1.63);
  assert.ok(d.alive && Math.abs(d.hp - (HP - 148)) < 1e-9, `two Draco heads don't kill (hp ${d.hp})`);
  tap(1.2);
  assert.ok(d.alive, `two heads and a body don't (hp ${d.hp})`);
  tap(1.2);
  assert.equal(d.alive, false, `the Draco: two heads and two bodies (hp ${d.hp})`);
});
