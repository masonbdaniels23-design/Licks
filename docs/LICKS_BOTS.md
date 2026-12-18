# LICKS: the bots (step 5, as built 2026-12-18)

One bot you can duel in House 1. It is a **command source**, like your keyboard: each step it writes the same command a keyboard
and mouse write (`src/player/player.js` emptyCommand: forward / strafe, the look's yaw and pitch, sprint, crouch, fire, sights,
reload, the gun's slot), and the one simulation step runs it exactly as it runs you: the same walking boxes, the same gun
(`src/weapons/gun.js`: raise, spread, recoil, sway, the active reload), the same rounds through `castRound` and the same damage,
150 HP. It reads only what a player could (principle 2): what it sees, what it hears, what its own hitmarkers told it. It turns its
look no faster than a hand on a mouse, aims through the gun and misses, and never sees or shoots through a wall.

Code: `src/bots/` (`bot.js` the brain, `senses.js` sight and hearing, `navmap.js` the walk map, `rooms.js` the rooms and their posts,
`tuning.js` every number), the duel `src/core/duel.js`, the page `src/main.js` (`?duel`), its HUD `src/ui/duelHud.js`.
Tests: `test/sim/bots.test.js` (aim, senses, tiers on a range), `test/sim/duel.test.js`, `duelFind.test.js`, `duelRates.test.js`
(the duel, shared kit `duelKit.js`), the browser checks' duel part (`tools/checks/browser.mjs`). The checks run a smoke (8 bot-vs-bot
rounds, no round through a wall, two hidden men); `BOTS_LONG=1 npm test` runs the long ones (90 rounds, every room, the hit-rate sweep).

## Play it
- `npm run dev`, open the printed URL with `?duel` (or press **B** in the sandbox; B again goes back). Click to play.
- **V** changes the bot's difficulty, easy -> regular -> hard (regular the default; a new match, the score starts again);
  `?duel&level=hard` starts there.
- A round ends on a death; 2.5 s later both respawn at opposite ends of the house (east: the garage, the bath, the kids' room;
  west: the living and dining rooms, the west room upstairs), the ends swapped each round. The score is at the top, your health
  bottom left. Magazines and spares are a match's (C9 8 + 16, Draco 30 + 30), not the sandbox's infinite ones. Every outside door
  stands open in a duel.
- `?duel&watch` (or `&watch=hard`): your seat played by a bot too, to watch a duel. `node tools/duel/record.mjs [s] [level] [watch]`
  records one from your seat (`.verify/duel/duel.mp4` and a strip of frames).
- F3 shows the bot's think time and what it's doing (hold / patrol / investigate / search / fight).

## How it works

### Senses (`senses.js`, from bot v1)
- **Sight:** a 90 degree cone (all round inside 1.6 m) and a line from its eye to your head, chest, belly or thigh through House 1's
  drawn triangles (`world.castRound`); glass and see-through clutter don't hide you, everything else does (a wall, a door, a sofa).
- **Reaction:** it acts on you only after you've been in view its reaction time, drawn afresh each sighting (never under 180 ms;
  quicker if it lost you under 1.5 s ago).
- **Hearing:** every sim sound with a radius: shots (80 m), kicks (40 m), the roll-up, creaks; your footsteps (running 9 m,
  walking 3 m, crouched or slow: silent); a reload's magazine (8 m: then it knows you're reloading), a dry click (5 m), a swap
  (4 m). Each heard spot is off by 18% of its distance (at most 4 m). No occlusion (you hear through walls; so does it).
- **Memory:** where it last saw you (it hunts there for 9 s), the last sound worth walking to (6 s), the damage its hitmarkers
  counted on you this life, whether you're reloading. A respawn wipes what it knew of you.

### The aim (bot v1, `bot.js` aimAt / shootAt)
It aims where you were a beat ago (its tracking lag: a strafe that reverses beats it), at a part it can see (the head by its tier's
share), with a miss that starts at its tier's error (deg, plus metres at you) and settles toward a small wander while it keeps you in
view; a turn over 100 deg/s throws the settled aim back. Its look eases in and never turns faster than its hand. It pulls its gun's
kick down by its tier's share, fires when its dot is on the point it means (taps the C9, bursts the Draco), raises the sights at
range and fires from the hip close. Since 12-18 a shot pressed while the sights come up leaves at once with the raise's share of
the hip spread, for it as for you.

### The walk map (`navmap.js`)
Built at the duel's load (about 1.5 s) from the walking boxes by the player's own rules: a spot every 0.25 m where a body 0.3 m round
and 1.8 m tall fits, on every surface (both floors, the stairs, the porch), joined to its eight neighbours where a body can walk
between them (checked every 0.125 m, never up more than the 0.4 m step); flood-filled from the hall so only reachable spots count:
**13,659 spots (1,061 upstairs), 96,534 links**. 0.25 m threads the stair's 0.79 m foot (docs/LESSONS.md). A* over the spots
(a typed-array heap: about 1.5 ms across the whole house), then the path pulled straight where a body can walk straight.

### The rooms (`rooms.js`)
House 1's twelve rooms (`tools/house1/source/rooms.json`) and four yards, each with a post (the walk map's spot nearest its middle),
the post's two longest sight lines at eye height (the angles it holds) and its four corners (where a man would hide).

