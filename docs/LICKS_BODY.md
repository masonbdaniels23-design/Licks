# LICKS: the body (step 3, as built 2026-12-17)

The tracksuit man the other player (and later the bots) is, and all his animation. Built to the bodies report
(`docs/reports/LICKS bodies and animation.md`): a body on Mixamo clips with an upper / lower split and a code-driven aim,
capsule hit boxes from state with the head on the eye, a spring hit kick, clip deaths; your own view stays the arms pass, with
your sleeves in your team's colour and your blob shadow on the floor. Code in `src/body/`, checks in `test/sim/body.test.js`.

Contact sheets: `docs/body/` (`rig-check`, `gun-states`, `gun-states-close`, `locomotion`, `aim-kick-death-caps`, `reload-kick`,
`hit-flinch`, `in-game`).
The full screenshots: `npm run shots:body` (the viewer) and `node tools/body/gameshots.mjs` (the game) write `.verify/body/`.

## See it
- `?body` (e.g. `npm run dev`, then `http://127.0.0.1:5173/?body`): the man in blue and red side by side. Buttons: the gun, the
  gun state (LOW / HIP / SIGHTS / RELOAD), walking in 8 directions, sprint, crouch, the aim (a sweep, up, down), a hit kick on
  the head, chest, arm or leg, the six deaths, the views (front, side, 10 m, back, three-quarter, close), the hit capsules.
  `&lowres` draws it at the game's 480 lines. `window.__body` drives it (the shots script does).
- `?rigcheck`: the bare rig in its bind pose and any clip's frame (the hands, cuffs and mask close up: `tools/body/rigshots.mjs`).
- In the game: the three dummies (stairs, kitchen, living room) are the tracksuit man in red holding the C9 at the hip, two crouched; your sleeves are blue.

## The pipeline (`npm run export:body [../drill-city]`)
`tools/body/export.mjs` reads the owner's Mixamo upload (`assets/incoming/mixamo/`: the rigged man and the rifle and pistol
packs, downloaded NOT in place) with three's FBXLoader in Node, and the red look's sheet from drill-city's
`tracksuit-red.zip` (read only; the blue sheet is inside the rigged FBX). It writes `assets/body/`:
- `body.json + body.bin` (0.8 MB): the 52 skinned bones (parents first, turned to face -z, metres, scaled so the standing rifle
  idle's eye is `FOOT.eye`: 0.9993, he stands 1.83 m); one skinned mesh (2,906 triangles, indexed, 8 bit skin weights); the
  eye's place on the head bone (the pupils' texel); 50 clips resampled at 30 fps, quaternions as int16, a still bone stored
  once. Per clip: the hips' travel stripped in a line and measured (`speed`, m/s right / forward), a turn's yaw stripped and
  measured (`turn`), the stride's phase (`phase0`: the left foot furthest along the way he walks). Deaths keep their travel.
- `tracksuit-blue.png`, `tracksuit-red.png`: 16 x 8 palettes. The mesh samples only 72 texels of its 2048 px sheet, so the
  bake moves each UV onto a palette slot; a look is a palette (two slots differ between blue and red: the suit and its panels).
  `body.json looks` has each look's suit colour (the sleeves use it).
- `src/body/hitPoses.js`: the hit capsules' shapes (below), written from the pose code by `tools/body/hitposes.mjs`. Run it
  alone after a change to `pose.js`; the checks fail while it's stale.

The clips used (the rest of the packs aren't shipped): the rifle pack's idle and aiming idle, crouch idle and aiming idle,
walk / run / sprint and crouch walk in 8 directions, the four turns, the six deaths; the pistol pack's idle, walk, run and
kneeling idle; `single/reloading.fbx` (Mixamo's "Reloading", 3.3 s) and `single/rifle-kick.fbx` (a front kick with a rifle,
1.6 s), both baked as one-offs done on the spot (the kick turned to face ahead, its 0.4 m step stripped; its contact, the foot
at its highest, 0.33 s in).

## The pose (`src/body/pose.js`, pure: no three.js)
`stepPose(P, state, dt)` from a player's state (`stateOf(player)` in `man.js`: velocity, yaw, pitch, crouch, the gun's state):
1. **Legs** (every gun): the rifle pack's locomotion blended by the body's velocity in its own frame: the two nearest of the
   8 directions, the gait by speed (walk 1.69, run 4.24, sprint 6.36 m/s as measured; the game's 2.4 m/s walk is a walk / run
   mix, its 4.05 sprint nearly the run), standing / crouched by the crouch. One stride phase for every clip, advanced by
   speed / the blended stride, so playback scales with the pace and the feet stay planted. Under 0.35 m/s the idle fades in
   (blending the idle into a slow walk slides the feet). Standing still, the legs keep their yaw until the look is 50 deg
   past them, then step round (the turn clips, 200 deg/s); moving, they follow the look.
