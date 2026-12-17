import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ColliderSet, rayBox } from '../../src/world/colliders.js';

const near = (a, b, e = 1e-6) => Math.abs(a - b) < e;

test('a body is pushed out of a box, turned or not', () => {
  const set = new ColliderSet();
  set.add({ cx: 0, cy: 1, cz: 0, hx: 1, hy: 1, hz: 0.1 });
  set.add({ cx: 10, cy: 1, cz: 0, hx: 1, hy: 1, hz: 0.1, yaw: Math.PI / 2 });   // runs along z
  set.build();
  const p = { x: 0, z: 0.25 };
  set.pushOut(p, 0.3, 0.3, 1.8);
  assert.ok(near(p.z, 0.4, 1e-4), `pushed to the face plus the radius (${p.z})`);
  const q = { x: 10.2, z: 0.5 };
  set.pushOut(q, 0.3, 0.3, 1.8);
  assert.ok(near(q.x, 10.4, 1e-4), `the turned box pushes along x (${q.x})`);
  const r = { x: 0, z: 0.25 };
  assert.equal(set.pushOut(r, 0.3, 2.5, 4), 0, 'a box below the body band is stepped over, not pushed');
});

test('floors and ceilings under and over a footprint', () => {
  const set = new ColliderSet();
  set.add({ cx: 0, cy: -0.05, cz: 0, hx: 5, hy: 0.05, hz: 5 });       // floor, top 0
  set.add({ cx: 0, cy: 0.1, cz: 2, hx: 0.5, hy: 0.1, hz: 0.5 });      // a step, top 0.2
  set.add({ cx: 0, cy: 2.6, cz: 0, hx: 5, hy: 0.1, hz: 5 });          // ceiling, bottom 2.5
  set.build();
  assert.equal(set.floorAt(0, 0, 0.2, 0.3), 0);
  assert.ok(near(set.floorAt(0, 2, 0.2, 0.3), 0.2));
  assert.ok(near(set.ceilingAt(0, 0, 0.2, 1.8), 2.5));
});

test('rays hit the nearest box', () => {
  const set = new ColliderSet();
  const a = set.add({ cx: 0, cy: 1, cz: -3, hx: 1, hy: 1, hz: 0.1, cover: 'WOOD' });
  set.add({ cx: 0, cy: 1, cz: -6, hx: 1, hy: 1, hz: 0.1, cover: 'SOLID' });
  set.build();
  const hit = set.raycast(0, 1, 0, 0, 0, -1, 10);
  assert.equal(hit.box, a);
  assert.ok(near(hit.t, 2.9, 1e-4));
  assert.equal(set.raycast(0, 1, 0, 0, 0, 1, 10), null);
  assert.equal(rayBox(a, 0, 5, 0, 0, 0, -1, 10), null, 'over the box misses');
});
