// THE LICK (step 6), every number in one place. The design: drill-city claude/licks-planning docs/licks/THE_LICK.md, section 0
// (v1, "simple enough to get in one match", with its clarity and fun pass) winning over the rest; the numbers from
// research/THE_LICK_MECHANICS.md unless marked. All PROPOSED, for the bots to test first and the owner to tune by playing.
// docs/LICKS_LICK.md has the rules as built and what was measured.
import { active } from '../world/active.js';

export const LICK = {
  round: 180,            // s a round lasts (section 0: 3:00)
  cops: 30,              // s at the end with the siren and no respawns
  overtime: 5,           // s a carrier at (or within `overtimeReach` m of) his van as the clock ends still has to bank
  overtimeReach: 5,
  winRounds: 3,          // first to 3 round wins; the vans swap sides every round
  after: 4,              // s between a round's end (the recap) and the next
  buy: 15,               // s in the van before each round when the match has a budget tier (src/lick/buy.js): frozen, buying
  startHold: 0,          // s frozen at a round's start (none: the rule card is dismissed by moving)
};

// At your van's rear doors, once per approach, even with an empty bag.
export const TRUNK = { reach: 1.5, pistolMags: 3 };

// THE BAG: a value bar (section 0: no slots, each item fills it by its value)
export const BAG = {
  cap: 1200,             // $ a full bag holds (about 10 ordinary items)
  slowFull: 0.75,        // pace at a full bag (falls in a line from 1 empty)
  noSprintPast: 0.5,     // no sprint past half full
  loudFull: 1.6,         // footsteps carry this much further at full (in a line from 1)
  bank: 0.5,             // s at your van to toss it in; any damage cancels it
  vanReach: 2.2,         // m from the van's body that counts as at the van (its doors, both sides and the back)
  grabReach: 2.0,        // m from the eye an item can be grabbed (looked at)
  grabCone: 14,          // deg off the look an item counts as looked at (and its price shown)
  bagGrab: 0.3,          // s of E on a loose bag to pick it up
  spill: 0.5,            // share of a dropped bag's value that spills on the floor (by value, rounding down)
  spillReach: 2.0,       // m the spill scatters round the body
  dropSeen: 5,           // s the robbed crew sees where its bag fell (a marker)
  oneHandAt: 0.5,        // ONE HAND ON THE BAG (THE_LICK.md section 0, "the pistol matters"): from half full only the pistol fires
};
// the owner's switches, to compare by playing (?onehand=0 on the page; tools/lick/balance.mjs's 4th argument)
export const RULES = {
  bagOneHand: true,      // a bag half full or more: the primary swaps to the pistol and can't come back out
};

// THROWING (the owner, 12-18): G throws the whole bag in an arc, ~10 m nearly empty to ~6 m full; anyone picks it up; it never
// banks by landing: it has to be walked in
export const THROW = {
  far: 10, near: 6,      // m on the flat, nearly empty .. full
  up: 0.35,              // rad above the look's pitch it leaves at (an underhand lob)
  gravity: 12,           // m/s2 (a little more than true: a heavy duffel, a short arc)
  step: 1 / 120,         // s per step of its flight (each step a ray against the drawn house)
  bonk: 0.35,            // m from a head the bag passes that bonks it (no damage, no stun)
  maxFlight: 3,          // s
};

// LOOT (the owner, 12-18: "way too much loot... mostly stacks of cash and jewelry, laptops are good too, things that could fit in a
// bag"): fewer items, each worth more; joke names kept within the kinds (the FAKE ROLEX a rare dud). value $, hold s of E, w its
// weight in the draw. All PROPOSED.
export const LOOT = [
  { kind: 'cash', size: 's', name: 'CASH STACK', value: 150, hold: 0.5, w: 5 },
  { kind: 'cash', size: 'm', name: 'FAT STACK', value: 250, hold: 0.6, w: 3 },
  { kind: 'cash', size: 'l', name: 'BRICK OF CASH', value: 400, hold: 0.8, w: 1.5 },
  { kind: 'watch', name: 'REAL ROLEX', value: 300, hold: 0.5, w: 1.5 },
  { kind: 'chain', name: 'GOLD CHAIN', value: 250, hold: 0.5, w: 2 },
  { kind: 'rings', name: 'DIAMOND RINGS', value: 200, hold: 0.5, w: 1.5 },
  { kind: 'necklace', name: 'PEARL NECKLACE', value: 500, hold: 0.6, w: 0.8 },
  { kind: 'laptop', name: 'GAMING LAPTOP', value: 300, hold: 0.8, w: 2 },
  { kind: 'rolex', name: 'FAKE ROLEX', value: 5, hold: 0.4, w: 0.4 },
];
// THE STOCK: every item is in the house from the round's start, at the map's set spots (nothing spawns mid-round); each round a
// seeded share of the spots, weighted toward the middle of the house (contested), in pairs mirrored between the vans
export const STOCK = {
  '1v1': 2.5,            // bags' worth of loot (x BAG.cap) a round (was 4 and 6, plus 30% at 1:00; the owner: way too much)
  '2v2': 3.5,
  centre: 2.0,           // how strongly the draw leans to the middle: a spot's weight is (its share of the deepest spot's depth) ^ this
  even: 1,               // and to spots about as far from both vans: times (the nearer van's walk / the farther's) ^ this
  nearThird: 0.5,          // and its nearest third's walk from each (times this): even means can hide one van's quick pickings
  tries: 80,             // draws a round; the most even between the vans (value-weighted walk) is stocked
  spacing: 1.6,          // m between loot spots (a map with no set spots: spots on the walk map)
  firstGrab: 9,          // m: one item sits in sight of each van for the first grab (a map with no set spots)
};

