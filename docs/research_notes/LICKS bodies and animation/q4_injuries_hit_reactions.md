# Injuries, limb damage and hit reactions in shooters (for LICKS)

Context: LICKS (docs/LICKS_BRIEF.md, LICKS_GAMEPLAY.md) is a goofy 1v1 / 2v2 burglar duel shooter: 100 HP, limbs 0.75x,
head 2.5-4x, one to three hits to drop. Wounds (section 4.4) are a lobby toggle, OFF by default: leg = walk -20%, no sprint, a
visible limp; off arm = one-handed hold (raise 1.5x slower, sway 1.5x); trigger arm = sway +50%; body = nothing. "Never: a dropped
gun, a lost trigger, or a bleed that kills a winner after the fight." Section 7.3: being hit never moves your aim (edge flash and
a short camera roll only); no slow-mo in live play; no random chance in a shot. Deaths: local ragdolls from one synced death
event, flyback pulled toward "punchline props". 2v2 only has a downed state (crawl 0.6 m/s, 12 s bleed-out, revive).

Research method note: two fetch hosts (gamedeveloper.com, dotesports.com) were outside this session's allowed network, so several
findings rest on search-result summaries of those pages rather than full reads; they are marked where it matters.

## Which injury mechanics drew praise vs complaints?

### Takeaway
The pattern across games: injury effects that are **predictable and visible** (SWAT 4's limp and wider crosshair, Hunt's
lose-a-chunk health bar, Valorant's tunable tag) are tolerated or praised; effects that **take control of the victim's aim or
add randomness** (aim flinch/punch, random sway under suppression, random weapon drops, long-lasting debuffs that decide the next
fight) draw the loudest complaints, and Respawn removed aim flinch from Apex entirely in 2024 to cheers. Tarkov-style limb HP
creates a "leg meta" degenerate strategy. LICKS's current rules (no aim movement on hit, no drops, wounds only to round's end,
off by default) already line up with what players liked.

