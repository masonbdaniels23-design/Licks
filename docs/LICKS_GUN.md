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
Hold and release (the owner, 12-17): R starts the reload. A tap (R let go within 0.15 s) is a plain reload, no gamble. Held
longer, you're in: let go when the bar is in the window (C9 55-70% of 1.79 s, Draco 60-75% of 2.2 s) and it finishes at once;
let go outside it, early or late, and you fumble: the magazine drops to the floor and stays, +0.8 s, no rounds lost; still
holding when the reload ends, it was a plain reload. The tap time and the windows are in `tuning.js` (`reload.tap`,
`reload.window`); the command carries `reload` (the press) and `reloadHeld` (R down this step), so a pad's button works the
same. Magazine + spares (C9 8 + 16, Draco 30 + 30), no refills; the last round locks the slide / bolt back; the trigger on empty
clicks dry. The HUD shows your own count and the window.

## Rounds (`src/combat/`)
- `castRound.js` is the one hit test: it calls the world's `world.castRound` (House 1's drawn triangles, a BVH, cover per
  triangle, from claude/setup) and pairs each piece's entry and exit faces into a layer.
- `fire.js` walks a round: SOLID stops it; WALL / WOOD / SOFT keep their LICKS_COVER.md share per gun and count as layers (a
  piece once, however many faces); a third layer stops it; under 10 damage left stops it; GLASS and SEE-THROUGH pass whole; a
  body passes 0.8 on. A round through any layer loses its head bonus. Every round reports its end point.
- `damage.js`: C9 34 / 68, Draco 40 / 80, limbs 0.75x, full to the gun's range (12 / 20 m), then down over 10 m to a 70% floor.
  No gun kills in one hit, head included; a head and a body hit always do.
- `dummy.js`: a standing man of spheres and capsules (head, body, arms, legs), 100 HP, drops, stands back up 3 s later.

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
