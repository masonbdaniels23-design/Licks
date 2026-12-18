// THE LICK's balance runs (docs/LICKS_LICK.md): bot matches, in parallel, by strategy pair and van; prints the measures the
// design asks for: the looter against the camper (60/40 or better), each van's round win rate (50 within 3), deaths within 5 s
// of a respawn (under 5%), trip times, bags intercepted, round length.
//   [MAP=<name>] node tools/lick/balance.mjs [matches per pairing, 12] [mode 1v1|2v2] [level regular] [onehand 1|0: RULES.bagOneHand] [pairs, e.g. mixed-mixed]
//   (MAP: any map, assets/maps/<name>/; House 1 by default; the workers inherit it)
//   (a worker: node tools/lick/balance.mjs --one <json>)
import { fork } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import os from 'node:os';
import { loadMapData } from '../../src/world/mapNode.js';

const self = fileURLToPath(import.meta.url);

if (process.argv[2] === '--one') {
  const job = JSON.parse(process.argv[3]);
  const { lickMatch } = await import('../../test/sim/lickKit.js');
  const out = [];
  for (const m of job.matches) {
    const r = lickMatch({ crews: m.crews, strategies: m.strategies, levels: m.levels, seed: m.seed, rules: m.rules });
    const L = r.L;
    out.push({
      key: m.key, seed: m.seed, sides: m.sides, winner: L.matchWinner ?? null, score: L.score,
      rounds: L.rounds.map(x => ({ banked: x.banked, winner: x.winner, vans: x.vans, length: x.length, safe: x.safe })),
      stats: { ...L.stats, trips: L.stats.trips.map(t => t.t) }, ms: r.ms.reduce((a, b) => Math.max(a, b), 0), ev: { shots: r.ev.shots, through: r.ev.through, blind: r.ev.blind },
    });
  }
  process.send(out);
  process.exit(0);
}

const N = Number(process.argv[2] || 12), mode = process.argv[3] || '1v1', level = process.argv[4] || 'regular', oneHand = process.argv[5] !== '0';
const crews = mode === '2v2' ? [['a1', 'a2'], ['b1', 'b2']] : [['a'], ['b']];
const ALL = [['looter', 'camper'], ['looter', 'mixed'], ['mixed', 'camper'], ['mixed', 'mixed']];
const PAIRS = process.argv[6] ? ALL.filter(p => process.argv[6].split(',').includes(p.join('-'))) : ALL;   // (6th: only these, e.g. mixed-mixed)
const matches = [];
for (const [s0, s1] of PAIRS) for (let k = 0; k < N; k++) {
  // half the matches each way round, so a side's first van doesn't count for its strategy
  const sides = k % 2 ? [s1, s0] : [s0, s1];
  const strategies = {}, levels = {};
  crews.forEach((ids, c) => ids.forEach(id => { strategies[id] = sides[c]; levels[id] = level; }));
  matches.push({ key: `${s0}-${s1}`, sides, crews, strategies, levels, rules: { bagOneHand: oneHand }, seed: 1000 + k * 7 + ALL.findIndex(p => p[0] === s0 && p[1] === s1) * 101 });
}
const W = Math.max(1, os.cpus().length), jobs = Array.from({ length: W }, () => []);
matches.forEach((m, i) => jobs[i % W].push(m));
const t0 = performance.now();
const results = (await Promise.all(jobs.filter(j => j.length).map(j => new Promise((res, rej) => {
  const c = fork(self, ['--one', JSON.stringify({ matches: j })]);
  c.on('message', res); c.on('error', rej);
})))).flat();

