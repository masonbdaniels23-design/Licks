import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createLoop } from '../../src/core/loop.js';

test('the loop steps at a fixed rate whatever the frame time', () => {
  let steps = 0;
  const loop = createLoop({ hz: 60, step: dt => { steps++; assert.equal(dt, 1 / 60); } });
  loop.advance(1 / 30); assert.equal(steps, 2);
  loop.advance(1 / 120); loop.advance(1 / 120); assert.equal(steps, 3);
  loop.advance(10); assert.ok(steps <= 3 + 8, 'a stall does not spiral');
});
