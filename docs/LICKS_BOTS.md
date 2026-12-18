# LICKS: the bots (step 5, as built 2026-12-18; the smarter bot, 12-18 evening)

One bot you can duel in House 1. It is a **command source**, like your keyboard: each step it writes the same command a keyboard
and mouse write (`src/player/player.js` emptyCommand: forward / strafe, the look's yaw and pitch, sprint, crouch, fire, sights,
reload, the gun's slot), and the one simulation step runs it exactly as it runs you: the same walking boxes, the same gun
(`src/weapons/gun.js`: raise, spread, recoil, sway, the active reload), the same rounds through `castRound` and the same damage,
200 HP (12-18; the measured numbers below were taken at 150). It reads only what a player could (principle 2): what it sees, what it hears, what its own hitmarkers told it. It turns its
look no faster than a hand on a mouse, aims through the gun and misses, and never sees or shoots through a wall.

Code: `src/bots/` (`bot.js` the brain, `senses.js` sight and hearing, `navmap.js` the walk map, `rooms.js` the rooms, their posts
and the room graph, `tuning.js` every number), the duel `src/core/duel.js`, the page `src/main.js` (`?duel`), its HUD `src/ui/duelHud.js`.
Tests: `test/sim/bots.test.js` (aim, senses, tiers on a range), `test/sim/duel.test.js`, `duelFind.test.js`, `duelRates.test.js`
(the duel, shared kit `duelKit.js`), the browser checks' duel part (`tools/checks/browser.mjs`). The checks run a smoke (8 bot-vs-bot
rounds, no round through a wall, two hidden men); `BOTS_LONG=1 npm test` runs the long ones (90 rounds, every room three times
beside step 5's bot, the hit-rate sweep). `node tools/duel/compare.mjs [level]` pits the bot against the frozen step-5 bot
(`test/sim/baseline/botStep5.js`); `--order hard,regular` the difficulties against each other.

## Play it
- `npm run dev`, open the printed URL with `?duel` (or press **B** in the sandbox; B again goes back). Click to play.
- **V** changes the bot's difficulty, easy -> regular -> hard (regular the default; a new match, the score starts again);
  `?duel&level=hard` starts there.
- A round ends on a death; 2.5 s later both respawn at opposite ends of the house (east: the garage, the bath, the kids' room;
  west: the living and dining rooms, the west room upstairs), the ends swapped each round. The score is at the top, your health
  bottom left. Magazines and spares are a match's (C9 8 + 16, Draco 30 + 30), not the sandbox's infinite ones. The outside doors
  start shut each round, as the rules have them (12-18): hold E to open one, F to kick it; the bot does the same.
- `?duel&watch` (or `&watch=hard`): your seat played by a bot too, to watch a duel. `node tools/duel/record.mjs [s] [level] [watch]`
  records one from your seat (`.verify/duel/duel.mp4` and a strip of frames).
- F3 shows the bot's think time and what it's doing (hold / patrol / investigate / ambush / peek / hunt / fight).

## How it works

### Senses (`senses.js`)
- **Sight:** a 90 degree cone (all round inside 1.6 m) and a line from its eye to your head, chest, belly or thigh through House 1's
  drawn triangles (`world.castRound`); glass and see-through clutter don't hide you, everything else does (a wall, a door, a sofa).
- **Reaction:** it acts on you only after you've been in view its reaction time, drawn afresh each sighting (never under 180 ms;
  quicker if it lost you under 1.5 s ago, or if you show up where it was already aiming: crosshair placement, below).
- **Hearing:** every sim sound with a radius: shots (80 m), kicks (40 m), the roll-up, creaks; your footsteps (running 9 m,
  walking 3 m, crouched or slow: silent); a reload's magazine (8 m: then it knows you're reloading), a dry click (5 m), a swap
  (4 m). Each heard spot is off by 18% of its distance. **Through walls** (12-18): each wall (or floor) between its ear and the sound
  cuts how far the sound carries to 0.55 of it (a shut door 0.75) and widens the error by 1.2x its share; through a doorway it's
  clear (`between()`: the walls counted along the line through the drawn house).
- **Memory:** where it last saw you and which way you were heading, the last sound worth walking to (6 s), the damage its
  hitmarkers counted on you this life, whether you're reloading. A respawn wipes what it knew of you.

