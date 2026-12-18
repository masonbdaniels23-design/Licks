// Every gun number in one place (LICKS_GAMEPLAY.md sections 3-4, the brief's Decided 12-17). Every number is a starting point
// for the fun test unless the brief decided it (marked DECIDED). Angles in degrees here, turned to radians where they are used;
// times in seconds, distances in metres. No three.js: the simulation reads this headless.
//
// Two layers per gun (LICKS_GAMEPLAY.md 3.3):
//   AIM   (where the rounds go: the dot is the truth): raise, free aim trail, sway and fatigue, the recoil PATTERN
//   LOOK  (never moves a round): the wild handling (buck, flip, cant, twist, the hands fighting it), the camera's punch and roll
export const HP = 200;                    // DECIDED (the owner 12-18: was 150, before that 100): every player, the dummy and the body; no regeneration in a round
// the vest (a later step, the buy): halves body damage until it has absorbed VEST.absorbs, then gone (scaled with HP: was 50)
// THE BODY'S AMMO (the owner, 12-18): walk over a dead man (while he lies there) and take his reserve magazines, once: two for
// each of your guns, one for a rifle (the Draco), up to four magazines in reserve for a sidearm (slot 1) and three for a longarm
// (slot 2). Whoever needs it first takes it all; a man with full reserves leaves it for the next.
export const CORPSE_AMMO = { radius: 1.0, mags: 2, rifleMags: 1, most: { 1: 4, 2: 3 } };
export const isRifle = id => id === 'draco';
export const VEST = { absorbs: 100, share: 0.5 };   // body, arms and legs only: a head shot goes round it

export const ZONES = { head: 'head', body: 'body', arm: 'arm', limb: 'limb' };
export const LIMB = 0.75;                 // DECIDED: legs 0.75x (the zone `limb`: thighs, shins, feet)
export const ARM = 1;                     // DECIDED (the owner, 12-17): arms count as the body, 1x (the gun up puts them before the chest)

export const FALLOFF = { floor: 0.7, fade: 10 };   // past a gun's range the damage falls in a line over `fade` m to `floor` of it

