// The maps (docs/LICKS_MAPS.md): House 1 behind the map loader as it was; the plan importer's walls, openings, stairs, cover and
// markers; the sample map end to end (the walk map reaches every room on every level, THE LICK finds its loot and plays a round).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { importPlan, parsePlan } from '../../src/maps/plan.js';
import { assembleMap, readMap, active } from '../../src/world/map.js';
import { loadMapNode, loadMapData, mapNames } from '../../src/world/mapNode.js';
import { buildNavMap } from '../../src/bots/navmap.js';
import { buildPosts, buildRoomGraph, ROOMS } from '../../src/bots/rooms.js';
import { openDoor } from '../../src/core/duel.js';
import { VANS } from '../../src/lick/tuning.js';
import { DOOR_DEFS } from '../../src/world/doors.js';
import { DUMMIES } from '../../src/combat/dummy.js';
import { vanPieces, buildLickMap, driverSeat, towardHouse, vanFrame } from '../../src/lick/world.js';
import { clearLine } from '../../src/bots/senses.js';

// two rooms side by side (a door between), a window to the outside, an outside door, a stair up to a loft over both
const TINY = `
title: Tiny
level 0 GROUND
..........
.########.
.#AA+BBB#.
.!AA#<<B+.
.########.
..........
..1....2..
level 1 LOFT

 ########
 #CCCCCC#
 #CCC__C#
 ########
rooms:
A WEST ROOM
B EAST ROOM
C LOFT
`;

test('a plan: wall lines take no metres, rooms are whole cells between wall centres', () => {
  const P = importPlan(TINY, { name: 'tiny' });
  const west = P.data.rooms.find(r => r.name === 'WEST ROOM'), east = P.data.rooms.find(r => r.name === 'EAST ROOM');
  // the outside column, then two cells: the west room spans 2.5..7.5 m between the wall lines' centres
  assert.deepEqual(west.box, [[2.5, 2.5], [7.5, 7.5]]);
  assert.deepEqual(east.box[0], [7.5, 2.5]);
  assert.equal(P.grid.thinC.filter(Boolean).length, 3, 'three wall columns (west, middle, east)');
  // walls are 0.2 m, centred on their line
  const walls = P.boxes.filter(b => b.name === 'outer-wall' && b.x1 - b.x0 < 0.3);
  assert.ok(walls.some(b => Math.abs(b.x0 - 2.4) < 1e-6 && Math.abs(b.x1 - 2.6) < 1e-6), 'the west wall on x 2.5');
  assert.ok(P.data.lot.x[0] === 0 && P.data.lot.z[0] === 0);
});

test('a plan: openings, glass, doors with leaves, stairs, vans; mistakes are warned', () => {
  const world = readMap(assembleMap({ name: 'tiny' }, { plan: TINY }));
  // a round through the window (glass) goes on; through the middle wall it stops (WALL); the outside wall is SOLID
  const at = (x, z, dx, dz) => world.castRound({ x, y: 1.5, z }, { x: dx, y: 0, z: dz }, 10);
  const win = at(4, 6.25, -1, 0);
  assert.equal(win[0].material, 'GLASS'); assert.equal(win[0].stops, false);
  assert.equal(at(5, 6.25, 1, 0)[0].material, 'WALL');
  // the doorway in the middle wall (the first row): a round at waist height goes through it
  assert.ok(!at(6.5, 3.75, 1, 0).some(h => h.stops && h.distance < 1.5), 'the doorway is open');
  // the outside door (east, beside the stair) has a leaf that swings in
  assert.equal(world.doors.list.length, 1);
  const d = world.doors.list[0];
  assert.equal(d.kind, 'swing'); assert.deepEqual(DOOR_DEFS[0].inward, [-1, 0]);
  // the walk map: from the west room, through the doorway, up the stair to the loft
  for (const dd of world.doors.list) openDoor(world.doors, dd);
  const nav = buildNavMap(world.colliders), posts = buildPosts(nav, world), graph = buildRoomGraph(nav, posts);
  for (const r of ['WEST ROOM', 'EAST ROOM', 'LOFT']) assert.ok(posts.some(p => p.room === r), `${r} reached`);
  const loft = graph.rooms.find(r => r.name === 'LOFT');
  assert.ok(loft.exits.some(e => ROOMS[e.to].name === 'EAST ROOM'), 'the stair joins the loft to the east room');
  // two vans, south of the house (the house at -z from them)
  assert.equal(VANS.length, 2); assert.ok(VANS.every(v => v.house === -1));
  // mistakes: an unknown character, a stair over no opening
  const bad = importPlan(TINY.replace('#AA+BBB#', '#AA?BBB#').replace(' #CCC__C#', ' #CCCCCC#').replace('.!AA#<<B+.', '.!AA#B<B+.'));
  assert.ok(bad.warnings.some(w => /"\?"/.test(w)), 'an unknown character');
  assert.ok(bad.warnings.some(w => /over a stair/.test(w)), 'a floor over a stair');
  assert.ok(bad.warnings.some(w => /too steep/.test(w)), 'a one-cell flight');
});

