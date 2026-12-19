# LICKS: the game brief (one page to share)

Last updated 2026-12-18. This is the one file that says what LICKS is, so anyone (a person, ChatGPT, Claude) is on the same page.
The details live in the repo: `docs/LICKS_LICK.md` (the mode as built), `docs/LICKS_GUN.md`, `docs/LICKS_BOTS.md`,
`docs/LICKS_BODY.md`, `docs/LICKS_FRONTEND.md` (menus, settings, progression), `docs/LICKS_GRAPHICS.md` (graphics branch),
`docs/house1/README.md`. Where they disagree with this brief,
the newer decision wins. Ask the owner.

## 1. What it is
- A **browser first-person PvP shooter** (three.js r128, plain JS, Vite). It runs on a non-gaming laptop and loads in seconds, from a link.
- **Goofy ski-masked burglars in tracksuits** (blue crew vs red crew) robbing a suburban house.
- **The goal: viral TikTok clips.** Funny, readable, shareable moments. You hop on a browser with a friend and have fun.
- **One game mode for now: THE LICK.** Everything is balanced around it.
- **Playable on Xbox and PS5 controllers** as well as mouse and keyboard. Many of the target players don't own a mouse.
- **Bots first:** AI bots fill every empty seat. They use exactly the player's systems and later become hireable crew. Online
  play comes after (a listen server over WebRTC, snapshots 20-30 a second).

## 2. THE LICK: the only mode
**The rule (all a new player needs): "Grab loot, get it to your van. Most cash when the cops show up wins."** A new player must
fully understand the mode within one match, without reading anything.

- **Players:** 1v1 or 2v2 now. Bots fill the seats. 1v1v1 and 2v2v2 later, on bigger maps.
- **Map:** House 1 is POLYGON Town's House_01 exactly as Synty built it: two floors, about 16 rooms and yards, one staircase,
  a garage. Two vans: the street out front and the back yard, each about a 30 m walk from the loot, each mode placing them a
  little differently so the bots' rounds split evenly (1v1: the back van nearer the house; 2v2: the street van further east).
- **Round:** 3:00. In the cops' last 30 s there's a siren, a red countdown and **no respawns**. A carrier at his van at the buzzer
  gets up to 5 s to bank. Most cash banked wins the round. A tie goes to whoever reached that total first. $0-$0 is a draw.
- **Match:** first to 3 rounds. The vans swap sides every round.
- **Loot:** less, and better: about 2.5 bags' worth in 1v1 and 3.5 in 2v2, all there when the round starts (nothing spawns
  later). Real props on furniture: stacks of cash (CASH STACK $150, FAT STACK $250, BRICK OF CASH $400), jewelry (REAL ROLEX $300,
  GOLD CHAIN $250, DIAMOND RINGS $200, PEARL NECKLACE $500), GAMING LAPTOPs ($300), and the odd FAKE ROLEX ($5). They lie at the
  map's set spots (House 1: 24, on counters, desks, dressers, beds and the mantel; 5 on the floor), a seeded set each round that
  leans to the middle of the house (deep, and about as far from both vans) and is even between the vans. A subtle glint; look
  at one to see its name and price; hold E (or Y on a pad) to grab.
- **THE SAFE:** about one round in two (never two running; always the last round of a tied match). At 1:00 one of the map's 4
  safe spots lights up for everyone: "THE SAFE IS IN THE STUDY", marked through walls. Cracking it is a hold of E / Y for 8 s:
  moving, shooting or taking damage pauses it, progress keeps 5 s for a teammate, and the drill is loud. It spills $1,500 of cash
  and jewelry round it. You need someone covering you.
- **The bag:** a value bar up to $1,200.
  - A fuller bag is slower (75% speed when full), with no sprint past half full, and louder footsteps.
  - **One hand on the bag:** with a bag at half or more, only the pistol fires (a switch, on by default). Holding the Draco as the
    bag crosses half swaps you to the pistol; asking for the Draco is refused, and a bag icon flashes bottom left (ONE HAND ON
    THE BAG · PISTOL ONLY).
