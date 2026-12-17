# LICKS: new direction research brief

As of 2026-12-17. The working copy is the owner's Claude Doc "New direction research brief"
(https://claude.ai/artifact/Gc8DYLfNWs1Nry1p9Tfp5M); this file mirrors it for sessions without the docs connector. Rewritten
2026-12-17 around duels as the core (the Claude Doc may still have the earlier, raid-first version).

LICKS is a goofy-burglar first-person shooter: friends in mismatched ski masks settling it in fast 2v2 and 1v1 duels in
private lobbies, best of 3 or 5, with a budget to spend across the match. Raids on stash houses are the solo and co-op mode,
played on the same arenas. PSX-styled, in the browser, fun from players and systems rather than a stream of new maps, and fast
to build with the engine, assets and skills already in hand. The brief is for an outside researcher (Gemini). It sets out what
is decided, what exists, what failed, and the questions to answer.

## The ask

Research how to make this game, and argue for your answers with evidence. Duels as the core is decided; how they play, how
they are netcoded, how they hold players and how raids fit around them is not.

- Design the duel: round length, best of 3 or 5, the budget and buy phase, the arsenal's balance, wounds, the trash-talk layer.
  You may propose up to two alternative takes on a duel-core game if you think they beat this one; argue them on the scoring table.
- Judge the netcode plan for close-range PvP in the browser and say what the team must build first.
- Show how raids, bots and progression keep a solo player and a player whose friends are offline coming back.
- Back claims about the market, players and comparable games with sources you actually opened. Mark anything you estimate as an estimate.
- End with one recommendation and a one-to-two-week fun test that could kill it cheaply.

## Hard constraints

1. **PSX / PS2 look.** Low internal resolution (the owner likes 480p), per-vertex lighting, gritty textures, a camcorder-tape
   post effect. Look references: the Doom II mod *Snuffed*, *Cop Bastard*, GTA San Andreas, 90s-2000s action films (Bad Boys 2),
   police bodycam footage.
2. **Runs on a non-gaming laptop.** Integrated graphics, about 8 GB of RAM, in a desktop browser or as a light desktop build.
3. **Duels are the core; solo gets the raid mode and bot duels** (2026-12-17; it was "fully playable solo").
4. **Our own engine, not Roblox.** Browser first (three.js r128); a desktop / Steam build possible later.
5. **Netcode kept as simple as possible.** The team has never written netcode. Private lobbies only: no matchmaking, no
   anti-cheat, no dedicated game servers to run unless the research shows they're unavoidable.
6. **Content-light.** Replay from other players and systems (the budget, the buy menu, randomised raid contents, escalation),
   not from hand-making new maps. The current game's failure is that it needs new maps to stay fresh. A handful of small
   arenas replayed like Counter-Strike's maps.
7. **Fast to build.** One owner directing AI coding sessions (Claude) on a weekly usage budget. Bespoke art and levels are the
   slowest thing to make; systems and data the fastest.
8. **Fun in the first 30 seconds,** and still pulling players back after 20 hours.

## What already exists

The current game is SLIDE CITY '04, a first-person crime shooter set in a fictional 2004 Southern California port city, in the
browser on three.js r128 (about 130 source modules).

| Area | What is built | How strong |
| --- | --- | --- |
| Look | 480p, per-vertex Lambert lighting, offline-baked vertex light for maps, blob and offset shadows, a WebGL2 CRT / camcorder-tape pass (bend, colour fringe, grille, grain), motion blur, frame trails | Strong |
| Gunplay | First-person arms rig fitted to 16 guns (pistols, SMGs, rifles incl. the Draco, the Glock 18C full-auto, three shotguns), recoil, ADS, reloads, a canted laser, hit zones, armour, penetration, impacts, bullet holes, hit reactions | Strongest system |
| On foot | Walk, sprint, crouch, head motion, door kicks, carrying objects, hold-to-interact prompts, footsteps | Good |
| Cars | Three cars with lit lamps, burnouts, drifts and parking, all scripted on paths; no player-driven physics | Good to look at, not drivable |
| Enemy AI | Cover squads that peek, six classes, a 1-5 star dial, a director, a search map, voiced callouts; a welder's mask that stops one headshot and swings off | Deep, tuned for long range |
| People | Pedestrians, bystanders and addicts who walk, idle and flee; a car-meet crowd | Good |
| Audio | Gun synthesis and recordings, 3D positional voices, street echo, a limiter chain, engines, footsteps, a combat-reactive music director | Strong |
| UI | A HUD and menu kit, a flip-phone pause menu, loading screens, a garage menu, a closet (outfit) system | Good |
| Tooling | Seeded deterministic runs, ~700 gameplay checks, skill-level bots, perf probes, screenshot tools | Strong, but slows change |
| Netcode | None. The code assumes one player held in shared globals | Missing: the first risk now |

**Asset packs owned:** Synty POLYGON Gang Warfare, City, Town (houses with interiors), Street Racer, Heist (safes, cash), Battle
Royale, Construction, Shops, Shopping Plaza, Generic, Particle FX, Coffee Shop, Quad Bike, SIMPLE Sky, SIDEKICK, INTERFACE HUD
sprites; CASTLE BRAVO low-poly gun packs; Mixamo animations.

**Skills shown:** first-person gun feel, PS2-style lighting and post, sound design, character AI, turning Synty packs into baked, lit maps.

## Why the current game isn't fun

The owner's verdict on the demo: it "really isn't that fun."

- **Wrong distance.** Enemies peek from cover 15-40 m away at night at 480p: a few pixels tall, so the gun feel is spent plinking at silhouettes.
- **Little to decide.** Ride or roll up in a car, shoot whoever peeks. Few choices under pressure about where to go, what to risk or when to leave.
- **Freshness depends on content.** A chain of Spots on hand-built maps; once known, a Spot plays the same.
- **Systems stacked on an unproven core.** A cash bag at risk, a phone menu between Spots, a black-market meet, stars, four enemy tiers and a garage, all before the core fight was proven fun.
- **Built for one player.** Multiplayer would mean rewriting much of it.

Lesson: prove the moment-to-moment fight fun first, put the gun feel where it shines (close range, high lethality, fast
decisions), and let players and systems create the variety.

## Directions already rejected

| Direction | The loop | Why it fell short |
| --- | --- | --- |
| Co-op drive-by chase | 2-4 friends in one car: one drives, the rest shoot from windows, surviving a GTA wanted level; AI fills seats solo | Too close to the current ride-and-shoot core; needs player car physics and a strong AI driver |
| One-map horde | Hold a trap house against waves, buy guns off walls (CoD Zombies) | Known format; waves of gunmen from every side frustrate more than thrill |
| Heist quota | Rob a house, carry loot to the car before the cops, meet a weekly target (Lethal Company) | Crowded genre leaning on comedy and voice chat more than shooting; needs generated interiors |
| Raids as the core | Claude's first LICKS pitch: solo-first raids on stash houses, co-op stacking on doors | Kept as the solo and co-op mode; the owner chose duels as the core (replay from people, the audience's "1v1 me", the gun feel at its closest) |
| Roblox | Build on Roblox for its audience and free netcode | The owner ruled it out: none of the engine, look or gun feel carries over |