export const GUNS = {
  c9: {
    id: 'c9', name: 'HI-POINT C9', slot: 1, cls: 'pistol', price: 0,
    weight: 1.0,                           // the pace in hand (THE_LICK.md section 0, "the pistol matters"): the pistol 100%, stacks with the bag's
    auto: false, rpm: 480,                 // semi: one round a press, at most this fast
    mag: 8, spare: 16,                     // magazine + spares for the round, no refills (LICKS_GAMEPLAY 4.2)
    damage: { body: 34, head: 68 },        // DECIDED (brief 12-17; kept with 200 HP, 12-18): head about 2x body, never one shot; six to the body
    range: 12,                             // full damage to here (it taps 0-12 m)
    raise: { hip: 0.15, sights: 0.16 },    // DECIDED: LOW to HIP, HIP to SIGHTS; going down is instant
    fatigue: { steady: 2.5, build: 3, most: 5, recover: 2 },   // DECIDED: steady 2.5 s on SIGHTS, then up to 5x over 3 s (the owner 12-18: was 3x, before that 4x), back twice as fast; never forced off the sights
    // the hip much looser (the owner 12-18: "way wider, way looser sway, think 8x"; the sights as they were). Was: sway.hip 0.30,
    // move.hip 0.55, trail { most: 3, back: 0.2 }, no dot cap, recoil.recoverHip as recover (6.2)
    // the hip's sway, bob and trail at about 2.5x the first numbers (0.30, 0.55, 3 deg / 0.2 s; the 8x of 12-18 was 2.4, 4.4,
    // 24 / 0.6): the spread below does the balancing, the sway only keeps the gun alive (the owner, 12-18)
    // resting sway of the aim (deg) at the hip and down the sights (x fatigue there). Down the sights by the gun's WEIGHT (the owner
    // 12-18): light pistols ~0.3, the revolver ~0.45, the Draco ~0.6 (all 1.5x on 12-18: were 0.2 / 0.3 / 0.4); later guns follow it
    sway: { hip: 1.125, sights: 0.3, rate: 1.0 },              // (1.5x, the owner 12-18: was 0.75 / 0.2)
    move: { hip: 1.4, sights: 0.15 },      // deg of aim bob per m/s of walking (seen on the dot)
    trail: { most: 7.5, back: 0.35 },      // the aim trails a fast turn up to `most` deg (none down the sights), springs back over `back` s
    // HIP SPREAD (the owner, 12-18): each round leaves the dot's line by a seeded, centre-weighted offset inside a circle of this
    // radius (deg): base + move per m/s + turn per rad/s of look + bloom per shot (back at `recover` /s), held to `most`; the
    // bracket reticle draws it; x (1 - the sights' raise), none on SIGHTS. `sigma`: the circle's radius in standard deviations.
    // (3x, the owner 12-18 "way wider"; was base 1.2, move 0.9, turn 0.8, bloom 1.4, most 6)
    // (12-18: move and turn halved, "react less to moving and turning": were 2.7 / 2.4)
    // (12-18: the brackets grow with movement only, never the look: turn 0, was 1.2; standing 2x, 3.6 -> 7.2, walking kept at 1.9x
    // standing: move 1.35 -> 2.7)
    spread: { base: 7.2, move: 2.7, turn: 0, bloom: 4.2, recover: 5, most: 24, sigma: 2.5 },   // most 24 (the owner 12-18: was 18; a run asks 19.4)
    dot: { hip: 20 },                      // the hip's whole aim offset held to this (deg off the screen's centre); none down the sights (was 15 before the hip kick 2x)
    // the recoil pattern (aim): [up, right] deg per shot, by shot number in a string of shots; the last entry repeats.
    // Fixed and learnable: no random part. The first shot near perfect, then a climb.
    // a hard kick from the first shot on (the owner 12-18, "too little recoil": was [0.6, 0.1], [1.7, 0.35], [1.8, -0.25], [1.9, 0.4], [1.9, -0.3])
    pattern: [[2.7, 0.15], [2.8, 0.5], [2.9, -0.4], [3.0, 0.6], [3.0, -0.45]],
    // hip: x `hip` the pattern's kick (up and side) and `mostHip` its cap (the owner 12-18: hip-fire recoil 2x; the sights keep `most`)
    recoil: { most: 7, mostHip: 14, hip: 2, recover: 6.2, recoverHip: 2.5, string: 0.4 },   // (most was 4.5)   // the climb held to `most` deg; coming back at `recover` /s once the trigger's let go; a gap over `string` s starts the pattern again
    reload: { time: 1.79, window: [0.55, 0.70], fumble: 0.8 },   // DECIDED window share and +0.8 s fumble (no rounds lost)
    pen: 'pistol',                         // LICKS_COVER.md's column
    // LOOK only (LICKS_GAMEPLAY 3.3 "the cheap gun"): a hard flip that twists in the hand, canting 10-15 deg; the hand regrips
    // (12-18, about 1.5x and toward SLIDE CITY's C9: its kick 0.12 m capped, its flip 35 deg, its punch 3.7 deg; was back 0.06, flip 26,
    // cant 13, twist 7, side 0.012, punch 3.2, roll 1.4, shake 0.6)
    look: { back: 0.09, flip: 35, cant: 15, twist: 10, side: 0.018, settle: 0.2, wobble: 0.5, punch: 4.8, roll: 2.1, shake: 0.9, flash: 0.9 },
    // the view model: camera-space hip and sights positions (m), the iron sight's height in the gun's own frame, the brass port
    view: { hip: [0.14, -0.13, -0.27], ads: [0.0, -0.052, -0.21], fov: 60, eject: [0.02, 0.045, -0.03] },
  },
  draco: {
    id: 'draco', name: 'DRACO', slot: 2, cls: 'draco', price: 0.65,
    weight: 0.9,                           // the pace in hand: the Draco 90% (PROPOSED, the owner 12-18)
    auto: true, rpm: 600,                  // LICKS_GAMEPLAY 4.2: 600 rpm, sprays 4-15 m, taps further
    mag: 30, spare: 30,
    damage: { body: 37, head: 74 },        // DECIDED (the owner 12-18; was 40 / 80): six to the body at 200 HP, two heads don't kill
    range: 20,
    raise: { hip: 0.35, sights: 0.63 },    // DECIDED
    fatigue: { steady: 1.5, build: 3, most: 5, recover: 2 },   // DECIDED: heavy guns tire sooner (5x at worst, 12-18: was 3x)
    // (12-18, the hip 8x looser; was sway.hip 0.40, move.hip 0.75, trail { most: 5, back: 0.3 }, recoverHip as recover (5.0))
    // (2.5x the first numbers 0.40, 0.75, 5 deg / 0.3 s; the 8x was 3.2, 6.0, 40 / 0.9)
    sway: { hip: 1.5, sights: 0.6, rate: 0.8 },    // (1.5x, 12-18: was 1.0 / 0.4)
    move: { hip: 1.9, sights: 0.2 },
    trail: { most: 12.5, back: 0.5 },
    // (3x, 12-18; was base 2.2, move 1.2, turn 1.1, bloom 0.9, most 10)
    // (12-18: move and turn halved; were 3.6 / 3.3)
    // (12-18: movement only, turn 0, was 1.65; standing 1.5x, 6.6 -> 9.9, walking kept at 1.65x standing: move 1.8 -> 2.7)
    spread: { base: 9.9, move: 2.7, turn: 0, bloom: 2.7, recover: 3.5, most: 30, sigma: 2.5 },
    dot: { hip: 30 },                      // (was 18 before the hip kick 2x: a held burst climbs to mostHip)
    // 1.5x the climb and the side walk (12-18; was 0.3/0.05, 0.9/0.25, 1.0/0.35, 1.0/0.3, 0.9/0.15, 0.8/-0.2, 0.7/-0.45, 0.6/-0.5,
    // 0.5/-0.4, 0.4/0.2, 0.4/0.5, 0.35/0.45, 0.3/0.1, 0.3/-0.4, 0.3/-0.45, 0.3/0.3): a long burst climbs to `most` unless pulled down
    pattern: [[0.45, 0.08], [1.35, 0.38], [1.5, 0.53], [1.5, 0.45], [1.35, 0.23], [1.2, -0.3], [1.05, -0.68], [0.9, -0.75], [0.75, -0.6],
      [0.6, 0.3], [0.6, 0.75], [0.53, 0.68], [0.45, 0.15], [0.45, -0.6], [0.45, -0.68], [0.45, 0.45]],
    // sights: the kick x this down the sights (the owner 12-18: the Draco's ADS recoil 1.5x; `most` 14 -> 21 with it)
    recoil: { most: 21, mostHip: 28, hip: 2, sights: 1.5, recover: 5.0, recoverHip: 2.0, string: 0.25 },
    reload: { time: 2.2, window: [0.60, 0.75], fumble: 0.8 },  // the window a little later on the heavy gun
    pen: 'draco',
    // LOOK (3.3): no stock: it slams back into the chest and swings sideways, the elbow flaring, the support hand slipping
    // (12-18, about 1.5x, toward SLIDE CITY's AK: its kick 0.087 m a shot to a 0.12 cap, its flip 12-15 deg a shot to a 24 deg cap;
    // was back 0.1, flip 15, cant 7, twist 9, side 0.02, punch 2.2, roll 2.0, shake 1.0)
    // (12-18, the owner: the twist and the rest were right; only the hip's vertical buck was too much. So cant, twist, side and
    // roll as they were (9, 12, 0.03, 3), the shove back bigger (0.22 m, was 0.15), and at the hip the flip halved (`hipFlip`
    // 0.5: 22 deg x the hip's 2 x 0.5 = 22, was 44); down the sights the flip as it was)
    // sights: the look's buck x this down the sights too (12-18: the ADS recoil 1.5x)
    look: { back: 0.22, flip: 22, hipFlip: 0.5, sights: 1.5, cant: 9, twist: 12, side: 0.03, settle: 0.25, wobble: 0.45, punch: 3.3, roll: 3.0, shake: 1.5, flash: 1.6 },
    view: { hip: [0.16, -0.14, -0.32], ads: [0.0, -0.052, -0.22], fov: 59, eject: [0.022, 0.02, -0.06] },
  },

  // ---- THE VAN BUY's guns (step 8, 12-18; every number PROPOSED, prices in THE LICK's $; feel tuned to the brief and the SLIDE
  // CITY ports: the Glock 18C, the .357, the 870; the owner, 12-18: these three for now). Each is the C9's or the Draco's frame with its own numbers. ----
  glock: {
    id: 'glock', name: 'GLOCK + SWITCH', slot: 1, cls: 'pistol', price: 450,
    weight: 1.0,
    auto: true, rpm: 1100,                 // the switch: full auto, a 17-round magazine gone in under a second
    mag: 17, spare: 34,
    damage: { body: 27, head: 54 },        // eight to the body at 200 HP; never two heads
    range: 10,
    raise: { hip: 0.15, sights: 0.17 },
    fatigue: { steady: 2.5, build: 3, most: 5, recover: 2 },
    sway: { hip: 1.125, sights: 0.3, rate: 1.0 },
    move: { hip: 1.4, sights: 0.15 },
    trail: { most: 7.5, back: 0.35 },
    spread: { base: 7.2, move: 2.7, turn: 0, bloom: 3.6, recover: 4.5, most: 26, sigma: 2.5 },
    dot: { hip: 30 },
    // a light gun at 1100 rpm: it climbs hard and walks side to side; a burst of four lands, the rest is the ceiling
    pattern: [[1.6, 0.3], [2.0, 0.7], [2.2, -0.6], [2.3, 0.9], [2.3, -0.9], [2.2, 1.0], [2.1, -1.0], [2.0, 0.9]],
    recoil: { most: 20, mostHip: 30, hip: 2, recover: 5.5, recoverHip: 2.2, string: 0.2 },
    reload: { time: 1.9, window: [0.55, 0.70], fumble: 0.8 },
    pen: 'pistol',
    look: { back: 0.07, flip: 22, cant: 12, twist: 12, side: 0.02, settle: 0.15, wobble: 0.6, punch: 3.0, roll: 2.4, shake: 1.4, flash: 1.0 },
    view: { hip: [0.14, -0.13, -0.27], ads: [0.0, -0.052, -0.21], fov: 60, eject: [0.02, 0.045, -0.03] },
  },
  revolver: {
    id: 'revolver', name: '.357 REVOLVER', slot: 1, cls: 'pistol', price: 250,
    weight: 1.0,
    auto: false, rpm: 140,                 // double action: a heavy pull, one round at a time
    mag: 6, spare: 18,
    damage: { body: 52, head: 98 },        // four to the body; two heads (196) don't kill (the brief: no two-head kills)
    range: 25,
    raise: { hip: 0.18, sights: 0.2 },
    fatigue: { steady: 2.0, build: 3, most: 5, recover: 2 },
    sway: { hip: 1.2, sights: 0.45, rate: 0.9 },   // the revolver ~0.45 down the sights (by weight, the 12-18 note above)
    move: { hip: 1.5, sights: 0.18 },
    trail: { most: 8.5, back: 0.4 },
    spread: { base: 6.5, move: 2.7, turn: 0, bloom: 6, recover: 3.5, most: 24, sigma: 2.5 },
    dot: { hip: 24 },
    pattern: [[5.0, 0.4], [5.2, -0.5], [5.2, 0.5]],
    recoil: { most: 10, mostHip: 18, hip: 2, recover: 5, recoverHip: 2.2, string: 0.6 },
    reload: { time: 2.5, window: [0.50, 0.65], fumble: 0.8 },   // a speedloader
    pen: 'revolver',
    look: { back: 0.12, flip: 48, cant: 6, twist: 6, side: 0.012, settle: 0.28, wobble: 0.4, punch: 6.0, roll: 2.0, shake: 1.2, flash: 1.5 },
    view: { hip: [0.14, -0.13, -0.27], ads: [0.0, -0.052, -0.21], fov: 60, eject: null },
  },
  shotgun: {
    id: 'shotgun', name: '870 PUMP', slot: 2, cls: 'shotgun', price: 950,
    weight: 0.88,                          // two-handed and long
    auto: false, rpm: 80,                  // a quick pump: 0.75 s shot to shot (was 70: lost to the Draco close)
    pump: 0.25,                            // s after the shot the pump racks (the sound and the arms; the next can't fire before rpm allows)
    mag: 5, spare: 15,
    // the brief's shotgun: no one-shot kills (8 x 15 = 120 at full; 8 heads 176), full damage only to about 4 m, then falling
    // steeply; strong from the hip (the pellets' cone is the same down the sights)
    pellets: 8, cone: 3.2,                 // pellets a shot; their cone's radius (deg) round the aim, hip or sights
    damage: { body: 15, head: 22 },        // a pellet's
    range: 4, falloff: { floor: 0.2, fade: 8 },   // full to 4 m, then down to 20% by 12 m
    raise: { hip: 0.4, sights: 0.5 },
    fatigue: { steady: 1.5, build: 3, most: 5, recover: 2 },
    sway: { hip: 1.5, sights: 0.65, rate: 0.8 },
    move: { hip: 1.9, sights: 0.2 },
    trail: { most: 12, back: 0.5 },
    spread: { base: 4.5, move: 2.0, turn: 0, bloom: 3, recover: 3, most: 16, sigma: 2.5 },   // the cone's centre at the hip
    dot: { hip: 26 },
    pattern: [[6.5, 0.6]],
    recoil: { most: 12, mostHip: 20, hip: 1.6, recover: 4, recoverHip: 2, string: 1.2 },
    // shells one at a time: `start` s to begin, `shell` s each; firing with one in stops it; R again does nothing (no window)
    reload: { time: 0.5, shell: 0.5, start: 0.3, window: null, fumble: 0 },
    pen: 'shotgun',
    look: { back: 0.26, flip: 28, hipFlip: 0.6, cant: 6, twist: 5, side: 0.02, settle: 0.32, wobble: 0.4, punch: 7.0, roll: 3.2, shake: 2.2, flash: 2.0 },
    view: { hip: [0.16, -0.15, -0.34], ads: [0.0, -0.05, -0.24], fov: 59, eject: [0.024, 0.02, -0.08] },
  },
};
// THE ARMOUR (HEIST): the vest (VEST above), bought in the van
export const ARMOUR = { vest: { id: 'vest', name: 'VEST', price: 350 } };
// THE SANDBOX (the owner, 12-18: "infinite reserves"): spares never run out while we practise on House 1. A match's rounds turn it off.
export const SANDBOX = { infiniteSpare: true };

