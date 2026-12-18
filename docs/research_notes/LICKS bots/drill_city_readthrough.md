# SLIDE CITY '04's enemy AI, read for LICKS's Bot v1 (12-18)

A read-through of the Jackals (drill-city's enemies) and its skill bots, to decide what Bot v1 (LICKS_BUILD_ORDER step 5)
copies. Paths below are in `/home/user/drill-city` unless they start `src/` of LICKS (said so). `JA` = `docs/JACKAL_AI.md`,
`T` = `src/config/tuning.js`, `O` = `src/opps.js`.

**The owner's hard rule (12-18):** a bot does only what the player's controls do: WASD, Shift, C, mouse yaw/pitch, sights, fire,
R (and R again), 1/2, hold E, F. Every verdict below is checked against that. KEEP = fits as is; ADAPT = rebuilt from those
controls; DROP = needs a lean, blind fire, lock-on, a special clip, or is drive-by only.

## The big picture (read this first)

1. **The Jackals never aimed.** In the car game an enemy round's result is a dice roll, not a ray: chip fire never hits Health
   (`T:288-295`, `bodyHitChance: 0`) and the charged burst "always hits" after a 1.0 s telegraphed wind-up (`T:322-336`). On foot
   it is still a roll: `footRound` (`O:2114`) hits at `footChip.hit` 12% near to 4% far (`T:1279`) or the mag dump's 36%-17%
   (`T:1204`), times the share of your body his muzzle sees (`O:2098` `footParts`, head 0.12 / chest 0.35 / hips 0.25 / legs 0.28,
   `T:1286`). **LICKS can't copy this:** principle 3 and the owner's "the bullets should do the same as the players, they just
   shouldn't land as many" mean a bot fires real rounds through `world.castRound`, and misses come from where it points.
2. **The aim model worth copying is the skill bots', not the Jackals'.** `tools/route-facts.mjs:146-215` is a bot playing the
   *player*: reaction, an angular aim error, a head share, a fire rate and a "flick" time to swing onto a new target. LICKS
   GAMEPLAY 10.1 already names it as the base. Its one sin: it writes yaw/pitch straight onto the target (`aimAt`, `:166-170`):
   a snap. The flick only delays the shot; the view still jumps. LICKS must turn the view at a capped rate (below).
3. **The on-foot "arena" Jackals (THE DEN, `TUNING.arena`, `O:~1900-4000`) are the nearest thing to LICKS:** a 90-degree view,
   hearing by distance, a vague last-known position, shared calls with a delay, a remembered firing spot, hold-the-angle, a flank
   on a camper, nerve. Most of it transfers. Its peeks lean on clips (back peek, pop-up, blind fire) that the rule forbids.
4. **A LICKS bot is simpler on one count:** no sit-to-stand, mask-up, draw, telegraph or token. A duellist is a player: it walks,
   crouches, raises, fires. Most of the Jackals' code is animation fitting and drive-by geometry; leave it.

## 1. Senses

| Behaviour | How it worked (refs) | For LICKS |
|---|---|---|
| **Line of sight, two points** | `oppSense.js:50-63` `clearFrom` ray from the eye to chest (1.05 m) and head (1.57 m), `seen = chest or head`, `T:122-131`. Cached `recheck` 0.15 s unless either moved 0.25 m (`oppSense.js:81`, `T:123`, `oppFire.losMove`) | **KEEP.** Cast against House 1's drawn triangles (the same set rounds use) to eye, chest, hips of the target from the bot's eye. 0.15 s recache is fine for 2 bodies. |
| **View cone and close feel** | `aware` (`O:3537`): seen only in a `cone` 90 degrees, out to 45 m, or within `feel` 1.6 m all round (`T:1238`). The TLOU2 plan widens it at close range: 2 m 120 deg, 5 m 110, 10 m 100 (`docs/TLOU2_AI_BUILD_PLAN.md` step 3) | **KEEP**, cone from the bot's own yaw/pitch (its mouse), so turning its head is how it looks: no all-seeing. Take the distance curve (120 deg at 2 m, 100 at 10 m). House 1 is all under 15 m. |
| **Share of body seen** | `footParts` (`O:2098`): 4 points, an area share | **ADAPT:** not a hit roll but a *target choice*: aim at the highest visible point it wants (head share) else chest/hips. Also a recognition rate (below). |
| **Hearing** | `aware` (`O:3547-3550`): your shot within `hearShot` 60 m; running (over 3 m/s) within 9 m; walking within 3 m; a crewmate down within 12 m (`T:1238`). A heard position is off by `hear.frac` 0.18 x distance, at most `cap` 4 m (`T:1140`, `O:3563-3566`), one guess per hearing | **KEEP**, scaled to a house: footsteps by pace (sprint loud, walk quiet, crouch near silent: player's own sounds), shots heard house-wide, doors (E quiet, F kick loud), reloads close. Same rule as the player: bots hear only the sounds the game plays. Error 0.18 x d, cap 3 m. |
| **Reaction delays** | Waking ripple `life.react` first 0.2 s, step 0.35 s, jitter 0.25 (`T:224`); lookout 0.3 s (`T:226`); the watch answers in 0.15 s (`T:1141`); close fight 0.15 s (`T:1217`); turning to the last known spot `pivot.known` 0.25 s (`T:1257`). Skill bots 0.65 / 0.38 / 0.22 s (`route-facts.mjs:152`) | **KEEP** the idea: a delay from first-seen to first *move of the aim*, per tier: LOOKOUT 450, CREW 300, OG 200 ms (GAMEPLAY 10.1), +-25% seeded jitter. A shorter one (x0.5) when the bot was already looking at that spot (pre-aimed: see 3. watch). |
| **Suspicion meter** | `tickSuspicion` (`O:1944`): fills at 1/time(d) (3 m 0.5 s .. 45 m 9 s, `T:1187`), x crouched 0.5, still 0.6, running 1.5, x body share | **ADAPT, small:** a recognition time for a sliver (a head at a door edge read slower than a whole body). Use `0.5 s x (1 - share)` added to the reaction. No meter; nobody is "hanging out" in a duel. |
| **Memory / last known position** | `opp.know` {x, z, t, err, how} (`O:3540-3573`); unaware after `lose` 1.5 s with nothing (`T:1238`); then the AI "runs on where he last knew" (no shots) | **KEEP.** Each bot a belief {pos, t, err, source: seen/heard/told}. Shoot only at what it sees now; the belief steers where it looks, waits and walks. |
| **Shared calls (2v2)** | A man who sees you sets `squadCall` (`O:3570`); mates within 18 m take it 0.8 s later, `told` 2 m vaguer (`T:1238`, `O:3552-3555`) | **KEEP** for 2v2 teammates (humans call out too): told 0.8 s late, +2 m error. No range cap needed inside one house. |
| **Aim felt** | `aimHeat` (`oppSense.js:89-94`): your aim line within 0.7 m of his chest, faster down the sights x2.5, startles at 0.45 s (`T:145`) | **ADAPT:** only when the bot sees *you* (it sees your gun pointing at it). Use for "I'm being aimed at: drop out of the peek", not for a stumble clip. |
| **Suppression** | rounds passing within 1.6 m (`oppSense.js:96-102`, `T:126-127`) | **KEEP:** near misses push the bot down (crouch, back behind the edge), more on LOOKOUT. |

## 2. Aim

**Error model (from the skill bots, `route-facts.mjs:152, 202-204`):** each shot draws a Rayleigh-distributed angle
`err x perPx x sqrt(-2 ln u)` at a uniform direction round the aim point. `err` is pixels of a 360-line frame at the camera's FOV
(perPx = fov/360), so it is an angle, the same at any range: novice 7.5, regular 4.2, veteran 2.1 px. At 70 deg FOV, 1 px ~=
0.19 deg, so 7.5 / 4.2 / 2.1 px ~= 1.4 / 0.8 / 0.4 deg sigma. At 6 m that is 15 / 8 / 4 cm. **KEEP**, but in LICKS the error must
be applied to the *view* (yaw/pitch the bot steers to), so the round leaves along the bot's sights like the player's.

| Piece | Old | LICKS |
|---|---|---|
| Error | Fixed per shot (above) | **ADAPT:** a wandering offset the bot's mouse chases, not a fresh jitter a shot: big on first sight (`x3` for LOOKOUT), settling toward the tier's floor over ~0.6-1.2 s on a still target; reset bigger when the target strafes, the bot moves, or after recoil. That gives "tightens" for free and lets you outsmart it by moving. |
| Turn ("flick") | `flick` 1.4 / 0.9 / 0.55 s a radian, added to the reaction (`:152, :192-197`) and then a snap | **ADAPT:** a turn rate cap on `cmd.yaw/pitch` each tick (LICKS `src/player/player.js:27` copies `cmd.yaw` straight in, so the brain owns the cap): ~1/flick rad/s with ease in/out, overshoot on LOOKOUT. No snap, ever (the owner's no lock-on). |
| Head share | 12 / 27 / 48% (`:152`), chosen once per new target (`:193`); GAMEPLAY 10.1 has 10 / 25 / 40% | **KEEP**, chosen per engagement; falls back to chest if the head isn't clear (`:199-201`). |
| Fire rate | `rate` 2.5 / 3.5 / 4.5 trigger pulls a second, never over the gun's rpm (`:208`) | **KEEP** as a tap cap; LICKS has the C9 and Draco: tap / short bursts, then let recoil settle. |
| Recoil | The skill bot zeroed recoil (`recoilPitchAccum = 0`, `:169`): another cheat | **DROP the zeroing.** The bot fires the same gun: the shot kick moves its view, and it pulls down with its own correction (OG ~80%, CREW ~55%, LOOKOUT ~25% of the kick a burst). Fewer shots land without touching damage. |
| Waits for a line | Holds fire unless a round's line reaches the part (`:197-201`) | **KEEP:** no shots into cover at a sliver of head (it used to empty into cover). |
| Moving shooter | Mag dump hit x1 standing to x0.35 at a sprint (`T:1160-1168`, `moving`) | **ADAPT:** not a hit factor; the bot's error grows with its own speed (same penalty the player's gun has, if any) and with the target's angular speed. |
| "Sharp" after waiting | `watch.sharp` x3 for 1.2 s when he answered a peek he was holding (`T:1141`) | **ADAPT:** pre-aimed means the offset already settled: start the error at the floor, not x3. Earned, not a buff. |
| Charged shots / tells / token | 0.75 s floor wind-up, 0.35 s SLIPPED window, a red tell, a per-squad token (JA 2 rules 1-5 `:96-110`, 9 `:981-1038`) | **DROP.** A drive-by mechanic: telegraphed unavoidable bursts. In LICKS every round is a real round. Keep only the lesson: the threat must be readable (a bot raises its sights and stops strafing before it fires well). |
| Startle / angry wild fire | Stumble 0.5 s into a crouch, then 2.2 s fire x1.8 faster but wild (`T:145`, JA 5.6 `:481`) | **ADAPT:** hit or caught off guard: the bot's error jumps (x2-3) and it may crouch (C) or strafe away; no stumble clip. |

## 3. Cover and peeking

| Behaviour | How it worked (refs) | Verdict |
|---|---|---|
| **Slots on a cover piece** | Slots along the far side and round the ends of each piece, 0.9 m apart, up to 4, a fallback 1 m back (`T:88-89`); one man an area (`area.claim` 2.5 m) | **KEEP** in spirit, **precomputed** on House 1's walk grid: each corner, door frame and low piece (counter, couch, table) gets hide points tagged by height (low under ~1.15 m `T:89`: hide crouched; tall: hide standing). |
| **Choosing a spot** | AMBUSH: the slot that will see your eye soon, near `ideal` m (`T:167`); the arena's rank: quality x height x width, depth back (`T:1138` `rank`); a slot fails only after 3 rechecks running or 3.5 s exposed (`T:109` `hold`) | **ADAPT:** score = hides from the belief position (crouched or standing) + has a peek point that sees it + near + not just left. Recheck every 0.5 s (`arena.angle`, `T:1203`); move after 2 fails running. Keep the hysteresis: the old shuffle was 7.8 moves a man-minute, kept 2.0 (JA `:463-466`). |
| **Low peek (over cover)** | Kneeling fire, head and shoulders over (JA `:409-410`), `lowPeek` first (`T:119`) | **KEEP:** crouch behind low cover, release C to stand, fire, press C to drop. Exactly the player's move. |
| **Pop-up / charged rise** | `cover-popup` clip, stand to wind up (JA `:411-412`, `T:1261` popUp) | **DROP** the clip and the wind-up; the stand-up above is the same act. |
| **Tall cover lean-out** | `lean-out-fire-left/right`, wall-cover clips, a back peek clip that hides the body while the gun shows (JA `:393-407`, `:413`; `T:1227` backPeek) | **DROP** (side peek). **ADAPT as a strafe peek:** stand back ~0.6-1.0 m from the edge, strafe (A/D) out until the belief is in view, fire, strafe back. Wider swings and jiggles (short taps out and in) are allowed: the player can. |
| **Step-out peek** | Out sideways past the edge 0.6 / 1.0 / 1.5 / 2.1 m, picks a spot you see now and `lookAhead` 1 s on (`T:134`, `O:1152` `peekPoint`); the owner later capped it at 1.0 m, "never the old walk out to 2.1 m" (`T:1300`) | **KEEP** (it is the strafe peek). Pre-check the step that opens just enough of the angle, slice the pie: the first step shows only the near part of the room. |
| **The rhythm** | hide 0.75 + 0.55 rnd s, peek 0.8 + 0.5 rnd s (`T:85-86`); arena x1.7 / x1, `minPeek` 1.4 s ("up, aimed and down in under half a second read as bouncing", `T:1300`) | **ADAPT:** per tier, seeded. LOOKOUT long peeks (1.5-2.5 s, easy to catch), OG short ones but never under ~0.5 s of being in view (no bounce), and varied (never the same edge twice in a row on CREW/OG). |
| **Slow peek ("peeking slowly", the owner)** | Not in the old game | **NEW, from controls:** walk not sprint, or crouch-walk, out of the edge; LOOKOUT sprints out wide (easy), OG creeps a slice at a time. |
| **Blind fire** | Gun over cover, head down, rounds near the belief (`T:1100` `blind`; `nerve.blindShare` 0.7 when shaken `T:1096`) | **DROP** (owner's rule). A shaken bot instead stays down longer or retreats. |
| **Hold the angle (watch)** | Lost sight 0.5 s, belief under 8 s old: one man up in his peek aimed where you'd show stood up, answers in 0.15 s, holds 6 s, rests 3 (`T:1141`, `O:3579`) | **KEEP**, the best piece: ADS held on the door or edge the belief points to. LOOKOUT holds it at chest height of a stander (crouch past it), OG at head height and checks crouch height too. |
| **Firing spot memory** | Every spot you fire from in sight, binned 2 m, top 8 kept (`T:1086`) | **KEEP** across rounds (bo3): the OG prefers to watch spots you used ("counts your shots", GAMEPLAY 10.1). |
| **Keep cover between** | Every 0.5 s test cover toward you, 2 fails: move along it within 7 m (`T:1203`, `O:1984` `tickAngle`) | **KEEP.** |
| **Reload behind cover** | Crouched behind cover, never standing in the open (JA `:420-431`; the owner, `T:1189-1192`); a charged shot never started short of rounds | **KEEP:** dry or low and not seen, go behind cover, crouch, R; OG presses R again in the window ("half of CREW's reloads fast", GAMEPLAY 10.1). In the open with a sliver left: switch gun (1/2) if that's faster. |
| **Mag dump when you're exposed** | You in sight with 60%+ of your body within 15 m: he comes up and empties (`T:1160-1168, 1204`) | **ADAPT:** if the target is wide open and close, stay up and keep firing; cap by tier. |
| **Push / retreat** | Pushers cover to cover toward you, 2 m+ hops after 1.8 s (`T:109`); push a man quiet 2 s (down, reloading) to 4-9 m (`T:1154` `flank.push`); retreat to cover to reload | **KEEP:** push on your reload heard, your health low, you quiet in sight; retreat on low health, a lost trade, shaken. Moves are walks, crouch-walks and sprints. |
| **Flank a camper** | You within 2.5 m for 3 s: one man round to a cover 45 deg+ off the squad's fire line by the least-seen route (`T:1154`) | **KEEP** for 2v2 and **ADAPT** 1v1 (take the other door). |
| **Search** | A heat map spread from the belief at 2.5 m/s through walkable cells, cleared by what they see (`T:1273-1275`; TLOU2 plan step 2); **frozen** by the owner's 12-02 reset | **ADAPT small:** House 1 is a few rooms: pick the belief's room, check its entrances, crouch-walk. Not the grid. |
| **Nerve** | 0..1 by class, drained by suppression, hits, a mate down; shaken: hides x1.5, peeks x0.7, acc x0.6 (`T:1094-1097`) | **KEEP as "tired/shaken"** (step 5's "gets tired"): drives retreat, longer hides, wider error. |
| **Startle dodge / duck clips** | `duck`, `dodge-left/right`, `hit-side` (JA `:481-483`) | **DROP** the clips; **ADAPT:** C or a strafe. |
| **Caught slipping / unaware** | Unaware 2 s within 7 m: a bonus, he whips round (`T:1238` `slip`) | **KEEP** the turn speed limit only: a bot shot from behind needs its reaction plus the turn. |
| **Vault, run-strafe-jump, mask-up, phone call, panic cower** | Runner vault (JA `:385-386`), mask-up 0.85 s, backup on the phone (`jackalTactics.js:101-123`), cower (`jackalTactics.js:5-7`) | **DROP** (no such controls; drive-by or squad-scale). |

## 4. Squad and tactics worth having for 2v2

- **COVER ME** (`jackalTactics.js:90-100`): one reloads behind cover, the nearest mate in cover comes up for the reload's length.
  KEEP: a bot whose mate reloads holds the angle (ADS) for that time. Also the arena's bound: a mover goes 0.25-0.5 s after a
  mate starts covering (`T:1055` `coverFire.lag`).
- **CROSSFIRE / one up at a time** (`T:168` `cross`; `team.maxUp` 1-3 `T:1110`): the man you aim at ducks after 0.35 s, the
  other comes up. KEEP for 2v2: never both peeking the same angle at once; trade instead. `allDown` 1.6 s: never both hidden longer.
- **THE WINDOW** (JA 8.4 `:943`): your reload heard or seen: called, men down come up in 0.15-0.4 s, one pushes (`T:1140`
  `react.reload`). KEEP, it is how a good player punishes; it must come from a *heard* reload (sound), so a quiet player
  can hide it.
- **Approach cap** (`team.approach` 1, `approachCd` 10-6 s by star, `T:1110`; TLOU2 plan step 1): one pusher at a time.
  KEEP: in 2v2 one bot pushes, one holds.
- **Flank on the combat vector** (TLOU2 plan step 1, `flank.vectorWindow` 5 s): KEEP (go round to the side your fire isn't on).
- **AVENGE / crew down** (JA 8.4 `:951`): a mate dropped near: duck and hold 1.4-2.4 s (`T:1056` `crewDown`), then re-take the
  dead man's angle. KEEP (short).
- **Callouts:** subtitled now, voices later (`crewVoice.js`). Nice for the hired shooter's quirk (GAMEPLAY 10.2).
- DROP: backup, rally, panic beat, two wind-ups, the chase, the Shot-Caller, the director/stars (all drive-by or squad scale).

## 5. Transferable numbers (start values, all to be retuned at close range)

| What | Old value | Ref | LICKS start |
|---|---|---|---|
| Reaction (skill bots) | 0.65 / 0.38 / 0.22 s | `route-facts.mjs:152` | 450 / 300 / 200 ms (GAMEPLAY 10.1) +-25% |
| Aim error, px @360p | 7.5 / 4.2 / 2.1 (~1.4 / 0.8 / 0.4 deg) | `:152, :202` | the floor: ~1.6 / 0.9 / 0.45 deg sigma |
| Flick | 1.4 / 0.9 / 0.55 s a rad | `:152` | a turn cap ~0.7 / 1.1 / 1.8 rad/s average, eased |
| Head share | 12 / 27 / 48% | `:152` | 10 / 25 / 40% (GAMEPLAY 10.1) |
| Trigger rate | 2.5 / 3.5 / 4.5 a s | `:152` | the same, under the gun's rpm |
| Sight recheck | 0.15 s, or 0.25 m moved | `T:123`, `T:280` | the same |
| View | 90 deg to 45 m; 120 deg at 2 m, 100 at 10 m | `T:1238`; TLOU2 step 3 | the curve |
| Feel | 1.6 m all round | `T:1238` | 1.5 m |
| Hearing | run (3 m/s+) 9 m, walk 3 m, shot 60 m; error 0.18 x d, cap 4 m | `T:1238, 1140` | per the house's sounds; cap 3 m |
| Told | 0.8 s later, +2 m | `T:1238` | the same |
| Lost / unaware | 1.5 s with nothing | `T:1238` | 1.5 s |
| Hide / peek | 0.75-1.3 s / 0.8-1.3 s; arena minPeek 1.4 s | `T:85-86, 1300` | by tier, peek never under 0.5 s in view |
| Watch | after 0.5 s, belief under 8 s, holds 6 s, answers 0.15 s, rests 3 s | `T:1141` | holds 4-8 s, answer = tier reaction x0.5 |
| Cover recheck | 0.5 s, 2 fails, reach 7 m, gap 2.5 s | `T:1203` | the same |
| Crew down hold | 1.4-2.4 s | `T:1056` | the same |
| Push | quiet 2 s, to 4-9 m, gain 3 m; one pusher, cd 6-10 s | `T:1154, 1110` | quiet 1.5 s; cd 5-8 s |
| Nerve | base 0.6-1.0, shaken 0.35: hide x1.5, peek x0.7 | `T:1094-1097` | LOOKOUT 0.5, CREW 0.7, OG 0.9 |
| Crouch move speed | 2.4 m/s arena, crouch-run 2.1 | `T:1291`, `T:83` | the player's own (LICKS `src/player/tuning.js`) |

The measured target the old game set its skill bots (JA 19.1 `:1527-1531`): the regular survives the middle difficulty with
about half his Health, the novice the easiest, the veteran the hardest. The LICKS equivalent: CREW beats a new player about
half the time, LOOKOUT rarely, OG punishes mistakes but loses to a good peek.

## 6. Pitfalls and lessons the old docs record

1. **Snap aim hid in the test bot.** `aimAt` set yaw/pitch to the target and zeroed recoil (`route-facts.mjs:166-170`). In
   LICKS the brain writes `cmd.yaw/pitch` and nothing slows it (`src/player/player.js:27`): add the turn cap and keep recoil, and
   have a check that a bot's yaw never changes faster than its cap.
2. **Firing into cover at a sliver.** `sense.seen` was true for a head over cover and rounds went into the cover; fixed by firing
   only when a round's line reaches the part (`route-facts.mjs:197-201`). The same fix for `oppSense`: "a head poking over cover
   alone doesn't count" (`oppSense.js:5`).
3. **Bouncing peeks read as fake.** "Up, aimed and down again in under half a second read as bouncing" (`T:1300`, the owner 11-18).
4. **Shuffling.** Men relocated after every peek; fixed with lose-after-3-rechecks, no move under 0.9 m, a just-left cover not
   next (`T:109`; JA `:448-466`: cover moves 7.8 -> 2.0 a man-minute).
5. **Stuck in walls.** 1,985 s of 15,858 in a collider before every spot was fitted 0.42 m clear and every walk 0.37 m
   (JA `:434-441`, `T:261`). LICKS: plan bot spots and paths on the walk grid with the player's own radius and run the same
   collision (a bot is a player: it can't clip).
6. **A crouched peek test missed the posed head** and the peek re-picked forever (`T:119`, `margin`). Test sight from the same
   eye height the player's crouch uses (LICKS `eyeHeight`, `src/player/player.js:22`).
7. **Determinism:** no `Math.random` in a decision; seeded per man and round (JA rule 11 `:115`; build plan `:57-64`). LICKS's
   headless tests need it too.
8. **"The enemies shouldn't always know where you are"** (the owner, `T:1233`): beliefs with error, lost after 1.5 s.
9. **Starved threat by a global cap** (JA `:151-160`): a shared budget starved the last squad. In 2v2, no shared "who may shoot"
   token; the cap is only on pushing (one at a time).
10. **Every feature grew a clip, then a fit, then a check** (JA 4, 4b; the wall-cover set built and never used: "skip it for
    now", JA `:468-472`). LICKS's rule (only player controls) avoids that: the body already has every pose a player has.
11. **Measure with bots before tuning by feel.** Every change came with route-facts / arena-audit numbers (TLOU2 plan
    `:199-211`: novice / regular / veteran clear times and damage). LICKS: a headless bot-vs-bot and bot-vs-scripted-player run
    in `test/sim/`, logging time to kill, hits, heads, peeks a minute, cover moves a minute.