## The game: LICKS

### Duels (the core)

Friends settle it in a small arena: a house, a yard, a block corner. 2v2 or 1v1, private lobby, first to 2 or 3 round wins.

1. **30 seconds:** a round. Close range, one to three hits to drop, heavy guns with movie-sized recoil and flyback. Wounds slow
   and shake you until the round ends.
2. **One match (5-10 min):** the buy phase before each round spends one budget across the whole match (save for round 3 or go
   loud on round 1); taunts, emotes and quick-chat between rounds; the round-winning kill replayed on tape.
3. **One night with friends:** rematches, switching arenas and budgets ("broke pistols only", "big budget Dracos"), the tape
   clips exported and passed round.
4. **Long term:** masks and outfits, a wider buy catalogue, the hideout and its tapes (see progression below).

**Why it fits:** replay comes from people, so a few arenas last; the gun feel is the whole game at its best range; the
audience already plays "1v1 me" in GTA and Roblox crime games; less AI work than raids (the opponents are people); the tape
gives every match a clip worth sharing; a browser link a friend opens in seconds is the way in.

**Risks:** netcode is new to the team and close-range PvP is unforgiving of lag; every match needs a second person (bots and
raids carry the time between); balance matters far more than in a solo game (switches, the Draco, armour, the face shield);
limb wounds must stay fair in PvP.

### Raids (solo and co-op)

The same arenas as stash houses. Fast, lethal first-person raids, 2-4 minutes, a night of three. What is inside changes every
raid: who is home and how many; awake, asleep or partying; who is armed; dogs; locked or barricaded doors; the lights; where
the stash and safe are; how fast the cops come; a twist (a rival crew hits the same house, the supplier is inside, a buyer
knocks mid-raid). Pull up, choose quiet or loud, find the stash, push for the safe or the upstairs while the sirens close in,
get back to the car to bank the take. Dying loses that raid's take. Solo with hired shooters, or 2-4 friends with the host
running the AI. Simpler room AI than the current game's (reaction times, hiding, ambush, flee, surrender).