export const GUN_ORDER = ['c9', 'glock', 'revolver', 'draco', 'shotgun'];
// a loadout before the van buy (and the sandbox's): the C9 and the Draco
export const DEFAULT_GUNS = ['c9', 'draco'];

// The gun states (LICKS_GAMEPLAY 3.1): LOW (sprinting, after a swap; can't fire) -> HIP -> SIGHTS.
export const STATE = { LOW: 'LOW', HIP: 'HIP', SIGHTS: 'SIGHTS' };
export const SWAP_LOW = 0.25;             // s the gun stays LOW after a swap before it starts up (then its raise time)

// The look layer, shared (one tuned mix, no slider: the brief 12-17).
export const LOOK = {
  hip: 2,                                 // the wild handling and the FOV punch at the hip x this (the owner 12-18: hip-fire recoil 2x)
  sightsDamp: 0.4,                        // the wild handling down the sights: 0.4 of the hip's before the 2x (unchanged on the sights)
  punchCap: 8,                            // deg the FOV punch adds up to (was 5)
  stiffness: 260, damping: 17,            // the gun's spring (per unit mass): settles in about 0.2 s
  fovPunchFall: 16,                       // deg a second the FOV punch falls back
};

// The screen the hip's spread must fit on, so a round never lands outside the drawn brackets (the owner, 12-18): the hip FOV less
// the most the shot's punch can take off it, the narrowest picture it's drawn on, the brackets' arc each side (src/ui/reticle.js)
// and a margin for the camera's look-only roll and kick. The spread is held so its arcs, round the dot, stay inside it.
export const SCREEN = { fov: 68, aspect: 4 / 3, arc: 76, margin: 2 };

// Rounds and impacts
export const ROUND = { maxDist: 120, wallKeep: 10 };   // how far a round flies; damage under `wallKeep` stops it (LICKS_COVER.md)