- **Banking:** walk up to your van and it banks in 0.5 s (any damage restarts it). Bank any time. Banked cash is safe for good.
  There's no raiding the other van.
- **Pistol ammo:** Walk up to your van's rear doors, with or without a bag, to top up to three spare magazines.
- **Throwing (G, or RB on a pad):** the whole bag goes in an arc, 10 m nearly empty and 6 m full. Anyone can pick it up. A bag
  never banks by landing: someone has to walk it in. A thrown bag that hits a head goes BONK (no damage).
- **Death:** your bag rips. Half the loot spills on the floor and half stays in the bag; anyone can grab either.
- **Respawns:** 5 s, at one of 4 points round your van (one no enemy sees), with 2 s of protection. In 2v2 a crew shares one
  timer, so teammates come back together.
- **Anti-camping:**
  - robbing pays only half a bag;
  - the **idle scanner:** a crew that hasn't touched loot for 20 s is shown to the other crew through walls (YOU'RE EXPOSED);
  - the **carrier pulse:** when your bag fills, you see enemies within 15 m for 2.5 s;
  - the safe pulls everyone in, and its cracker can't shoot back;
  - only banked cash scores.
- **THE WHEELMAN:** each van has a goofy driver with a shotgun.
  - He yells and honks at an enemy within 10 m. His honk tells his own crew someone is at their van.
  - His 6 m range is painted on the ground. He racks for 0.6 s, then fires: the first shot takes 65% of Health, the second kills.
  - He has 70 HP. When killed, his van is open for 20 s, then a new driver slides in.
  - He narrates the round in short rationed lines ("AYO GET AWAY FROM THE WHIP!", "DON'T THROW IT, WALK IT IN", "TOLD YOU").
- **What you see (no minimap):**
  - a top bar with both crews' cash and the clock;
  - your bag bar;
  - six markers drawn through walls (your van, their van, the safe, loose bags, exposed enemies, your teammate), each tagged
    UP or DOWN, with arrows at the screen's edge;
  - a 3 s rule card;
  - three first-match hints;
  - death and recap lines ("DIED HOLDING $1,240", "YOU BANKED $X · THEY BANKED $Y");
  - the cops' red and blue lights as each round's last shot.