### Bot duels

A solo player duels bots of a chosen skill; a player without a partner in 2v2 buys a hired shooter for the slot. Practice and
filler, not the main event.

### How a duel plays (starting design, 2026-12-17)

The detailed version (controls, the gun's states, damage tables, the round second by second, arenas, bots, the lobby, edge
cases and the owner's open calls) is `docs/LICKS_GAMEPLAY.md`.

From Claude's research report `reports/LICKS duel design.md` (on this branch; its figures came from search summaries, so they
are leads to verify) and the owner's decisions since. Every number is an estimate to tune in the fun test.

**The skill: handling a heavy gun.** Not movement (no slide, bunny hop or jump-shooting: walk, crouch, sprint only with the gun
lowered) and not slow tactics (no lean, no drones, no gadget meta). The skill is in the hands and the timing:

1. **The raise and holding an angle.** The gun rides low and steady; raising it takes its own time (a Glock fast, a Draco
   slow); held up, it sways more as the arms tire. Every corner is a draw: raise too early and you shake, too late and he's up.
2. **Recoil you ride.** A fixed, learnable pattern per gun under a big comic look: a switch Glock dumps in ~1.5 s and climbs;
   tap or dump is a choice every fight.
3. **Reload rhythm and counting shots.** An active reload (Gears of War): hit the timing for a fast reload, miss it and you
   fumble the magazine, seen and heard. An empty gun's dry click is audible: count his six and push. The revolver's speedloader
   reload already exists.
4. **Reading his buy.** Buys are hidden, but they sound: a Draco's bolt, a revolver's cylinder, a switch's rattle.

**Gentle free aim** (for any FPS player). The camera follows the mouse one to one, as in any shooter (no dead zone). Only the
gun drifts: it trails the view on a fast turn, recoil and fatigue push it off centre (3-5 degrees at most), and it springs back
in about a fifth of a second, heavy guns slower. A small dot shows where the gun really points (it moves with the gun, it is not
the screen's centre); the sights centre the gun and steady it. Drift, lag and the dot are lobby rules, the same for everyone;
a hardcore option hiding the dot comes later. The gun model is the aim, so it shows its real kick; the comic exaggeration goes
in the camera roll, flash, shake and flyback. The current game's gun already lags the look and springs back on foot (look
only today); here that lag becomes where the shots go.

**No attachments** (for now). Iron sights only: no laser, no red dot, no scopes. The switch is a pistol you buy, not an attachment.

**Starting numbers (estimates)**, in "bucks" with B the lobby's budget preset:

| Area | Starting value |
| --- | --- |
| Format | Best of 3 by default, best of 5 an option. Rounds of CAPTURE THE BAG with sides swapped (attackers break in, defenders hold the stash), THE SCRAMBLE (symmetric) as the decider at 1-1 or 2-2 |
| Round | 15 s buy (defenders set up inside, may lock one door), 60 s break-in, the lights cut for the last 15 s; the stash still inside at the end, the defenders win; the round-win tape at most 5 s, skippable by the loser |
| Health | 100 HP; arms and legs 0.75x; head 2.5-4x by gun |
| Budget | One wallet for the whole match. Presets BROKE 300, STREET 900, LOADED 2,000, or host-set |
| Income | Mostly a stipend that rises each round (round 2 +40% B, round 3 on +60% B); the round loser +25% B, the winner nothing; a pistol kill +10% B, other kills +5% B; cash carries over, capped at 2.5x B; survivors keep their gear |
| Guns (decided) | Four pop-culture hood guns: the Hi-Point C9 (free), the Glock, the switch as an add-on to the Glock (17 + 17 rounds, full-auto), the Draco and the revolver. No shotguns, SMGs or rifles for now |
| Prices (share of B at STREET) | C9 free; Glock 15%; switch +17%; revolver 28%; Draco 65%; vest 35-40% (halves body damage until it has absorbed about 50); face shield 25-30% (stops one head hit); flashbang 10-15%; night vision 30-35%; breaching charge 20-30%; hired shooter 50-100% by skill (2v2's empty slot only); one map-changing item per team a round |
| Range bands | The switch dumps 0-6 m; the C9 and Glock tap 0-18 m; the Draco sprays 4-15 m and taps further; the revolver taps at any range; every gun's first shot near perfect. Movement penalties and falloff hold the bands, not raw damage |
| Wounds (a lobby toggle, off by default) | Leg: -20% walk, no sprint, a limp; off arm: one-handed hold, a slower raise; trigger arm: +50% sway; never stops you firing; all reset at round end |
| Downed (2v2 only) | Non-head lethal damage downs; 12 s to bleed out; a slow crawl; a 3.5 s revive to 20-25 HP; one down a round; one shot finishes |
| Feel | The aim's recoil fixed at every setting; the lobby's ACTION MOVIE slider scales only the look (each player may turn their own shake down); being hit never moves the victim's aim; no freeze or slow-mo in live play; ragdolls local on each screen from one synced death event, pulled toward a few punchline props |
| Netcode | One player's browser hosts over WebRTC; each client owns its own movement and decides its own hits (the host checks loosely); others drawn ~2 snapshots behind from 30 Hz updates; same-tick trades both count; signalling self-hosted (PeerJS or a small Worker), Cloudflare TURN as the relay; ~$0-5 a month |
| Arenas (decided: buildings, fought indoors) | About 15 x 20 to 25 x 35 m of rooms; fights at 2-8 m, longest sightline 12-18 m (a hallway, a shop floor, a stairwell); every room two or more ways in; three routes; two floors or a mezzanine with two or more stairs; doors kickable, lamps shootable; the outside only seen through windows. First map a two-storey house; the current game's repair-shop hub is built and could host the fun test |
| Social | Quick-chat lines written as jokes in the burglars' voice, taunts between rounds only, per-player mutes (voice, chat, emotes apart); proximity voice later; a one-press REMATCH / RUN IT BACK BIGGER / SWITCH ARENA screen with the night's series score |

**The risks the research moved.** Netcode for friends-only duels is less of a risk than feared. The bigger ones: splitting the
one-player code into `players[]` before anything is networked, and the skill gap in a one-to-three-hit game (best of 3, paying
the round's loser, handicaps the lobby agrees to, and the comedy landing on the loser's death are the defences).

### THE DEAL (a later mode, after the duel's fun test passes)

Two crews meet to trade a bag of cash for a stash, and anyone can double-cross. The cash is the score and the budget at once:
the richest crew after the match wins, so every dollar spent on guns comes off the total.

- **A round:** crews take turns as buyer and seller. The buyer decides how much of the wallet goes in the bag; what goes on guns
  isn't in the bag, and arming heavy is heard (a Draco's bolt). Both crews walk in, talk on proximity voice and swap at the table.
- **An honest deal pays both:** the seller keeps the cash, the buyer's stash resells for more (about 1.5x, an estimate).
- **A double-cross takes everything,** if you survive the fight and carry both bags out to your car. The first shot starts the
  sirens and a countdown; bags still on the floor when it ends go to the police.
- **A bag means a one-handed gun** (the arm wounds' one-handed hold): the thief is slow and shaky and must get out.
- **Fakes in the buy menu:** a cash bag of newspaper, a stash of flour. Checking the other bag takes a few seconds with your
  hands full. A scam that wins the round is revealed on the tape.
- **The dials:** the stash's markup and the siren timer. If honesty pays too little, every round is a plain duel.
- **Reuses** the duels' arenas, guns and economy, carrying, and the one-handed hold; **new:** the bags, the fakes, the timer.

## A comparable: Standard Procedures (Hipton, Steam, 2026-12-14)

A 4v4 physics shooter, reportedly from a solo developer, $9.99 (about $9 at launch). A post-Soviet gang against special
forces; a fully simulated body (you trip, fall down stairs, limp, lose an arm; each hand controlled apart); six modes,
including a hostage mode that opens with the teams negotiating a ransom (read the hostage's papers to set the price) and a VIP
mode; proximity voice and text. 94% positive of about 1,800 Steam reviews, top 20 of Steam's sellers the day after launch,
reportedly about 4,000 players at once. No bots (only dummies), so it needs full lobbies; the complaints are crashes, servers
and the hand controls' learning curve. Its YouTube coverage and what drove sales are unconfirmed (one fan wiki credits viral
negotiation clips). Sources: the Steam page, Wisevoter, Notebookcheck, SteamHype, Trendoday, GameSensor, the fan wikis
(standard-procedures.wiki), as search summaries.

**Lessons for LICKS:**

1. **Comedy while alive, not only at death.** Its clips come from the living body failing. LICKS's comedy sat mostly in the
   death flyback; put more in life: the fumbled magazine, a visible limp, dragging a downed teammate, a door kick gone wrong.
2. **Talk before shooting makes the clips.** The ransom talk and proximity voice give a video its story. That is THE DEAL.
3. **Don't copy its controls.** Its clumsy body is the joke and a hurdle; LICKS keeps gentle free aim and finds comedy elsewhere.
4. **Bots are the hedge it lacks.** LICKS's bots and raids keep a player busy when the lobby is empty.
5. **Streamers come in fours.** Allow up to 4v4 lobbies later, once 2v2 is solid (each player adds netcode work).
6. **Steam reaches YouTubers.** A $10 multiplayer-only Steam game launched on video coverage; YouTubers cover Steam games far
   more than browser ones. Browser first stays the plan, but the Steam build may need to come sooner, perhaps as the launch.

## The owner's direction

- **Robberies, not gangs.** A lick is a robbery: crews of crooks hitting stash houses and each other, played for laughs. Keeps the 2004 SoCal look. Widens the audience and eases platform questions.
  **Goofy-burglar themed:** three-hole ski masks, loot sacks and crowbars, a crew in mismatched masks; closer to Home Alone's
  Wet Bandits and Payday's masked crews than to a gang. Masks are the main thing a player customises and the natural cosmetic
  to sell. The knit ski mask already exists: the Jackals' beanie that pulls down into a mask (`src/jackalLooks.js` and the
  jackal looks bake).
