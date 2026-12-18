// node tools/duel/compare.mjs [level] [seeds]: the game's bot against the frozen step-5 bot (test/sim/baseline/botStep5.js) at
// the same difficulty, `seeds` x 8 rounds, sides swapped each seed, doors open (step 5's bot can't open one): wins, deaths it
// didn't see coming (surprised: first hit before it had noticed its killer), deaths caught moving (walking, not fighting, when
// first hit), what the smarter bot did, its think time.
// node tools/duel/compare.mjs --order hard,regular [seeds]: the game's bot against itself at two difficulties, doors shut.
// P='{"peek":0}' overrides the level's PLAY numbers (an ablation). docs/LICKS_BOTS.md "Measured".
import { botDuel } from '../../test/sim/duelKit.js';
import { PLAY, DIFFICULTY } from '../../src/bots/tuning.js';

const order = process.argv[2] === '--order', level = order ? process.argv[3] : process.argv[2] || 'regular';
const seeds = Number(process.argv[order ? 4 : 3]) || 20;
if (process.env.P) for (const l of (order ? level.split(',') : [level])) Object.assign(PLAY[DIFFICULTY[l]], JSON.parse(process.env.P));
if (order) {
  const p = level.split(','), w = [0, 0], doors = [0, 0];
  for (let seed = 1; seed <= seeds; seed++) {
    const r = botDuel(seed % 2 ? p : [p[1], p[0]], seed * 13, 8, { doors: 'shut' });
    const A = seed % 2 ? 'a' : 'b', B = seed % 2 ? 'b' : 'a';
    w[0] += r.duel.score[A]; w[1] += r.duel.score[B];
    for (const b of r.bots) { doors[0] += b.stats.opens; doors[1] += b.stats.kicks; }
  }
  console.log(`${p[0]} ${w[0]} - ${w[1]} ${p[1]} (doors shut: opened ${doors[0]}, kicked ${doors[1]})`);
} else {
  const w = [0, 0], sur = [0, 0], mov = [0, 0], dn = [0, 0], st = {}, ms = [];
  for (let seed = 1; seed <= seeds; seed++) {
    const flip = seed % 2 === 0, r = botDuel([level, level], seed * 31, 8, { brains: flip ? ['step5', 'smart'] : ['smart', 'step5'], doors: 'open' });
    const S = flip ? 'b' : 'a', O = flip ? 'a' : 'b';
    w[0] += r.duel.score[S]; w[1] += r.duel.score[O];
    for (const [k, id] of [[0, S], [1, O]]) for (const d of r.deaths[id]) { dn[k]++; if (d.surprised) sur[k]++; if (d.moving) mov[k]++; }
    for (const [k, v] of Object.entries(r.bots.find(b => b.id === S).stats)) st[k] = (st[k] || 0) + v;
    ms.push(...r.ms);
  }
  ms.sort((a, b) => a - b);
  console.log(`${level}: smart ${w[0]} - ${w[1]} step 5; surprised deaths ${sur[0]}/${dn[0]} vs ${sur[1]}/${dn[1]}; caught moving ${mov[0]} vs ${mov[1]}`);
  console.log(`  the smart bot: ${Object.entries(st).map(([k, v]) => `${k} ${Math.round(v)}`).join(', ')}`);
  console.log(`  think: mean ${(ms.reduce((a, b) => a + b, 0) / ms.length * 1000).toFixed(0)} us, p99 ${(ms[Math.floor(ms.length * 0.99)] * 1000).toFixed(0)} us, most ${ms.at(-1).toFixed(1)} ms`);
}