### The aim (bot v1, `bot.js` aimAt / shootAt)
It aims where you were a beat ago (its tracking lag: a strafe that reverses beats it), at a part it can see (the head by its tier's
share), with a miss that starts at its tier's error (deg, plus metres at you) and settles toward a small wander while it keeps you in
view; a turn over 100 deg/s throws the settled aim back. Its look eases in and never turns faster than its hand. It pulls its gun's
kick down by its tier's share, fires when its dot is on the point it means (taps the C9, bursts the Draco), raises the sights at
range and fires from the hip close. A shot pressed while the sights come up leaves at once with the raise's share of the hip spread,
for it as for you.
**Crosshair placement** (12-18): a man who shows up within 12 degrees of where it already aims (a pre-aimed doorway, a held angle,
a peek) is noticed up to 30% sooner (never under 180 ms) and its first miss is up to 60% smaller, scaled by its tier (easy 0.6,
regular and hard 1). It is what pre-aiming buys a person; without it, pre-aiming in the model cost the bot fights (its view cone
pointed at corners) and bought nothing.

### The walk map (`navmap.js`)
Built at the duel's load (about 1.5 s) from the walking boxes by the player's own rules: a spot every 0.25 m where a body 0.3 m round
and 1.8 m tall fits, on every surface (both floors, the stairs, the porch, the back door's threshold), joined to its eight
neighbours where a body can walk between them (checked every 0.125 m, never up more than the 0.4 m step); flood-filled from the
hall so only reachable spots count: **13,663 spots (1,061 upstairs), 96,562 links**. Built with the outside doors open (the bot
opens them as it goes). A* over the spots (a typed-array heap: about 1.5 ms across the whole house), then the path pulled straight.

### The rooms and the room graph (`rooms.js`)
House 1's twelve rooms (the map's `rooms`, `assets/maps/house1/map.json`) and four yards. Every walk-map spot is labelled with its room (a spot in
none, such as a wall's thickness or the stairs, takes its nearest room along the map); where the map crosses from one room to
another is an **opening** (a doorway, an arch, the stairs, an outside door): 28 of them. Each room: its post (the spot nearest its
middle), its open spots, its ways out.

### The fight plan (`bot.js`): one mode at a time
- **Hold** (a round's start, 1-4 s; and at each post): it glances into the room's corners (0.4 s each, always finished), then holds
  the room's ways in at head height (0.9 s each) for its tier's hold time.
- **Patrol:** a room picked **at random, weighted**: more ways in count more, the bag's rooms (bedroom, garage, kitchen:
  the map's `bagRooms`) count more, a room not checked this round counts 4x, and a room's weight grows with the square of the time
  since it was checked (so every room comes up in time); never the room it's in or its last three. Half the time it stands at the
  room's middle, half at a random open spot. It walks (easy) or sprints when it's far (regular, hard), never within 4.5 m of a
  doorway (sprinting lowers the gun, and a bot that sprinted through doorways died there).
- **Investigate / ambush:** a sound: if it's coming from another room within 14 m (steps, a shot, a door, a reload), by its tier's
  share it **holds the doorway the sound is nearest**, from a spot 2.5-6 m off it at an angle, aimed at head height, the sights up
  at range, crouched if its tier crouches and it still sees the doorway crouched; held 2.5-4 s, longer while it still hears you
  coming; then it goes to look. Otherwise it walks to the sound, turning to it at once.
- **Peek:** it just lost you in a fight: by its tier's share, it steps out from where it is to a spot 0.9-3 m away that sees where
  you were (a corner to come round, not a walk out), aimed there, holds 0.5-0.9 s (you show up: the fight's back on, with
  crosshair placement), steps back, waits 0.5-1.1 s, then **peeks again from a different spot** (never within 1.2 m of a peek in the
  last 6 s); after its tier's peeks (easy 1, regular 2, hard 3) it hunts.
- **Hunt** (search like a person): where it lost you, which way you were heading, and what it has heard since: it goes to where you
  vanished, then to the ways out of that room, best first (weighted by your heading and by any sound near the room beyond; easy picks
  at random), standing just this side of each and looking through it at head height. Easy checks one way out, regular two, hard
  three. A new sound sends it after the sound.
- **Fight** (it has noticed you and sees you): aim and fire as above. On its feet, in this order:
  - **hurt and losing the exchange** (45 HP lost in 1.5 s, or at its tier's low mark, and it has lost 30 more than its hitmarkers
    say it dealt): by its tier's share it breaks the line to cover, then **comes back from a new angle** (a peek at least 2.5 m from
    where it was hurt);
  - **reload behind cover:** dry or nearly dry with you in view, the nearest spot within 7 m that hides its eye and chest from yours;
  - **push** when it heard or saw you reload, or its hitmarkers say you've taken 100+;
  - **crouch behind low cover:** if crouched it still sees you while its body is hidden from you, it fights crouched and planted;
  - **strafe:** a side-step across your line, then planted a moment to shoot; easy plants its feet;
  - the pistol swap when the Draco is dry and you're close (regular half the time, hard nearly always).
- **Walking**, whatever the mode: **slicing the pie** in the last 2.5 m before a doorway on its path, it pre-aims, at head height,
  the corner or way in of the room beyond that it can't see yet nearest the doorway's line (the edge it clears next, within 50
  degrees of its way), else the doorway; further off it looks along its path. **Doors:** a shut outside door across its way: it
  stands 1.1 m off the leaf, faces it and holds use (the slow quiet open), or kicks it when it's chasing (hunt, peek, push; easy
  20%, regular 60%, hard 90%), and waits for it to swing.