test('a plan: the legend and rooms sections; cover', () => {
  const P = parsePlan('legend:\nX = wall\nrooms:\nK KITCHEN #fa0\nP PATIO outside\n');
  assert.equal(P.legend.X, 'wall'); assert.equal(P.legend.K, 'floor');
  assert.deepEqual(P.rooms.map(r => [r.name, r.tint, r.outside]), [['KITCHEN', '#fa0', false], ['PATIO', null, true]]);
  const C = importPlan('level 0 G\n#####\n#A%A#\n#A&A#\n#####\nrooms:\nA ROOM\n');
  assert.ok(C.boxes.some(b => b.name === 'cover-low' && Math.abs(b.y1 - 1.0) < 1e-6 && b.cover === 'WOOD'));
  assert.ok(C.boxes.some(b => b.name === 'cover-tall' && b.y1 > 1.8));
});

test('House 1 behind the map loader: its data as it was in the code', () => {
  const world = loadMapNode('house1');
  assert.equal(active.name, 'house1');
  assert.deepEqual(VANS.map(v => [v.id, v.x, v.z]), [['street', -11.9, -1], ['yard', 0, -33]]);
  assert.deepEqual(DOOR_DEFS.map(d => d.item), [809, 709, 796, 660]);
  assert.equal(ROOMS.length, 16); assert.equal(DUMMIES.length, 3);
  assert.equal(world.doors.list.length, 4);
  assert.deepEqual(active.lot, { x: [-15, 15], z: [-40, 0], top: 7, bottom: -1 });
  assert.ok(mapNames().includes('house1') && mapNames().includes('sample'));
});

test('the sample map: every room on every level reached, three vans, loot spots on tables, four safes', () => {
  const L = loadMapData('sample');
  assert.deepEqual(L.plan.warnings.filter(w => !/stands east of the house/.test(w)), [], 'no warnings but the side van');
  const world = readMap(L);
  for (const d of world.doors.list) openDoor(world.doors, d);
  const nav = buildNavMap(world.colliders), posts = buildPosts(nav, world), graph = buildRoomGraph(nav, posts);
  assert.equal(posts.length, ROOMS.length, 'a post in every room');
  for (const lv of [-3, 0, 3]) assert.ok(posts.some(p => Math.abs(p.at.y - lv) < 0.1), `level ${lv} reached`);
  assert.equal(active.vans.length, 3);
  assert.ok(active.safes.length === 4 && active.lootSpots.length >= 20);
  // what's drawn is what's walked into: one collider per drawn box (the doors' leaves move on their own)
  assert.equal(world.colliders.boxes.length, L.plan.boxes.filter(b => !b.piece && !b.noCollide).length + 4);   // (a ramp's slope is drawn, not walked)
  assert.ok(graph.openings.length > 20);
});

