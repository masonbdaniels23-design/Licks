# THE LICK v1, as built (step 6, 12-18)

"Grab loot, get it to your van. Most cash when the cops show up wins." Built against bots, from drill-city
`claude/licks-planning` `docs/licks/THE_LICK.md` (section 0 and its clarity and fun pass winning over the rest) and its research
(`research/THE_LICK_MECHANICS.md`, `THE_LICK_CLARITY.md`), plus the owner's throwing rule. Every number is in
`src/lick/tuning.js`, all PROPOSED: the bots tested them first; the owner tunes them by playing.

**Play it:** `npm run dev`, then QUICK LICK or PLAY on the title (`docs/LICKS_FRONTEND.md`), or straight in by link: `?lick`
(you against a bot) or `?lick&mode=2v2` (you and a bot against two), `&tier=broke|hustle|heist` the budget (the fixed loadout
for now); on a direct link L from the sandbox and V the bots' difficulty (a new match); G throws your bag; Esc pauses.
`&watch` puts a bot in your seat. THE LOCKER's van paint, horn, wheelman look and voice show in the match.

**On a pad** (the owner: fully playable on an Xbox or PS5 controller; the Gamepad API's standard mapping, `src/core/keys.js` PAD):
left stick walk, right stick look, RT fire, LT sights, **Y interact** (hold: grab loot, open a door), X reload, LB the other gun,
RB throw the bag, B crouch, LS click sprint (until the stick comes back), RS click kick (proposed: not in the owner's map). A jump,
Menu pause, View score and D-pad ping are bound but the game has no such actions yet. Every prompt and hint (the price's HOLD Y,
the bag bar's RB: THROW, the door prompt, HOLD Y TO GRAB) shows the device last used: keys, Xbox letters, or PlayStation shapes for
a Sony pad (vendor 054c). A pad needs no pointer lock: pressing anything starts play. The aim feel (curves, deadzones beyond a
plain radial 0.18, aim assist, rumble) is the controller pass's, next.

## The rules as built

| | |
| --- | --- |
| **The round** | 3:00. The cops' last 30 s: a siren, a red countdown, **no respawns**. At 3:00 a carrier within 5 m of his van with something in the bag gets up to 5 s of overtime to bank it. Most cash banked wins; a tie goes to whoever reached it first; $0-$0 is a draw. |
| **The match** | First to 3 rounds. The vans swap every round. After 5 rounds plus draws, the match's total cash decides. |
| **Loot** | Four bags' worth ($4,800) in 1v1, six ($7,200) in 2v2, at random spots of the house's 66 (1.6 m apart, never a doorway or the stairs), stocked in **mirrored pairs**: an item a walk d0 from van 0 and d1 from van 1 has a twin at about d1 / d0. One CASH STACK in sight of each van for the first grab. Joke names, real prices: FAKE ROLEX $5, SIGNED TEDDY BEAR $15, GRANDMA'S URN $40, CRACKED IPHONE $60, CASH STACK $100, REAL WATCH $150 (upstairs), GOLD CHAIN $250 (upstairs), GAMING LAPTOP $300 (downstairs), LIMITED SNEAKERS $350, GOLD BAR $600 (late only). Look at an item (2 m, 14 deg) and its name and price show; hold E 0.4-0.8 s. It glows (pale under $100, green to $300, gold above). |
| **The jackpot** | At 1:00 the JEWELRY BOX ($700), announced, at the spot deepest from both vans and even between them, plus 30% more loot, deep. Its carrier flashes to everyone 1 s in 5. |
| **The bag** | A value bar to $1,200. Fuller is slower (75% pace full), no sprint past half, louder steps (1.6x the hearing reach full). |
| **Banking** | Within 2.2 m of your van's body, on its side of any fence, for 0.5 s; any damage restarts it. Banked cash is final. "+$X" flies into your score. |
| **Death** | The bag rips: half its value (by items, rounding down) spills round the body as loose items; the rest lies in the bag. Anyone picks up either (E; a bag 0.3 s). The enemy taking it counts as an interception. |
| **Throwing** (the owner) | G throws the whole bag in an arc: 10 m nearly empty, 6 m full, measured on the flat from the hand's height (`test/sim/lick.test.js`). Flown in 1/120 s steps, each a ray against the drawn house: a wall stops it and it drops on the thrower's side. It never banks by landing: a bag that lands within reach of a van, out of bounds or off the walk map (a roof) snaps back to the nearest walkable ground out of the vans' reach, and someone has to walk it in. It lies glowing, marked with its value, until picked up. A head in its way: BONK (no damage, no stun). |
| **One hand on the bag** (`RULES.bagOneHand`, on) | With a bag half full or more, only the pistol fires: holding the Draco as the bag crosses half swaps to the C9; asking for the Draco is refused, and the HUD's bag-in-the-left-hand cue (bottom left, ONE HAND ON THE BAG · PISTOL ONLY) flashes. Bots know it (their own `p.oneHand`). `?onehand=0` on the page, `tools/lick/balance.mjs ... 0` to compare. Both crews carry the Draco and the C9. |
| **The gun's weight** | Pace by the gun in hand: the C9 100%, the Draco 90% (`src/weapons/tuning.js`), for everyone, stacked with the bag's. |
| **Respawns** | 5 s; in 2v2 the first death starts the crew's one timer and a teammate who dies before it ends comes back with it. At one of 4 points round your van: the one no enemy sees, furthest from the nearest enemy; a point someone died at within 5 s of spawning sits out the next two picks. 2 s of protection (a blue edge, PROTECTED), ended by firing, a pickup or walking into the house. None in the cops' 30 s. |
| **The idle scanner** | A crew that hasn't grabbed, scooped or banked for 20 s is EXPOSED: the other crew sees it through walls 1.5 s every 5 s until it touches loot. |
| **The carrier pulse** | When your bag fills, or you grab the jackpot, **you** see enemies within 15 m for 2.5 s; they hear a sting. |
| **THE WHEELMAN** | One per van, in the driver's seat, his head in the window band (1.0-1.85 m: the van's body stops rounds, its windows don't). An enemy he sees inside 10 m gets a yell and a honk (the honk at most every 5 s, heard 40 m). Inside his 6 m ring, painted on the ground, he racks (0.6 s, seen and heard; 1 s more to slide to the far window), then fires: the first shot 65% of Health within 4 m, down to 35% at 6 m; the second, 0.9 s later, kills. 70 HP: two Draco or three C9 rounds; his van is open for 20 s, then a new driver. Built on the bots' senses (`clearLine` from his eye, `partPoints`), no wallhacks. |

**Other maps** (12-18, `docs/LICKS_MAPS.md`): THE LICK plays on any map (`?map=<name>&lick`, `MAP=<name> node tools/lick/balance.mjs`): the vans are the map's first two van spots, its loot zones and jackpot spot are used when it has them, and `node tools/maps/report.mjs <map>` measures the walks below for it.

**The vans (measured, `test/sim/lick.test.js`; House 1's in `assets/maps/house1/map.json`):** the street out front at the lot's west end, x -11.9, and the back yard in its
open middle near the back fence, x 0, z -33. They average **30.3 m and 29.3 m** of walk to the loot spots (the walk map's
Dijkstra from the van's zone): at z -34 both were 30.3 m, and the back van moved a metre nearer to even the bots' win rates once
the Draco walked at 90% (below). The design's first try for the back was the alley: it is cut off by the back fence, 65 m round on average, so the
van sits inside the fence. The yard's west corner (x -6, the first placement) sat a fence away from the yard's west strip, so
spawns and bots there walked round the front past the other van's wheelman; a van's zone now counts only spots a walk from its
house side reaches about straight.

## What you see (the clarity pass)

No minimap or radar. The top bar: YOU $X · the clock · $Y THEM, the rounds, and in the last 30 s COPS IN 0:NN · NO RESPAWNS.
Your bag a value bar (the half mark: no sprint past it; BANKING n% at your van; FULL · G: THROW IT). The name and price of what
you look at, with its hold bar. **Six world markers drawn through walls**, with an UP / DOWN tag a floor away and an arrow at the
screen's edge when off screen: your van (lit on your first grab), their van, the jackpot, loose or thrown bags with their value,
enemies shown to your crew (EXPOSED, SPOTTED by your pulse, the jackpot's flash), your teammate (with his bag). A 3 s rule card at
the first spawn ("THE LICK · GRAB LOOT · GET IT TO YOUR VAN · MOST CASH WHEN THE COPS SHOW UP WINS"), moving dismisses it.

**The wheelman narrates, rationed** (`src/lick/narrator.js`): one subtitled line at a time, each kind at most every 20 s;
the teaching lines (first grab, half a bag, exposed) only in your first match; his warnings and death lines cut in. "THAT'S IT,
FILL THE BAG!", "BRING IT HOME!", "NOW WE EATING", "BAG'S ON THE FLOOR!", "THEY'RE LOADED, TAKE IT OFF 'EM!", "DON'T THROW IT,
WALK IT IN", "COPS! I'M LEAVING IN 30, I SWEAR TO GOD", "AT THE BUZZER!!"; their wheelman: "AYO GET AWAY FROM THE WHIP!", "I SAID
BACK UP!", "TOLD YOU." **Three hints**, first match only, once each: HOLD E TO GRAB (first look at loot), GET IT TO YOUR VAN (first
grab), THEY CAN SEE YOU (first exposure). **Death and recap:** "WHEELMAN: TOLD YOU · DIED HOLDING $X"; at the round's end
"ROUND IS YOURS / THEY GOT AWAY WITH IT · YOU BANKED $X · THEY BANKED $Y", and the match's. The cops' arrival is the round's last
shot: red and blue light over the screen and the siren.

**Goofy touches:** joke loot names with real prices, the bag's jingle on a grab or a landing, BONK, the register's ding on a bank.
Sounds are synthesised placeholders (`src/audio/sounds.js`).

**Playtest funnel:** `window.__licks.lick.funnel`, kept (last 20 visits) in localStorage `licks.funnel`: when you first saw the
card, grabbed, banked, threw, died, each round's end and the match's, with the sim time and round.

## The bots (`src/lick/bots.js`)

A plan on top of the duel's bot (`src/bots/bot.js`: its senses, aim, fight plan and walking kit), at every difficulty:
- **loot:** what it has seen glow (looked at with clear sight inside 16 m) and what everyone's markers show (the jackpot, loose
  bags); worth over walk, never inside the enemy wheelman's warning; nothing known: explore the house's rooms, looking round each.
- **bank:** home at 40% of a bag (looter), 45% (mixed), straight away (camper), and always when the cops come or the bag's full;
  to a spot well inside its van's zone. Routes avoid the enemy van (`nav.path` avoid circles).
- **pass (2v2):** a teammate 3-9 m off, nearer the van by 8 m or more, in sight, with room: aim and G.
- **hunt carriers, scoop spills:** the camper scoops only what was dropped or thrown and waits on the enemy's way home; the mixed
  bot hunts when light; anyone grabs a loose bag it knows of.
- **avoid the enemy wheelman:** its sounds there aren't worth walking to; targets and explore rooms by the enemy van are skipped.
  **Answer a honk** at its own van when it isn't carrying.
- **filter teammates out of hearing:** a teammate's steps and shots aren't news (`p.team`).

## Measured (`node tools/lick/balance.mjs`, `BOTS_LONG=1 npm test`)

Each pairing plays half its matches each way round. **With the rules as they stand** (the Draco at 90% pace, the back van at
z -33), regular bots:

| | one hand on the bag **on** (default) | **off** |
| --- | --- | --- |
| 1v1, 64 matches each: **looter v camper** (rounds) | **48-3, 94%** | 48-2, 96% |
| 1v1 looter v mixed | 36-27 (57%) | 39-30 (57%) |
| 1v1 **vans**, street / back yard | **52.5% / 47.5%** (236 rounds) | 51.1% / 48.9% (233) |
| 1v1 deaths within 5 s of a respawn | 0 of 1,101 | 0 of 1,109 |
| 2v2, 32 matches each: looter v camper | 24-1, 96% | 24-1, 96% |
| 2v2 vans, street / back yard | 55.9% / 44.1% (118 rounds) | 42.7% / 57.3% (117) |
| 2v2 deaths within 5 s of a respawn | 16 of 1,702 (0.9%) | 7 of 1,654 (0.4%) |
| 2v2 throws (snapped back) | 69 (20) | 68 (14) |

After merging main's 200 HP for everyone (and a fix to the bots' choice of item: they kept trading two items as they walked,
see LESSONS), 1v1 again, 64 matches each: looter v camper 48-1 (98%) on and off; vans 53.8 / 46.3 (on, 240 rounds) and
52.8 / 47.2 (off, 229); one death in 2,116 within 5 s of a respawn. Over the four 1v1 runs at z -33 (about 940 rounds) the street
van won about 52.6%. A half metre more (z -32.5) gave 52.9 and 58.7: at a few hundred rounds a run swings 3-6 points, so the van
stays at z -33 and a longer run settles it.

Targets: the looter 60/40 or better (met everywhere); each van 50 within 3 (1v1 met with the switch on and off; 2v2 swings
either way at about 118 rounds, one standard error 4.6 points; pooled over both 2v2 runs, 235 rounds, the street 49.4%); deaths
within 5 s of a respawn under 5% (met). One hand on the bag costs the looter a little against the camper in 1v1 (94% from 96%):
a carrier with the pistol is easier to rob, which is the point; nowhere near the 60% line.

**The gun's weight moved the vans:** with the Draco at 90% pace and the back van at z -34 (the equal walk), the street van won
57-58% of the 1v1 rounds (on and off); with the Draco at 100% it was 48.5%. So the back van moved a metre nearer the house (its
walk 29.3 m to the street's 30.3), back to 52.5 / 51.1%.

Before the gun's weight (the first pass, 12-18, back van at z -34), for the record: 1v1 regular 80 matches, looter v camper 97%,
vans 49.0 / 51.0, 0.2% quick deaths, trips median 15.3 s; easy and hard 32 matches each, vans 50.8 / 49.2 and 47.5 / 52.5,
looter v camper 96% both; 2v2 32 matches, vans 45.1 / 54.9.

Trips (first grab to bank) median 15-16 s, p90 about 45 s; 1v1 rounds end at 3:00 (about 1 in 8 into overtime); first contact
about 18 s in (1v1), 10 s (2v2); about 240 bags intercepted per 64 matches.

**Camping doesn't win**, so none of section 10's levers were turned.

## Known issues and calls

- 1v1 bots never throw (no one to pass to); bots in 2v2 throw only to pass; many passes snap (they land within reach of the
  van: the pass aims at the teammate, who is near the van). Not a balance problem; the snap is the rule working.
- Mixed v mixed came out 59/41 for crew 0 over 80 rounds (crew 0 starts on the street van; the vans themselves split 49/51). A
  first-mover edge in the step order, or noise (p about 0.1); worth a longer run.
- The van is a box in the crew's colour with its window band open; the wheelman stands in it. The cops' arrival is a light and a
  siren on screen, not cars. Looks later (gameplay first).
- A bot's think has rare spikes (its first step, and A* across the lot: up to ~20 ms headless; the mean is under 0.1 ms).

## For the controller pass (what the pad layer leaves, and what will be in its way)

- **Walk speed ignores the stick's tilt**: `stepVelocity` (src/player/move.js) normalises (f, s) to a direction, so a light tilt
  walks at full pace. Scaling by the tilt is one line, but bots write the same command (unit vectors today): keep their
  magnitude 1, or the bots slow down.
- **Look is in the input layer** (src/core/input.js `readPad`: linear, 2.8 / 2.0 rad/s, half in the sights, a radial 0.18 dead
  zone). Aim assist needs to know where enemies are on screen, which the input layer can't see: it belongs between the input
  and `sim.command` in main.js's frame, reading only what the player can see (the bots' `clearLine`), so it stays fair
  (principle 2's spirit for people).
- **No pause, score screen, jump or ping exist**: Menu, View, A and D-pad up are mapped (`PAD` in keys.js) but do nothing. The
  page's own toggles (L, B, V, F3) are keys only; the "click to play" card hides on any pad input.
- **Y does both interacts at once**: a held Y (E) opens a door and grabs loot; next to both, both happen. The prompts show
  either, never both.
- **Kick** has no button in the owner's map; it's on RS click for now (a proposal).
- Prompts follow the device last used (`device.kind`, keys.js): the static card text built at start doesn't; everything drawn
  each frame does.
- Rumble: the events are all there (`hurt`, `shot`, `lick-blast`, `lick-bonk`); `navigator.getGamepads()[i].vibrationActuator`
  is the hook.