const pct = (a, b) => b ? `${(100 * a / b).toFixed(1)}%` : '-';
const avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN;
const q = (a, f) => { const s = a.slice().sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(f * s.length))] : NaN; };
const MAP = process.env.MAP || 'house1', MD = loadMapData(MAP).data;
const VAN_NAMES = process.env.LICK_VANS ? process.env.LICK_VANS.split(',') : MD.lickVans || MD.vans.slice(0, 2).map(v => v.id);   // (LICK_VANS=<id>,<id>: those two)
console.log(`THE LICK balance${MAP === 'house1' ? '' : ` on ${MAP}`}: ${mode}, ${level}, one hand on the bag ${oneHand ? 'on' : 'off'}, ${results.length} matches in ${((performance.now() - t0) / 1000).toFixed(0)} s`);
for (const [s0, s1] of PAIRS) {
  const R = results.filter(r => r.key === `${s0}-${s1}`);
  let w0 = 0, w1 = 0, d = 0, rw0 = 0, rw1 = 0, rd = 0;
  for (const r of R) {
    const c0 = r.sides.indexOf(s0);
    if (r.winner == null) d++; else if (r.winner === c0) w0++; else w1++;
    for (const x of r.rounds) { if (x.winner == null) rd++; else if (x.winner === c0) rw0++; else rw1++; }
  }
  console.log(`  ${s0} v ${s1}: matches ${w0}-${w1} (${d} drawn), rounds ${rw0}-${rw1} (${rd} drawn): ${s0} ${pct(rw0, rw0 + rw1)} of decided rounds`);
}
// each van's round win rate (by the van the round's winner drove)
const vw = [0, 0]; let rounds = 0, draws = 0;
for (const r of results) for (const x of r.rounds) { rounds++; if (x.winner == null) draws++; else vw[x.vans[x.winner]]++; }
console.log(`  vans: ${VAN_NAMES[0] === 'street' ? 'street' : VAN_NAMES[0]} ${pct(vw[0], vw[0] + vw[1])}, ${VAN_NAMES[1] === 'yard' ? 'back yard' : VAN_NAMES[1]} ${pct(vw[1], vw[0] + vw[1])} of ${vw[0] + vw[1]} decided rounds (${draws} drawn of ${rounds})`);
{ // the vans' split by the round's safe (none, or its room): where a van's edge comes from
  const by = {};
  for (const r of results) for (const x of r.rounds) if (x.winner != null) { const k = x.safe ? x.safe.room + (x.safe.opened ? '' : ' (shut)') : 'no safe'; (by[k] ||= [0, 0])[x.vans[x.winner]]++; }
  console.log(`  vans by the safe: ${Object.entries(by).map(([k, [a, b]]) => `${k} ${a}-${b}`).join(', ')}`);
}
// crew 0 drives the street van in rounds 1, 3, 5 and short matches have more odd rounds: a crew's edge (the step order) reads as a
// van's; split them: crew 0's win rate on each van -> the van's edge (half the gap) and the crew's (the mean's excess)
const cv = { street: [0, 0], yard: [0, 0] };
for (const r of results) for (const x of r.rounds) { if (x.winner == null) continue; const k = x.vans[0] === 0 ? 'street' : 'yard'; cv[k][1]++; if (x.winner === 0) cv[k][0]++; }
const ps = cv.street[0] / Math.max(1, cv.street[1]), py = cv.yard[0] / Math.max(1, cv.yard[1]);
console.log(`  split: crew 0 wins ${(100 * ps).toFixed(1)}% on ${VAN_NAMES[0]} (${cv.street[1]}), ${(100 * py).toFixed(1)}% on ${VAN_NAMES[1]} (${cv.yard[1]}) -> ${VAN_NAMES[0]}'s edge ${(50 * (ps - py)).toFixed(1)} points, crew 0's ${(100 * ((ps + py) / 2 - 0.5)).toFixed(1)}`);
const S = k => results.reduce((a, r) => a + r.stats[k], 0);
console.log(`  deaths ${S('deaths')}, within 5 s of a respawn ${S('quickDeaths')} (${pct(S('quickDeaths'), S('deaths'))})`);
const trips = results.flatMap(r => r.stats.trips);
console.log(`  trips (grab to bank) ${trips.length}: median ${q(trips, 0.5).toFixed(1)} s, p90 ${q(trips, 0.9).toFixed(1)} s; banks ${S('banks')}`);
console.log(`  bags intercepted ${S('intercepted')} ($${S('interceptedValue')}); throws ${S('throws')}, snaps ${S('snaps')}, bonks ${S('bonks')}`);
const lens = results.flatMap(r => r.rounds.map(x => x.length));
// round totals, and THE SAFE: how often a round had it, was it opened, by the round's winner, and did it decide the round
const allRounds = results.flatMap(r => r.rounds), safeR = allRounds.filter(x => x.safe), opened = safeR.filter(x => x.safe.opened);
console.log(`  banked a round (both crews): mean $${avg(allRounds.map(x => x.banked[0] + x.banked[1])).toFixed(0)}, the winner's $${avg(allRounds.filter(x => x.winner != null).map(x => x.banked[x.winner])).toFixed(0)}`);
console.log(`  the safe: ${safeR.length} of ${allRounds.length} rounds (${pct(safeR.length, allRounds.length)}), opened in ${opened.length} (${pct(opened.length, safeR.length)}), by the round's winner ${opened.filter(x => x.safe.by === x.winner).length}; it decided ${safeR.filter(x => x.safe.decided).length} rounds (${pct(safeR.filter(x => x.safe.decided).length, safeR.length)} of its rounds); banked from it a round it opened: $${avg(opened.map(x => x.safe.banked[0] + x.safe.banked[1])).toFixed(0)}`);
console.log(`  round length: mean ${avg(lens).toFixed(0)} s (overtime past 180: ${lens.filter(l => l > 180.05).length}); first contact mean ${avg(results.map(r => r.stats.firstContact).filter(x => x != null)).toFixed(0)} s`);
{ const E = k => results.reduce((a, r) => a + r.ev[k], 0); console.log(`  through cover (bots firing at a man they lost behind a hedge or thin cover): ${E('through')} of ${E('shots')} bot rounds (${pct(E('through'), E('shots'))}); hurt by a bot that never saw them: ${E('blind')}`); }
console.log(`  bot think max ${Math.max(...results.map(r => r.ms)).toFixed(1)} ms`);
