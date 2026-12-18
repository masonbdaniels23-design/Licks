// Design adapter. Call once before building the match world. Both crews use
// the same block seed and match index. Normal round swaps stay in THE LICK.
export function forMatch(plan, blockSeed, index) {
  if (!Number.isSafeInteger(blockSeed) || !Number.isInteger(index) || index < 0 || index > 2)
    throw new RangeError('Supply an integer block seed and a match index from 0 to 2');
  const { pairs, spots } = plan.vanRotation;
  const order = Object.keys(pairs);
  if (order.length !== 3) throw new Error('Expected three pairings');
  // A uniformly drawn integer 0..5 selects one of the six permutations.
  const n = ((blockSeed % 6) + 6) % 6;
  const first = order.splice(n % 3, 1)[0];
  if (n >= 3) order.reverse();
  const key = [first, ...order][index];
  const { lickVans, additionalCars } = pairs[key];
  const vans = lickVans.map(id => {
    const { cell, ...van } = spots.find(s => s.id === id);
    return van;
  });
  const parkedCars = [...plan.driveways.parkedCars, ...additionalCars].map(c => ({ ...c }));
  return { key, vans, lickVans: [...lickVans], parkedCars };
}

// Add solid car envelopes to a fresh vanPieces result for graybox checks.
export function withCars(pieces, cars) {
  cars.forEach((c, i) => {
    const body = {
      id: c.id, item: -100-i, cover: 'SOLID',
      x0: c.x-c.length/2, x1: c.x+c.length/2,
      y0: 0, y1: c.height,
      z0: c.z-c.width/2, z1: c.z+c.width/2,
    };
    pieces.walk.push(body);
    pieces.shots.push(body);
  });
  return pieces;
}
