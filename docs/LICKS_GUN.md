# LICKS: the gun (step 2, as built 2026-12-17)

The C9 (free) and the Draco (the buy; for now 1 / 2 swaps), on foot in House 1, against a dummy in the kitchen. Built to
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
LOW (sprinting, after a swap) -> HIP -> SIGHTS. Raise times C9 0.15 / 0.16 s, Draco 0.35 / 0.63 s; down is instant; a shot
pressed while the gun is coming up (to the hip or the sights) leaves the moment it's up. Fatigue on SIGHTS only: steady 2.5 s
(Draco 1.5), then the sway grows to 4x over 3 s, and recovers at twice the rate off the sights. A swap: the other gun out LOW
for 0.25 s, then its raise.

## Reload and counting shots
R starts it; R again inside the window (C9 55-70% of 1.79 s, Draco 60-75% of 2.2 s) finishes it at once; outside it a fumble:
the magazine drops to the floor and stays, +0.8 s, no rounds lost. Magazine + spares (C9 8 + 16, Draco 30 + 30), no refills;
the last round locks the slide / bolt back; the trigger on empty clicks dry. The HUD shows your own count and the window.

## Rounds (`src/combat/`)
- `castRound.js` is the one hit test: it calls the world's `world.castRound` (House 1's drawn triangles, a BVH, cover per
  triangle, from claude/setup) and pairs each piece's entry and exit faces into a layer.
- `fire.js` walks a round: SOLID stops it; WALL / WOOD / SOFT keep their LICKS_COVER.md share per gun and count as layers (a
  piece once, however many faces); a third layer stops it; under 10 damage left stops it; GLASS and SEE-THROUGH pass whole; a
  body passes 0.8 on. A round through any layer loses its head bonus. Every round reports its end point.
- `damage.js`: C9 34 / 68, Draco 40 / 80, arms 1x (the body's: the owner, 12-17), legs 0.75x, full to the gun's range (12 / 20 m), then down over 10 m to a 70% floor.
  No gun kills in one hit, head included; a head and a body hit always do.
- `dummy.js`: the tracksuit man (step 3, `docs/LICKS_BODY.md`) holding the C9 at the hip, his zones the body's hit capsules,
  100 HP, drops, stands back up 3 s later.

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

## Calls made here that the docs left open (to confirm)
- The recoil pattern moves the aim (the dot climbs), not the camera; the camera only gets the look layer's punch and roll.
- No random spread at all: moving shows on the dot as a bob instead (LICKS_GAMEPLAY 2 asked for spread growing with speed).
- A shot pressed during the HIP -> SIGHTS raise waits for the sights (as during LOW -> HIP).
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
every round ends somewhere, the kitchen dummy drops and resets), all in simulation time. The browser run shoots the dummy with
both guns, checks the settled gun against the dot, the holes and the resting brass, and the perf budget with both passes.
