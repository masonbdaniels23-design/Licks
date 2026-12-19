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
| **Loot** (the owner, after "way too much loot") | Less and better, all stocked at the round's start (nothing spawns later): about **2.5 bags' worth ($3,000) in 1v1, 3.5 ($4,200) in 2v2** (`STOCK`, `src/lick/tuning.js`). Real props (`assets/lick/props.json`, POLYGON Heist's money and jewelry, Shops' laptop: `npm run export:props`) lying on the map's **set spots** (map.json `lootSpots`; House 1's 24 are furniture tops found in its drawn geometry by `tools/maps/surfaces.mjs`, counters, desks, dressers, beds, the mantel, and 5 on the floor in rooms with none). Kinds: CASH STACK $150, FAT STACK $250, BRICK OF CASH $400; REAL ROLEX $300, GOLD CHAIN $250, DIAMOND RINGS $200, PEARL NECKLACE $500; GAMING LAPTOP $300; FAKE ROLEX $5 (rare, the dud). **Which spots:** a seeded draw that leans to the middle (a spot's weight is its depth from the nearer van, squared, times how even its two walks are), in mirrored pairs (an item d0 / d1 from the vans has a twin at about d1 / d0); first a matched pair of CASH STACKs, one on each van's side at about the same walk (furniture before floor). Of 80 draws the round keeps the one whose value-weighted walk, and its nearest third's walk, are most even between the vans. Look at an item (2 m, 14 deg) and its name and price show; hold E 0.4-0.8 s. A subtle glint. |
| **THE SAFE** (replaces the jewelry box) | Four safe spots a map (map.json `safes`: where it stands and where its cracker stands; House 1's HALL, GARAGE, GALLERY, LIVING, about even between the vans, 25.2 / 25.5 m on average). **About one round in two** (`SAFE.chance` 0.75 after a round without one: never twice running), seeded, and always the last round of a match tied 2-2. At **1:00** one of the four goes live, announced to everyone ("THE SAFE IS IN THE HALL") and marked through walls. **Cracking:** look at its door from its front and hold E / Y for **8 s**; moving (over 0.6 m/s), firing or taking a hit pauses it; let go and the progress keeps 5 s (for a teammate), then it's lost. The drill is loud (heard 45 m) and everyone's marker shows its progress and whose it is. **Opened:** $1,500+ of cash and jewelry spills round it (no laptops), loose for anyone. |
| **The bag** | A value bar to $1,200. Fuller is slower (75% pace full), no sprint past half, louder steps (1.6x the hearing reach full). |
| **Banking** | Within 2.2 m of your van's body, on its side of any fence, for 0.5 s; any damage restarts it. Banked cash is final. "+$X" flies into your score. |
| **Pistol ammo** | Walk within 1.5 m of the centre of your van's rear doors in the banking zone to top up to three spare magazines. Works once per approach, even with an empty bag or the pistol holstered. You keep any extra rounds. |
| **Death** | The bag rips: half its value (by items, rounding down) spills round the body as loose items; the rest lies in the bag. Anyone picks up either (E; a bag 0.3 s). The enemy taking it counts as an interception. |
| **Throwing** (the owner) | G throws the whole bag in an arc: 10 m nearly empty, 6 m full, measured on the flat from the hand's height (`test/sim/lick.test.js`). Flown in 1/120 s steps, each a ray against the drawn house: a wall stops it and it drops on the thrower's side. It never banks by landing: a bag that lands within reach of a van, out of bounds or off the walk map (a roof) snaps back to the nearest walkable ground out of the vans' reach, and someone has to walk it in. It lies glowing, marked with its value, until picked up. A head in its way: BONK (no damage, no stun). |
| **One hand on the bag** (`RULES.bagOneHand`, on) | With a bag half full or more, only the pistol fires: holding the Draco as the bag crosses half swaps to the C9; asking for the Draco is refused, and the HUD's bag-in-the-left-hand cue (bottom left, ONE HAND ON THE BAG · PISTOL ONLY) flashes. Bots know it (their own `p.oneHand`). `?onehand=0` on the page, `tools/lick/balance.mjs ... 0` to compare. Both crews carry the Draco and the C9. |
| **The gun's weight** | Pace by the gun in hand: the C9 100%, the Draco 90% (`src/weapons/tuning.js`), for everyone, stacked with the bag's. |
| **Respawns** | 5 s; in 2v2 the first death starts the crew's one timer and a teammate who dies before it ends comes back with it. At one of 4 points round your van: the one no enemy sees, furthest from the nearest enemy; a point someone died at within 5 s of spawning sits out the next two picks. 2 s of protection (a blue edge, PROTECTED), ended by firing, a pickup or walking into the house. None in the cops' 30 s. |
| **The idle scanner** | A crew that hasn't grabbed, scooped or banked for 20 s is EXPOSED: the other crew sees it through walls 1.5 s every 5 s until it touches loot. |
| **The carrier pulse** | When your bag fills, **you** see enemies within 15 m for 2.5 s; they hear a sting. |
| **THE WHEELMAN** | One per van, in the driver's seat, his head in the window band (1.0-1.85 m: the van's body stops rounds, its windows don't). An enemy he sees inside 10 m gets a yell and a honk (the honk at most every 5 s, heard 40 m). Inside his 6 m ring, painted on the ground, he racks (0.6 s, seen and heard; 1 s more to slide to the far window), then fires: the first shot 65% of Health within 4 m, down to 35% at 6 m; the second, 0.9 s later, kills. 70 HP: two Draco or three C9 rounds; his van is open for 20 s, then a new driver. Built on the bots' senses (`clearLine` from his eye, `partPoints`), no wallhacks. |

**Other maps** (12-18, `docs/LICKS_MAPS.md`): THE LICK plays on any map (`?map=<name>&lick`, `MAP=<name> node tools/lick/balance.mjs`): the vans are the map's first two van spots, its set loot spots and safe spots are used when it has them (`L` and `J` cells in a plan), and `node tools/maps/report.mjs <map>` measures the walks below for it.

**The vans (measured, `test/sim/lick.test.js`; House 1's in `assets/maps/house1/map.json`):** the street out front at the lot's west end, x -11.9, and the back yard in its
open middle near the back fence, x 0, z -33; **each mode moves one** (the map's `vansByMode`, below): 1v1's back van at
z -31.5, 2v2's street van at x -10.5. They average **30.3 m and 29.3 m** of walk to the loot spots (the walk map's
Dijkstra from the van's zone): at z -34 both were 30.3 m, and the back van moved a metre nearer to even the bots' win rates once
the Draco walked at 90% (below). The design's first try for the back was the alley: it is cut off by the back fence, 65 m round on average, so the
van sits inside the fence. The yard's west corner (x -6, the first placement) sat a fence away from the yard's west strip, so
spawns and bots there walked round the front past the other van's wheelman; a van's zone now counts only spots a walk from its
house side reaches about straight.

## What you see (the clarity pass)

No minimap or radar. The top bar: YOU $X · the clock · $Y THEM, the rounds, and in the last 30 s COPS IN 0:NN · NO RESPAWNS.
Your bag a value bar (the half mark: no sprint past it; BANKING n% at your van; FULL · G: THROW IT). The name and price of what
you look at, with its hold bar. **Six world markers drawn through walls**, with an UP / DOWN tag a floor away and an arrow at the
screen's edge when off screen: your van (lit on your first grab), their van, the safe (live, its crack's progress and whose, or open with what's left), loose or thrown bags with their value,
enemies shown to your crew (EXPOSED, SPOTTED by your pulse), your teammate (with his bag). A 3 s rule card at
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
- **loot:** what it has seen glow (looked at with clear sight inside 16 m) and what everyone's markers show (the safe's spill, loose
  bags); worth over walk, never inside the enemy wheelman's warning; nothing known: explore the house's rooms, looking round each.
- **the safe** (before loot): an enemy cracking it is a rush, for anyone but a carrier with half a bag; otherwise the crew's
  cracker is the teammate nearest it with a light bag (under half). In 2v2 the other covers: a spot 2.5-5 m out toward the safe
  room's door nearest the enemy van (by walk), facing it. In 1v1 it cracks only when the enemy isn't near: not seen or heard
  within 20 m of the safe in the last 6 s. The camper never cracks (it scoops the spill). It stands still and looks at the door
  while it holds Y; the fight plan still comes first (a sighting or a hit, as for any task).
- **bank:** home at 40% of a bag (looter), 45% (mixed), straight away (camper), and always when the cops come or the bag's full;
  to a spot well inside its van's zone. Routes avoid the enemy van (`nav.path` avoid circles).
- **pass (2v2):** a teammate 3-9 m off, nearer the van by 8 m or more, in sight, with room: aim and G.
- **hunt carriers, scoop spills:** the mixed bot hunts when light; anyone grabs a loose bag it knows of.
- **the camper, an ambusher** (12-18, after "97% is suspiciously one-sided"): it scoops only what was dropped or thrown (and the
  safe's spill) and otherwise holds a house exit the enemy's carriers take home: the exits are weighted by how many loot spots' shortest
  walk to their van goes through each (real walks, measured once a map), and only those carrying a quarter of the busiest's routes
  count. It holds from the side, 4-9 m off, crouched, its sights on the doorway at head height, outside; where outside is the
  enemy wheelman's range (the back door is 5 m from the back van) it holds inside or takes the wheelman's yelling (8.5 m+, never his
  6 m). It moves to the exit it hears the enemy nearest, back to the busiest after 20 s of nothing, and jumps any carrier it's shown
  (the scanner, the pulse) within 18 m. The first camper waited at one spot looking at the house's middle.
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

### Less loot at set spots, and THE SAFE (12-18, the owner's pass)

Regular bots, `node tools/lick/balance.mjs 24` (96 matches, 368 rounds) and `8 2v2` (32 matches, 122 rounds), House 1:

| | 1v1 | 2v2 |
| --- | --- | --- |
| vans, street / back yard | **48.1% / 51.9%** (the street's edge -2.0 points, the crew's 0.4) | 45.1% / 54.9% (-4.5; one standard error 4.5) |
| looter v camper (rounds) | 72-10, **88%** | 24-5, 83% |
| looter v mixed | 54-44 (55%) | 21-12 (64%) |
| banked a round, both crews / the winner | $1,960 / $1,345 | $2,777 / $1,827 |
| the safe: rounds with one / opened | 53% / 69% of them | 54% / 92% |
| opened by the round's winner | 86 of 135 | 35 of 61 |
| **the safe decided the round** (its banked cash flips the winner) | **15%** of its rounds | **18%** |
| banked from the safe, a round it opened | $974 | $1,339 |
| trips (grab to bank) median / p90 | 16 s / 73 s | 13 s / 82 s |
| deaths within 5 s of a respawn | 1.2% | 0.7% |

The safe shows in 53% of rounds in these runs (the rule gives about 43% over a match's first rounds, plus every 2-2 decider). The camper does
better than before (10-12% of rounds, from 0-3%): with less loot a robbery is worth more, and it scoops the safe's spill. Still far
from the 60% line. **The vans needed one move:** the 1v1 back van's earlier nudge (z -31.5, for the random loot) gave the yard
63% of 1v1 rounds with the set spots, though the stock's walks were even; back at the map's z -33 it's 48 / 52 (`docs/LICKS_MAPS.md`).
House 1's kitchen had 7 spots 11-17 m from the yard van and nothing that near the street: it keeps its 3 nearest the hall. The
safes: HALL, GARAGE, GALLERY and LIVING (BATH went 8-31 to the yard: LIVING replaced it).

### The stronger camper, the long runs, and each mode's vans (12-18, later)

**The camper as an ambusher** (above, the bots): against the regular looter, 12 matches each way round, the camper at **hard
wins 1 round in 37 (the looter 97%)**, at regular 0 in 36. It is a real ambusher now: at hard it kills 144 looters in 37 rounds
(about 4 a round), 79 of them carrying; it dies to the looter 90 times. It still can't win: a kill spills half a bag, the looter
makes 6-8 trips a round, and most of the camper's kills are on the way in (an empty bag). Camping doesn't pay under section 0's
rules, which is their point; if the owner wants it to be a real counter, the levers are the spill (more than half) and the
respawn (longer), not the bot.

**The van split, settled with mixed v mixed, the van's edge apart from the crew's.** Crew 0 drives the street van in rounds 1, 3
and 5, and short matches have more odd rounds, so a crew's edge reads as a van's; the balance tool now prints both (crew 0's win
rate on each van: the van's edge is half the gap, the crew's the mean's excess). It found **crew 0 ahead 3-5 points**: crew 0's
players step first, and of two shots fired at once the first lands first. The sim now alternates the order every step (src/core/
sim.js): crew 0's edge 3.4 -> -2.2 / 1.1 / 2.5 (noise). Then **each mode its own vans** (`vansByMode` in the map's map.json, `vansFor` in src/lick/tuning.js):

| mixed v mixed, regular, one hand on | rounds | the street van's own edge |
| --- | --- | --- |
| 2v2, street van x -11.9 (the base) | 195 | the back van 55.4% of rounds (before the split) |
| **2v2, street van x -10.5** (a shorter walk) | 196 | **0.9 points** (street 51.5%) |
| 1v1, back van z -33 (the base) | 479 | 7.2 points |
| 1v1, back van z -32 | 502 | 6.5 |
| **1v1, back van z -31.5** (kept) | 495 | **5.4** (street 55.6%) |

1v1 stays open: a metre nearer buys about 1.5 points, and the next metres put the back van on the back door. What the bots show
(30 matches, `.verify/vandiag.mjs`-style counts): the back-van crew grabs 10.6 items a round to the street crew's 18.5, loses
$529 a round in spills to $364, and dies within 14 m of its own van 73 times to 21. The fights happen round the back door, which
is the back van's way home and 5 m from it, outside its wheelman's 6 m; the street van's way home crosses open ground. A fix is
the map's (a back van further along the yard with its own path, or a second back exit) or the bots' (how they hold the back
door), not distance. With one hand on and the weight in, at most a few points; worth a person's play to see if it's the bots'.

**Camping doesn't win**, so none of section 10's levers were turned.

## Known issues and calls

- 1v1 bots never throw (no one to pass to); bots in 2v2 throw only to pass; many passes snap (they land within reach of the
  van: the pass aims at the teammate, who is near the van). Not a balance problem; the snap is the rule working.
- Mixed v mixed came out 59/41 for crew 0 over 80 rounds (crew 0 starts on the street van; the vans themselves split 49/51). A
  first-mover edge in the step order, or noise (p about 0.1); worth a longer run.
- The van is a box in the crew's colour with its window band open; the wheelman stands in it. The cops' arrival is a light and a
  siren on screen, not cars. Looks later (gameplay first).
- A bot's think has rare spikes (its first step, and A* across the lot: up to ~20 ms headless; the mean is under 0.1 ms).

## The pad
Built in the controller pass: `docs/LICKS_INPUT.md` (the map, the look's curve and speeds, the aim assist and its measure, rumble,
the menus, hot-plug and the setup for an odd pad). Still as noted then: a light tilt walks at full pace (the walk's direction is
normalised; the bots write unit vectors), and a held Y next to both a door and loot does both.
