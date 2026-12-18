// Every bot number (docs/LICKS_GAMEPLAY.md section 10; the read-through: docs/research_notes/LICKS bots/). PROPOSED, to tune
// with test/sim/bots.test.js's measures. A bot has only the player's controls (the owner, 12-18): it writes the same command a
// keyboard and mouse do, and its look turns no faster than `turn` deg/s. Its rounds are a player's rounds; a tier differs only
// in how many of them land and how well it plays.
import { active } from '../world/active.js';

export const SENSE = {
  fov: 90,            // deg across: what a bot sees in front of it (SLIDE CITY '04's arena men)
  near: 1.6,          // m: closer than this it notices you all round
  hear: { run: 9, walk: 3 },   // m footsteps carry (crouched or slow: silent); shots, kicks and doors carry their own radius
  hearError: 0.18, hearErrorMax: 4,   // a heard spot is off by this share of its distance, at most this many m
  // through walls (12-18): each wall (or shut door) between cuts how far a sound carries to `wallCarry` of it and widens the
  // error by `wallError` (a doorway between: clear)
  wallCarry: 0.55, doorCarry: 0.75, wallError: 1.2,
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
  OG:      { reaction: 0.23, lag: 0.07, turn: 720, approach: 0.08, error: 2.2, floor: 0.8, spot: 0.25, settle: 0.6, head: 0.40, recoil: 0.90, tap: 0.20, burst: 4, tol: 0.5, ads: 2.5, fast: 0.9 },
};
// Measured (12-18, 16 seeds of 4 s, the C9): the share of rounds that land on a man standing / strafing hard side to side
//   at 4 m:  LOOKOUT 45 / 17%, CREW 49 / 17%, OG 69 / 33%
//   at 8 m:  LOOKOUT 25 / 10%, CREW 47 /  8%, OG 57 / 19%
//   at 12 m: LOOKOUT 16 /  9%, CREW 36 / 12%, OG 48 / 20%
// (a strafe that reverses beats its tracking lag: the player's way to outplay it)
// LOOKOUT sprays from the hip (its bursts bloom); CREW and OG raise the sights from 4 / 2.5 m and keep their bursts short.
// the duel's difficulty presets (the owner, 12-18: easy / regular / hard, regular the default): the three tiers above
export const DIFFICULTY = { easy: 'LOOKOUT', regular: 'CREW', hard: 'OG' };
export const LEVELS = ['easy', 'regular', 'hard'];

