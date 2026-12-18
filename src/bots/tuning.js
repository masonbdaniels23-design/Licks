// Every bot number (docs/LICKS_GAMEPLAY.md section 10; the read-through: docs/research_notes/LICKS bots/). PROPOSED, to tune
// with test/sim/bots.test.js's measures. A bot has only the player's controls (the owner, 12-18): it writes the same command a
// keyboard and mouse do, and its look turns no faster than `turn` deg/s. Its rounds are a player's rounds; a tier differs only
// in how many of them land and how well it plays.

export const SENSE = {
  fov: 90,            // deg across: what a bot sees in front of it (SLIDE CITY '04's arena men)
  near: 1.6,          // m: closer than this it notices you all round
  hear: { run: 9, walk: 3 },   // m footsteps carry (crouched or slow: silent); shots, kicks and doors carry their own radius
  hearError: 0.18, hearErrorMax: 4,   // a heard spot is off by this share of its distance, at most this many m
  memory: 1.5,        // s it keeps acting on where it last saw you; seen again sooner, it reacts in `reacquire` of its time
  reacquire: 0.4,
};

// per tier: reaction s (seen before it acts), turn deg/s (its hand's fastest), approach s (how fast it closes on its point:
// the look eases in, so a turn starts fast and ends slow), error deg (its first aim's miss, one sigma), floor deg (what's
// left once settled; both plus `spot` m measured at the target, so a close fight is no sure thing), settle s (how fast the miss shrinks while it keeps you in view), head (share of picks at the head),
// recoil (share of its gun's kick it pulls back down), tap s (between trigger presses), burst (rounds held on an automatic),
// tol deg (how close to where it means to aim before it fires), ads m (sights from this far; Infinity never), fast (share of
// reloads it finishes in the window)
export const TIERS = {
  LOOKOUT: { reaction: 0.45, turn: 360, approach: 0.14, error: 4.0, floor: 1.5, spot: 0.30, settle: 1.2, head: 0.10, recoil: 0.3, tap: 0.34, burst: 6, tol: 1.2, ads: Infinity, fast: 0 },
  CREW:    { reaction: 0.30, turn: 540, approach: 0.10, error: 3.0, floor: 0.9, spot: 0.22, settle: 0.9, head: 0.25, recoil: 0.6, tap: 0.24, burst: 4, tol: 0.8, ads: 4, fast: 0.5 },
  OG:      { reaction: 0.20, turn: 720, approach: 0.08, error: 2.2, floor: 0.5, spot: 0.16, settle: 0.6, head: 0.40, recoil: 0.85, tap: 0.17, burst: 3, tol: 0.5, ads: 2.5, fast: 0.9 },
};
// Measured on a standing man (12-18, node .verify-style runs in test/sim/bots.test.js): the share of rounds that land, C9 / Draco
//   at 4 m:  LOOKOUT 39 / 17%, CREW 52 / 35%, OG 77 / 75%
//   at 8 m:  LOOKOUT 17 /  7%, CREW 41 / 31%, OG 55 / 49%
//   at 12 m: LOOKOUT 14 /  3%, CREW 31 / 17%, OG 41 / 40%
// LOOKOUT sprays from the hip (its bursts bloom); CREW and OG raise the sights from 4 / 2.5 m and keep their bursts short.
// each bot of a tier is its own: every number above scaled by up to +-VARY (its seed), so two CREW bots don't shoot alike
export const VARY = 0.15;
