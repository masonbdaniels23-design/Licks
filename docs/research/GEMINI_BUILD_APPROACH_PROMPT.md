# Deep research prompt (for Gemini): how best to build LICKS, bots first

Paste everything below the line into Gemini Deep Research. It is self-contained: Gemini can't see our repo.
Revised 2026-12-17: fuller gun states, firm constraints, named sources to find, evidence rules and a fixed report shape.

---

## Your role and the job

Act as a senior multiplayer-shooter engineer and game-AI designer advising a solo developer. Research how shipped games and
published talks solved the problems below, then give **concrete, opinionated recommendations for this exact game**, not a
general survey. Where sources disagree, say so and pick. Where nothing published answers a question, reason it out and label it
as your inference.

**Success looks like:** after reading your report I can start building on Monday knowing the architecture, the bot design,
the first week's prototype, and the order of everything after it, with the risks named.

## Hard constraints (don't recommend around these)
- three.js r128 in the desktop browser, plain JavaScript modules; no switch to Unity, Unreal, Godot or Roblox.
- A non-gaming laptop: integrated graphics, about 8 GB RAM, 60 fps target.
- Private lobbies of 2-4 players only. One player hosts (listen server) over WebRTC; no dedicated servers to run, no
  matchmaking, no anti-cheat. Relay (TURN) services are fine.
- One developer directing AI coding assistants. Prefer approaches that are mostly code and data, testable automatically,
  and small; avoid ones that need lots of hand animation, hand-authored content or live tuning with many people.

## Who we are

I'm a solo developer directing AI coding assistants (Claude Code sessions) on a weekly usage budget. I've never shipped
netcode. Bespoke art and hand animation are my slowest work; code, systems and data are the fastest. I'm building **LICKS**,
a first-person shooter for the desktop browser (three.js pinned to release r128, WebGL; a Steam build may come later). It must
run well on a non-gaming laptop (integrated graphics, about 8 GB RAM) and load in under 10 seconds from a link.

## The game in full