### Cited Findings
**Aim flinch / aim punch (the victim's aim moved by being hit)**
- Apex Legends Season 22 "Shockwave" (Aug 6 2024) removed aim flinch from all weapons and most abilities (ring damage and some
  Legend abilities kept it). The patch notes: "Let's be honest, no one really had love for aim flinch." — [EA patch notes](https://www.ea.com/games/apex-legends/news/shockwave-patch-notes); reaction: players "ecstatic" over the change — [Dexerto](https://dexerto.com/apex-legends/apex-legends-players-ecstatic-over-season-22s-uncanny-aim-flinch-change-2847702); some community worry it would mean "a lot of one clips" (faster kills for whoever shoots first) — [Sportskeeda](https://www.sportskeeda.com/esports/next-season-gonna-see-lot-one-clips-apex-legends-community-reflects-removal-aim-flinch-season-22)
- Counter-Strike: aim punch is a camera kick when hit, scaled by damage and greatly reduced by kevlar (a 2014 reverse-engineering
  post put it at ~0.1 deg/damage unarmoured vs ~0.005 armoured — community analysis, not Valve doc) — [r/GlobalOffensive mirror](https://reddit.birdcat.cafe/r/GlobalOffensive/comments/2hrlri/aim_punch_does_occur_with_kevlar_and_is_5_of). In CS2 Valve's notes say armoured players see less aim punch, the camera motion from being shot now shows fully regardless of latency, while its effect on bullet trajectories is applied on the server — summarized in [skin.club](https://community.skin.club/en/news/cs2-armored-aim-punch-ag2-debate) and [talkesport](https://www.talkesport.com/news/cs2/cs2-april-22-update/) (sources disagree on the patch date). Aim punch is a recurring debate: in CS, it is part of why armour is bought (an economic counterplay).
- Valve also "slightly delayed tagging effects to reduce instances of players experiencing teleportation when taking damage" — a netcode cost of hit-slow in P2P/online — [talkesport/CS2 update coverage](https://www.talkesport.com/news/cs2/cs2-april-22-update/)
- Rainbow Six Siege: Ubisoft said "flinching and the intensity of those animations has been an ongoing topic of conversation" and moved to a reduced flinch level — [Ubisoft Y6S1 designer's notes](https://www.ubisoft.com/en-gb/game/rainbow-six/siege/news-updates/dgqT0JSmCGnA7wjReE3LC/y6s1-preseason-designers-notes). Ubisoft also noted Finka's recoil-cancelling buff "was perceived negatively, as it interferes with muscle memory" — same source. (I found no source on DBNO's own aim rules.)

**Tagging / slow on hit**
- Valorant "tagging" slows a player when shot; third-party guide reports Riot's standard tag at 70% move reduction, 25% through walls (secondhand figures) — [turbosmurfs guide](https://turbosmurfs.gg/article/how-to-improve-aim-in-valorant). Patch 1.07 retuned shotgun tagging past 10 m to "30% slow for .5s on a smooth curve going back to normal speed" — [Riot patch 1.07](https://riot.com/3jEbTJ1); [Dot Esports: Valorant has a stagger effect](https://dotesports.com/valorant/news/valorant-has-a-stagger-effect-that-briefly-slows-you-down-when-shot) (could not fetch in full). Lesson: hit-slow is tuned per weapon and per range, and eased back on a curve rather than snapped.

**Tarkov limb HP**
- Limbs have separate HP; at 0 a limb is "blacked out", normal meds can't restore it, only surgical kits (CMS/Surv12) or extracting; a blacked limb never returns to full capacity — [AFK Gaming](https://afkgaming.com/esports/guide/how-to-deal-with-blacked-out-limbs-in-escape-from-tarkov), [Alphr](https://www.alphr.com/heal-blacked-out-limbs-escape-from-tarkov/)
- Fracture: reload and aiming take 50% longer; untreated pain/fracture/blacked limbs for ~45 s cause Tremor (shaky aim) — [Gamepressure health guide](https://www.gamepressure.com/escape-from-tarkov/health-and-injuries/z1cf2f), [Dot Esports tremor](https://dotesports.com/general/news/escape-from-tarkov-how-to-get-the-tremor-effect)
- "Leg meta": aiming at legs because they are easy to hit and unarmoured; damage to a destroyed limb is spread to other body parts, so legs become a back door around head/chest armour; "much stronger in earlier versions, but still valid" — [Tarkov wiki: Leg meta](https://escapefromtarkov.fandom.com/wiki/Leg_meta)
- (Gap: I did not retrieve direct Reddit complaint threads; the leg-meta wiki page is the documented community consensus.)

**Ready or Not**
- I found no official VOID Interactive limb-injury system documentation. Players request SWAT 4-style limb effects (shoulder/arm hit = chance to drop weapon, flinch, pushback) — [Steam discussion](https://steamcommunity.com/app/1144200/discussions/0/4036980542630939481), [devtrackers thread recalling SWAT 4](https://devtrackers.gg/ready-or-not/p/52585111-devs-limbs-question). A guide notes an injured player is "pretty much limited for the rest of the map" (persistent penalty) — cited in the same search; low confidence.

**SWAT 4**
- Lightly wounded players get penalties by location: leg = limp, arm = loss of accuracy — [Gamicus wiki](https://gamicus.fandom.com/wiki/SWAT_4). A reviewer: slow movement and widening crosshairs "become even more apparent when you've got an injured leg, head or arm" — [Backloggd](https://www.backloggd.com/games/swat-4). This is the direct ancestor of LICKS's 4.4 table and is fondly remembered (players ask RoN to copy it, above).

**Insurgency Sandstorm (suppression, lethality)**
- Developers: under fire "your weapon sway increases, and your vision is obscured" — [Xbox Wire](https://news.xbox.com/en-us/2021/09/13/creating-immersion-and-intensity-in-insurgency-sandstorm/)
- An 850-hour veteran's forum post asks to "fix the sway algorithm so it is a standard pattern that we can memorize" and to cut sway from stamina and suppression by 50% — the complaint is the randomness, not the existence — [Focus forums](https://forums.focus-entmt.com/topic/40311/everybody-read-this-article-that-linkypoo-wrote-100-one-of-the-best-at-describing-the-games-main-issues)
- Kills typically 2-3 shots with most guns — [Steam discussion](https://steamcommunity.com/app/581320/discussions/0/3272438771261328919)

**Hunt: Showdown (health chunks, bleed, burn)**
- Health is a bar split into chunks; burning scorches chunks (Light / Medium / Intense; intense lasts ~6 s and can destroy a small chunk outright); bleeding comes in tiers (light ~2 s, medium ~4 s), shown as blood drops on the bar; hold F to stop bleeding, press F to pat out fire — [SteamDB 1.4 patch notes](https://steamdb.info/patchnotes/5136746), [Hunt wiki Conditions](https://huntshowdown.fandom.com/wiki/Conditions), [Hunt wiki How to Play](https://huntshowdown.fandom.com/wiki/How_to_Play_Guide_for_Hunt:_Showdown)
- Update 1.6.2 paused health regen while poisoned/burning/bleeding — [Hunt wiki 1.6.2](https://huntshowdown.fandom.com/wiki/Update_1.6.2)
- TechRadar framed Hunt as "secretly the most forgiving online shooter" (its chunk/heal system gives second chances) — [TechRadar](https://www.techradar.com/news/hunt-showdown-is-secretly-the-most-forgiving-online-shooter-around)

**Receiver 2 (one hit, gun handling as skill)**
- Enemies (turrets/drones) kill in one hit; a fumbled reload or slow draw ends a run; PC Gamer found the tension good in principle but the exploration dull — [PC Gamer](https://www.pcgamer.com/receiver-2s-intricate-gun-simulation-is-fascinating-but-im-already-tired-of-shooting-turrets/). Bit-tech: "the guns are great", progression (rank loss on death) one of the worst — [bit-tech](https://bit-tech.net/reviews/gaming/pc/receiver-2-review/1/). Holstering with safety off can shoot yourself in the leg (a self-inflicted, skill-caused injury) — [Steam store/search summary](https://store.steampowered.com/app/234190). Reviewers split on whether one-hit death is fun or frustrating.

### Inferences
- The strongest cross-game signal: **don't move the victim's crosshair**. Apex removed it, Siege toned it down, CS keeps it but gates it behind armour (an economy decision LICKS could copy only if it wanted armour to matter more). LICKS 7.3 is on the popular side.
- Hit-slow (tagging) is accepted when short, eased and weapon-tuned; in a P2P browser game where each client owns its movement, a hit-slow on the victim causes the rubber-band Valve fought. If LICKS adds any on-hit slow, apply it locally on the victim's client from the hit event, short (~0.3-0.5 s) and eased.
- Persistent limb debuffs are hated when they decide the *next* fight (Tarkov blacked limbs, RoN "limited for the rest of the map"). LICKS's round-reset rule and "no bleed that kills a winner after the fight" remove that. Hunt's model (chunks, a visible bleed you stop with a key) is the forgiving version if bleed is ever wanted.
- Leg meta risk: with limbs at 0.75x and leg hits also slowing, legs are never better than body, so no leg meta (Tarkov's arises because legs bypass armour). Keep it so: if the vest halves body damage, legs at 0.75x unarmoured could become the better target vs a vested player — worth a balance check (0.75 > 0.5).
- Random weapon drop on arm hit is requested by RoN fans and done by Arma mods, but conflicts with LICKS's "no random chance in a shot"; a deterministic version (e.g. only on a kill-trade, or only cosmetic) would be the only acceptable form.

### Gaps
- No primary Reddit threads retrieved for Tarkov complaints; no official Ready or Not limb-system doc found; no source on Siege DBNO aim specifics; Valorant tag numbers are secondhand.
- No sources on Sub Rosa, Bopl Battle, Getting Over It, Hotline Miami injury design (not searched within budget); TABG not specifically covered.

## How are hit reactions done procedurally and cheaply (additive bone kick on the hit bone)?

### Takeaway
The cheap, current standard is a **spring-driven additive offset layered on top of whatever animation plays**: on hit, push a
rotation (and small position) impulse into the hit bone and a falloff up its parent chain (spine, pelvis), let a damped spring
return it to zero. No hit clips needed; it reads hit location and direction. Commercial plugins for UE and Unity do exactly this.
It is a natural fit for three.js r128 (post-mixer bone rotations each frame) and costs a few quaternion ops per bone.

### Cited Findings
- UE plugin "Easy Procedural Hit Reactions" layers spring-based rotation and position offsets over existing animation through one
  Control Rig node, taking hit location, direction, bone and strength from gameplay; no hit-reaction clips needed — [Unreal forum](https://forums.unrealengine.com/t/kettunen-easy-procedural-hit-reactions/2741781), [Fab listing](https://www.fab.com/listings/c2a7164f-6350-4b56-bd02-a93f75e2e4eb)
- Unity "Procedural Hit Reactions": every pose offset computed at runtime, on a dedicated Animator layer so offsets stay additive; it has reaction profiles and a controller module — [docs: core concepts](https://ironsami-studio.gitbook.io/proceduralhitreactions/getting-started/core-concepts), [modules](https://ironsami-studio.gitbook.io/proceduralhitreactions/modules), [recipes](https://ironsami-studio.gitbook.io/proceduralhitreactions/recipes-and-workflows)
- Physics alternative: simulate only the hit bone and its children and apply an impulse; enabling simulation on the whole
  character makes the mesh "spazz out" — [Unreal forum](https://forums.unrealengine.com/t/how-to-play-physical-hit-reactions-on-whole-mesh-including-the-pelvis-legs-arms/1941139); Epic's physics-driven animation docs — [UE docs](https://dev.epicgames.com/documentation/en-us/unreal-engine/physics-driven-animation-in-unreal-engine)
- Additive animations add shakes to a character's body while the enemy's own animation keeps playing — [Game Developer: role of animations in hit effects](https://gamedeveloper.com/programming/the-role-of-animations-in-hit-effects) (search summary; page could not be fetched)
- In-repo precedent (Drill City, per CLAUDE.md): opps already have a short side-hit stumble clip blended into a crouch, a "head hit
  as a mask comes off", hit boxes riding bones, a flinch capped by `TUNING.hits.flinchMax`, and a crossfade blend system that keeps
  weights summing to one — [CLAUDE.md "Startled, yells and roles"; "The crew's clips flow"](/home/user/drill-city/CLAUDE.md)

### Inferences
- Recipe for LICKS (three r128): after `mixer.update`, for each active hit impulse add `q = axisAngle(axis = cross(up?, hitDir) in
  bone space, angle = spring.x)` to the hit bone, with 0.5x / 0.25x to parent and grandparent; spring k ~150-250, damping ~0.5-0.7
  critical, so it overshoots once and settles in ~0.25 s. Heavier guns = larger impulse (ties to the ACTION MOVIE look slider, never
  to the aim). This doubles as the *opponent-visible* reaction since it is presentation-only and can run locally from the hit event.
- Combine: one or two short clips (a stagger step for big hits, a leg-buckle) + additive spring kick on every hit. That covers 90%
  of readability for maybe a few days' work, versus weeks for active ragdoll.
- Wound states as persistent additive poses: leg wound = additive limp layer on the walk (or IK lift + timing offset of one foot);
  arm wound = the one-handed-hold pose already planned; "holding wound" = a small additive upper-body layer pressing the off hand to
  the hit site (an IK target on the wound point) — only when the off hand is free, which in LICKS it is when the off arm is wounded.

### Gaps
- No GDC talk on procedural additive hit reactions surfaced in search; numbers above (spring constants) are my estimates, not sourced.

## Partial / active ragdoll: how does it work, cost, browser feasibility?

### Takeaway
Active ragdoll = a physics body of rigid capsules joined by motorized joints that try to match an animated target pose; strength
("pin/muscle weight") per bone decides how much physics wins. Euphoria went further (simulated muscles/nervous system with
self-preservation behaviours) and is not licensable. Full active ragdoll is expensive to make stable and expensive at runtime
(commercial tools suggest ~5-6 active characters on PC). In a browser it is feasible for a 1v1 with Rapier (WASM), but nothing
off-the-shelf does active ragdoll on skinned meshes in three.js; passive death ragdolls are well proven.

### Cited Findings
- Euphoria (NaturalMotion, Dynamic Motion Synthesis) simulates body, muscles and motor nervous system in real time; GTA IV used it so
  pedestrians generate animation as you interact; hurt characters protect heads, reach to break falls, grab injured limbs; dead
  characters revert to plain ragdoll — [Wikipedia: Euphoria](https://en.wikipedia.com/wiki/Euphoria_(software)), [GTA wiki](https://gta.wiki/w/Euphoria). NaturalMotion reportedly ended Euphoria licensing in 2017; using it meant contracting NaturalMotion to implement it — [Wikipedia](https://en.wikipedia.com/wiki/Euphoria_(software)), [GiantBomb](https://www.giantbomb.com/euphoria-engine/3015-704/games/)
- "Active ragdoll" (Wikipedia's definition): plays a pre-made animation but constrains the output to what a physical system would allow — [Wikipedia: Ragdoll physics](https://Www.wikipedia.org/wiki/Ragdoll_physics)
- Hybrid pattern: "Kinematics (Control Rig) drives the goals, Physics (Motors) drives the weight" — a dev's write-up of a GTA4/RDR2-style active ragdoll in UE5 after "weeks fighting" the physics — [Unreal forum](https://forums.unrealengine.com/t/how-i-spent-weeks-fighting-ue5-physics-to-create-a-gta-4-rdr2-style-active-ragdoll-and-the-exact-blueprint-to-do-it/2851065)
- Gang Beasts-style games use physical forces and joint motors to actively influence ragdolls (not limp bodies) — [Medium: Analysis of Active Ragdolls in Games](https://medium.com/@junk.u.spam/analysis-of-active-ragdolls-in-games-82c95f8ed7a5); common implementation: align each physics part's rotation to the matching joint of an invisible animated rig — [Roblox devforum](https://devforum.roblox.com/t/how-could-i-make-an-active-ragdoll-like-this/2916479). (Gang Beasts's actual internals: no primary source found.)
- PuppetMaster (Unity): partial unpinning, active-ragdoll hit reactions, falls and get-ups — [Asset Store reviews](https://assetstore.unity.com/packages/tools/physics/puppetmaster-48977/reviews); users set pin weight 0 on most muscles keeping pelvis/spine pinned with muscle spring ~200 to fall and recover; reports of jitter when mapping weight isn't 0 or 1 — [Unity forum thread](https://discussions.unity.com/t/puppetmaster-advanced-character-physics-tool-released/599766?page=110)
- A separate self-balancing active ragdoll tool says more than 5-6 active characters is better suited to PC targets (not PuppetMaster; rough reference) — [blog breakdown](https://d34kmbgkaszffl.cloudfront.net/blog/self-balancing-active-ragdoll-in-unity-breakdown-of-an-upcoming-tool)
- Browser: a three.js ragdoll with Rapier.js exists; the main difficulty is syncing the visual skinned mesh to the simulation with a per-frame bone-mapping loop — [DEV Community: Realistic ragdoll physics in three.js](https://dev.to/mattvb91/realistic-ragdoll-physics-in-threejs-1pko); Blender-armature version with scale/IK-FK issues — [three.js forum](https://discourse.threejs.org/t/blender-mesh-rapierjs-colliders-results-in-weird-mesh-issues/86683); a request for an *active* ragdoll in three.js got pointed only to cannon's passive example — [three.js forum](https://discourse.threejs.org/t/active-ragdoll-physics/67247); guide: cannon-es for prototypes, Rapier for production (determinism, CCD, many bodies) — [skills.sh three.js physics](https://skills.sh/openaec-foundation/three.js-claude-skill-package/threejs-impl-physics)
- Unity's own ragdoll-stability doc (joint limits, mass ratios, solver iterations) — [Unity manual](https://docs.unity3d.com/Manual/RagdollStability.html)

### Inferences
- Cost ladder for LICKS (2 players, maybe 2 bots / hired shooters):
  1. Clips only (a few hit reacts + death clips): days; readable, repetitive, no flyback comedy.
  2. Additive spring kick on hit bone + passive ragdoll on death (Rapier, ~11-15 capsules, local per screen from one synced death event, impulse scaled by gun): ~1-2 weeks; gives the flyback-into-couch clips the brief wants. This is what LICKS 7.2 already plans.
  3. Partial ragdoll on big hits (blend a few frames of physics toward the pose then back — "powered" pin weight ramp): +1-2 weeks, needs tuning, risk of jitter; good for door-kick stagger and stumbling into furniture.
  4. Full active ragdoll locomotion (Gang Beasts): a different game; breaks the "heavy guns, precise aim" skill core and is weeks-months of tuning. Not recommended.
- Rapier in a browser should handle 2-4 ragdolls easily; the work is the rig (capsule fit to Synty/Mixamo bones, joint limits) and the skinned-mesh sync, which r128 can do by writing bone world matrices.
- Since each client simulates its own copy of the ragdoll, the result will differ per screen; the brief already accepts that; the replay tape should be recorded from one machine.

### Gaps
- No measured frame-time numbers for Rapier ragdolls in a browser; no confirmed open-source *active* ragdoll for three.js skinned meshes.

## What injury set would fit a goofy 1v1 duel and make funny clips?

### Takeaway
Keep the mechanics small, deterministic and visible, and spend the comedy budget on presentation: spring hit-kicks scaled up by the
look slider, a visible limp and one-handed flailing hold, and big physics death flyback into props. Comedy physics games go viral
because unscripted physical failure is legible without words; LICKS should get that from bodies and deaths, not from taking aim
away from a player who paid for skill.

### Cited Findings
- PC Gamer: the combination of ragdoll physics and unreliable controls spawned a whole genre (Gang Beasts, Human Fall Flat) — [PC Gamer: Why I love ragdoll physics](https://www.pcgamer.com/why-i-love-ragdoll-physics)
- Gang Beasts devs: simple gameplay and recognizable characters "instantly transcend any language barrier"; early traction with the biggest YouTubers and Twitch streamers — [MCV/UK interview](https://mcvuk.com/?p=215072)
- Killscreen: ragdoll comedy as "simulation satire", funny because characters are disposable — [Killscreen](https://killscreen.com/why-are-ragdoll-physics-so-funny); Nintendo Life on Gang Beasts relying on players' incompetence for mirth — [Nintendo Life](https://www.nintendolife.com/guides/best-nintendo-switch-wacky-physics-games)
- Players dislike aim taken away (Apex flinch removal) and random sway (Sandstorm veteran's request for a memorizable pattern) — see sources in question 1.
- Valorant shows hit-slow can be smooth and short ("30% slow for .5s on a smooth curve") — [Riot patch 1.07](https://riot.com/3jEbTJ1)

### Inferences (proposal for LICKS)
- **Always on (presentation, opponent sees it):** additive spring kick on the hit bone (head snaps, shoulder spins, knee buckles), sized by gun, scaled by ACTION MOVIE; a blood puff and a hit-location yelp/grunt; never moves the victim's aim (keep 7.3).
- **Wounds toggle (as in 4.4), refined for readability and fairness:**
  - Leg: the limp as a visible additive pose + footstep rhythm change (opponent can hear a limp), -20% walk, no sprint. Comedy: a hop-limp when trying to sprint (the sprint key plays a one-legged hop at walk speed).
  - Off arm: one-handed hold, the gun visibly flopping on the recoil (big look, same learnable aim kick scaled 1.5x sway as planned). Comedy gold for the switch Glock one-handed.
  - Trigger arm: sway +50%, deterministic pattern (not random) per the Sandstorm lesson; the hand shaking visibly.
  - Body: no mechanic; a wince and clutch for 0.5 s (additive, presentation only).
- **Avoid:** aim punch on the victim, random weapon drops, tremor on a timer, persistent bleed, Tarkov blacked limbs, crippling penalties that last beyond the round.
- **Funny-clip moments that don't cost fairness:** the death flyback into punchline props (planned); a dead body's gun flying out of the hand on death only (a drop on death is free comedy, a drop in life is unfair); the door-kick stagger (planned); a headshot face-shield flying off; a final-blow "spin" when the last hit lands on a shoulder (driven by the spring kick + ragdoll handoff with the kick's velocity).
- **Optional 2v2 crawl:** downed crawl with a dragged leg + a goofy "reach for the gun" additive is the one place limited ragdoll/partial physics could earn its cost.
- **Balance check:** with the vest halving body damage, arms/legs at 0.75x would out-damage vested chest (0.5x) — a "leg meta" risk unless the vest also covers limbs or limbs drop below 0.5x vs vests.

### Gaps
- No player-sentiment data specific to comedy duel shooters with limb wounds (none found); TABG, Sub Rosa, Bopl, Hotline Miami not covered within the tool budget.
