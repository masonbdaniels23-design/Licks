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
  reactMin: 0.18,     // s: no bot reacts faster than this, however lucky its draw (the aim notes: under ~180 ms reads as a cheat)
  reactVary: 0.2,     // each sighting's reaction is its tier's +- this share (the same reaction every time reads robotic)
  refocus: 100,       // deg/s: a turn faster than this throws its settled aim back toward a fresh miss (CS bots' focus)
};

// per tier: reaction s (seen before it acts), lag s (it aims where you were this long ago: a strafe that reverses beats it),
// turn deg/s (its hand's fastest), approach s (how fast it closes on its point:
// the look eases in, so a turn starts fast and ends slow), error deg (its first aim's miss, one sigma), floor deg (what's
// left once settled; both plus `spot` m measured at the target, so a close fight is no sure thing), settle s (how fast the miss shrinks while it keeps you in view), head (share of picks at the head),
// recoil (share of its gun's kick it pulls back down), tap s (between trigger presses), burst (rounds held on an automatic),
// tol deg (how close to where it means to aim before it fires), ads m (sights from this far; Infinity never), fast (share of
// reloads it finishes in the window)
export const TIERS = {
  LOOKOUT: { reaction: 0.42, lag: 0.18, turn: 360, approach: 0.14, error: 4.0, floor: 1.5, spot: 0.30, settle: 1.2, head: 0.10, recoil: 0.3, tap: 0.34, burst: 6, tol: 1.2, ads: Infinity, fast: 0 },
  CREW:    { reaction: 0.30, lag: 0.13, turn: 540, approach: 0.10, error: 3.0, floor: 1.3, spot: 0.32, settle: 0.9, head: 0.25, recoil: 0.6, tap: 0.24, burst: 4, tol: 0.8, ads: 4, fast: 0.5 },
  OG:      { reaction: 0.23, lag: 0.09, turn: 720, approach: 0.08, error: 2.2, floor: 0.8, spot: 0.25, settle: 0.6, head: 0.40, recoil: 0.85, tap: 0.17, burst: 3, tol: 0.5, ads: 2.5, fast: 0.9 },
};
// Measured (12-18, 16 seeds of 4 s, the C9): the share of rounds that land on a man standing / strafing hard side to side
//   at 4 m:  LOOKOUT 45 / 17%, CREW 49 / 17%, OG 69 / 33%
//   at 8 m:  LOOKOUT 25 / 10%, CREW 47 /  8%, OG 57 / 19%
//   at 12 m: LOOKOUT 16 /  9%, CREW 36 / 12%, OG 48 / 20%
// (a strafe that reverses beats its tracking lag: the player's way to outplay it)
// LOOKOUT sprays from the hip (its bursts bloom); CREW and OG raise the sights from 4 / 2.5 m and keep their bursts short.
// each bot of a tier is its own: every number above scaled by up to +-VARY (its seed), so two CREW bots don't shoot alike
export const VARY = 0.15;