// THE SAFE (the owner, 12-18: replaces the jewelry box; "hold E and require someone to cover you... able to shift the tide of the
// game"): four spots a map (map.json safes); not every round; at 1:00 one of the four is live, announced and marked; cracking it is
// a long hold that moving, shooting or damage pauses, and loud; opened, it spills more than a bag holds. All PROPOSED.
export const SAFE = {
  chance: 0.75,          // a round after one without the safe has it this often (never two rounds running): about 2 in 5 rounds
  at: 60,                // s into the round it goes live
  crack: 8,              // s of holding E / Y at it
  keep: 5,               // s its progress holds with nobody at it (a teammate takes over), then it's lost
  reach: 1.6,            // m from its front a cracker stands
  still: 0.6,            // m/s: moving faster than this pauses it
  hurtPause: 0.6,        // s a hit pauses it
  value: 1500,           // $ it spills (more than a bag holds: split it or come back)
  spill: 2.2,            // m round its front the loot lands
  drill: { every: 0.5, heard: 45 },   // a drill's whine every 0.5 s, heard this far (everyone, bots too)
};

// RESPAWNS (section 7)
export const RESPAWN = {
  time: 5,               // s; in 2v2 the first death starts it and a teammate who dies before it ends joins it
  protect: 2,            // s of protection, cancelled by firing, a pickup, entering the house or dealing damage
  points: 4,             // points round each van
  quickDeath: 5,         // s: a death this soon after spawning at a point sits that point out of the next two picks
};

// THE IDLE SCANNER and THE CARRIER PULSE (section 0's automatic helpers)
export const SCAN = {
  idle: 20,              // s without touching loot (a grab, a scoop, a bank) and the crew is exposed
  every: 5, show: 1.5,   // shown to the other crew 1.5 s every 5 s until it grabs something (it runs through the cops phase)
  pulseReach: 15,        // m: when your bag fills, YOU see enemies this close...
  pulseShow: 2.5,        // ...for this long; they hear a "spotted" sting
};

// THE WHEELMAN (section 9, the research's table)
export const WHEELMAN = {
  warn: 10,              // m: a yell out of the window and a honk (the honk at most every 5 s)
  honkEvery: 5,
  fire: 6,               // m: his range, painted on the ground
  rack: 0.6,             // s: the pump racked, seen and heard, before the first shot
  first: [0.65, 4, 0.35, 6],   // the first shot: 65% of Health within 4 m, down to 35% at 6 m
  again: 0.9,            // s to the second shot, which kills
  cool: 3,               // s after you leave his range his heat resets
  slide: 1,              // s more when he has to slide over to the other window or the back
  hp: 70,                // two Draco or three C9 rounds
  back: 20,              // s his van is open after he's killed, then a new driver slides in
};

// THE VANS (section 8): the map's van spots (src/world/active.js; House 1's in assets/maps/house1/map.json, with why they stand
// where they do), placed so the walk to the loot is equal (measured with the walk map: test/sim/lick.test.js,
// tools/maps/report.mjs). A van: its middle, half length (along x) and half width (z), its height; the driver's side faces the
// house (house: -1 the house is at -z from it, 1 at +z). THE LICK uses the first two.
export const VANS = active.vans;

// THE NARRATOR: the wheelman's lines (subtitled until recorded), one at a time, each kind at most every `every` s; the teaching
// lines (teach) only in a player's first match
export const LINES = {
  every: 20,
  firstGrab: { text: "THAT'S IT, FILL THE BAG!", teach: true },
  halfBag: { text: 'BRING IT HOME!', teach: true },
  bank: { text: "THAT'S WHAT I'M TALKING ABOUT" },
  bigBank: { text: 'NOW WE EATING' },
  empty: { text: 'YOU CAME BACK WITH NOTHING?' },
  bagDown: { text: "BAG'S ON THE FLOOR!" },
  loaded: { text: "THEY'RE LOADED, TAKE IT OFF 'EM!" },
  safe: { text: 'THE SAFE IS LIVE, CRACK IT!' },
  safeOpen: { text: "SAFE'S OPEN! GRAB IT ALL!", every: 0 },
  theirSafe: { text: "THEY'RE ON THE SAFE! STOP 'EM!" },
  exposed: { text: 'THEY SEE YOU, MOVE!', teach: true },
  walkIn: { text: "DON'T THROW IT, WALK IT IN" },
  cops: { text: "COPS! I'M LEAVING IN 30, I SWEAR TO GOD" },
  buzzer: { text: 'AT THE BUZZER!!' },
  warn: { text: 'AYO GET AWAY FROM THE WHIP!', every: 0 },
  warn2: { text: 'I SAID BACK UP!', every: 0 },
  killed: { text: 'TOLD YOU.', every: 0 },
  dead: { text: '(the wheelman is down) THE VAN IS OPEN!', every: 0 },
  newDriver: { text: 'NEW DRIVER. I GOT THE WHEEL.', every: 0 },
};
export const HINTS = [   // the three, in a player's first match only, each once, on its event
  { id: 'grab', text: 'HOLD {use} TO GRAB' },   // ({action}: its key or pad button, as the player plays: src/core/keys.js keyName)
  { id: 'van', text: 'GET IT TO YOUR VAN' },
  { id: 'exposed', text: 'THEY CAN SEE YOU' },
];