- **Stuck:** a path and under 0.25 m in a second: it re-plans; again: a side-step; four times, or a path overdue by its length at
  1.5 m/s plus 6 s (a spot the map thinks it can reach and its body can't): it gives that goal up.

## Tuning (`src/bots/tuning.js`)
Difficulty presets: **easy = LOOKOUT, regular = CREW, hard = OG.** Each bot varies its tier's numbers by up to 15% (its seed).

| | easy | regular | hard |
| --- | --- | --- | --- |
| reaction (s) | 0.42 | 0.30 | 0.23 |
| tracking lag (s) | 0.18 | 0.13 | 0.07 (12-18 evening: was 0.09) |
| hand's fastest turn (deg/s) | 360 | 540 | 720 |
| first miss (deg, 1 sigma) + at the man (m) | 4.0 + 0.30 | 3.0 + 0.32 | 2.2 + 0.25 |
| settled miss (deg) / settles in (s) | 1.5 / 1.2 | 1.3 / 0.9 | 0.8 / 0.6 |
| head share / recoil pulled down | 10% / 30% | 25% / 60% | 40% / 90% (was 85%) |
| between presses (s) / Draco burst | 0.34 / 6 | 0.24 / 4 | 0.20 / 4 |
| sights from (m) / reloads in the window | never / 0% | 4 / 50% | 2.5 / 90% |
| crosshair placement | 0.6 | 1 | 1 |
| strafe / plant (s) | none | 0.5 / 0.6 | 0.4 / 0.5 |
| push / cover-reload / pistol swap | 30% / 30% / never | 70% / 65% / 50% | 90% / 95% / 90% |
| hunt: ways out checked, weighted | 1, at random | 2, yes | 3, yes |
| slice the pie / peek / peeks / crouch | 30% / 25% / 1 / never | 80% / 65% / 2 / 50% | always / 90% / 3 / 90% |
| ambush / kick when chasing / hurt: break and re-angle | 25% / 20% / never | 60% / 60% / 50% | 90% / 90% / 70% |
| hold an angle (s), sprints | 3.5, no | 2.5, yes | 2.0, yes |

## Measured (12-18 evening, Node, this container)
- **The smarter bot against step 5's bot, same difficulty** (`tools/duel/compare.mjs`, 160 rounds each, doors open): easy **91-69**,
  regular **87-73**, hard **90-70**. Deaths it didn't see coming (first hit before it had noticed its killer): easy 2 vs step 5's 8,
  regular 7 vs 7, hard 12 vs 13. **Deaths caught in the open** (walking, not fighting, when first hit): easy 2 vs 7, regular 4 vs 6,
  hard 8 vs 11. In those 160 rounds the regular bot peeked 87 times, hunted 115, ambushed 45, sliced 326 doorways, broke the line
  hurt 5 times; hard peeked 116, ambushed 70, crouched 95 s.
- **What each part is worth** (regular, against step 5, 160 rounds; one thing off at a time; deterministic, but any change reshuffles
  the random draws, so read +-10): all on 88-72; crouching off 74-86; the weighted hunt off 79-81; ambush off 83-77; hurt off 84-76;
  peeking off 87-73 (neutral bot on bot). Slicing the pie from 4.5 m out, before it was cut to the last 2.5 m, cost 10-15 wins.
- **The difficulties against each other** (`--order`, 160 rounds, doors shut): hard beat regular **102-58**, regular beat easy
  **113-47**, hard beat easy **119-41**. The bots opened about 100 doors and kicked about 10 in each.
- **On the range** (bot v1's test: 8 m, a man standing / strafing hard; C9): easy 21% / 11%, regular 48% / 7%, hard 63% / 13%.
  **In duels against a regular bot** (`duelRates`): easy lands 18%, regular 34%, hard 49%.
- **Bot against bot, the long run** (`BOTS_LONG=1`, doors shut): 90 rounds, every one ended on a death, median about 11 s; 1,467 shots,
  none through anything that stops a round, 6 fired the step the man broke the line; stuck 14 times, every time free again.
- **A man hidden in each room** (crouched, still, silent, at the room's farthest spot a man in the room could see; the bot from the
  far end; 16 rooms x 3 seeds): the smarter bot **with the doors shut** found 47 of 48 within 3 minutes, **median 23 s**, mean 38 s;
  step 5's bot with the doors open 48 of 48, median 28 s, mean 34 s. The random patrol finds most men sooner and a few much later
  (the bath once not in 3 minutes): the price of not walking the same loop.
- **Think time:** mean 27-35 us a step, p99 about 0.2 ms; about 0.1% of thinks over 1 ms (a path across the house, 1-3 ms; at
  worst about 6 ms, with the garbage collector). In the browser (headless) 40-80 us a step mean. The duel in the budget: the hall
  with the bot in view 53-59 draw calls, 160-175k triangles; load 2-3 s (the walk map 1.5 s of it).

## Known weaknesses
- **Bot against bot isn't a person.** Every number above is one bot model against another; the human-facing feel (does it read as
  clever, is hard too hard) needs the owner's play.
- **It doesn't lean**, and doesn't jump; its crouch is behind low cover in a fight and in an ambush only.
- **Patrol coverage has a tail:** a silent man in a one-door room can wait 1.5-3 minutes (the bath, the upper bath).
- **Prediction is one room deep:** it checks the ways out of the room it lost you in, not where you'd be two rooms on.
- **Doors:** it opens or kicks the outside doors, but its walk map assumes them open; a door shut in its face mid-path waits up to a
  few seconds. Nobody closes doors (the rules), so this is rare.
- **Hearing through walls is by line:** a sound round a corner through an open doorway counts the walls on the straight line between,
  so it can seem more muffled than it would.
- **Planning spikes:** a step that plans a path across the house costs 1-3 ms (the mean is 30 us). Weighted A* halved it but its
  longer routes lost fights; not taken.
- **Sight is four points** (head, chest, belly, a thigh): an arm or a foot showing alone doesn't count as seen.
- You hear the bot's walking steps to 6 m, it hears yours to 3 m (so its steps are audible at all); your sounds aren't muffled by walls
  (only its hearing is).

## Through cover (step 8, 12-18)
A bot that noticed a man and lost him behind a hedge or thin cover (wood, soft) fires a short string at where it last saw him,
a step along his last heading: from 0.2 s to 1.6 s after losing him, standing, when a round from its eye would get there through
what's between (no wall, two layers at most, 35% of its damage left; the 870 only within 8 m) and its sight wouldn't show him
there (a corner is the hunt's, not this). Six rounds from an automatic, three from a pistol, one 870 blast; once per loss; by tier,
for 35% (easy), 75% (regular) or all (hard) of the men it loses. Its memory only, never where he is: a bot never fires at a man it
never saw. `THROUGH` in `src/bots/tuning.js`, `throughCover()` in `src/bots/bot.js`; its roll has its own hash so the bots' random
stream (and every other measure) stays as it was.

Measured (12 looter-against-camper matches, 1v1, regular; `node tools/lick/balance.mjs 12 1v1 regular 1 looter-camper`):

| Map | Looter's rounds, before | after | Bot rounds through cover | Hurt by a bot that never saw them |
|---|---|---|---|---|
| House 1 | 80.0% | 81.8% | 106 of 6,409 (1.7%) | 0 |
| THE FOREST MANSION | 97.3% | 97.3% | 139 of 5,275 (2.6%) | 0 |

The balance tool prints both lines now. (The mansion's bot think max, about 510 ms, is the same before and after: not this.)