### The fight plan (`bot.js`)
- **Hold** (a round's start, 1-4 s; and at each post): it looks down its longest angles (0.9 s each); at a post it first
  glances into the room's corners (0.4 s each, always finished), and holds for its tier's hold time.
- **Patrol:** the nearest room it hasn't checked this round (a quarter of the time the second nearest), walking (easy) or sprinting
  when it's far (regular, hard: the gun comes up from LOW when it meets you, as yours does), eyes along its path.
- **Investigate:** a sound it heard: it turns to it at once and walks there, then looks round the spot.
- **Search:** it lost sight of you: it goes to where it last saw you, looks round, then back to patrolling.
- **Fight** (it has noticed you and sees you): aim and fire as above; on its feet:
  - **strafe:** a side-step across your line (0.5 s regular, 0.4 s hard), then planted a moment to shoot (moving opens its spread as
    it does yours), mostly the other way next; easy plants its feet;
  - **push:** when it heard or saw you reload, or its hitmarkers say you've taken 100+: it walks at you, still firing (by tier);
  - **reload behind cover:** dry or nearly dry with you in view, it walks to the nearest spot within 7 m that hides its eye and chest
    from yours (not toward you), reloading as it goes when dry, else once out of your sight (by tier; else it reloads where it stands);
  - **the pistol:** dry Draco and you close, it swaps to the C9 instead of reloading (regular half the time, hard nearly always);
  - **backs off** when it's low (regular 50 HP, hard 60) and you're fresh, half the time.
- **Stuck:** a path and under 0.25 m in a second: it re-plans; again: a side-step; four times: it drops that goal.

## Tuning (`src/bots/tuning.js`)
Difficulty presets: **easy = LOOKOUT, regular = CREW, hard = OG.** Each bot varies its tier's numbers by up to 15% (its seed).

| | easy | regular | hard |
| --- | --- | --- | --- |
| reaction (s) | 0.42 | 0.30 | 0.23 |
| tracking lag (s) | 0.18 | 0.13 | 0.09 |
| hand's fastest turn (deg/s) | 360 | 540 | 720 |
| first miss (deg, 1 sigma) + at the man (m) | 4.0 + 0.30 | 3.0 + 0.32 | 2.2 + 0.25 |
| settled miss (deg) | 1.5 | 1.3 | 0.8 |
| settles in (s) | 1.2 | 0.9 | 0.6 |
| head share | 10% | 25% | 40% |
| recoil pulled down | 30% | 60% | 85% |
| between presses (s) / Draco burst | 0.34 / 6 | 0.24 / 4 | 0.20 / 4 (12-18: was 0.17 / 3, which halved its damage out) |
| sights from (m) | never | 4 | 2.5 |
| reloads finished in the window | 0% | 50% | 90% |
| strafe / plant (s) | none | 0.5 / 0.6 | 0.4 / 0.5 |
| push / cover-reload / pistol swap | 30% / 30% / never | 70% / 65% / 50% | 90% / 95% / 90% |
| hold an angle (s), sprints | 3.5, no | 2.5, yes | 2.0, yes |

## Measured (12-18, Node, this container)
- **On the range** (bot v1's test: 8 m, a man standing / strafing hard; C9): easy 21% / 11%, regular 48% / 7%, hard 59% / 20% of
  rounds land; the Draco standing: 9%, 33%, 55%.
- **In duels against a regular bot** (`BOTS_LONG=1 node --test test/sim/duelRates.test.js`): easy lands 26%, regular 34%, hard 45%.
- **Bot against bot, wins** (14 seeds x 8 rounds a pair, ends swapped): hard beat regular 70-42, regular beat easy 82-30, hard beat
  easy 78-34. At equal footing bot against bot is close to a coin flip: whoever sees first mostly wins.
- **Bot against bot, the long run** (`BOTS_LONG=1`): 90 rounds, every one ended on a death (no draws), median about 12 s; 1,428 shots,
  none through anything that stops a round, one fired with no line to the man (he stepped behind cover that step); stuck 5 times,
  every time unstuck.
- **A man hidden in each room** (crouched, still, silent, in the room's farthest walkable spot; the bot from the far end): found in
  every room, 1 s (the back yard) to 85 s (the upper bath, last on its patrol); median about 24 s.
- **Think time:** mean 17 us a step, p99 109 us; a step that plans a path or looks for cover 1-3 ms (one 10 ms outlier in 207k
  thinks, likely a garbage collection). In the browser (headless): 40-60 us a step mean. Well under the 1 ms budget on average.
- **The duel in the budget:** the hall with the bot in view 59 draw calls, 175k triangles; load 2.0-2.3 s (the walk map 1.5 s of it).

## Known weaknesses
- **Doors:** the duel opens every outside door; a bot can't open or kick one (its walk map is built with them open). The sandbox has
  no bot.
- **It doesn't crouch, peek or jiggle** behind cover, and doesn't lean: its cover is only for reloading and backing off.
- **Patrol is predictable:** nearest unchecked room first; a full sweep of all sixteen spots takes 80-90 s, so a silent player
  in the far corner upstairs waits a long time. Sounds (your shots, your running) bring it fast.
- **Search is literal:** it goes to where it last saw you; it doesn't guess where you went.
- **Planning spikes:** a step that plans a path costs 1-3 ms (the mean is 20-60 us).
- **Hearing has no occlusion** and the human hears the bot's walking steps to 6 m (the bot hears yours to 3 m: a judgement call so its
  footsteps are audible at all).
- **Hard vs regular** is a fair edge bot-on-bot (about 62%); against a person, hard's faster reaction, tighter aim and head share
  should show more.
- **Sight is four points** (head, chest, belly, a thigh): an arm or a foot showing alone doesn't count as seen.
