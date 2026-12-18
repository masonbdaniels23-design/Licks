# LICKS: the gun (step 2, as built 2026-12-17)

The C9 (free) and the Draco (the buy; for now 1 / 2 swaps), on foot in House 1, against three dummies (the stairs, behind the kitchen counter, the living room). Built to
`LICKS_GAMEPLAY.md` sections 3-4 and the brief's Decided list (12-17). Every gun number is in `src/weapons/tuning.js`.

## Two layers
- **AIM** (where rounds go; the dot shows it): `src/weapons/gun.js`, headless. The camera follows the mouse exactly; the aim is
  the look plus an offset: the **trail** on a fast turn (at most 3 deg, the Draco 5, back over 0.2 / 0.3 s; none down the
  sights), a **sway** (a fixed slow wobble, x fatigue down the sights), the **walk's bob** (moving costs accuracy on the dot,
  not by random spread), and the **recoil pattern** (a fixed [up, right] per shot number, held to a cap, coming back once the
  trigger is let go). No random number anywhere in it.
- **LOOK** (never touches a round): `src/arms/handling.js`. Each shot bucks the gun back, flips, cants and twists it far past
  the real kick on underdamped springs (the hands fighting it), settling in 0.2 s (the Draco 0.25) so a paced shot's gun lines
  up with the dot again; full auto never settles. Down the sights 0.4 of the hip's. The camera gets a FOV punch, a roll and a
  small kick. The springs are SLIDE CITY '04's GUN_FEEL (kick, flip, punch) turned up, with cant and twist added.

## The gun's states (`gun.js`)
LOW (sprinting, after a swap) -> HIP -> SIGHTS. Raise times C9 0.15 / 0.16 s, Draco 0.35 / 0.63 s; down is instant. A shot
pressed while the sights come up (HIP -> SIGHTS) leaves **at once** (the owner, 12-18), its spread the hip's x (1 - the raise's
progress): the full hip spread as the raise starts, none at full sights, in a line and tied to the raise exactly (no spring on
that part; the move, the bloom and the sights dropping still ease); the brackets draw that spread as it is. A shot pressed while
the gun comes up from LOW (after a sprint or a swap) waits and leaves the moment it reaches the hip. Fatigue on SIGHTS only: steady 2.5 s
(Draco 1.5), then the sway grows to 4x over 3 s, and recovers at twice the rate off the sights. A swap: the other gun out LOW
for 0.25 s, then its raise.

## Reload and counting shots
R starts it; R again inside the window (C9 55-70% of 1.79 s, Draco 60-75% of 2.2 s) finishes it at once; outside it a fumble:
the magazine drops to the floor and stays, +0.8 s, no rounds lost. Magazine + spares (C9 8 + 16, Draco 30 + 30), no refills;
the last round locks the slide / bolt back; the trigger on empty clicks dry. The HUD shows your own count and the window.

## Rounds (`src/combat/`)
- `castRound.js` is the one hit test: it calls the world's `world.castRound` (House 1's drawn triangles, a BVH, cover per
  triangle, from claude/setup) and pairs each piece's entry and exit faces into a layer.
- `fire.js` walks a round: SOLID and WALL (inside walls, the owner 12-18) stop it; WOOD / SOFT keep their LICKS_COVER.md share per gun and count as layers (a
  piece once, however many faces); a third layer stops it; under 10 damage left stops it; GLASS and SEE-THROUGH pass whole; a
  body passes 0.8 on. A round through any layer loses its head bonus. Every round reports its end point.
- `damage.js`: C9 34 / 68, Draco 37 / 74 (the owner 12-18; was 40 / 80), arms 1x (the body's: the owner, 12-17), legs 0.75x,
  full to the gun's range (12 / 20 m), then down over 10 m to a 70% floor. 200 HP (the owner 12-18; was 150, before that 100). No gun kills in one
  hit, head included; six body hits kill with either gun, two headshots don't (C9 136, Draco 148), two heads and two bodies do.
- `dummy.js`: the tracksuit man (step 3, `docs/LICKS_BODY.md`) holding the C9 at the hip, standing or crouched, his zones the
  body's hit capsules from his state (crouched: lower), 200 HP, drops, stands back up 3 s later. `DUMMIES`: the three in House 1.

## The view (`src/arms/`)
- `armsRig.js`: SLIDE CITY '04's one arms rig, only its pistol and rifle clip sets (`assets/arms/`, `npm run export:arms`).
  The clips play idle, fire, draw (on a swap, stretched to the raise), and the reload scrubbed by the simulation's reload (held
  where a fumble was pressed). The pistol is seated in the clip's hand (the old seat, signed off for the C9); the gun is turned
  to point along the rig at the hip (the pistol clip held it 18 deg up) and its whole offset undone down the sights.
- `gunModels.js`: the C9 (its clean 3-dot irons) and the AK cut to a Draco at load (no stock, the barrel slid back), from the
  CASTLE BRAVO / TastyTony bakes (`assets/guns/`, credits beside them).
