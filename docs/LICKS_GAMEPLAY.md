# LICKS: how a duel plays (gameplay design, draft 1)

As of 2026-12-17. A working draft for the owner to go through section by section; it sits beside `LICKS_BRIEF.md` (the
decisions) and `reports/LICKS duel design.md` (the research behind the numbers). **Every number is an estimate to tune in the
fun test.** Where a call is the owner's, it is marked **DECIDE** with Claude's recommendation.

Scope: the core mode, the 2v2 / 1v1 duel in a private lobby. Raids, THE DEAL, progression and cosmetics are out of scope here
except where the duel touches them.

---

## 0. Pillars

Every rule below should serve one of these. A feature that serves none is cut.

1. **A heavy gun, handled by hand.** The skill is the raise, the recoil, the reload and counting shots, not movement tech and
   not slow tactics.
2. **Big for the eyes, fair for the aim.** The comedy is loud and physical; where your bullets go is never random or hidden.
3. **A decision every round.** What to buy or save, when to raise, when to reload, when to push.
4. **Friends in seconds, laughing at the loser.** A link, a lobby, a rematch; the joke lands on whoever died.

---

## 1. Controls

Keyboard and mouse first; a pad maps one to one (the current game's pad layer carries over).

| Action | KB / M | Pad | Notes |
| --- | --- | --- | --- |
| Move | WASD | Left stick | Walk by default |
| Sprint | Shift (hold) | L3 | Forward only; the gun goes low; no firing |
| Crouch | C (hold; toggle in settings) | B / Circle | Slower, steadier |
| Look | Mouse | Right stick | One to one; gentle free aim moves only the gun (section 3.2) |
| Raise the sights | Right mouse (hold; toggle in settings) | LT | Centres and steadies the gun; fatigue builds while held |
| Fire | Left mouse | RT | |
| Reload / active reload | R, then R again in the window | X / Square | Section 3.3 |
| Swap to the other gun | X, mouse wheel, 1 / 2 | Y / Triangle | Primary and the free pistol |
| Use (doors, bags, revive) | E (hold) | A / Cross (hold) | Doors: a tap opens, a hold kicks (section 6.3). **Overridden by the brief (12-17):** hold E opens, F kicks (`LICKS_BRIEF.md`) |
| Throw (flashbang) | G | RB | Only if bought |
| Quick chat wheel | Z (hold) | D-pad up | Live during the fight; preset lines only |
| Taunt / emote wheel | T (hold) | D-pad down | Between rounds and over the tape only |
| Push to talk | V | (pad: voice always on, mute in menu) | Off in the fun test |
| Scoreboard and series | Tab | View | |
| Pause menu | Esc | Menu | The match runs on |

**No jump, no lean, no slide.** Low walls and couches are cover, not routes. **A climb (decided 2026-12-17):** hold E at a
few marked low fences (and, where the map says so, a low window) to climb over in about 0.8 s, the gun LOW meanwhile: a
committed, readable move, never movement tech.

---

## 2. Movement

Plain and the same for everyone. The current game's on-foot numbers are the start:

| | Speed (m/s) | Gun |
| --- | --- | --- |
| Walk | 2.4 | Hip, can fire |
| Walk backward | 1.7 (0.7x) | Hip |
| Strafe | 2.0 (0.85x) | Hip |
| Crouch walk | 1.3 | Hip, steadier |
| Sprint (forward only) | 4.05 | Low, can't fire; coming out of it costs the gun's raise time |
| Sights up | 1.4 (0.6x walk) | Sights |
| Leg wound | -20%, no sprint | |
| Carrying a downed teammate / a bag (later) | 1.6 | One-handed |

Moving costs accuracy, so standing still or crouched to shoot is rewarded without any extra mechanic: spread from the hip
grows with speed (the current game's `TUNING.aim.moveSpread`), down the sights a little.

---

## 3. The gun: the four skills

### 3.1 Gun states and the raise

A gun is in one of three states:

| State | How you get there | What it does |
| --- | --- | --- |
| **LOW** | Sprinting; for a moment after a swap or a revive | Can't fire. Leaving LOW takes the gun's **raise time** to HIP |
| **HIP** | Default | Fires with gentle free aim (3.2) and hip spread |
| **SIGHTS** | Hold right mouse | Centred on the eye line, tight spread; **fatigue** builds while held |

**Raise times** (LOW to HIP, and HIP to SIGHTS; the current game's sights-up times are the second column's start):

| Class | LOW to HIP | HIP to SIGHTS |
| --- | --- | --- |
| Hi-Point C9, Glock (switch or not) | 0.15 s | 0.16 s |
| Revolver (.357) | 0.2 s | 0.24 s |
| Draco | 0.35 s | 0.63 s |

**Fatigue (holding an angle).** Down the sights the gun is steady for the first 2.5 s, then its sway grows over the next 3 s to
about 4x its resting sway, and it stays there. Dropping the sights recovers it at twice the rate it built. Heavy guns tire
sooner (the Draco: steady 1.5 s). The result: you can't sit on an angle forever, so the player coming round the corner
(peeker, from HIP) and the player waiting for him (holder, on SIGHTS) both have a timing problem. **Holding the angle well
means raising late, not early**: listen for steps, raise as he comes.

**Decided (2026-12-17): fatigue on SIGHTS only;** HIP stays the relaxed state.

### 3.2 Gentle free aim

- The camera follows the mouse one to one. No dead zone.
- **The aim drifts; the shots go where the dot is.** On a fast turn the aim trails the view by up to 3 degrees (the Draco
  up to 5) and springs back over about 0.2 s (heavy guns 0.3 s). Recoil and fatigue push it the same way.
- **The aim dot** (a small screen marker, not an attachment) sits where the shot will go, never fixed to the screen's centre.
  At rest it is in the centre; in a fight it swings and settles. The gun model shows the aim plus its wild handling (3.3), so
  mid-buck it can point well off the dot; once it settles, the gun and the dot agree.
- **SIGHTS** pulls the gun onto the eye line over the raise time; the drift there is the fatigue sway alone.
- All of it is lobby rules, the same for everyone. A hardcore option hiding the dot is for later.

The skill a good player learns: fire as the gun settles, not while it swings and not long after.

### 3.3 Recoil

- **Two layers.** The **aim layer** (where the muzzle points) has a fixed pattern per gun: the first shot near perfect, then a
  climb and a sideways walk that is the same every time. The **look layer** (camera roll, FOV punch, flash, shake, the gun
  model's extra buck) is one tuned mix for everyone (no slider: the owner, 12-17, "we just need a good gunplay mix") and never
  changes where a shot goes.
- **Wild handling, true aim** (decided 2026-12-17, the owner: the guns "handle a bit crazy in fpv (aim true) so that it looks
  wild and aggressive and goofy in clips"). The gun model gets a third, look-only layer on top of the aim: each shot it bucks,
  flips, cants and twists in the hands far past its real kick, the hands fight it and regrip, the slide slams, the brass sprays.
  The dot and the bullets follow the aim layer alone, so the clip looks out of control while the shot is exactly where the
  player put it. The rules:
  - **The dot is the truth.** The look layer never moves the dot or a bullet, and has no random part that touches the aim.
  - **It settles between deliberate shots.** The buck springs back in about 0.15-0.25 s (a pistol's paced fire), so a settled
    gun always lines up with the dot; full auto never settles, and the dot shows the real climb under the chaos.
  - **Down the sights it is damped** (about 0.4 of the hip's), so the irons stay readable; settled irons always sit on the dot.
  - **The tracer and the flash leave the visible muzzle** and the tracer ends at the true hit point, so a clip reads as one shot.
  - **The other players see it too:** the same buck on the shooter's arms in third person, for clips taken from the other side.
  - **One tuned mix for everyone**, leaning wild; no slider or lobby setting scales it.
  - **Each gun its own personality:**

    | Gun | How it handles |
    | --- | --- |
    | HI-POINT C9 | The cheap gun: a hard flip that twists in the hand, canting 10-15 degrees; the hand regrips after every shot |
    | GLOCK | Snappy: a quick high flip and a fast return |
    | SWITCH | Bucks and walks up and sideways through the dump, the wrist losing the fight, the cant growing shot by shot, a fountain of brass; it ends pointing at the ceiling, further than the real climb |
    | REVOLVER | A huge muzzle rise, the arms rolling back toward the face, a beat before it comes down |
    | DRACO | No stock: it slams back into the chest and swings sideways, the elbow flaring, the support hand slipping on the handguard |

  - **Built from what exists:** the current game's `GUN_FEEL` (kick, flip, cap, down-the-sights flip, lens punch) is already
    look-only and `effects/feel.js` rolls the camera with the aim untouched; this is those numbers turned up, a cant and a twist
    added, and the free aim's dot kept off the model.
- **The switched Glock** (1,200 rpm) empties its 17 rounds in under a second and climbs hard: a novice ends at the ceiling, a good player
  pulls it down onto the chest. **Tap or dump** is the choice for every automatic gun.
- Recoil recovers when you stop firing (the current game's `foot/gunFeel.js` does this already).

### 3.4 Reload rhythm and counting shots

**Active reload.** Pressing R starts the reload; a window opens in it, shown as a bright tick on the ammo bar and heard as a
soft click from the gun.

| Press again | Result |
| --- | --- |
| Inside the window (about 15% of the reload, from 55% to 70% of the way) | **Fast:** the reload finishes at once (about 40% saved) |
| Outside it | **Fumble:** the magazine drops to the floor (both players see and hear it), +0.8 s to fetch a fresh one |
| Not at all | Normal reload time |

The window sits a little later on heavy guns. The revolver reloads with a speedloader (the current game's .357 animation), so
its active reload is the same single window.

**Decided (2026-12-17): a fumble loses no rounds;** it is a time cost, not an ammo cost.

**Counting shots.**
- Every gun has a magazine and spares for the round (below); nothing refills mid-round.
- An empty gun's slide locks back (the Glock and the C9), its bolt stays open (the Draco) or its hammer falls on an empty
  chamber (the revolver): **visible** to the other player within about
  15 m.
- Pulling the trigger on empty plays the dry click, **audible** within about 10 m.
- So a good player counts the other's six from the .357, hears the click, and pushes. The HUD shows only your own count.

### 3.5 Reading the buy

Buys are hidden in the buy phase. In the fight they give themselves away:
- **On the body:** the vest and the face shield are visible; long guns are slung on the back when you swap to the pistol.
- **By sound** (positional): at the round's start each player's gun is readied (a Draco's bolt, a revolver's cylinder
  spun, a switched Glock's rattle) and heard across the arena, faint at range. Guns have their own reload and dry-fire sounds.
- Learning those sounds is a skill that pays: hear the switch's rattle, stay out of 6 m.

---

## 4. Damage

### 4.1 The model

- **100 HP.** No regeneration in a round. Health and wounds reset every round.
- Zones: **head** (the gun's head multiplier), **body** (1x), **arms and legs** (0.75x).
- Falloff: full damage to the gun's range, then down to a floor (70%).
- Thin cover (doors, fences, wood, trash cans) passes rounds at reduced damage (the current game's penetration rules); brick,
  cars and appliances stop them.

### 4.2 The arsenal (decided 2026-12-17: pop-culture hood guns, four for now)

The owner's pick: the guns the audience already knows from music videos and Roblox crime games. **The Hi-Point C9, the Glock
with a switch as a buy-menu add-on (low ammo), the Draco and the revolver.** No shotguns, SMGs or rifles for now. All four exist
in the current game with their first-person arms and animations (the C9, the Glock 17, the Draco cut down from the AK at load
with no stock and a short barrel, the .357 with its own reload, inspect and double action); the switch needs only a small part
on the Glock's slide and the Glock 17's own magazine (the current Glock 18C model carries a 33-round stick).

Prices are shares of the lobby's budget B; at STREET (B = 900) in brackets.

| Gun | Role (range band) | Body | Head | Mag + spares | Rate | Price |
| --- | --- | --- | --- | --- | --- | --- |
| **HI-POINT C9** | Free pistol; taps 0-12 m; a hard kick, a small magazine | 34 | 100 within 10 m | 8 + 16 | Semi | Free |
| **GLOCK** | Pistol; taps 0-18 m | 34 | 100 within 12 m | 17 + 34 | Semi | 15% ($135) |
| **SWITCH** (add-on to the Glock) | Turns it full-auto: dumps 0-6 m | 34 | 100 within 12 m | **17 + 17** | 1,200 rpm | +17% ($150): $285 with the Glock |
| **REVOLVER** (.357) | Heavy taps at any range; slow | 55 | 100 always | 6 + 12 | 120 rpm (double action) | 28% ($250) |
| **DRACO** | Spray 4-15 m, taps further; slow to raise | 40 | 100 always | 30 + 30 | 600 rpm | 65% ($585) |

**The switch:** the same gun and round, so the same damage; full-auto only once fitted. Its balance is the ammo and the climb:
17 rounds gone in under a second, one spare magazine for the round, and a climb that puts the last rounds in the ceiling. A
close-range dump weapon that runs dry; a fumbled reload with it is a death.

**Time to kill, body hits, no armour:** C9 and Glock 3, revolver 2, Draco 3; the switch 3 in about 0.1 s if they land.
**Headshots** kill in one from every gun within its range.
> **Overridden by the brief (12-17):** no one-shot headshots: every gun takes at least two hits, a headshot is a bigger hit; the face shield softened (`LICKS_BRIEF.md`, Decided, "No one-shot headshots").

**What to watch in the fun test:** the Draco is the only long gun. If it becomes the buy whenever affordable, the levers are its
price, its raise time and its hip spread, not its damage.

**Names on screen (decided 2026-12-17, for now): the real names** (HI-POINT C9, GLOCK, SWITCH, DRACO, REVOLVER). They are
trademarks; revisit with a lawyer before any public launch (GTA and most games rename them).

### 4.3 Armour

| Item | What it does | How it reads | Price |
| --- | --- | --- | --- |
| **VEST** | Halves body damage until it has absorbed 50; then gone | A plate carrier on the body | 37% ($330) |
| **FACE SHIELD** | Stops one head hit completely, then flies off (the current game's welder's mask) | The welder's mask down over the face | 28% ($250) |

The vest turns 3 body hits into 4-5; the shield turns a one-tap into a two-tap. They stack (body and head apart). Nothing
else protects.

### 4.4 Wounds (a lobby toggle; **off by default**, decided 2026-12-17)

| Hit | Effect until the round ends |
| --- | --- |
| Leg | Walk -20%, no sprint, a visible limp |
| Off arm | One-handed hold: the raise 1.5x slower, sway 1.5x |
| Trigger arm | Sway +50% |
| Body | None beyond the damage (and the blood) |

**Never:** a dropped gun, a lost trigger, or a bleed that kills a winner after the fight. Effects show on your body to the
other player (the limp, the one-handed hold): they are information too.

### 4.5 Downed (2v2 only)

- Lethal damage to the body or limbs downs you; to the head kills.
- Down: you crawl (0.6 m/s), can't fire, bleed out in 12 s.
- A teammate holds E for 3.5 s to revive you to 25 HP, wounds kept; the reviver is helpless meanwhile.
- **One down a round per player:** go down twice and you are dead.
- Any hit on a downed player finishes them.
- 1v1 has no downed state (death is death).

---

## 5. The round and the match

### 5.1 Two kinds of round: CAPTURE THE BAG and THE SCRAMBLE (decided 2026-12-17; the owner named it CAPTURE THE BAG)

The owner asked whether one crew should spawn outside and break in while the other defends, and how to keep that fair. Claude's
proposal: yes, as the main round, because it is the game's fantasy (burglars hitting a stash house), and a symmetric round
breaks the tie.

**CAPTURE THE BAG (attack and defend), the main round**
- **Defenders** (the stash house's crew) start inside by **the bag** (the stash: a duffel full of it), about 2 m of walk from it (decided
  12-17), at one of three seeded spots (in House 1: the upstairs bedroom, the garage, the kitchen). Both crews see where it is this round (as Siege shows its objective): the
  question is how to get there, not hide-and-seek.
- **Attackers** (the burglars) start outside, out of sight of every window, 3-5 s from an entrance.
- **Attackers win** by grabbing the stash (hold E for 2 s; it goes on your back and your gun goes one-handed: the arm wounds'
  hold, slower to raise and steadier only crouched) and carrying it out of any door, or by dropping every defender.
- **Defenders win** by dropping every attacker, or when time runs out with the stash still inside. A dropped stash lies where
  its carrier fell; any attacker can pick it up; defenders can't move it (no stalling by hiding it).
- **Sides swap every round.**

**THE SCRAMBLE (the decider, symmetric)**
- Played only when the match is tied going into its last round (1-1 in a best of 3, 2-2 in a best of 5).
- Both crews start outside on opposite sides (the front street and the back yard); the stash in the house's middle (the living
  room). The first crew to carry it out of any door, or the last crew standing, wins.
- It is fair by symmetry (opposite entrances checked to be the same walking time to the stash, within about 1 s), and it gives
  every close match a different kind of finish.

### 5.2 A round of CAPTURE THE BAG, second by second

| Time | What happens |
| --- | --- |
| 0-15 s | **Buy and set-up.** Attackers frozen outside with the buy menu. **Defenders can move inside** while they buy: pick their spots, close doors, **lock one door** (it then takes two kicks or a breaching charge). **Overridden by the brief (12-17):** no closing or locking doors, no set-up after the van; defenders load in by the bag (`LICKS_BRIEF.md`) |
| 15 s | **GO.** Guns readied (the sounds, 3.5). For 3 s nobody takes damage in their own start area |
| 15-75 s | **The break-in** (60 s). Attackers pick an entrance and a moment; defenders hold |
| 75 s | **The lights cut** for the last 15 s (as the owner decided): the attackers' night vision, the defenders' muzzle flashes |
| 90 s | **Time's up:** the stash still inside, the defenders win |
| Round end | The tape (the round-winning kill or the stash going out the door), 5 s, skippable by the loser; money counts up |

A round of CAPTURE THE BAG lasts up to 105 s with the buy phase; most end sooner.

### 5.3 The match

| Format | Rounds | Default |
| --- | --- | --- |
| Best of 3 | CAPTURE THE BAG, sides swapped, CAPTURE THE BAG; THE SCRAMBLE at 1-1 | Yes |
| Best of 5 | Four rounds of CAPTURE THE BAG, sides swapped each time; THE SCRAMBLE at 2-2 | Host option |

Each crew attacks exactly as often as it defends before any decider, so neither side's advantage decides a match by itself. A
best of 3 lasts about 4-5 minutes. The lobby keeps a **series score** for the night (crew A 4 - 3 crew B).

### 5.4 Why it's fair, and the dials if it isn't

Indoors, defending is easier: the defender holds an angle and knows where the attacker must come from. LICKS answers that
without leaning or gadgets:

| The defenders' edge | What answers it |
| --- | --- |
| Holding an angle down the sights | **Arm fatigue:** the sights tire after 2.5 s (Draco 1.5 s). A defender can't sit on a doorway for 60 s; he has to listen, then raise |
| Knowing where you come from | **Four or more entrances** in House 1 (the front door, the garage's roll-up and side door, the back door off the deck, two marked windows to climb); two defenders can't watch them all |
| Time is on their side | **The attackers choose when and where:** they can fake one entrance and take another; the defenders hear the steps but must guess |
| Set-up and a locked door | **Attacker tools:** the door kick staggers whoever stands behind it, flashbangs, the breaching charge for the locked door |
| Shooting out of the windows at the approach | The approach is short (3-5 s) and behind cover (the van, the fence, the garage's corner) |

**The target:** attackers win 45-55% of rounds of CAPTURE THE BAG over the fun test. **The dials**, cheapest first:
1. The round's length (60 s of break-in: shorter helps defenders).
2. The stash's grab time (2 s) and the carrier's one-handed penalty.
3. The defenders' set-up: whether they may lock a door at all. (**Overridden by the brief (12-17):** no locks.)
4. A money edge: the attacking crew gets +10% of B that round, or flashbangs at half price.
5. How many marked windows can be climbed.

**Defenders going outside:** allowed (no invisible walls on a house's doors), but outside is the attackers' ground: a defender
outside the house is outlined for the attackers while he's out. That stops defenders hunting the attackers' start without
banning it.

**1v1:** the same rules, but CAPTURE THE BAG's break-in is 45 s and the house uses only its ground floor and the stairs' landing
(the upstairs rooms locked), or the lobby plays THE SCRAMBLE every round. **DECIDE** in the fun test.

### 5.5 Between matches

One screen, one press each:
- **REMATCH** (same arena, same rules)
- **RUN IT BACK BIGGER** (same arena, the next budget preset up)
- **SWITCH ARENA**
- **SWAP TEAMS** (2v2)

The loser's pick goes first: if the losing crew presses REMATCH, it starts as soon as the other crew agrees or after 5 s.

---

## 6. The economy

### 6.1 One wallet a match

| | At STREET (B = 900) |
| --- | --- |
| Round 1 | 900 |
| Stipend: round 2 / round 3 on | +360 / +540 |
| Round loser | +225 |
| Round winner | +0 |
| Kill with the free pistol | +90 |
| Any other kill | +45 |
| Cap | 2,250 |
| Survivors keep their gear | Yes (armour as damaged) |
| The dead lose their gear | Yes (the free pistol comes back) |

**Presets:** BROKE (300), STREET (900), LOADED (2,000), or host-set; every price scales with B.

**What round 1 at STREET buys** (the decision the numbers aim at):
- Draco + face shield (835), or switched Glock + vest + face shield (865), or revolver + vest + face shield (830), or
  Glock + vest + night vision (765), or save it all.
- Draco + vest (915) is just out of reach: a full buy is a choice of what to leave out.

### 6.2 Gear

| Item | Price | Notes |
| --- | --- | --- |
| FLASHBANG | 12% ($110) | One a player; blinds and deafens within its line of sight for 2-3 s |
| NIGHT VISION | 33% ($300) | Matters when the lights are shot out or cut in sudden death; flashes and muzzle flashes white it out |
| BREACHING CHARGE | 25% ($225) | Blows a locked door or a marked thin wall; one a crew a round |
| HIRED SHOOTER | 50-100% by skill | 2v2's empty slot only |

**One map-changing item a crew a round** (a breaching charge or night vision), so no round is two gimmicks deep.

### 6.3 Doors and lights (the arena's own economy)

> **Overridden by the brief (12-17):** the outside doors start shut every round; hold E ~0.5 s opens one slowly, F kicks it open; nobody closes or locks them; no inside doors (`LICKS_BRIEF.md`, Decided). No ACTION MOVIE slider anywhere: one tuned gunplay mix.

- **Doors:** a tap of E opens or closes; a hold kicks it open (0.5 s, loud, a stagger to anyone behind it). Some doors are locked
  each round (seeded): kick twice, or breach.
- **Lights:** every lamp can be shot out. A dark room is darker for both; night vision sees there; muzzle flashes give anyone
  away.

---

## 7. Feel and comedy

### 7.1 While alive

The comedy must also happen while you're alive (the Standard Procedures lesson). It comes from the skill's own failures, so it
is fair:
- The **fumbled magazine** clattering across the floor.
- The **switch climbing** into the ceiling, a rain of brass.
- The **limp**, the **one-handed** hold, a downed player **crawling** away.
- The **door kick** that hits someone standing behind it (a stagger and a laugh).
- **Dry clicks** at the worst moment.
- **Quick chat** lines written as jokes (section 9).

### 7.2 Death

- **Flyback:** a dead body is thrown by the hit, harder for heavier guns (one tuned amount, no slider), and pulled a
  little toward the nearest **punchline prop** (a couch, a window, stairs, a car's bonnet).
- Each screen runs the ragdoll itself from one synced death event; bodies block nothing.
- The **tape** replays the round-winning kill: a third-person camcorder angle, 5 s, with a caption (the gun, the distance, a
  joke: "SWITCH · 2 YDS · HE HAD IT COMING").

### 7.3 Never

- Being hit never moves your aim (a flash of colour at the screen's edge and a short camera roll only).
- No slow motion or freeze-frame during live play (on one screen it reads as lag).
- No random chance in a shot: no random critical hits, no random gun jams, no random kick failures.

---

## 8. Arenas

**Decided (2026-12-17): every arena is a building, fought indoors.** The only outside is a narrow **approach ring** round the
building (the front walk, the drive, the side and back yard, about 4-8 m deep, fenced in): where attackers start and choose an
entrance, never a place to fight across. Past the fence, the outside is only a backdrop.

### 8.1 Rules for every arena

| Rule | Value (estimates) |
| --- | --- |
| Footprint | About 15 x 20 m to 25 x 35 m of rooms |
| Most fights | 2-8 m, room to room |
| Longest sightline | 12-18 m: a hallway, a shop floor, a stairwell, a line through two doorways |
| Every room | Two or more ways in (doors, a broken-through wall, a marked window to climb) |
| Routes between the spawns | Three, with loops through rooms |
| Height | Two floors or a mezzanine, joined by stairs at two or more places (one stair alone is a choke) |
| Cover | Furniture, counters and appliances, every 3-4 m in a big room |
| Doors | Kickable; some locked each round (seeded). **Overridden by the brief (12-17):** no locked doors; House 1 keeps only its outside doors (`LICKS_BRIEF.md`) |
| Lights | Every lamp shootable: dark rooms are where night vision and sudden death matter |
| Layouts | 2-3 seeded furniture and door states per building |
| Entrances | Four or more (doors, a roll-up, marked windows to climb), on at least three sides of the building |
| Starts | CAPTURE THE BAG: defenders inside, attackers in the approach ring out of every window's sight, 3-5 s from an entrance. THE SCRAMBLE: both outside on opposite sides, the same walking time to the stash |
| Stash spots | Three seeded spots per building, at least one on each floor |

### 8.2 What indoors does to the guns

- **The switch gets stronger** (rooms are its range). Its checks are the low ammo (17 + 17), its price, and doors and corners
  that punish a dump into the wrong doorway.
- **The revolver and the Draco need lines**: each building needs a few long ones (a hallway, the shop floor, the stairwell)
  where taps and controlled bursts beat the switch.
- **The fun test watches** which gun wins which room; if the switch wins everywhere, raise its price or cut its spare magazine.

### 8.3 House 1 for CAPTURE THE BAG (first pass, to check in the build)

- **Entrances:** the front door (the porch), the back door off the deck, the garage's roll-up door and its side door, and two
  marked ground-floor windows to climb (the living room's and the dining room's).
- **Stash spots:** the upstairs office, the garage (the workbench), the kitchen (the pantry corner).
- **Attackers' starts:** the street at the front (behind the van and the fence) or the back yard (behind the shed), seeded.
- **The one staircase** is the house's choke. A second way up keeps upstairs from being a fortress: the deck's roof as a climb
  to an upstairs window (one marked climb), or a ladder in the garage to the landing. **DECIDE** which.
- **Long lines:** the living room to the kitchen (about 13 m) and the upstairs hallway: where the revolver and the Draco play.

### 8.4 Candidate buildings

| Building | From | State |
| --- | --- | --- |
| **House 1** (first map, decided 2026-12-17): the Town demo's finished two-storey house, about 18 x 15 m with its garage (13 x 15 m without), and a deck. Downstairs a living and dining room, the kitchen, a bathroom, the laundry, the stairs and the garage; upstairs a bathroom, two bedrooms, an office and the landing | POLYGON Town's demo scene (`House_01`: about 290 props, every room furnished) | Built in the pack; to bake (light, colliders) and fit for duels: entrances, stash spots, marked windows, a second way up (below) |
| **The repair shop**: a big shop floor with lifts and cars, an office, a side room, a crew corner | RIVERA CUSTOMS, the current game's hub (POLYGON Street Racer), already baked, lit and walkable | Built (a candidate for the fun test: nothing to build) |
| **The corner store**: aisles, the counter, the back room, the cooler | The hub's gas-station shop (POLYGON Town) or POLYGON Shops | Its shop interior exists in the hub's bake |
| **The warehouse**: three bays, a loading dock, a drug lab, offices upstairs | POLYGON Gang Warfare's demo warehouse | Its exterior is baked; the inside to build |
| **The coffee shop** | POLYGON Coffee Shop | Pieces owned, nothing built |

## 9. Social

- **Quick chat** (live, preset): about 12 lines in the burglars' voice, each with a short cooldown:
  "I GOT THE BAG", "HE'S RELOADING", "HE'S DRY", "WATCH THE DOOR", "MY BAD", "THAT WAS LUCK", "RUN IT BACK", "NICE SHOT (SARCASTIC)".
- **Taunts and emotes** between rounds and over the tape only: a mask adjust, a shrug, counting money, a slow clap.
- **Mutes per player**, separate for voice, quick chat and emotes.
- **Proximity voice** after the fun test (WebRTC audio in the browser; the lobby is private, so no moderation system).
- **The tape export** (one press: the round's best 8 s as a short clip with the game's name on the camcorder overlay) after the
  fun test.

---

## 10. Bots

### 10.1 Bot duels (solo)

Three tiers (names fine for now, 2026-12-17):

| Tier | Reaction | Aim error | Head share | Plays the economy | Uses the skills |
| --- | --- | --- | --- | --- | --- |
| **LOOKOUT** (easy) | 450 ms | Large | 10% | Buys at random | Raises early, never active-reloads |
| **CREW** (normal) | 300 ms | Medium | 25% | Saves and full-buys sensibly | Holds angles, half its reloads fast |
| **OG** (hard) | 200 ms | Small | 40% | Counter-buys what it heard | Raises late, counts your shots |

Built on the current game's skill bots (reaction, aim error, head share) and its Jackals' cover AI, retuned for close range.
Bots never see through walls and hear the same sounds you do.

**Decided (the owner, 2026-12-18): bots only have the player's controls.** A bot's brain writes the same command a keyboard and
mouse do (move and strafe, sprint, crouch, look, sights, fire, reload with its active window, swap, hold-E open, F kick), and
its look turns no faster than a hand on a mouse could. No side-peek or lean, no blind fire, no lock-on or snap aim, no move or
clip a player lacks: a peek is a strafe out of cover or standing up from a crouch. SLIDE CITY '04's Jackals had all of those;
they don't come over. Their accuracy and their tactics are what make tiers differ; their rounds do exactly what a player's do.

### 10.2 The hired shooter (2v2's empty slot)

A bot bought into a crew's empty slot, at CREW tier or below by price, **visibly worse than a good human**, with a quirk: the
cheap one sprays at everything, one panics and runs at the first hit, one shouts quick-chat lines. Never in the fun test.

---

## 11. The lobby and the session

1. **Host:** opens the game, presses HOST, gets a link.
2. **Friend:** clicks it; within seconds is in the lobby. Asked only for a name and a mask (six to pick from).
3. **The lobby:** a small room (the hideout, or THE RANGE's booth aisle) where you can walk, shoot targets and wait: never a
   menu with nothing to do.
4. **Host settings:** format (Bo3 / Bo5), budget preset, arena (or rotation), wounds on / off, the aim
   dot on / off (later).
5. **READY** from everyone starts the match.
6. **The host leaves:** the fun test ends the lobby; later, host migration or the lobby moving to a small server.
7. **A player drops mid-match:** their slot freezes for 30 s to reconnect, else a bot takes it (2v2) or the match ends (1v1).

---

## 12. The first 30 seconds (a new player)

1. Click the link: the lobby loads (target under 10 s on a laptop).
2. Pick a mask, walk around, fire at a target while the friend sets up.
3. The buy phase offers **RECOMMENDED** (one press: the best buy for the money) beside the full menu.
4. One line of help, once: "HOLD RIGHT TO RAISE · R AGAIN FOR A FAST RELOAD".
5. Round 1 starts. The first kill, whoever gets it, plays the tape.

---

## 13. Fairness and edge cases

| Case | Rule |
| --- | --- |
| Both die on the same tick | Both kills count; in 1v1 the round is a draw and replayed (no money change) |
| A start is seen from the other | Starts are checked out of every window's sight; the first 3 s after GO nobody takes damage in their own start area |
| Defenders camp the stash | Arm fatigue on the sights, four or more entrances, the lights cut at 75 s |
| Attackers wait out the clock | They can't: the clock is the defenders' win |
| A defender hides the stash | Defenders can't move it; a dropped stash stays where its carrier fell |
| Lag | The shooter decides hits within reason (the host checks loosely); ping shown in the lobby; at over 150 ms a warning |
| Host advantage | The host's own view runs through the same interpolation delay as everyone's |
| Tab switching | A hidden tab keeps the host running (the simulation in a worker); a player who leaves the tab stands still |
| Pause | None in a match (Esc opens a menu, the match runs on) |
| A round with no shots | Time's up at 75 s, the health rule; equal health is a draw, replayed |

---

## 14. What the fun test logs

- Round time, how each round ended (wipe, stash out, time, the lights cut).
- **CAPTURE THE BAG's attacker win rate** (target 45-55%), by entrance used, by stash spot, by start.
- The round 1 loser's win rate in round 2 (over about 35% is healthy; under it, raise the loser's stipend).
- Every buy (what, when, the money left).
- Each kill's gun, distance, zone, and whether the killer was raised early or late.
- Active reloads: fast / fumbled / normal.
- Rematches pressed and how fast.
- Every disputed kill (both players' timestamps), at 50, 100 and 150 ms of simulated lag.

---

## 15. Decisions for the owner

Each with Claude's recommendation.

| # | Decision | Recommendation |
| --- | --- | --- |
| 1 | Fatigue at SIGHTS only (3.1) | **Decided: yes** |
| 2 | A fumbled reload loses the magazine's rounds (3.4) | **Decided: no** |
| 3 | The guns' names on screen (4.2) | **Decided: the real names for now**; a lawyer before launch |
| 4 | Wounds on by default (4.4) | **Decided: off by default** (a lobby toggle) |
| 5 | A climb over marked low fences (1) | **Decided: yes** (hold E, marked spots only) |
| 6 | Sudden death by cutting the lights (5.2) | **Decided: yes** |
| 7 | The bot tiers' names (10.1) | **Fine for now:** LOOKOUT / CREW / OG |
| 8 | The lobby as a walkable room, not a menu (11) | **Decided: yes** |
| 9 | The first arena (8.3) | **Decided: buildings only, House 1 first** (2026-12-17); the fun test on the repair shop or House 1: **open** |
| 10 | CAPTURE THE BAG (attack and defend) as the main round, THE SCRAMBLE as the decider (5.1) | **Decided: yes** (the owner's name) |
| 11 | Defenders may lock one door in set-up (5.2). **Overridden by the brief (12-17):** no locks | Yes; the first dial to turn if attackers lose too often |
| 12 | 1v1: CAPTURE THE BAG on the ground floor, or THE SCRAMBLE every round (5.4) | Try both in the fun test |
| 13 | House 1's second way up: a deck-roof climb or a garage ladder (8.3) | The deck-roof climb |