2. **Upper body** (masked at the waist): the gun family's hold: rifle (the Draco) the rifle pack's aiming idle, pistol (the C9,
   later the Glock and revolver) the pistol pack's idle, crouched their crouch / kneel. The spine is set in the body's frame
   (the hold clip's hips x spine), so the legs' hip swing doesn't carry the chest.
3. **Aim**: the look's yaw past the legs spread over Spine..Head (0.3 / 0.3 / 0.25 / 0.1 / 0.05) and its pitch (up 0.2 / 0.25 /
   0.3 / 0.1 / 0.15, the report's guess; down mostly the neck and head, 0.08 / 0.1 / 0.12 / 0.3 / 0.4, so the head stays on the
   eye). Down the sights the head cants onto the gun.
4. **Eye**: the drawn eye is put on the player's eye (`FOOT.eye`, crouched `FOOT.crouch.eye`): the hips up or down (up to
   0.2 m; the legs' two-bone IK keeps the ankles where the clip had them) and the body slid under it by the upper body's lean
   (not the hips' surge, which would slide the planted foot).
5. **Gun**: placed per gun state in the aim's frame (`GUN_POSE`), the states blended by the gun's own hip / sights / reload
   (eased at 14 /s: the simulation's drop to LOW is instant): LOW the muzzle at the floor, HIP level at the chest, SIGHTS the
   sight line on the eye, RELOAD (below). Both arms reach it by two-bone IK: the
   right hand's grip and the left's support measured once from the hold clip's hands (the fist's hollow, the knuckles' line,
   the forearm). The third-person buck is the first-person look layer (`src/arms/handling.js`) on the gun, kicked by his shots.
   **Reloads**, on the gun's own reload clock (`gun.reload.t / time`, so a fast finish or a fumble shows): the Draco plays
   Mixamo's "Reloading" on the upper body (3.3 s squeezed into its 2.2), the IK giving way to the clip's arms and the gun
   riding the right hand; the pistols (Mixamo has no pistol reload) are keyed in code (`PISTOL_RELOAD`): the gun tilted out
   one-handed, the off hand down to the hip for a magazine, up into the grip, over the slide and back (the rack), then onto
   the gun again.
6. **Act**: a one-off clip over the whole body, eased in 0.12 s and out 0.25 s, from the player's STATE (`p.act = { name,
   t }`): the door kick (the rifle kick clip, whatever gun he holds; the IK gives way and the gun rides his hand). F starts it
   (`src/core/sim.js`: a `kick-start` event, no second kick until it's over) and the door flies open and bangs when his foot
   lands (`doors.kick(door, by, after)`, after = the clip's contact, `src/body/acts.js`), for you and for anyone. Your own kick
   plays on your unseen body (its blob follows the leg).
7. **Hit kick** (`kickPose`): underdamped springs (220 / 11, about 0.4 s) on the hit part: the head snaps away from the round,
   a chest hit bends the chest, an arm hit spins the shoulder and the forearm, a leg hit swings the thigh and buckles the
   knees (the hips drop; the legs' IK bends them). Sized by gun (Draco 1.25x). Look only: nothing reads it back.
   On top, a **flinch** from the owner's hit clips (`single/front-hit`, `back-hit`, `left-hit`, `right-hit`, `head-hit`): only
   their spine, neck and head, each bone's turn off the hips since the clip's flinch began, played fast (the peak 0.12 s in, over
   by 0.45 s). From the front the front hit, from behind the back hit (it arches him: its forward push is in the hips, which
   the flinch leaves alone), from a side the left or right take whose head goes the way the round travels (measured: the new
   left take throws him to his left, so it plays for a round from his right), a head shot the head hit (mirrored front to back
   from behind). The gun goes with his
   shoulders and the arms' IK keeps both hands on it (the clips' rifle or pistol hands don't matter). Look only.
8. **Death**: a clip by the hit (`deathClipFor`): any hit from the front `death from front headshot` (the pack's one backward
   fall: from the front he falls away from the shooter, the planning session's pick until ragdolls), from his right `death from
   right`, from behind a head hit `death from back headshot` (crouched `death crouching headshot front`), else `death from the
   back`. The pack's `death from the front` (it falls toward the shooter) isn't used. Blended in over 0.2 s from the last live
   pose, held on the last frame; the gun stays in his hand. Ragdolls later (the report: milestone 5).

## The hit boxes (`src/body/hitbox.js`, pure)
13 capsules from STATE alone, never the drawn animation: head, chest, belly (zone body), upper and lower arms (the lower takes
the hand; zone arm: the body's damage, 1x, the owner 12-17, since the gun up puts them before the chest), thighs, shins, feet
(limb: 0.75x). Their ends are tabled per gun family x gun state x stance x pitch (every 0.25 rad, the
look's whole range) by running the pose code standing still (`templatePose`), then blended by the same gun-state weights the
drawn body uses, the crouch and the pitch, turned to the yaw and moved to the feet. Radii measured off the mesh (90% of each
part's vertices inside; the torso 80%; the head at most 12.5 cm). The head capsule holds the player's eye. `rayBody` is the
ray test; the dummy uses it (`src/combat/dummy.js rayDummy`), so the gun's damage zones come from the capsules.
Standing still the drawn body is within 3.5 cm of the capsules for 95% of its vertices, 6 cm for 99%, in every state; walking,
the legs swing out of the standing shapes (the capsules don't follow the stride).

## First person (`src/body/firstPerson.js`)
Your body is never drawn: its pose runs from your state (cheap, no skinning) and lays your blob shadow (`createBlob`: one
quad from the hips, feet and head). The arms pass's sleeves are repainted in your team's suit colour (`tintSleeves`: the arms
sheet's sleeve texels, 511 / 1453-1454). Teams are `TEAMS` in `src/main.js` (you blue, the dummy red) until the lobby picks.

## Cost
One skinned mesh a man (2,906 triangles, 52 bones) + the gun (3 draws: body, slide, magazine) + the blob = 5 draw calls a man
in view, 0 off screen (a man outside the view isn't drawn; his skinned mesh can't cull by its own bounds). The pose is ~0.15 ms
of JavaScript a man a frame (Node); off screen it runs at 8 Hz, past 14 m at 20 Hz. Four men in the kitchen: 68 draw calls,
1.3 ms of pose CPU a frame headless (`docs/PERF_BUDGET.md`).

## Checks (`test/sim/body.test.js`, about 3 s; and the browser run)
- The feet don't slide: every direction at the walk, down the sights, crouched, slow, and the sprint ahead: the planted toe
  moves under 0.3 m/s at worst and 0.12 on average across the middle of each stance (typically 0.01-0.1).
- The capsules hold the drawn body (skinned on the CPU, `src/body/skin.js`) in every gun state of both families, standing and
  crouched, level and looking 46 deg up and down.
- The head capsule holds the eye; the drawn eye is within 2 cm of it standing still (6 cm looking hard down; 8 cm walking).
- The hit kick shows on the drawn body and settles, and never moves a capsule, the player's state or his aim. The flinch takes
  the head with the round from each side (and from a head shot), keeps the right hand on the gun within 4 cm, never touches the
  capsules, and is over in 0.45 s.
- Every death, from each direction and zone, standing and crouched, ends on the floor (everything under 0.6 m, nothing through
  it) and holds its last frame; shot from the front he falls back.
- Through the door kick the capsules hold the drawn body (95% within 5 cm) and a foot capsule rises with the kick; the act's
  timing matches the clip. The doors (`test/sim/house1.test.js`): F kicks, the door stays shut until the foot lands, then flies
  open with its bang; the roll-up thuds at the same moment.
- The hit poses table is fresh; the guns' sight heights (`GUN_FIT`) match their models.
- Browser: the dummy is the skinned man; shot dead he plays a death and lies down, then stands back up; four men in view stay
  inside the draw call budget and their poses under 4 ms a frame.

## Hooks outside `src/body/`
`src/combat/dummy.js` (his zones are the body's capsules; he holds the C9 at the hip), `src/core/sim.js` (a hit's part and
direction go into the dummy's `lastHit`: the death clip and the kick read them), `src/main.js` (the body's load, the dummy man,
your blob and sleeves, `?body` / `?rigcheck`, `__licks.addMan` for the checks), `test/sim/combat.test.js` and
`tools/checks/browser.mjs` (the dummy's new shape: his forearms are in front of his chest, so body shots aim at the belly).
`src/combat/dummyView.js` is gone. The arm zone: `src/weapons/tuning.js` (`ARM`, `ZONES.arm`) and `src/combat/damage.js`. The
door kick: `src/world/doors.js` (`kick(d, by, after)`: a delayed kick), `src/core/sim.js` (`p.act`, `kick-start`),
`test/sim/house1.test.js`.

## Stand-ins for clips not on Mixamo or not downloaded
- **The pistol reload**: keyed in code (Mixamo has none), above.
- **A gut hit**: the front or back flinch by direction, until a clip exists.

## What looks off (known)
- The pistol pack's support hand doesn't wrap the right: it sits open, thumb up, beside the gun. The C9's grip sits a little
  ahead of the fist down the sights.
- The Draco's support hand holds the handguard palm up (the rifle clip's hand on a shorter gun).
- Looking hard up he bends far back (the spine takes 75% of the pitch).
- Walking, his legs leave the standing capsules (a shot at a swinging leg can miss by a few cm, or hit air where a leg was).
- The sprint plays the run clips nearly at speed; the sprint clips (6.4 m/s) are only reached past the run's 4.24.
- Crouch walking diagonally back is the sliding-est case (0.15-0.2 m/s).