test('THE LICK plays a round on the sample (two of its three vans)', async () => {
  process.env.MAP = 'sample';
  const { lickMatch, map } = await import('./lickKit.js');
  assert.equal(map.vans.length, 2);
  assert.ok(map.spots.length >= 20, `${map.spots.length} loot spots`);
  assert.ok(map.safes.length === 4 && map.safes.every(s => s.id >= 0), 'its four safes, each reached');
  const r = lickMatch({ crews: [['a'], ['b']], strategies: { a: 'looter', b: 'looter' }, seed: 7, rounds: 1, limit: 200 });
  assert.equal(r.L.rounds.length, 1);
  assert.ok(r.ev.banks > 0, 'someone banked');
});

test("ChatGPT's legend (THE FOREST MANSION's follow-up): walls in cells, F rooms by areas, U u stairs, a double-height hall", () => {
  const L = loadMapData('chatgpt-format');
  assert.deepEqual(L.plan.warnings.filter(w => !/stands west of the house/.test(w)), []);
  assert.equal(L.plan.grid.thinC.filter(Boolean).length, 0, 'no wall lines: walls run through their cells');
  // a wall cell keeps its 2.5 m: the outer west wall (column 5) is 0.2 m thick in the middle of x 12.5..15
  assert.ok(L.plan.boxes.some(b => /wall/.test(b.name) && Math.abs(b.x0 - 13.65) < 1e-6 && Math.abs(b.x1 - 13.85) < 1e-6));
  assert.ok(L.plan.boxes.some(b => b.name === 'hedge') && L.plan.boxes.some(b => b.name === 'tree-crown') && L.plan.boxes.some(b => b.name === 'water'));
  const world = readMap(L);
  assert.equal(world.doors.list.length, 3, 'E: three outside doors with leaves (D open frames, G a raised bay: none)');
  for (const d of world.doors.list) openDoor(world.doors, d);
  const nav = buildNavMap(world.colliders), posts = buildPosts(nav, world);
  for (const r of ['KITCHEN', 'DINING', 'HALL', 'BEDROOM', 'STUDY', 'GALLERY']) assert.ok(posts.some(p => p.room === r), `${r} reached`);
  assert.deepEqual(active.vans.map(v => v.id), ['back', 'front', 'service'], 'the vans north and south first');
  // the hall is double height: from its floor the eye sees up through the gallery's opening to the roof (no floor at 3 m)
  const up = world.castRound({ x: 30, y: 1.6, z: 26.25 }, { x: 0, y: 1, z: 0 }, 10);
  assert.ok(up[0].distance > 3, `the first thing over the hall is ${up[0].distance.toFixed(1)} m up`);
});

test('a van facing east or west: its body, its driver, its zone and its spawns follow it (the sample\'s side van)', () => {
  const world = loadMapNode('sample', m => vanPieces(m.vans));
  for (const d of world.doors.list) openDoor(world.doors, d);
  const nav = buildNavMap(world.colliders), posts = buildPosts(nav, world), graph = buildRoomGraph(nav, posts);
  const side = VANS.find(v => v.id === 'side'), F = vanFrame(side);
  assert.deepEqual(side.face, [-1, 0], 'east of the house, facing west');
  assert.ok(side.hz > side.hx && F.length === side.hz && F.depth === side.hx, 'long along z');
  const seat = driverSeat(side);
  assert.ok(seat.x < side.x && Math.abs(seat.z - side.z) < side.hz && seat.yaw === Math.PI / 2, `the driver on the house side, looking at it (${JSON.stringify(seat)})`);
  // its body blocks walking along its length, not beyond: a body can't stand 2 m north of its middle, can 3.5 m north
  const fits = z => world.colliders.pushOut({ x: side.x, z }, 0.3, 0.4, 1.8, 1) === 0;
  assert.ok(!fits(side.z - 2) && fits(side.z - 3.5));
  const lm = buildLickMap(nav, graph, world, [VANS[0], side]);
  assert.ok(lm.zones[1].length > 50, `its bank zone: ${lm.zones[1].length} spots`);
  assert.ok(lm.zones[1].every(s => nav.X[s] < side.x + side.hx + 2.3), 'banked from its house side and ends, not behind it');
  assert.equal(lm.spawns[1].length, 4);
  for (const p of lm.spawns[1]) assert.ok(towardHouse(side, p.x, p.z) <= side.hx + 1.5, 'its spawns not toward the house');
  assert.ok(Number.isFinite(lm.meanTrip[1]) && lm.meanTrip[1] > 10);
});