// how it plays (step 5), per tier: strafe s of a side-step in a fight (0: it plants its feet), plant s it stands between
// side-steps (to shoot: moving opens the spread), push (share of the
// time it pushes a man it heard reloading or has hurt badly), cover (share of reloads it takes behind cover, CS bots' 25 + 100 x
// skill %), swap (switches to the pistol instead of reloading mid-fight, CS bots above skill 0.5), hold s (how long it holds an
// angle at a post), sprint (it runs between posts)
export const PLAY = {
  LOOKOUT: { strafe: 0, plant: 0, push: 0.3, cover: 0.3, swap: 0, hold: 3.5, sprint: false, low: 0,
    place: 0.6, exits: 1, weighted: false, slice: 0.3, peek: 0.25, peeks: 1, crouch: 0, kick: 0.2, ambush: 0.25, hurt: 0 },
  CREW:    { strafe: 0.5, plant: 0.6, push: 0.7, cover: 0.65, swap: 0.5, hold: 2.5, sprint: true, low: 50,
    place: 1, exits: 2, weighted: true, slice: 0.8, peek: 0.65, peeks: 2, crouch: 0.5, kick: 0.6, ambush: 0.6, hurt: 0.5 },
  OG:      { strafe: 0.4, plant: 0.5, push: 0.9, cover: 0.95, swap: 0.9, hold: 2.0, sprint: true, low: 60,
    place: 1, exits: 3, weighted: true, slice: 1, peek: 0.9, peeks: 3, crouch: 0.9, kick: 0.9, ambush: 0.9, hurt: 0.7 },
};
// THE SMARTER BOT (12-18, the planning session's list), per tier above: place (how much of crosshair placement's edge it gets:
// SMART.placed), exits (how many of the ways out of the room it lost you
// in it checks), weighted (by your last heading and the sounds since; else in any order), slice (share of rooms it enters
// pre-aiming the corners and doorways it can't see yet), peek (share of lost fights it peeks a corner instead of walking out
// at you), peeks (how many peeks before it hunts), crouch (share of fights it crouches behind low cover that still lets it see
// you), kick (share of doors it kicks when chasing; else the slow quiet open), ambush (share of heard approaches it holds the
// doorway you'll come through), hurt (share of times it breaks the line when hurt and comes back from a new angle)
// THROUGH COVER (step 8, 12-18): a man it saw (noticed) go behind a hedge or thin cover (wood, soft) a moment ago: it fires a
// short string at where it last saw him, a step along his heading, when a round would get there through what's between (never
// a wall, at most two layers, enough left to hurt). It never fires at a man it never saw: only its memory of him, never him.
export const THROUGH = {
  after: 0.2,          // s after losing sight before it starts (a beat: did he just duck?)
  memory: 1.6,         // s after losing sight it still fires
  lead: 0.35,          // s of his last heading it adds (where he was going), at most
  kept: 0.35,          // the least share of a round's damage that must get there
  rounds: { auto: 6, semi: 3, pellets: 1 },   // a string's rounds (each memory once)
  pelletRange: 8,      // m: the 870 only this close
  chance: { LOOKOUT: 0.35, CREW: 0.75, OG: 1 },   // the share of lost men it does it for, by tier
};
export const SMART = {
  peekWindow: 3.5,     // s after losing you it may peek for you; after that it hunts
  peekReach: [0.9, 3.0],   // m from where it stands to a spot it peeks from
  peekHold: [0.5, 0.9],    // s it holds a peek
  peekWait: [0.5, 1.1],    // s it waits back in cover between peeks
  repeek: 1.2,         // m: a peek within this of one it made in the last few seconds is the same angle (not again at once)
  hurtLoss: 60,        // HP lost inside 1.5 s that counts as hurt (or its tier's `low`)...
  hurtBehind: 30,      // ...and only when it's losing the exchange: it has lost this much more than its hitmarkers say it dealt
  hurtAway: 2.5,       // m from where it was hurt that its next angle must be
  hunt: 12,            // s of hunting the ways you could have gone
  huntLook: 0.9,       // s it looks through each way out
  ambushReach: 14,     // m: a heard step closer than this it may wait for at the doorway
  ambushHold: [2.5, 4.0],  // s it holds the doorway (renewed while it still hears you coming)
  slice: 4.5,          // m from a doorway it starts slicing the room beyond
  sliceEvery: 0.2,     // s between picks of the corner to pre-aim
  sliceNear: 2.5,      // m: further from the doorway it pre-aims the doorway itself; nearer, the edges it's about to clear
  sliceSpan: 50,       // deg off its way in an edge may be (its view cone keeps the way ahead)
  door: { stand: 1.1, wait: 2.6 },   // m from a shut door's middle it stands to open it; s it waits for it at most
  bag: active.bagRooms,   // the rooms patrolled more: the map's (House 1's bag spots' rooms: the bedroom, the garage, the kitchen)
  unchecked: 4,        // x the patrol weight of a room it hasn't checked this round
  stale: 30, staleStart: 30,   // s: a room's patrol weight grows with (time since checked / stale) squared; unchecked, from -staleStart
  // crosshair placement: a man showing up within `placed` deg of where it aims is noticed in up to (1 - placedReact) of its
  // reaction time (never under SENSE.reactMin) and its first miss shrinks by up to placedAim (what pre-aiming buys a person)
  placed: 12, placedReact: 0.3, placedAim: 0.6,
};
// the fight plan's shared numbers
export const PLAN = {
  search: 9,           // s it keeps hunting where it last saw or heard you before it goes back to patrolling
  heard: 6,            // s a heard sound stays worth walking to
  hurt: 100,           // damage it has dealt to you (its hitmarkers) past which it pushes
  coverReach: 7,       // m it looks for cover within
  replan: 1.2,         // s between re-plans of a path to a moving goal
  arrive: 0.35,        // m from a path's point that counts as there
  stuck: 1.0,          // s with a path and under 0.25 m walked: stuck (it re-plans, then side-steps)
  late: 6, latePace: 1.5,   // a path is due in its length / latePace s + late; past that its goal is given up
  sweep: 0.9,          // s per look when it checks a spot or holds an angle
  glance: 0.4,         // s per glance into a room's corner
  roundHold: [1, 4],   // s it holds its spawn's best angle at a round's start
  timeout: 150,        // s a duel round may last before it's called a draw (bot vs bot runs)
};

// each bot of a tier is its own: every number above scaled by up to +-VARY (its seed), so two CREW bots don't shoot alike
export const VARY = 0.15;
