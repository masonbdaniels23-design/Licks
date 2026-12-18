// THE DUEL (step 5): one against one in House 1, a round ends on a death, then both respawn at opposite ends of the house; the
// score counts the rounds. The outside doors start shut, as in the real rules (12-18; bots open or kick them); `doors: 'open'`
// starts them open (step 5's duel, and the tests that pit step 5's bot, which can't open them).
// Magazines and spares are a match's (no infinite reserves). Pure and headless: the page (src/main.js ?duel) and the tests
// (test/sim/duel.test.js: bot against bot) run the same thing.
//   createDuel(sim, [idA, idB], opts) -> duel: { step(dt), score, round, state, ... }
import { PLAN } from '../bots/tuning.js';

export const DUEL = {
  after: 2.5,        // s from a death to the next round
  // the house's two ends (x): east the garage, the bath and the kids' room; west the living and dining rooms and the west
  // room upstairs. Each round one player starts at a spot of one end, the other at the other end, the ends swapped each round.
  // yaw: facing into the house
  ends: {
    east: [
      { x: 8.5, y: 0.1, z: -12.5, yaw: Math.PI / 2 }, { x: 5.0, y: 0.5, z: -21.5, yaw: Math.PI / 2 },
      { x: 3.6, y: 3.5, z: -21.0, yaw: Math.PI / 2 }, { x: 8.0, y: 0.1, z: -18.0, yaw: Math.PI / 2 },
    ],
    west: [
      { x: -5.5, y: 0.5, z: -14.0, yaw: -Math.PI / 2 }, { x: -5.5, y: 0.5, z: -23.0, yaw: -Math.PI / 2 },
      { x: -5.0, y: 3.5, z: -17.0, yaw: -Math.PI / 2 }, { x: -5.0, y: 3.5, z: -24.0, yaw: -Math.PI / 2 },
    ],
  },
  doors: 'shut',     // 'shut' (the rules) or 'open'
  timeout: PLAN.timeout,   // s: a round with nobody down by then is a draw (the bot-vs-bot runs)
};

export function createDuel(sim, ids, { seed = 1, timeout = DUEL.timeout, floorOf = null, doors = DUEL.doors } = {}) {
  let r = seed >>> 0 || 1;
  const rnd = () => { r ^= r << 13; r >>>= 0; r ^= r >>> 17; r ^= r << 5; r >>>= 0; return r / 4294967296; };
  const duel = {
    ids, score: Object.fromEntries(ids.map(id => [id, 0])), draws: 0,
    round: 0, state: 'live', t: 0, overAt: 0, winner: null, rounds: [],   // rounds: [{ n, winner, time, by, zone, gun }]
    start() { duel.round++; duel.t = 0; duel.state = 'live'; duel.winner = null;
      sim.resetRound();
      if (doors === 'open') for (const d of sim.world.doors.list) openDoor(sim.world.doors, d);
      const east = duel.round % 2 === 1 ? 0 : 1;   // who starts east, swapped each round
      ids.forEach((id, k) => {
        const end = (k === east) ? DUEL.ends.east : DUEL.ends.west, at = { ...end[Math.floor(rnd() * end.length)] };
        if (floorOf) at.y = floorOf(at);
        sim.spawn(sim.player(id), at);
      });
      sim.events.push({ type: 'round', n: duel.round });
    },
    // after a sim step: a death ends the round; a round's end waits DUEL.after s, then the next
    step(dt) {
      duel.t += dt;
      if (duel.state === 'live') {
        const down = ids.map(id => sim.player(id)).filter(p => !p.alive);
        if (down.length || duel.t >= timeout) {
          const alive = ids.filter(id => sim.player(id).alive);
          duel.winner = down.length && alive.length === 1 ? alive[0] : null;
          if (duel.winner) duel.score[duel.winner]++; else duel.draws++;
          const last = down[0]?.lastHit;
          duel.rounds.push({ n: duel.round, winner: duel.winner, time: duel.t, timeout: !down.length, by: last?.by, zone: last?.zone, gun: last?.gun });
          duel.state = 'over'; duel.overAt = duel.t;
          sim.events.push({ type: 'round-over', n: duel.round, winner: duel.winner });
        }
      } else if (duel.t - duel.overAt >= DUEL.after) duel.start();
    },
  };
  return duel;
}

// an outside door swung (or rolled) open at once, as the audit opens them
export function openDoor(doors, d) {
  doors.open(d); d.t = 1; d.state = 'opening';
  doors.update(0); doors.events.length = 0;
}