- **Goofy in tone, real in feel.** Comedy from people and situations (a man asleep in the bathtub, a grandmother with a shotgun, a party that hasn't noticed, the hired shooters' blunders, the driver's one-liners, deaths that stumble into furniture, captions on the tape, the trash talk between rounds). The guns stay heavy (slow to raise, loud, a hard kick), but what happens is movie-sized: comical recoil that bucks the gun and jolts the camera, extreme flyback that throws a man over the couch or through a window, further for heavier guns. Rule: big for the eyes, fair for the aim (the aim's own kick predictable and learnable; bodies are cheap ragdolls that hit walls and furniture). One "action movie" setting scales recoil look and flyback from grounded to cartoon (in duels, the lobby's setting). References: GTA's satire, *Bad Boys 2*, *Pain & Gain*, Lethal Company.
- **Budget matches.** Every match starts with a budget, random or set by the host. Low budget is pistols and nerve; high budget buys the Draco, the switch, body armour, hired crewmates and outlandish gear: night vision (arenas whose lights can be shot out), a welder's face shield that stops one headshot then flies off, flashbangs, a breaching charge. Everyone keeps a free pistol. One buy menu serves duels and raids. One wallet for the whole match (decided 2026-12-17). No gun attachments (no laser, red dot or scope) for now.
- **Hired shooters.** A price, a cut of the take, skills (aim, reaction, nerve) and a quirk (the cheap one sprays at everything, one panics and runs, one pockets part of the stash, the expensive pro). In duels they fill an empty 2v2 slot; in raids a solo player brings one to three and a co-op crew fills gaps, and a dead shooter is gone for good (XCOM stakes).
- **The duel's social layer.** A loud, goofy "1v1 me": proximity voice and quick-chat trash talk, taunts and emotes between rounds, the round-winning kill replayed on tape. The guns players most want: Dracos and Glocks with switches to dump (both already in the arsenal). Private lobbies remove anti-cheat and the need for a big player base. "Local lobbies" means private online sessions; no split screen (decided).
- **Limb wounds.** Head, body, arms or legs, players and enemies alike. Leg or body: slower walk, a limp, a blood trail. Arm: more sway; off arm drops the support hand (one-handed hold), trigger arm worst sway and slower aiming. Wounded enemies limp, clutch an arm or crawl. Wounds last only until the round ends (a duel round or a raid). A downed player can be dragged up by a teammate or a hired shooter. ~2-3 weeks, mostly one-handed long-gun poses.
- **Progression never adds power in a fight.** It widens options, stakes and style: Rep (lifetime banked take, never spent)
  unlocks raid houses; the buy catalogue grows wider, not stronger (everything open in duels, so a new friend isn't behind); a
  persistent hired crew for raids (they improve, quirks grow, dead is dead); masks earned from feats plus paid masks; a hideout
  that shows your take, trophies and tapes; daily seeded licks with a leaderboard. None of it in the fun test.
- **Audience.** The GTA crowd and players of Roblox's crime games, who love Dracos, switches, ski masks, outfits and trash talk; the robbery theme keeps that appeal without centring gangs. By the owner's account the Roblox scene uses the name Drill City (the repo's old name). Cosmetics (masks above all, outfits, gun skins) are the natural thing to sell; the closet system exists.

## Research questions

**The duel**

1. **Netcode for close-range PvP in the browser.** Host-run 1v1 / 2v2 over WebRTC (one player's browser authoritative) vs a
   small relay or authoritative server; client prediction, interpolation, lag compensation and how much of it a twitchy
   close-range shooter needs; the host's advantage and how to hide it; signalling and TURN relay costs; Krunker, Venge and other
   browser shooters' setups. What should a team new to netcode build first, and what can wait?
2. **Round-based duel design.** Best of 3 vs best of 5; round length; short rounds with friends of different skill; what makes
   "one more match" happen; 1v1 vs 2v2 balance; the role of a few small arenas (Counter-Strike's aim maps, Rainbow Six's
   houses).
3. **The match economy.** Counter-Strike, Valorant and Siege's buy phases; tuning the decided one-wallet economy (a rising stipend, the
   round's loser paid more) for best-of-3 matches;
   pricing gimmick gear (the face shield, night vision, flashbangs, switches) so it's fun but never the only right buy;
   comeback mechanics.
4. **Goofy tone with heavy guns in PvP.** Exaggerated recoil and ragdoll flyback that read as funny not broken (Max Payne,
   Hotline Miami, TABS, GTA IV's Euphoria); how big recoil can look before aiming stops being fair; how flyback is synced (or
   kept cosmetic and local) in multiplayer.
5. **Limb wounds in PvP.** Counter-Strike's reset, Ready or Not, Tarkov, Left 4 Dead's and Payday's downed states; how limb
   hits change fairness and the feel of trading shots.
6. **Skill without movement or tactics.** Games whose skill lives in gun handling rather than movement tech or slow tactics
   (Gears of War's active reload, Hunt: Showdown's slow guns and sound, Western duel games, Insurgency's free aim and how
   gentler versions land with ordinary FPS players); how to make the raise, recoil, reload rhythm and counting shots readable
   and satisfying.
7. **Trash talk that stays social.** Proximity voice, quick chat, emotes, kill replays among friends; what keeps it fun rather
   than toxic; what browsers allow for voice.

**Around the duel**

8. **Holding players when friends are offline.** Bot duels and raids as the solo side; games whose PvP died without a solo or
   bot mode, and games that kept people with one; what bots of mixed skill need to be worth playing.
9. **Hired AI teammates of mixed quality** (XCOM, Jagged Alliance, Darkest Dungeon, Payday's bots, Ready or Not's AI squad);
   what makes a bad hire funny not frustrating; keeping a 2v2 fair when one slot is AI.
10. **Getting friends into a match.** A browser link vs a Steam invite: friction, discovery, retention; whether a desktop build
   (Electron, Tauri) or Steam later helps or hurts a game spread by links.

**Market and spread**

11. **What sold.** Small-team shooters 2019-2026 that broke out with low-fi or PSX art, PvP or friend-slop (Lethal Company,
    R.E.P.O., Content Warning, Buckshot Roulette, Krunker, Ready or Not, Bodycam, Hotline Miami's descendants, browser .io
    shooters): team size, dev time, players or sales, the one mechanic that made it spread.
12. **The audience.** Player counts and ages for GTA Online / RP and Roblox crime and hood games (Da Hood and similar); what
    they spend on; whether a browser or Steam game can pull them off Roblox.
13. **Shareability.** Do built-in clip exports, camcorder presentation and streamer-friendly chaos drive spread?
14. **Platform and policy.** How platforms, payment providers and streamers treat a robbery game whose most wanted guns are
    real illegal mods ("switches"), and how GTA and Roblox crime games handle it.
15. **Cost honesty.** What carries over, what is new, weeks to a fun test and to a vertical slice for a solo director with AI
    agents; the netcode's share of it.

## Scoring and what to hand back

| Criterion | Weight | What a 5 looks like |
| --- | --- | --- |
| Fun of the core duel | 25% | Two friends rematch unprompted within the first 10 minutes |
| Replay without new content | 20% | Match 50 on the same arena still feels different from match 5 |
| Netcode risk and build speed | 20% | A playable 1v1 between two browsers in 2 weeks, mostly from existing systems, and lag never decides a close-range kill |
| Easy to start, alive alone | 15% | A friend is in a match within 30 seconds of a link; a player alone still has raids and bots worth an evening |
| Stands out and spreads | 10% | A clip of it makes someone want to play |
| Runs on a weak laptop | 10% | 60 fps on integrated graphics at 480p |

Hand back: the duel's design (round, match, economy, arsenal balance, wounds, social layer); the netcode plan and what to build
first; how raids, bots and progression fit around it; any alternative take on a duel core, scored; comparable games (what they
prove, where this differs); the biggest risk and the cheapest test to kill it; weeks to a fun test and to a vertical slice; the
scores. Finish with one recommendation, a one-to-two-week fun test plan (what to build, what to leave out, the pass or fail
signal), the decisions the owner must make first, and a sources list.

Claude's proposed fun test, to beat or refine (from the research report):

- **Week 1, the fight alone.** Split the player out of the globals into `players[]`; one arena, one bot opponent that plays the
  economy at one tier; the buy menu, one wallet, best of 3 with the 45 s cap; the four guns (the C9, the Glock and its switch, the
  Draco, the revolver), the vest and the face shield; the local flyback and the look slider; gentle free aim, the raise with arm fatigue and the
  active reload, each behind a switch and played on and off. Leave out wound animations (numbers only, as a toggle), downed
  states, raids, voice, clip export, cosmetics and progression. Signal: the owner and a tester play ten best-of-3s and want an
  eleventh; log how often the round 1 loser takes round 2 (over ~65% to the round 1 winner: raise the loser's stipend).
- **Week 2, two browsers.** The netcode above over a lobby link, ping and connection type on screen, REMATCH in one press,
  quick-chat between rounds, the round-win tape from the host's snapshot buffer (no export yet). Test at 50, 100 and 150 ms of
  simulated lag and once forced through the relay (a phone hotspot). Pass: two friends start a rematch unprompted in the first
  10 minutes, play five matches, and at 100 ms neither can point to a kill lag decided (log every disputed kill). Fail: if lag
  decides kills, move the host code to a small server before giving up on the browser; if nobody rematches with good netcode,
  the fight or the economy is wrong.

## Decided (2026-12-17)

- **Robberies, not gangs; goofy-burglar themed;** masks the main customisation and cosmetic.
- **Not Roblox.** Our own engine: browser first, a desktop / Steam build possible later.
- **Duels are the core (LOCKED).** Raids are the solo and co-op mode on the same arenas; solo gets raids and bot duels.
- **Out-of-match progression never adds power in a fight.**
- **No split screen; online sessions.** Friends join a private online session (by link) that stays together across matches:
  rematches, arena and budget changes, the next mode, without anyone leaving. "Local lobbies" means this.
- **One wallet for the whole match** (the duel budget): spend or save across rounds, mostly a rising stipend, the round's
  loser paid more.
- **The skill is handling a heavy gun,** not movement and not slow tactics: the raise, recoil you ride, reload rhythm and
  counting shots, reading the buy. No slide, jump-shooting or lean.
- **Gentle free aim:** the camera follows the mouse as in any shooter; only the gun drifts a few degrees and springs back; a
  dot shows where it points; the sights centre it. Lobby rules, the same for everyone.
- **Four guns for now: the Hi-Point C9 (free), the Glock with the switch as a buy-menu add-on (low ammo: 17 + 17), the
  Draco and the revolver.** Pop-culture hood guns; no shotguns, SMGs or rifles. The real names on screen for now (they
  are trademarks: a lawyer before any public launch).
- **Gameplay calls (section 15 of LICKS_GAMEPLAY.md):** arm fatigue only with the sights up; a fumbled reload costs time,
  not rounds; wounds a lobby toggle, off by default; a hold-E climb at marked low fences; sudden death by cutting the lights;
  the lobby a room you walk in; bot tiers LOOKOUT / CREW / OG for now.
- **The first map is House 1,** the Town demo's finished two-storey house (POLYGON Town's `House_01`, every room furnished).
- **CAPTURE THE BAG is the main round (decided; the owner's name)** (attackers break in from outside, defenders hold the stash
  inside, sides swap every round) and **THE SCRAMBLE as the decider** (both outside, the stash in the middle). Details in
  `LICKS_GAMEPLAY.md` section 5.
- **Arenas are buildings, fought indoors** (a house first; a repair shop, a corner store, a warehouse, a coffee shop later).
- **No gun attachments for now** (the switch is the one add-on): iron sights only; the laser is tabled.
- **THE DEAL is a later mode:** two crews trade cash for a stash, anyone can double-cross; the cash is the score and the
  budget. Built only after the duel's fun test passes.
- **No real-time ray tracing.** Baked light (per light, so shot-out lamps darken their room for real) and ray-traced sound
  (occlusion, room echo) instead.
- **House 1's lot is the whole playable world for now** (2026-12-17): the house, its yards and the sidewalk round it (the
  owner's outline on the Town demo's block); the streets past it are backdrop, walled off. Every mechanic is built and tested
  there first, so no dev cycle waits on new map work.
- **Gameplay before looks; the goal is clips** (2026-12-17): the owner wants LICKS doing numbers on TikTok. Build the playable
  duel first and the visual treatments later; the moments that make clips (the switch dump, door kicks, the bag run, funny
  deaths, voices) are gameplay and come early. Build order proposed in `LICKS_BUILD_ORDER.md`.
- **CAPTURE THE BAG's defenders start by the bag** (2026-12-17, decided in the House 1 session): about 2 m of walk from it,
  at whichever of the round's three seeded spots it is, not at one fixed spot (`LICKS_GAMEPLAY.md` section 5.1). House 1's
  back-yard fence corner is open to the side path, no gate.
- **Bots before netcode** (2026-12-17): the first playable is the owner against AI burglars in House 1; those bots become the
  hired shooters and the bot duels, so the server work waits and nobody else has to be online to test. A player is state plus
  commands (keyboard, bot brain, later the network), so netcode drops in later. Snapshots 20-30 a second are fine. Build
  order in `LICKS_BUILD_ORDER.md`.
- **The buy phase is in the van** (2026-12-17, the owner): each crew buys inside its own van, a space apart from the arena,
  then loads into its starting position. Proposed details: the gear on racks within arm's reach (look at it for a card with
  its price and a one-line description, hold E or click to grab, a one-press RECOMMENDED and a plain list on Tab); each crew
  its own van in its colour, so buys stay hidden; the van a small set off the lot in the same scene (a cut, no load); a short
  (no set-up after it: House 1 has no doors);
  the van also where the crew sits between rounds (emotes, the tape).
- **No inside doors in House 1; the outside doors stay** (2026-12-17, the owner, corrected the same day): every inside
  frame is empty; the front door, the back door off the deck, the garage's side door and its roll-up stay. No locks, no
  breaching charge, no defenders' set-up after the van (they load straight in by the bag). The outside doors' rules (the owner,
  12-17): they start shut every round; hold E about 0.5 s to open one slowly (a creak heard only within a few metres) or
  kick it open (instant, a bang heard across the house); defenders can't close them, so an open door stays open; the
  roll-up is slow and loud to raise.
- **No one-shot headshots** (2026-12-17, the owner): every gun takes at least two hits to kill, head included; a headshot
  is a bigger hit, not an instant kill. Proposed numbers (head about 2x body, every gun under 100): C9 and Glock 34 / 68,
  revolver 55 / 95, Draco 40 / 80, so a headshot plus any body hit kills and two to the head always do. The face shield
  stays, softened (the owner): it takes the first head hit's bonus (that hit does body damage), then flies off. This replaces
  `LICKS_GAMEPLAY.md` section 4.2's "headshots kill in one from every gun".
- **Wild handling, true aim** (2026-12-17, the owner: "guns handle a bit crazy in FPV (aim true) so it looks wild and
  aggressive and goofy in clips"): the gun model gets a look-only layer of buck, flip, cant and the hands fighting it, far past
  its real kick; the aim dot and the bullets follow the true aim alone; the gun settles between paced shots so a settled gun
  matches the dot; damped down the sights; the same buck in third person; a personality per gun. Details in `LICKS_GAMEPLAY.md` sections 3.2-3.3 (claude/licks-direction, a1024f7c).
- **No ACTION MOVIE slider** (2026-12-17, the owner): one tuned gunplay mix for everyone (the gun's buck, the camera kick,
  the hit kick, the flyback), not a lobby setting. Anything earlier scaled "by the slider" is fixed at the tuned mix.
- **No destruction** (2026-12-17, the owner): nothing breaks apart; bullet holes and impacts stay as marks. Cover is a set
  of materials with fixed penetration (proposed in `LICKS_COVER.md`).
- **The bread and butter** (2026-12-17, the owner): the weapon system, the buy, funny clips, and two people hopping on a
  browser in seconds ("you got switches, you got Dracos"). The visual recoil starts from SLIDE CITY '04's (the AK's feel),
  combined with free aim.
- **A clean LICKS repo** (2026-12-17, the owner): LICKS moves to a private repo of its own, taking only what it reuses;
  Slide City stays in this repo as an archive to pull pieces from. Light guidance, not hard rules: a one-page CLAUDE.md, a
  lessons file, decisions that can change. How sessions, context, research and checks work: `LICKS_WORKFLOW.md` (proposed).
- **The PS2 look stays, later** (2026-12-17, the owner): the PS2/PSX style (low-res, CRT) is still the look, but shadows,
  lighting and visual effects wait until the gameplay works.

## Open decisions (owner)

- Side-locked guns in CAPTURE THE BAG (the owner's idea, 2026-12-17): attackers get the high-DPS guns. Claude's take: the C9
  and Glock for both sides, the switch and Draco attackers only, the revolver defenders only, everything open in THE
  SCRAMBLE; a side-locked gun refunds its price at the side swap. Cheap to try first as fixed loadouts per side.

- Browser or Steam: the owner leans to browser-playable but hasn't decided. Claude's take: build for the browser and keep it
  Steam-ready (no browser-only accounts or payments); decide after the fun test. Standard Procedures argues for Steam's reach
  with YouTubers, perhaps as the launch.
