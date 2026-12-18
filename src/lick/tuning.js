// THE LICK (step 6), every number in one place. The design: drill-city claude/licks-planning docs/licks/THE_LICK.md, section 0
// (v1, "simple enough to get in one match", with its clarity and fun pass) winning over the rest; the numbers from
// research/THE_LICK_MECHANICS.md unless marked. All PROPOSED, for the bots to test first and the owner to tune by playing.
// docs/LICKS_LICK.md has the rules as built and what was measured.

export const LICK = {
  round: 180,            // s a round lasts (section 0: 3:00)
  cops: 30,              // s at the end with the siren and no respawns
  overtime: 5,           // s a carrier at (or within `overtimeReach` m of) his van as the clock ends still has to bank
  overtimeReach: 5,
  winRounds: 3,          // first to 3 round wins; the vans swap sides every round
  after: 4,              // s between a round's end (the recap) and the next
  startHold: 0,          // s frozen at a round's start (none: the rule card is dismissed by moving)
};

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

// LOOT (section 0's clarity pass: joke names with real prices, the price the biggest text). value $, hold s of E, where
export const LOOT = [
  { kind: 'phone', name: 'CRACKED IPHONE', value: 60, hold: 0.4, w: 3 },
  { kind: 'cash', name: 'CASH STACK', value: 100, hold: 0.4, w: 4 },
  { kind: 'urn', name: "GRANDMA'S URN", value: 40, hold: 0.5, w: 2 },
  { kind: 'teddy', name: 'SIGNED TEDDY BEAR', value: 15, hold: 0.4, w: 1 },
  { kind: 'rolex', name: 'FAKE ROLEX', value: 5, hold: 0.4, w: 1 },
  { kind: 'watch', name: 'REAL WATCH', value: 150, hold: 0.4, w: 2, upstairs: true },
  { kind: 'jewelry', name: 'GOLD CHAIN', value: 250, hold: 0.5, w: 2, upstairs: true },
  { kind: 'sneakers', name: 'LIMITED SNEAKERS', value: 350, hold: 0.5, w: 1 },
  { kind: 'laptop', name: 'GAMING LAPTOP', value: 300, hold: 0.8, w: 2, downstairs: true },
  { kind: 'gold', name: 'GOLD BAR', value: 600, hold: 0.8, w: 1, late: 60 },
];
export const JACKPOT = { kind: 'jackpot', name: 'JEWELRY BOX', value: 700, hold: 0.6, at: 60 };   // announced at 1:00 elapsed, far from both vans
export const STOCK = {
  '1v1': 4.0,            // bags' worth of ordinary loot in the house (x BAG.cap) at the start (research: about 4 in 1v1, 6 in 2v2)
  '2v2': 6.0,
  late: 0.3,             // ...plus this share again, spawned at 1:00 elapsed (the late, deep loot), furthest from both vans
  spacing: 1.6,          // m between loot spots
  firstGrab: 9,          // m: one item sits in sight of each van for the first grab (section 0)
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
  pulseReach: 15,        // m: when your bag fills, or you grab the jackpot, YOU see enemies this close...
  pulseShow: 2.5,        // ...for this long; they hear a "spotted" sting
  jackpotFlash: [5, 1],  // the jackpot's carrier: a 1 s flash every 5 s, to everyone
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

// THE VANS (section 8): first try, the street out front and the back alley, placed so the walk to the loot is equal (measured
// with the walk map: test/sim/lick.test.js). A van: its middle, half length (along x) and half width (z), its height; the
// driver's side faces the house.
export const VANS = [
  // the street out front, at the lot's west end (further east the walk to the loot is shorter: x 0 averages 21 m, x -12 31 m)
  { id: 'street', x: -11.9, z: -1.0, hx: 2.3, hz: 0.95, h: 2.1, house: -1 },   // the house is at -z from it
  // the back: in the open middle of the back yard, by its back fence (the alley behind it, z -39, is cut off by the fence: 65 m
  // round on average; the yard's west corner, x -6, sat a fence away from its west strip). z -33, a metre nearer the house than
  // the equal walk (-34): with the Draco's 90% pace the street van won 57% of the bots' rounds at -34, 52.5% here (12-18)
  { id: 'yard', x: 0.0, z: -33.0, hx: 2.3, hz: 0.95, h: 2.1, house: 1 },
];
// each mode its own placement (the bots' rounds, 12-18): mixed v mixed over ~500 rounds, the base placement gave 1v1's street van
// 55% and 2v2's back van 55%; so in 1v1 the back van comes a metre nearer, in 2v2 the street van a little east (a shorter walk)
export const VAN_MODE = {
  '1v1': { yard: { z: -31.5 } },
  '2v2': { street: { x: -10.5 } },
};
export const vansFor = mode => VANS.map(v => ({ ...v, ...(VAN_MODE[mode]?.[v.id] || {}) }));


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
  jackpot: { text: "JEWELRY BOX IS OUT, GO GET IT!" },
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