- **Measured with bots:**
  - looting beats camping in 96-98% of rounds, against a camper that ambushes the enemy's way home (it kills about 4 looters a
    round at hard and still wins 1 round in 37: a kill only spills half a bag);
  - one hand on the bag costs the looter little (94-98% with it, 96-98% without);
  - the vans: 2v2 even (the street van's edge 0.9 points); 1v1 the street van still about 5 points ahead after moving the back
    van nearer (open: the fights round the back door, not the walk);
  - almost no deaths right after a respawn; a trip to the van takes about 15 s.

## 3. Guns and combat
- **Up to two guns each:** a pistol (secondary) and a primary, swapped with 1 / 2 or LB, bought in the van (section 5). Pistols:
  the Hi-Point C9 (free), the .357 revolver, the Glock with a switch (full auto). Primaries: the 870 pump shotgun, the Draco.
  No SMGs for now (the owner, 12-18). The guns lean hood: cheap street guns.
  - **.357:** six shots, 52 / 98: four to the body, a head and a body; slow (140 rpm), a long reload, no brass.
  - **Glock + switch:** 17 rounds at 1,100 rpm, 27 / 54; empty in a second, climbs hard: four land, the rest is the ceiling.
  - **870:** 8 pellets of 15 / 22 (120 at full), full to 4 m and down to 20% by 12 m; a pump every 0.75 s; five shells, loaded
    one at a time (firing stops the reload). Two blasts kill close; it beats the Draco under 4 m (about 70% of bot stand-offs)
    and loses past 6 m (about 20%).
- **Health 200.** Six body hits kill with either gun. No one-shot kills; two headshots don't kill. Head 2x, arms count as body,
  legs 0.75x. Damage falls to 70% past a gun's range. C9 34 / 68 (body / head), Draco 37 / 74.
- **Aim:**
  - the gun has three states: LOW, HIP and SIGHTS;
  - **from the hip** rounds land randomly inside a bracket reticle "( )" that widens only with movement, never with looking;
  - **down the sights** a round goes exactly where the dot is;
  - **raising the sights**, a shot fires at once and its spread shrinks in a straight line with the raise.
- **Feel:** strong recoil (2x at the hip), a fixed recoil pattern per gun, sway by the gun's weight, and tiredness down the sights
  (up to 5x sway, never forced off the sights). Infinite spare ammo in the sandbox; finite in a real match.
- **Weight:** you move faster holding the pistol (100%) than the Draco (90%).
- **The vest** (HEIST): soaks half of each body, arm or leg hit until it has taken 100; head shots go round it.
- **Sights:** iron sights only. A red dot maybe later as a buy at the HEIST tier. No scopes.
- **Walls:** outside and inside walls stop bullets. Doors, furniture, glass and thin clutter have cover classes that let
  weakened rounds through (at most 2 layers). No destruction. Colliders must be exact: no disappearing shots.
- **Active reload:** R starts the reload, and a tap of R in its window makes it faster.
- **A dead man's magazines:** walk over a body to take 2 magazines for each of your guns (1 for the Draco), up to 4 in reserve for
  a sidearm and 3 for a longarm; once a body.

## 4. Controls
| Action | Keyboard / mouse | Pad (Xbox / PS) |
|---|---|---|
| Move / look | WASD / mouse | Left stick / right stick |
| Fire / sights | Left / right mouse | RT / LT (R2 / L2) |
| Reload | R | X / Square |
| Interact (grab loot, doors: hold) | E | Y / Triangle |
| Swap guns | 1 / 2 | LB / L1 |
| Throw the bag | G | RB / R1 |
| Crouch | C | B / Circle |
| Sprint | Shift | LS click (L3), until the stick comes back |
| Kick a door | F | RS click (R3) |
| Pause (the menu) / score (held) | Esc / Tab | Menu / View (Options / Create) |
| Jump, ping | not in the game yet | A, D-pad up (bound, waiting for the actions) |
| Menus | arrows, Enter, Esc, Q / E tabs | D-pad, A, B, LB / RB tabs |
Doors: hold to open slowly and quietly; kick for an instant loud open. Defenders can't close them.

**On a pad** (built: `docs/LICKS_INPUT.md`): plug in an Xbox or PS pad (USB or Bluetooth, any time) and press a button; the
menus, THE RANGE, the duel and THE LICK all play on it. Prompts show the device you used last (keys, Xbox letters, PlayStation
shapes). The look: a dead zone, a curve, 200 deg/s across at full tilt (90 down the sights), turn acceleration to 360 deg/s for a
180 in 0.62 s. A light aim assist for pads only: it slows the look near an enemy you can see and follows his strafe a little; never
a lock-on, never through walls or cover, never for bots or the mouse. Rumble on your shots, hits taken, the wheelman's blast and
banks. SETTINGS has the pad's look speeds, invert, AIM ASSIST and RUMBLE; its CONTROLLER tab sets up a pad without the standard
layout (pressing each button once; such a pad is asked the first time it's pressed). The score: View / Tab held.

## 5. Economy and progression (PROPOSED; progression and the locker built locally, the economy later)
Built (`docs/LICKS_FRONTEND.md`): Street Cred, the Rep level table, the unlocks by level, the win streak and the post-match
screen, kept in the browser for now (a server can own it later); THE LOCKER with placeholder tracksuits, masks, van paints,
horns and wheelman looks and voices, shown in the match; the tiers shown locked or unlocked on PLAY.
- **THE VAN BUY** (built: `docs/LICKS_BUY.md`). Before every round, 15 s in your van: frozen, the clock waiting. The budget tier sets
  everyone's money each round; nothing carries over and banked cash only scores. One pistol, one primary, the vest. You start from
  last round's buy (or the tier's suggestion), so ignoring the van still gives a sensible loadout. Keys 1-6 buy or sell, E ready;
  on a pad the D-pad picks, A buys, Y ready. When everyone is ready the doors close early. Bots buy by tier and how they play.

  | Item | Price | From |
  |---|---|---|
  | C9 | free | BROKE |
  | .357 revolver | $250 | BROKE |
  | Glock + switch | $450 | BROKE |
  | 870 pump | $950 | HUSTLE |
  | Draco | $1,200 | HEIST |
  | Vest | $350 | HEIST |

  - **BROKE** $500: pistols only (the suggestion: the Glock).
  - **HUSTLE** $1,000: a pistol, or the 870 with the C9 (the suggestion).
  - **HEIST** $1,500: the Draco with a pistol (the suggestion: the .357), or the 870 with the vest. Not the Draco and the vest
    together: that buy won 63% of stand-offs against the next best. No tier's best buy wins over 60% against its next best
    (`BOTS_LONG=1 node --test test/sim/gunDuels.test.js`). Prices PROPOSED.
- Tiers unlock with progression, and the **host's unlocks set the lobby's tier**, so friends bring new players up with them.
- **No stat upgrades outside a match.** Inside a match everyone is equal.
- **Progression:** Street Cred (lifetime banked cash) fills a Rep level. Losers earn too; winners get a bonus (+50%; a finished
  match pays at least $250). Each level unlocks something known in advance (HUSTLE at Rep 5, HEIST at Rep 10, van and
  wheelman items after). No loot boxes.
- **Cosmetics:** weapon skins, tracksuits and ski masks, **the van** (paint, rims, a lowrider bounce, the horn) and **the
  wheelman** (outfit, voice, personality, lines). This is the funny, shareable layer.
- **What winning gets you:** the win bonus, a win streak by your name, the victory screen (your wheelman dancing by the van), and
  an automatic highlight clip of your best moment as a 9:16 video. Ranked play only once there are enough players.

## 6. The look (decided, built after the gameplay steps)
House 1's direction is **night, PS2 style at 480 lines**:
- a low blue moon raking through the windows, wet ground, and street and porch lights;
- inside lit about like golden hour, with a few warm lamps shining out of the windows;
- characters animated in choppy held poses;
- dithering, and colour and light stepped into bands;
- a mild CRT look in play, and a camcorder look for clips.

The art is Synty POLYGON packs (low-poly, flat palettes). Maps and their looks stay open: other houses, the POLYGON Shops strip
next, a warehouse, other times of day. No hard limits.

## 7. Where it stands and what's next
**On main:**
- House 1, Synty's own, with exact colliders;
- the gun system and its tuning;
- the third-person tracksuit body and its animation;
- three practice dummies;
- bots at three difficulties (they search, peek, use doors, ambush, and hold angles);
- the bot duel;
- THE LICK v1, complete against bots;
- THE VAN BUY with the budget tiers, and three more guns (the .357, the switch Glock, the 870) and the vest;
- the front end: the title and menus (QUICK LICK one press away), settings saved and applied live (sensitivities, invert Y,
  FOV, volumes, rumble, key rebinding, the pad's layout), the pause, THE LOCKER, local progression and the post-match screen.

Play: `npm run dev` and open it: the title. Direct links skip it: `?lick` or `?lick&mode=2v2`.

**Next:**
1. The controller pass (built: tuning by playing with a pad).
2. The clip layer (highlight replays saved as 9:16 video).
3. Online play with friends, with voice.
4. The look.
5. More guns and maps.

**Parked:** melee knockout; THE SCRAMBLE and CAPTURE THE BAG (other modes, not now); a hand-posing tool for the guns.

## 8. Principles
- **Gameplay first,** looks later.
- **Simple enough to learn in one match.** A rule a player has to be told about is cut, or it shows itself in play.
- **Fair inside a match.** No pay-to-win or level-to-win.
- **Performance:** about 150 draw calls and 300k triangles, loading in seconds.
- **Bots test every balance question before a person plays it.**
- **Every map change ships with screenshots from inside the rooms.**