- `viewmodel.js`: the view pass: its own scene and camera, drawn after the world with the depth cleared (the gun never clips a
  wall); one FOV (68 at the hip, the gun's own down the sights, less the punch) for both passes; the old hip / sights framing;
  the sprint tuck; the idle and walk sway; the muzzle flash. Its root is turned onto the true aim as the world camera sees it,
  so a settled gun points where the dot is (checked in the browser).
- `src/combat/fx.js`: impacts by material, bullet holes that stay for the round (in, and out through cover), brass that bounces
  and lies on the floor (one instanced pool each), tracers from the visible muzzle to the end point, the fumbled magazine.
- `src/audio/guns.js`: the old gun synth (crack, sub, roar, clack) for both guns, the dry click, the reload foley (out, in, rack;
  a fast finish plays in + rack at once; a fumble the magazine clattering), the hitmarker (dimmer and muffled through cover),
  impacts by material, brass clinks. One limiter on the whole mix (`sounds.js masterOf`).

## Recoil numbers: before and after the owner's "too little recoil" (12-18)

All in `src/weapons/tuning.js`. The AIM rows move where rounds go (the dot); the LOOK rows only the gun model and the camera
(and the body's third-person buck, which reuses the same springs). Settle times are unchanged, so a paced, settled gun still
matches the dot. SLIDE CITY '04's own numbers (its `GUN_FEEL` x the gun's `kickBack` / `kickRot`) for comparison.

| Gun | Layer | Number | Was | Now | SLIDE CITY '04 |
| --- | --- | --- | --- | --- | --- |
| C9 | aim | pattern, up deg per shot | 0.6, 1.7, 1.8, 1.9, 1.9 | 2.7, 2.8, 2.9, 3.0, 3.0 | 5.2 a shot on the camera, random +-14% |
| C9 | aim | pattern, right deg per shot | 0.1, 0.35, -0.25, 0.4, -0.3 | 0.15, 0.5, -0.4, 0.6, -0.45 | +-1.8 random |
| C9 | aim | the climb's cap (`recoil.most`) | 4.5 | 7 | none (came back at 6.2 /s) |
| C9 | look | back (m) | 0.06 | 0.09 | 0.12 (capped) |
| C9 | look | flip (deg) | 26 | 35 | 35 (its full flip, over the 24 cap) |
| C9 | look | cant / twist (deg) | 13 / 7 | 15 / 10 | none |
| C9 | look | side (m) | 0.012 | 0.018 | none |
| C9 | look | FOV punch (deg) | 3.2 | 4.8 | 3.7 |
| C9 | look | camera roll / kick (deg) | 1.4 / 0.6 | 2.1 / 0.9 | none |
| Draco | aim | pattern, up deg per shot | 0.3, 0.9, 1.0, 1.0, 0.9, 0.8 ... 0.3 | 0.45, 1.35, 1.5, 1.5, 1.35, 1.2 ... 0.45 (1.5x) | 4.25 a shot (the AK 3.0) |
| Draco | aim | pattern, right deg per shot | 0.05 ... +-0.5 | 0.08 ... +-0.75 (1.5x) | +-1.8 random (the AK +-1.4) |
| Draco | aim | the climb's cap (`recoil.most`) | 9 | 14 | none |
| Draco | look | back (m) | 0.1 | 0.15 | 0.108 a shot, 0.12 cap (the AK 0.087) |
| Draco | look | flip (deg) | 15 | 22 | 15.5 a shot, 24 cap (the AK 12) |
| Draco | look | cant / twist (deg) | 7 / 9 | 9 / 12 | none |
| Draco | look | side (m) | 0.02 | 0.03 | none |
| Draco | look | FOV punch (deg) | 2.2 | 3.3 | 1.6 (the AK 1.3), 5 cap |
| Draco | look | camera roll / kick (deg) | 2.0 / 1.0 | 3.0 / 1.5 | none |

What it does (measured headless, `stepGun` and `handling.js`):
- C9, eight quick taps (one every 0.13 s): the dot climbs to 2.8 deg (was 1.7). A paced tap kicks the dot 2.7 deg and it comes
  back in about 0.4 s. One shot's look peaks at 31 deg of flip (was 23).
- Draco, a 30-round burst held down: the aim ends 13.7 deg above where it started (was 8.7), about 2.4 m high at 10 m, unless you
  pull down. One shot's look peaks at 20 deg of flip (was 14).

## The hip, 8x looser (the owner, 12-18: "way wider, way looser sway, think 8x")

No random spread (decided): every round goes where the dot is, so a looser hip means the dot wanders more. SIGHTS unchanged.
In `tuning.js` per gun: `sway.hip` and `move.hip` 8x, the turn's `trail` 8x wider and about 3x slower back, a cap on the hip's
whole aim offset (`dot.hip`: 15 deg the C9, 18 the Draco; it opens out as the sights come up, none on them), and the kick's
recovery at the hip slower (`recoil.recoverHip`; the sights keep `recover`).

| Number | C9 was | C9 now | Draco was | Draco now |
| --- | --- | --- | --- | --- |
| sway.hip (deg) | 0.30 | 2.4 | 0.40 | 3.2 |
| move.hip (deg per m/s) | 0.55 | 4.4 | 0.75 | 6.0 |
| trail.most (deg) / trail.back (s) | 3 / 0.2 | 24 / 0.6 | 5 / 0.3 | 40 / 0.9 |
| dot.hip (deg) | none | 15 | none | 18 |
| recoil.recoverHip (/s) | 6.2 (= recover) | 2.5 | 5.0 (= recover) | 2.0 |

The dot's wander, measured headless (`stepGun`, deg off the screen's centre; at rest and walking at 2.4 m/s over 6 s at the
hip, 1.4 s down the sights; a 90 deg turn in 0.15 s; one shot from rest):

| | C9 hip before | C9 hip now | Draco hip before | Draco hip now | C9 / Draco sights (unchanged) |
| --- | --- | --- | --- | --- | --- |
| at rest, rms / most | 0.21 / 0.30 | 1.70 / 2.39 | 0.26 / 0.36 | 2.06 / 2.89 | 0.07 / 0.08, 0.11 / 0.13 |
| walking, rms / most | 1.06 / 1.81 | 8.50 / 14.5 | 1.48 / 2.40 | 11.8 / 18.0 (on the cap) | 0.24 / 0.36, 0.34 / 0.54 |
| a quick turn: peak, back under 1 deg | 2.8, 0.08 s | 15.0 (the cap), 0.65 s | 4.7, 0.17 s | 18.0 (the cap), 1.12 s | none (centred) |
| a shot: kick, back under 0.5 deg | 2.7, 0.28 s | 2.7, 0.68 s | 0.46, 0.02 s | 0.46, 0.25 s | as before |

Walking at 8x is the extreme one: the dot swings about 8-12 deg either way with every stride, and the Draco's sits on its 18 deg
cap; at 4x (move.hip 2.2 / 3.0) it would swing 4-6 deg. One number in `tuning.js` either way.

## Hip-fire recoil 2x (the owner, 12-18), SIGHTS unchanged

`tuning.js`: per gun `recoil.hip` (2: the pattern's kick, up and side, x this at the hip, blending to 1 on the sights) and
`recoil.mostHip` (the hip's climb cap: C9 14, Draco 28; the sights keep `most` 7 / 14); `dot.hip` raised to fit (C9 15 -> 20,
Draco 18 -> 30 deg); `LOOK.hip` 2 (every look channel and the FOV punch x2 at the hip; the sights keep 0.4 of the old hip's) and
`LOOK.punchCap` 5 -> 8 deg. The third-person body's buck uses the hip's springs, so it doubles too.

| Hip, measured | C9 before | C9 now | Draco before | Draco now |
| --- | --- | --- | --- | --- |
| one shot from rest: the dot's kick | 2.7 | 5.4 | 0.46 | 0.91 |
| ... back under 0.5 deg | 0.68 s | 0.97 s | 0.25 s (from 0.46) | 0.32 s |
| eight quick taps / a held 30-round burst: the climb | 4.9 | 10.2 | 13.9 (peak) | 27.9 (peak) |
| one shot's look: the flip's peak | 31 | 62 | 20 | 40 |
| a quick 90 deg turn: the dot's peak (the cap) | 15 | 20 | 18 | 30 |

At rest and walking the hip is as in the 8x section (the cap only binds harder). Down the sights every number is unchanged.

## Hip spread and the bracket reticle (the owner, 12-18)

At the hip each round leaves the dot's line by a random offset inside a circle; the reticle "(   )" draws that circle's edge
round the dot. Down the sights there is no spread: the round goes where the dot is.

- **The spread** (`src/weapons/gun.js`, per gun `spread` in `tuning.js`): radius = base + move x speed (m/s) + turn x the look's
  speed (rad/s, smoothed over 0.1 s; turn is 0 since the owner's 12-18 pass below: only movement widens it) + bloom (added per shot, back at `recover` /s), held to `most`, x (1 - the sights' raise).
  A round's offset is a 2D normal with the circle at 2.5 sigma, redrawn if past it (never outside the arcs; about 54% of rounds
  inside half the radius, against 25% if even), at a uniform angle round the dot.
- **The randomness**: never Math.random. `spreadOffset(seed, count, R)`: mulberry32 seeded from a hash of the player's seed (the
  match's `sim.seed` with the player's id) and that player's count of rounds fired, so a host and the shooter draw the same
  rounds from data both have. The simulation decides the offset; the reticle only draws the radius.
- **The reticle** (`src/ui/reticle.js`): two arcs of 76 deg each, left and right, literal pieces of the spread circle, centred on
  the dot; drawn on a canvas at the game's own 480 lines, pixel-snapped, 1 px in the dot's white over a 1 px dark outline. Radius
  in px = tan(spread) / tan(fov / 2) x height / 2 at the camera's live FOV (checked against three's projection at 68 and 59 deg).
  As the sights come up the radius closes with the raise and the arcs fade with it; on SIGHTS they're gone; leaving the sights
  opens them out again. LOW: a third as bright, like the dot.
- **The sway** is back to about 2.5x the first numbers; the spread does the balancing. The 2x hip recoil stays.

![The reticle: at rest, walking, after a shot, mid-raise (the Draco at 56%), the Draco at rest](refs/reticle-hip.png)

| Spread (deg, at the hip) | C9 | Draco |
| --- | --- | --- |
| base / move per m/s / turn per rad/s | 1.2 / 0.9 / 0.8 | 2.2 / 1.2 / 1.1 |
| bloom per shot / back at (/s) / most | 1.4 / 5 / 6 | 0.9 / 3.5 / 10 |
| measured: at rest | 1.2 | 2.2 |
| walking 2.4 m/s | 3.4 | 5.1 |
| turning 2 rad/s | 2.8 | 4.4 |
| just after one shot (bloom gone in about 0.5 / 0.6 s) | 2.6 | 3.1 |
| after five quick shots | 2.6 | 3.6 |
| walking, turning and firing (the cap) | 5.8 | 10 |

| Sway (deg) | first | 8x (12-18, replaced) | now | Draco first | Draco 8x | Draco now |
| --- | --- | --- | --- | --- | --- | --- |
| sway.hip | 0.30 | 2.4 | 0.75 | 0.40 | 3.2 | 1.0 |
| move.hip (per m/s) | 0.55 | 4.4 | 1.4 | 0.75 | 6.0 | 1.9 |
| trail most / back (s) | 3 / 0.2 | 24 / 0.6 | 7.5 / 0.35 | 5 / 0.3 | 40 / 0.9 | 12.5 / 0.5 |
| dot.hip cap | none | 15 (20 with the 2x) | 20 | none | 18 (30) | 30 |
| measured: rest rms / walking rms | 0.21 / 1.06 | 1.70 / 8.50 | 0.53 / 2.70 | 0.26 / 1.48 | 2.06 / 11.8 | 0.64 / 3.75 |
| a quick 90 deg turn: peak, back under 1 deg | 2.8, 0.08 s | 15, 0.65 s | 7.0, 0.25 s | 4.7, 0.17 s | 18, 1.12 s | 11.8, 0.43 s |

## Hip spread 3x (the owner, 12-18: "the spread should be way wider")

`spread` in `tuning.js`: base, move, turn, bloom and the cap all 3x; recovery unchanged; the centre-weighting, the brackets and
no spread on the sights as before.

| Spread (deg) | C9 was | C9 now | Draco was | Draco now |
| --- | --- | --- | --- | --- |
| base / move per m/s / turn per rad/s | 1.2 / 0.9 / 0.8 | 3.6 / 2.7 / 2.4 | 2.2 / 1.2 / 1.1 | 6.6 / 3.6 / 3.3 |
| bloom per shot / cap | 1.4 / 6 | 4.2 / 18 | 0.9 / 10 | 2.7 / 30 |
| measured: walking 2.4 m/s | 3.4 | 10.1 | 5.1 | 15.2 |
| turning 2 rad/s | 2.8 | 8.4 | 4.4 | 13.2 |
| after five quick shots | 2.6 | 7.7 | 3.6 | 10.9 |
| walking, turning, firing (the cap) | 5.8 | 17.3 | 10 | 30 |

What it means at the target (from the hip, the brackets' radius in metres, and the share of rounds into a man's torso, taken as
a 0.5 m wide, 0.6 m tall box round the dot; 40,000 rounds each from the game's own `spreadOffset`):

| | 3 m | 5 m | 10 m |
| --- | --- | --- | --- |
| C9 standing (3.6 deg) | 0.19 m, 100% | 0.31 m, 97% | 0.63 m, 55% |
| C9 walking (10.1 deg) | 0.53 m, 67% | 0.89 m, 33% | 1.78 m, 10% |
| Draco standing (6.6 deg) | 0.35 m, 94% | 0.58 m, 61% | 1.16 m, 21% |
| Draco walking (15.2 deg) | 0.82 m, 38% | 1.36 m, 16% | 2.72 m, 4% |

Down the sights every round goes where the dot is.

**On screen at the caps**: replaced in the next section: the spread is now held so its arcs fit (no round past the brackets).

## The owner's 12-18 round: crisp reticle, calmer spread, eased brackets, a calmer Draco, honest at the caps

- **Crisp:** the dot and the brackets are drawn on their own canvas at the display's full resolution (CSS px x the device pixel
  ratio, antialiased: a 1.5 px line in a 1 px dark edge, a 2.2 px round dot), not on the 480-line game canvas.
- **Exact arcs:** each arc is drawn through the very directions a round at the spread's edge takes (`reticle.js arcPoints` with
  `gun.js spreadDir`, projected by the live camera). Off the centre the perspective draws a circle of rounds larger than the
  centred formula says (about 1/cos^2 of the dot's angle off the centre radially: +20% at 25 deg), so drawing it from the real
  points is what keeps every round inside the brackets.
- **Eased:** the spread itself eases in the simulation (below); the drawn one follows it, widening at once and closing on the
  same spring (38 /s); the brackets' and the dot's strength ease both ways (14 /s) through hip / sights / LOW. The dot's place isn't eased.
- **Honest at the caps:** the simulation holds the spread (`gun.js fitSpread`) so the arcs' points stay on the narrowest screen
  it's drawn on (`SCREEN`: the hip FOV 68 less the most punch 8 and a 2 deg margin, at 4:3), instead of clamping the drawing.
  The cost: with the dot far off the centre the spread is held smaller (the Draco's dot at 20 deg up: at most 14 deg; at its 30
  deg cap: none; at 20 deg sideways: 16.5). The dot only goes there in a long hip burst; lowering `dot.hip` would ease it.
- **Calmer spread on the move:** `spread.move` and `.turn` halved (C9 1.35 / 1.2, Draco 1.8 / 1.65; were 2.7 / 2.4, 3.6 / 3.3).
- **The Draco's look** (corrected by the owner: the twist and the rest were right, only the hip's vertical buck was too much): cant
  9, twist 12 deg, side 0.03 m, camera roll 3 deg as before; the shove back 0.15 -> 0.22 m; at the hip the flip halved (`look.hipFlip`
  0.5: 44 -> 22 deg with the hip's 2x), so it rises far less and shoves back instead. Down the sights as before (flip 22 x 0.4).
  The aim layer is unchanged; the third-person buck uses the same springs.

![The reticle at 1080p, before and after: at rest, walking, after a shot](refs/reticle-1080p-before-after.png)
![The Draco's hip shot from the side, before 3b4f235 and now: 0, 30, 60, 100, 160, 300 ms](refs/draco-side-before-after.png)

| Spread now (deg) | C9 | Draco |
| --- | --- | --- |
| at rest / walking 2.4 m/s / turning 2 rad/s | 3.6 / 6.8 / 6.0 | 6.6 / 10.9 / 9.9 |
| walking / standing (the owner's target, after Call of Duty's hip crosshair: 1.5-2x) | 1.9x | 1.65x |
| after five quick shots (the bloom builds over a burst) | 8.6 | 11.4 |

The spread itself eases (`gun.js SPREAD_EASE`, a critically damped spring at 38 /s: settled in about 0.15 s, growing and closing
alike; none on SIGHTS), and the rounds use the eased value, so the brackets drawn from it never show less than the truth and
never snap. The dot is a small filled circle, antialiased, in a thin dark outline.

| From the hip: bracket radius, torso hits (0.5 x 0.6 m) | 3 m | 5 m | 10 m |
| --- | --- | --- | --- |
| C9 standing (3.6 deg) | 0.19 m, 100% | 0.31 m, 97% | 0.63 m, 55% |
| C9 walking (6.8 deg; was 10.1) | 0.36 m, 92% (was 67%) | 0.60 m, 58% (33%) | 1.20 m, 20% (10%) |
| Draco standing (6.6 deg) | 0.35 m, 94% | 0.58 m, 61% | 1.16 m, 21% |
| Draco walking (10.9 deg; was 15.2) | 0.58 m, 61% (was 38%) | 0.96 m, 29% (16%) | 1.93 m, 8% (4%) |

## Damage at 150 HP (the owner, 12-18)

Every player, the dummy and the body 150 HP (was 100); the vest (a later step) scales with it: it halves body damage until it
has absorbed 75 (`VEST` in `tuning.js`; was 50). The Draco 37 / 74 (was 40 / 80); the C9 34 / 68 unchanged. No armour below.
Each cell: damage a hit / hits to kill / time to kill at the gun's full rate (C9 480 rpm, one every 0.125 s; Draco 600, 0.1 s).

| Gun | Where | Head | Body | Arm | Leg |
| --- | --- | --- | --- | --- | --- |
| C9 | in range (to 12 m) | 68 / 3 / 0.25 s | 34 / 5 / 0.50 s | 34 / 5 / 0.50 s | 25.5 / 6 / 0.63 s |
| C9 | past range (the 70% floor, from 22 m) | 47.6 / 4 / 0.38 s | 23.8 / 7 / 0.75 s | 23.8 / 7 / 0.75 s | 17.9 / 9 / 1.00 s |
| Draco | in range (to 20 m) | 74 / 3 / 0.20 s | 37 / 5 / 0.40 s | 37 / 5 / 0.40 s | 27.8 / 6 / 0.50 s |
| Draco | past range (the floor, from 30 m) | 51.8 / 3 / 0.20 s | 25.9 / 6 / 0.50 s | 25.9 / 6 / 0.50 s | 19.4 / 8 / 0.70 s |

Through one layer of cover, in range (a head through cover counts as the body; two layers multiply; a round left under 10 stops):

| Gun | WALL (inside walls) | WOOD | SOFT | GLASS / SEE-THROUGH |
| --- | --- | --- | --- | --- |
| C9 (x 0 / 0.5 / 0.8 / 1) | stopped (12-18) | 17 / 9 / 1.00 s | 27.2 / 6 / 0.63 s | as in the open |
| Draco (x 0 / 0.8 / 0.9 / 1) | stopped (12-18) | 29.6 / 6 / 0.50 s | 33.3 / 5 / 0.40 s | as in the open |

The headshot is a bigger hit, never a kill on its own: two to the head is 136 (C9) / 148 (Draco), a third hit of any kind
finishes it. (The times assume every round lands. Measured headless, a held 30-round Draco burst at the kitchen dummy, 3.3 m:
from the hip 4 of 29 hit with no pull-down, 16 with the kick pulled down perfectly; down the sights 11 / 24.)

## The hip crosshair: smoothness, measured (the owner, 12-18; variant A, polished, chosen)

`npm run reticle:smooth` (`tools/reticle/smooth.mjs`): the real simulation and loop on House 1's sidewalk, frames at a 144 Hz and
an uneven 45 Hz display, the mouse turning between frames; each frame the dot's place and the drawn brackets' radius as the game
draws them, at 1080p. "Move" is the worst frame-to-frame move; "stutter" a frame's move against its neighbours' (a step or a
shimmer the motion doesn't explain). Px at 1080p.

| Scenario | Hz | Before: dot move / stutter, radius move / stutter | After: dot move / stutter, radius move / stutter |
| --- | --- | --- | --- |
| standing | 144 | 0.23 / 0.11, 0.13 / 0.06 | 0.10 / 0.00, 0.08 / 0.01 |
| standing | 45 | 0.46 / 0.06, 0.08 / 0.02 | 0.40 / 0.01, 0.13 / 0.05 |
| walking along the open sidewalk | 144 | (not measured before) | 1.9 / 0.59, 0.66 / 0.06 |
| walking along the open sidewalk | 45 | (not measured before) | 7.9 / 1.9, 1.4 / 0.30 |
| walking into a wall (the bob snapped) | 144 | 21.4 / 10.7, 2.4 / 0.52 | 1.5 / 0.12, 2.2 / 0.18 |
| walking into a wall | 45 | 21.4 / 8.4, 8.2 / 3.0 | 5.9 / 0.45, 9.3 / 1.3 |
| a quick turn (7 rad/s for 0.25 s) | 144 | 63.5 / 31.7, 10.9 / 5.4 | 26.5 / 11.6, 4.5 / 0.86 |
| a quick turn | 45 | 92.2 / 70.9, 21.9 / 7.3 | 81.0 / 32.6, 20.3 / 5.7 |
| a 5-shot C9 burst | 144 | 84.5 / 42.3, 12.0 / 6.0 | 16.1 / 6.1, 5.0 / 1.55 |
| a 5-shot burst | 45 | 84.3 / 72.2, 21.1 / 10.5 | 44.5 / 17.2, 13.2 / 4.7 |
| sights and back | 144 | 4.8 / 2.4, 11.8 / 5.9 | 2.0 / 0.80, 4.9 / 1.4 |
| sights and back | 45 | 4.8 / 3.6, 21.6 / 4.4 | 3.6 / 1.1, 17.9 / 7.3 |
| sprint to LOW and back | 144 | 11.3 / 5.6, 9.0 / 4.5 | 4.7 / 1.3, 3.8 / 0.50 |
| sprint to LOW and back | 45 | 21.9 / 8.6, 15.0 / 5.2 | 19.1 / 5.7, 14.1 / 3.7 |

What was found and fixed:
- **The HUD and the camera drew the newest simulation step**, so at any display rate but 60 the dot and the brackets moved in
  steps (two steps one frame, none the next). Now every frame draws you from one moment between the last two steps
  (`src/core/present.js`, the loop's `alpha`): the camera on the input's newest look, the viewmodel, the dot and the brackets.
- **The walk bob's size followed the speed at once**: stopping or walking into a wall snapped the dot (21 px in a frame). It now
  eases (`BOB_EASE` 8 /s).
- **A shot's aim kick landed in one step** (5.4 deg at the C9's hip: 76 px). It now eases in (`KICK_IN` 40 /s: 95% in 0.075 s,
  98% by the Draco's next round), so the dot kicks hard but travels; where the rounds go is the pattern as before.
- **Sub-pixel**: the dot and the arcs are drawn at fractional positions, antialiased (no rounding), on the full-resolution canvas.
- Left as they are: a quick turn moves the dot fast for real (the trail's cap engaging is a genuine corner in its motion), and
  at 45 Hz every move is bigger per frame because the frames are longer.

Variant A, polished (the owner's pick): a 1.75 px white line in a 1 px dark edge, 76 deg arcs, a 2.4 px round dot. B and C were
not built (A was chosen first).

![A at 1080p: a dark floor, a pale ceiling, the busy kitchen; at rest, walking, after shots, mid-raise](refs/reticle-A-sheet.png)

## Down the sights: sway by weight, fatigue to 3x (the owner, 12-18); bullet holes fixed

- **Sway by weight** (`sway.sights`): every gun sways a little down the sights at rest, more for a heavier one: light pistols
  about 0.2 deg, the revolver about 0.3, the Draco about 0.4 (a note in `tuning.js` for later guns). The C9 0.10 -> 0.2, the
  Draco 0.13 -> 0.4.
- **Fatigue** multiplies it by 3x at worst (was 4x): the same steady time (C9 2.5 s, Draco 1.5 s), 3 s to build, back twice as
  fast. Never forced off the sights.

The dot's sway down the sights, measured (`stepGun`; px at 1080p at the gun's sights FOV, C9 60 deg, Draco 59):

| | fresh, rms / most | fully tired, rms / most |
| --- | --- | --- |
| C9 before | 0.068 deg (1.1 px) / 0.079 (1.3 px) | 0.272 deg (4.4 px) / 0.399 (6.5 px) |
| C9 now | 0.136 deg (2.2 px) / 0.158 (2.6 px) | 0.408 deg (6.7 px) / 0.598 (9.8 px) |
| Draco before | 0.099 deg (1.6 px) / 0.110 (1.8 px) | 0.370 deg (6.2 px) / 0.518 (8.6 px) |
| Draco now | 0.304 deg (5.1 px) / 0.325 (5.4 px) | 0.854 deg (14.2 px) / 1.196 (19.9 px) |

(The sway is a sum of slow waves, so its rms over the 1.4 s steady window sits under `sway.sights` itself.)

**Bullet holes and puffs** (they read as big flat white blobs): the instanced meshes' per-instance colours were made only at the
first hit, after three had compiled the material without them, so every hole and puff drew pure white. The colours now exist
from the start. A hole is a 3 cm decal with a dark core about 1 cm across and a broken rim tinted by the material
(`FX.holeColor`); the plaster puffs are smaller, tinted and shorter (2 cm growing 1.2x over 0.45 s; were white, 3.5 cm growing
2.5x over 0.7 s), the fluff likewise (0.6 s).

## Sway 1.5x, fatigue 5x, spread from movement only, a wider standing hip; the Draco's sights kick 1.5x; three dummies (the owner, 12-18)

- **Sway 1.5x** on both guns, hip and sights (`sway`): C9 hip 1.125 / sights 0.3 (were 0.75 / 0.2), Draco 1.5 / 0.6 (1.0 / 0.4).
- **Fatigue 5x** at worst down the sights (`fatigue.most`, was 3x): the same steady time (C9 2.5 s, Draco 1.5 s), 3 s to build,
  back twice as fast off the sights.
- **Only movement widens the hip spread**: `spread.turn` is 0 on both guns, so a fast look adds nothing to the brackets or the
  real spread; walking and running do (speed, capped at 4.5 m/s). There is no jump yet; a fall off a ledge keeps its horizontal
  speed, so it counts as moving. A jump and a landing term come with the jump.
- **Standing hip spread** C9 2x, Draco 1.5x; `move` scaled with it to keep the moving / standing ratio (C9 1.9x, Draco 1.65x):

| deg | C9 (was) | C9 now | Draco (was) | Draco now |
|---|---|---|---|---|
| base / move per m/s / turn | 3.6 / 1.35 / 1.2 | 7.2 / 2.7 / 0 | 6.6 / 1.8 / 1.65 | 9.9 / 2.7 / 0 |
| at rest | 3.6 | 7.2 | 6.6 | 9.9 |
| walking 2.4 m/s | 6.8 | 13.7 | 10.9 | 16.4 |
| running 4.5 m/s | 9.7 | 19.4 (under the 24 cap) | 14.7 | 22.1 |
| the cap (`most`) | 18 | 18 | 30 | 30 |

  The C9 at a full run asks for 19.4: its cap `most` raised 18 -> 24 (the owner, 12-18) so a run reaches it with room to
  bloom; the Draco keeps 30.
- **The Draco's kick down the sights 1.5x** (the owner): `recoil.sights` 1.5 (the aim's kick per shot x1.5 on the sights;
  the hip keeps its 2x), the climb's cap on the sights 21 deg (was 14), and `look.sights` 1.5 (the look layer's buck on the
  sights x1.5). A held burst from rest down the sights peaks at 22.6 deg (was 14.6).

The dot's sway down the sights, measured as before:

| | fresh, rms / most | fully tired, rms / most |
|---|---|---|
| C9 | 0.21 / 0.24 deg (3.3 / 3.9 px) | 1.02 / 1.50 deg (16.6 / 24.4 px) |
| Draco | 0.46 / 0.52 deg (7.6 / 8.7 px) | 2.14 / 2.99 deg (35.6 / 49.9 px) |

**Three dummies** (`dummy.js DUMMIES`, placed on the floor under each at load), all 200 HP, the same zones, the same 3 s reset:
- **Stairs**: crouched on a middle step of the front staircase (4.65, 1.80, -12.5), against its right-hand wall, facing down.
  He has no walking box, so the stairs stay open: a walker from the foot (z -10.35) to the top (y 3.5) and back passes 0.40 m
  from him, 2.1 s each way (`dummies.test.js`).
- **Kitchen**: standing behind the counter (1.0, 0.5, -21.6), facing the way in from the hall; the counter covers his legs.
- **Living room**: crouched right behind the coffee table turned on its side, just inside the doorway from the hall
  (-4.55, 0.5, -15.35), facing the doorway: his head shows over it, the table covers his belly (rounds go through it, weakened).

## Calls made here that the docs left open (to confirm)
- The recoil pattern moves the aim (the dot climbs), not the camera; the camera only gets the look layer's punch and roll.
- Spread: none down the sights; at the hip a seeded spread inside the bracket reticle (the owner, 12-18, above).
- ~~A shot pressed during the HIP -> SIGHTS raise waits for the sights~~ (the owner, 12-18: it fires at once, its spread
  shrinking with the raise; from LOW it still waits for the hip: a judgement call, LOW can't fire).
- The Draco is full auto at 600 rpm (the old game's Draco was semi).
- Falloff: the range per gun (C9 12 m, Draco 20 m) and the 10 m fade are estimates.

## Not ported (yet)
- The old rig's finger fitting on each gun (grip, trigger finger, thumb: gripSolver / armsRetarget / supportHand): the hands
  are the clips' as animated; the support hand isn't moved onto the Draco's handguard (a 1 cm shift).
- The recorded gun samples (none existed for the C9 or the Draco), the street echo and reverb chain.
- The muzzle light, smoke and the fireball's star; shells' recorded clinks.
- The third-person buck (step 3's body).

## Checks
`test/sim/gun.test.js` (raise times, a shot during the raise, fatigue curve, trail, the fixed pattern, active reload and
fumble, counting shots, the look layer settling, the sights' damping, the swap) and `test/sim/combat.test.js` (damage table,
falloff, no one-shot, penetration per material, the layer cap, the head bonus through cover, the dummy's zones, House 1:
every round ends somewhere, the kitchen dummy drops and resets) and `test/sim/dummies.test.js` (the three dummies on the floor
and clear of furniture and walls, hittable from where you first see each, the counter covering the kitchen one's legs and the turned table the living-room one's belly, a walker
up and down the stairs past the crouched one), all in simulation time. The browser run shoots the dummy with
both guns, checks the settled gun against the dot, the holes and the resting brass, and the perf budget with both passes.

## The sandbox: infinite spares (the owner, 12-18)
`SANDBOX.infiniteSpare` (tuning.js, on): every player the sim makes carries Infinity spares, so a reload never runs dry and the HUD
shows `8 / ∞`. The magazine and the reload are unchanged. `createLoadout` is finite unless asked (`{ infinite: true }`), so the
tests that count rounds keep counting; a match's rounds turn the switch off.

## The gun's weight: pace by the gun in hand (the owner, 12-18; THE_LICK.md section 0, "the pistol matters")
Each gun has a `weight` in `tuning.js`: the pace you move at with it in hand, the pistol **1.0**, the Draco **0.9** (PROPOSED).
It multiplies the stance's pace (`src/player/player.js`), for every player, bots included, in every mode, and stacks with THE
LICK's bag (a full bag and the Draco: 0.75 x 0.9). Measured on the street: the C9 walks 2.40 m/s, the Draco 2.16
(`test/sim/lick.test.js`). In THE LICK a bag half full or more takes the primary away (`docs/LICKS_LICK.md`, one hand on the bag).
The command's `slot` takes -1, "the other gun" (the pad's LB).

## Damage at 200 HP (the owner, 12-18)
Every player, the dummy and the body 200 HP (was 150); the vest scales with it (absorbs 100). Damage unchanged (C9 34 / 68, Draco
37 / 74): six body hits kill with either gun, five don't (C9 170, Draco 185); two heads don't (136 / 148); two heads and two bodies
do. Time to kill if every round lands: C9 0.63 s (was 0.50), Draco 0.50 s (was 0.40). The bots' "hurt" threshold 45 -> 60.
The checks shoot the dummy with a reload after the first magazine and the Draco in controlled bursts (a full held magazine down
the sights climbs off him before the sixth hit).

## The van buy's guns (12-18; `docs/LICKS_BUY.md`)
The owner: the pump shotgun, the Glock with the switch and the revolver, for now (no SMG). Numbers in `src/weapons/tuning.js`.
- **Pellets** (`pellets`, `cone`): one trigger pull fires that many rounds, each `spreadOffset` round the shot's aim inside `cone`
  degrees, each its own `shot` event tagged `pellet` / `of` (the view plays the sound, kick and rumble once, for pellet 0).
- **Pump** (`pump`): a `pump` event that many seconds after the shot (the arms' pump clip, the 870's slide, the sound, the brass).
- **Shells** (`reload.shell`): one at a time, `start` s to begin, `shell` s each; a trigger press with one in stops it. No window.
- **Its own falloff** (`falloff: { floor, fade }`): the 870 falls to 20% by 12 m, the others keep the 70% past range.
- **Cover:** the 870's pellets keep less through wood, soft and the hedge than a round (`src/world/cover.js`, the `shotgun` column).
- The view: the Glock, the .357 (`RevolverClassic`) and the 870 (`Remington870`) from drill-city's castlebravo pack, the arms'
  `shotgun` set (`npm run export:arms`).

## A dead man's magazines (the owner, 12-18)
Walk over a body (within 1 m, while he lies there) and you take his reserve magazines for the guns you carry: two magazines a gun,
one for a rifle (the Draco), up to four magazines in reserve for a sidearm and three for a longarm (the Draco, the 870). Once per
body: the first man with room takes it; a man already full leaves it. It goes when its man gets up. `CORPSE_AMMO` in
`src/weapons/tuning.js`, `corpseAmmo()` in `src/core/sim.js`; an `ammo` event (a sound, "+34 GLOCK + SWITCH" under your count).
Not in the sandbox's infinite reserves.