**Theme and tone.** Goofy burglars: ski masks, tracksuits (one crew blue, one red), duffel bags of cash, crowbars. Think a
comedy heist movie crossed with early-2000s crime games (GTA San Andreas, Bad Boys 2, bodycam footage). The comedy is loud and
physical (flyback deaths, fumbled magazines, a full-auto pistol climbing into the ceiling, a door kicked into someone's face)
but where your bullets go is never random. Masks are the main cosmetic. Progression never adds power.

**Who plays and how.** Friends settle it: 1v1 and 2v2 duels in a private lobby you join by clicking a link (no matchmaking,
no split screen, no anti-cheat). A match is 5-10 minutes; a night is many rematches, switching arenas and budget presets
("broke, pistols only", "loaded, Dracos"). The lobby is a small room you walk around and shoot targets in, not a menu.
Solo players get bot duels and, later, a raid mode (PvE break-ins on the same buildings). The audience already plays "1v1 me"
in GTA and Roblox crime games. **The goal is virality on TikTok / Shorts:** clips of funny deaths, friends' reactions and the
bag run. Gameplay comes before visuals.

**Pillars.** (1) A heavy gun, handled by hand: the skill is the raise, the recoil, the reload and counting shots, not movement
tech and not slow tactics. (2) Big for the eyes, fair for the aim. (3) A decision every round: buy or save, when to raise,
when to reload, when to push. (4) Friends in seconds, laughing at the loser.

**Controls and movement.** WASD, mouse look, hold Shift to sprint (forward only, gun low, can't fire), C to crouch, right
mouse to raise the sights, R to reload (R again in a timing window for a fast reload), E to use (tap a door to open, hold to
kick it open and stagger whoever is behind it), a quick-chat wheel of preset joke lines. **No jumping, leaning or sliding**;
low furniture is cover, not a route; a few marked fences and windows can be climbed with a held E (about 0.8 s, committed).
Walk 2.4 m/s, crouch 1.3, sights up 1.4, sprint 4.05. Moving widens your spread.

**The gun's four skills.**
- *Gun states and the raise:* three states. **LOW** (while sprinting, right after a gun swap, while climbing or carrying;
  can't fire, fastest movement), **HIP** (the default; can fire, the gun drifts after fast turns and spreads wider when moving)
  and **SIGHTS** (hold right mouse; centred and tight, slower walk, arms tire). Going down is instant; coming up costs the gun's
  raise time: LOW to HIP 0.15 s for the pistols, 0.2 the revolver, 0.35 the Draco; HIP to SIGHTS 0.16 / 0.24 / 0.63 s. A shot
  pressed during a raise fires the moment the gun is up. The state is visible on your third-person body (lowered / at the hip /
  at the eye), so sprinting round a corner is a readable risk and every corner is a timing contest.
- *Arm fatigue:* down the sights the gun is steady for 2.5 s (the Draco 1.5), then sways up to 4x. You can't hold an angle
  forever; the skilled holder listens and raises late.
- *Gentle free aim:* the camera follows the mouse exactly, but the gun trails fast turns by up to 3-5 degrees and springs back
  in 0.2-0.3 s; a dot shows where the muzzle really points; shots go where the gun points.
- *Recoil:* a fixed, learnable pattern per gun (where shots go) plus cosmetic camera kick (never moves the aim).
- *Reload rhythm:* an active-reload window (fast if you hit it, a fumbled magazine that clatters on the floor and costs 0.8 s
  if you miss). *Counting shots:* no refills mid-round; an empty gun's locked slide is visible and its dry click audible to the
  opponent, so a good player counts your six from the revolver and pushes.
- *Reading the buy:* hidden in the buy phase, given away in the fight by visible armour, slung guns and each gun's distinctive
  ready sound at the round's start.

**Damage.** 100 HP, no regeneration. Head (one-shot from every gun within its range), body 1x, limbs 0.75x. Falloff past each
gun's range to a 70% floor. Thin cover (doors, wood, fences) passes rounds at reduced damage; brick and appliances stop them.
Optional wounds (a lobby toggle, off by default): leg hit = limp, arm hit = one-handed hold. In 2v2, lethal non-head damage
downs you (crawl, teammate revives in 3.5 s, once per round).

**The guns (pop-culture "hood guns"), priced as shares of the lobby budget B (900 at the default preset):**

| Gun | Role | Body / head | Mag + spares | Rate | Price |
| --- | --- | --- | --- | --- | --- |
| Hi-Point C9 | free pistol, hard kick | 34 / kill within 10 m | 8 + 16 | semi | free |
| Glock | pistol | 34 / kill within 12 m | 17 + 34 | semi | $135 |
| + "switch" add-on | makes the Glock full-auto, a close-range dump that runs dry | same | 17 + 17 | 1,200 rpm | +$150 |
| .357 revolver | heavy taps at any range | 55 / kill | 6 + 12 | 120 rpm | $250 |
| Draco | the only long gun: sprays close, taps further, slow to raise | 40 / kill | 30 + 30 | 600 rpm | $585 |

Armour: a vest (halves body damage until it has soaked 50, $330), a face shield (stops one head hit, $250). Gear: flashbang
($110), night vision ($300, for when lights are shot out or cut), breaching charge ($225, opens a locked door). One
map-changing item per crew per round. An open idea: attackers alone may buy the high-DPS guns (switch, Draco), defenders alone
the revolver, to offset the defenders' advantage.

**Economy.** One wallet for the whole match: start at B, a rising stipend each round, the round's loser paid more, kill
bonuses (more for a kill with the free pistol), a cap. Survivors keep their gear; the dead lose it.

**The round: CAPTURE THE BAG (the main mode).**
- *Setup (0-15 s):* the buy phase. Defenders start inside, about 2 m from the duffel bag (the stash), which sits at one of three
  seeded spots both sides can see (the upstairs office, the garage, the kitchen); they can move, close doors and lock one door.
  Attackers start outside, out of sight of every window, 3-5 s from an entrance.
- *The break-in (60 s):* attackers choose an entrance and a moment, and can fake one and take another. Defenders hold and listen.
- *The lights cut* for the last 15 s.
- *Win conditions:* attackers win by grabbing the bag (hold E 2 s; it goes on your back and your gun goes one-handed) and
  carrying it out any door, or by killing all defenders. Defenders win by killing all attackers or running out the clock.
  Defenders can't move the bag; a dropped bag stays where its carrier fell.
- *After:* a 5 s replay ("the tape") of the round-winning moment from a camcorder angle with a joke caption.
- Sides swap every round. Best of 3; at 1-1, **THE SCRAMBLE** decides: both crews start outside on opposite sides, the bag in
  the middle of the house, first to carry it out or last standing wins. Target: attackers win 45-55% of rounds.

**The arena: House 1** (the only map for now; built from POLYGON Town's demo house). A furnished two-storey suburban house about
18 x 15 m with an attached garage, on a fenced 30 x 30 m lot (front yard, side path, back yard with a deck). Downstairs: foyer,
living room, dining room, kitchen, bath and laundry, garage. Upstairs: a TV room, an office, a study, a bunk room, a bath, the
landing. **Six entrances** (front door, back door off the deck, the garage's roll-up and side door, two ground-floor windows to
climb); three of the doors can be the locked one. **Two staircases** at opposite ends (11 m apart) so upstairs isn't a fortress.
Cover every 3-4 m (a tipped dining table, a sofa, a desk, bookcases, a pulled-out fridge). Most fights at 2-8 m; the longest
lines 12-18 m. Every lamp can be shot out.

**Bots (designed, not built).** Three tiers: LOOKOUT (450 ms reaction, large aim error, buys at random, raises early), CREW
(300 ms, medium, sensible economy, holds angles), OG (200 ms, small error, counter-buys what it heard, raises late, counts your
shots). Bots never see through walls and hear what you hear. A hired-shooter bot can fill an empty 2v2 slot, visibly worse than
a good human, with a comic quirk (the sprayer, the panicker, the talker).

**Later:** proximity voice with a ski-mask mouth that moves with your mic, ragdoll flyback deaths, a SAVE CLIP button, more
buildings (a repair shop, a corner store, a warehouse), a raid mode, and THE DEAL (two crews trade cash for a stash; anyone
can double-cross).

## What already exists (from my previous game, same engine)
- A strong first-person arms rig fitted to these four guns, with raise, recoil, reload and aim-down-sights animations.
- First-person walking (stride, head bob, crouch), interaction prompts (hold E), damage zones, bullet penetration, impacts.
- An older enemy AI for a different game (enemies shooting at a car from cover): sight and hearing checks, cover slots,
  peeking, telegraphed charged shots, squads, skill bots with reaction / aim-error / head-share settings. A starting point, not
  the design.
- House 1 composed and measured: walking-time grids, sightlines, cover heights, entrance timings.
- A rigged player model (low-poly tracksuit character, 65 bones), about to be rigged through Mixamo for its clips.
- No physics engine, no netcode, no navmesh.

## The plan I want you to test

**Bots before netcode.** The first playable is me against AI burglars in the house. Those same bots then become the "hired
shooter" that fills an empty slot in 2v2, and the solo bot-duel mode. Netcode (one player hosts over WebRTC, a listen server)
comes after a bot match is fun.

**The architecture rule:** a player is state plus commands. The keyboard writes commands for my player, a bot's brain writes the
same commands for its player, and one simulation step runs all of them identically. Bots get no information a human couldn't
(no wall-hacks, no perfect aim). Later the network becomes one more command source.

**Build order:** (1) the house as a sandbox with collision and doors; (2) the gun; (3) the third-person body (walk clips for the
legs, lowered / raised gun poses, spine following aim, capsule hitboxes, a spring hit-kick, death clips); (4) players as state
plus commands; (5) a dueling bot; (6) CAPTURE THE BAG against bots (attacker and defender bot roles) as the solo fun test;
(7) ragdolls and a save-clip button; (8) the buy menu and economy (bots buy too); (9) netcode with proximity voice; (10) wounds
and visuals. Rough estimate for steps 1-6: 19-31 AI-assisted working days.

## Research questions (in priority order; spend the most effort on 1-4)

1. **The command architecture (most important).** How Quake 3, Source / Counter-Strike, Overwatch, Valorant, Rocket League and
   browser shooters (Krunker, Venge.io, Shell Shockers) structure player input as commands run through one shared simulation
   step. What must be true from day one so a two-player WebRTC listen server can be added later without a rewrite: fixed
   timestep, how much determinism is needed, entity IDs, events vs state, where hit detection runs, how a bot's brain plugs in
   as a command source. The concrete pitfalls of building single-player first. Recommend WebRTC host / guest libraries and TURN
   services that suit a developer new to netcode (e.g. PeerJS, geckos.io, simple-peer, Colyseus-style patterns) and why.
2. **Bot AI for an indoor, objective-based duel.** Compare behaviour trees, utility AI, GOAP and hierarchical state machines as
   used in shipped shooters. Which fits a small team for: choosing an entrance, faking, kicking a door, holding a doorway,
   listening and rotating to a sound, grabbing and carrying the bag, retreating, and pairing with a human teammate. Give a
   sketch of the bot's decision structure for attackers and defenders.
3. **Making bots feel human and fair.** Published models of reaction time, aim error and its correction over time, recoil
   control error, crosshair placement, hearing through walls, perception with no cheating, and difficulty tiers. How bots
   should use this game's rules: raising late, managing fatigue, reload timing, counting the opponent's shots, reading the buy.
   Fill in a table of starting numbers for LOOKOUT / CREW / OG. How to make a death to a bot feel earned.
4. **Is bots-first the right order?** Shipped games and postmortems where a multiplayer shooter was prototyped against bots
   before netcode (or the reverse) and what went wrong. Does fun against bots predict fun against friends in a short duel?
   What does testing without voice miss? What's the smallest test that proves the duel is fun, and when must a real friend
   be in it?
5. **The hired shooter (bot teammate).** How games with AI teammates make them useful without being annoying: commands or
   none, following, covering angles, not stealing the objective. What players hated most.
6. **Navigation and tactical data for one small house.** Navmesh (recast-navigation-js, three-pathfinding) vs our measured
   grid vs hand-placed waypoints; doors, two staircases, window climbs, furniture. What tactical data to bake offline for one
   map (cover points, angles to hold, chokepoints, sound propagation between rooms), as Counter-Strike's nav files and others do.
7. **Balancing and testing with bots.** Bot-vs-bot simulation for the attacker win rate (45-55%), gun balance and the economy;
   automated playtests; what to log; where bot simulation misled studios.
8. **The opponent's body on a small budget.** The cheapest way to make the other player's gun state and aim readable at 3-15 m
   with Mixamo clips in three.js r128 (bone-mask layers, additive aim, procedural spine aim), and how much a bot needs before it
   reads as a person rather than a turret.
9. **Scope and risk.** Which steps will most likely overrun for a solo developer using AI coding tools, what to cut for a first
   playable, and a realistic timeline.

## Sources to look for first
- Michael Booth: the Counter-Strike bot (official CS:S bot docs, "The Official Counter-Strike Bot" GDC talk), and "The AI
  Systems of Left 4 Dead".
- Jeff Orkin, "Three States and a Plan: The AI of F.E.A.R." (GOAP).
- Damian Isla, "Handling Complexity in the Halo 2 AI" (behaviour trees).
- Dave Mark / Kevin Dill on utility AI (Game AI Pro chapters, GDC AI Summit talks).
- The Game AI Pro series (free online) chapters on shooter bots, tactical positioning, perception and difficulty.
- Valve Developer Community: "Source Multiplayer Networking" and "Lag Compensation"; Yahn Bernier's paper on latency
  compensation.
- Glenn Fiedler (Gaffer on Games): "Fix Your Timestep!", the networked physics and snapshot articles.
- Tim Ford, "Overwatch Gameplay Architecture and Netcode" (GDC 2017); Riot's Valorant netcode and 128-tick blog posts.
- Gabriel Gambetta's "Fast-Paced Multiplayer" series; Rainbow Six Siege's training-bot / AI dev posts; Ready or Not's AI
  developer updates.
- Postmortems of browser shooters (Krunker, Venge.io, Shell Shockers) and of indie friend games that went viral (R.E.P.O.,
  Lethal Company, Content Warning).

## Evidence rules
- Prefer primary sources (talks, papers, developer posts, docs, open-source code) over articles about them; link every claim.
- Mark each claim as **sourced** or **inferred**, and give a confidence (high / medium / low) on each recommendation.
- Give numbers where you can (reaction times, error models, tick rates, budgets), with where they came from.
- Don't pad with generic advice ("playtest often", "keep scope small") unless you make it specific to this game.

## Report shape (follow it)
1. **The answer in one page:** the recommended approach, the revised build order, and the three biggest risks.
2. **One section per research question:** what shipped games did (with links), the options with cost and risk for this team,
   a ranked recommendation, and its confidence.
3. **The architecture sketch:** the player-command and player-state data (field lists), the simulation step, where the bot
   brain, the keyboard and later the network plug in, what's sent over the network later.
4. **The bot design:** the decision structure for attacker and defender bots, the perception model, and the tier numbers table.
5. **The build order:** each step with what's in it, what's cut, how I know it's done, and a rough size; then a day-by-day plan
   for the first week's prototype.
6. **Decisions for me,** each with your recommendation.
7. **A risk register:** risk, how likely, how bad, the early warning sign, what to do.
8. **Sources.**

Write in plain, brief English. Tables over long paragraphs.