test('a hedge (HEDGE): rounds pass it weakened, sight does not', () => {
  const world = loadMapNode('chatgpt-format');
  // the hedge row on row 4, columns 6-8 (x 15-22.5, z 10-12.5): from the north at chest height
  const hits = world.castRound({ x: 18.75, y: 1.5, z: 8 }, { x: 0, y: 0, z: 1 }, 6);
  assert.equal(hits[0].material, 'HEDGE'); assert.equal(hits[0].stops, false);
  assert.ok(!clearLine(world, { x: 18.75, y: 1.6, z: 8 }, { x: 18.75, y: 1.6, z: 14 }), 'a bot can\'t see through it');
});

test('THE FOREST MANSION (ChatGPT 02.2, tools/maps/from-package.mjs): imports, every room reached, 40 loot spots, 4 safes', () => {
  const L = loadMapData('forest-mansion');
  assert.deepEqual(L.plan.warnings.filter(w => !/a window at row .* rooms on more than two sides|safe spot\(s\)/.test(w)), [], 'no warnings but its corner windows (its safes are map.json\'s)');
  const world = readMap(L);
  for (const d of world.doors.list) openDoor(world.doors, d);
  const nav = buildNavMap(world.colliders), posts = buildPosts(nav, world);
  for (const r of ROOMS) assert.ok(posts.some(p => p.room === r.name), `${r.name} reached`);
  assert.ok(posts.some(p => Math.abs(p.at.y - 3) < 0.1), 'the upper floor reached');
  assert.equal(active.lootSpots.length, 40);
  assert.deepEqual(active.safes.map(s => s.room), ['LEDGER STUDY', 'DINING ROOM', 'KEYS SALON', 'LOUNGE']);
  assert.deepEqual(active.lickVans, ['garden', 'fountain']);
});

test('thick floors (0.35 m slabs): 2 m or more over every stair step, on every plan map; rails have kerbs, slab edges a trim face', () => {
  for (const m of ['sample', 'chatgpt-format', 'forest-mansion']) {
    const B = loadMapData(m).plan.boxes;
    for (const s of B.filter(b => b.name === 'stair')) {
      const cx = (s.x0 + s.x1) / 2, cz = (s.z0 + s.z1) / 2;
      const over = B.filter(b => !b.noCollide && b.name !== 'stair' && b.y0 > s.y1 - 0.01 && b.x0 < cx + 0.3 && b.x1 > cx - 0.3 && b.z0 < cz + 0.3 && b.z1 > cz - 0.3);
      if (over.length) assert.ok(Math.min(...over.map(b => b.y0)) - s.y1 >= 2.0, `${m}: headroom over the step at ${cx.toFixed(1)}, ${s.y1.toFixed(2)}, ${cz.toFixed(1)}`);
    }
    const rails = B.filter(b => b.name === 'rail').length;
    assert.equal(B.filter(b => b.name === 'rail-kerb').length, rails, `${m}: a kerb under every rail`);
    assert.ok(B.filter(b => b.floor && !b.roof && b.sides).length > 0, `${m}: floors over a storey have trim faces`);
  }
});
