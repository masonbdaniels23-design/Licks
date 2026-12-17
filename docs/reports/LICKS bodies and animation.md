# Keep the arms, spend on the bodies

**The short answer:** keep SLIDE CITY '04's separate first-person arms rig as the view (drawn in its own depth-cleared pass, the same framing for every player). Spend the body budget on what the *other* player sees:
- a tracksuit body on Mixamo clips, with an upper/lower split and a code-driven spine aim;
- simple capsule hitboxes built from networked state, the head capsule pinned to the networked eye;
- a spring "hit kick" on every hit;
- passive ragdoll deaths in Rapier, run locally on each screen from one synced death event.

This is what the arena shooters do (CS2, Valorant, Overwatch), and it fits a team where systems are cheap and hand animation is slow. A true body camera (Tarkov, Ready or Not, Arma) buys realism this duel doesn't need. Its costs land on the pillar it can least afford: guns that lower themselves at doors, motion sickness, and a long tail of animation-sync fixes. The clip research points the same way. Friend-game clips come from a readable physical event plus a live voice reacting to it. So the highest-value body work is a floppy, funny death, a mask that moves with the mic, and a one-key clip that records the voice. Your own legs matter far less.

**On the sources:** the six research notes behind this report could fetch few primary pages: most developer blogs and docs were blocked. Most claims rest on search-result summaries of the cited pages; treat exact figures as leads. Every day count is an estimate for this team, not a sourced figure.

## Your own view: a viewmodel beats a body camera for a heavy-gun duel

### What the reference games do

**Arena shooters draw a separate arms-and-gun model ("viewmodel").** It has its own field of view and usually its own layer, so it never clips into walls. Animators frame it at a fixed FOV while the world FOV changes freely ([Unreal forums](https://forums.unrealengine.com/t/render-your-first-person-arms-weapons-at-a-separate-fov-than-your-camera-fov/237944); [Unreal Answers on Source](https://answers.unrealengine.com/questions/156115/view.html)). Riot keeps Valorant's viewmodel fixed for everyone. It cites competitive integrity, and art that only has to hold up from one angle ([Ask VALORANT #8](https://playvalorant.com/en-us/news/game-updates/ask-valorant-8/)). Epic's own first-person rendering in UE 5.5 squashes first-person geometry toward the camera instead. Users report it fixes short guns but not rifles: shrink a rifle enough and the hands clip ([Epic docs](https://dev.epicgames.com/documentation/en-us/unreal-engine/first-person-rendering); [UE forum](https://forums.unrealengine.com/t/first-person-rendering-feature-clipping-issues/2500287)). That matters for the Draco.

**"True first person" games hang the camera on the same animated body others see.** Others see your real hands and gun placement, and weapon length becomes physical ([Game Developer, Piquet](https://gamedeveloper.com/programming/true-first-person-camera-in-unreal-engine-4); [UE forum](https://forums.unrealengine.com/t/what-are-the-downsides-to-true-first-person/29356)). The failures are documented:
- Arma lets a raised weapon see through walls ([BI feedback](https://feedback.bistudio.com/T129197)).
- Ready or Not lowers the gun near any collision. Players say it lifts at the wrong moment while peeking a door, and they die ([Steam](https://steamcommunity.com/app/1144200/discussions/0/4035852333642704552)). That door peek is exactly a LICKS corner fight.
- Head-driven cameras and bob are a known cause of sickness. Insurgency: Sandstorm and Battlefield players turn bob off or complain about it ([gamersdecide](https://gamersdecide.com/articles/insurgency-sandstorm-best-settings); [EA forums](https://forums.ea.com/discussions/battlefield-6-general-discussion-en/head-bobbing-and-camera-shake-causing-nausea/12760421/replies/12760842)).
- Mirror's Edge's lead said the camera should "simulate the eyes, not the head" ([MTV](https://www.mtv.com/news/1j3myl/ea-discusses-mirrors-edge-sickness-concerns-lack-of-color-green)).

**Body awareness is usually a cheap hybrid.** Epic's advanced setup draws first-person legs, plus a full body that the owner's camera can't see but that still casts the shadow ([Epic docs](https://dev.epicgames.com/documentation/en-us/unreal-engine/first-person-rendering)). VRChat hides the head by scaling its bone to nearly zero ([VRChat docs](https://creators.vrchat.com/avatars/avatar-components/vrc-headchop)). LICKS has no shadow maps by rule (blob and offset shadows only), so the shadow trick becomes a blob laid from the body's own bones. The repo already does this for the crew (`placeBodyBlob`).

### Options and cost

| Option | What it gives | Cost (AI-session days, estimate) | Risk |
|---|---|---|---|
| **A. Viewmodel in its own pass** (`viewArms.js` as is; render the world, `clearDepth()`, render the arms and gun) | All the tuned raise, recoil, reload and grips kept; no wall clipping; one framing for all | 1-2 | Low. Spike two things: `clearDepth` with the log depth buffer, and the pass landing before the trail, grade and tube so it keeps the PS2 look |
| B. A + your own blob shadow from the tracksuit's bones | A body felt on the floor, nearly free | +1 | Low |
| C. B + legs and torso when looking down (head bone collapsed) | Body awareness while looking down | +2-4 | Medium: syncing the legs to walk speed. Low value here: no jumping, rarely looking down |
| D. True first person on the tracksuit body, with IK hands on the gun | What you see is what he sees | 15-30+, then a steady stream of fixes | High: re-fitting every grip, wall handling, sickness, sync |

The three.js recipe for A is standard: `autoClear = false`, render the world, `renderer.clearDepth()`, then render the gun with its own camera. Reversing the order gave forum users a black screen ([three.js forum](https://discourse.threejs.org/t/rendering-a-gun-on-another-layer/80805)). The same depth-clear pattern is used in PlayCanvas and Defold ([PlayCanvas forum](https://forum.playcanvas.com/t/solved-layer-architecture-for-fps-weapon/7660); [Defold forum](https://forum.defold.com/t/how-to-stop-3d-weapon-clipping-solved/81797)).

**Your bag on your shoulder:** carry it on the viewmodel, as the one-handed hold plus a bag edge at the frame's lower left. Don't model a body camera for it.

### Ranked recommendation

**1. B now. 2. C after the fun test, only if testers ask. 3. Never D for the duel.**

Three rules ride on it:
- **One framing for everyone.** Same viewmodel FOV and offset, no player tweaks.
- **Never auto-lower the gun at walls.** If a bump is wanted, make it a cosmetic tuck that never blocks firing.
- **Camera on a stabilised eye point**, not the head bone, with a bob / shake comfort toggle beside the ACTION MOVIE slider.

Two free wins come with it:
- The tracksuit body already wears the viewmodel's own hand, so your hands match what your opponent sees.
- Tint the viewmodel sleeves to your team's tracksuit; viewArms.js already swaps the sleeve sheet (`setArmsSheet`).

## The other player's body: read the gun from the silhouette, layer the rest in code

### What the reference games do

No source found gives a "lowered / raised / ADS / reloading at 3-15 m" spec. What exists is about silhouette and exaggeration:
- **Exaggerate.** Overwatch's animators push poses "a little further than normal" ([Kotaku](https://kotaku.com/this-is-not-an-overwatch-glitch-1777612546)).
- **Check from the front.** Blizzard rejected a pose because the weapon didn't read when seen head on ([Blizzard](https://overwatch.blizzard.com/en-us/news/24239492/weekly-recall-animation-station/)). Head on is the view an opponent gets.
- **Build the two views apart.** Overwatch builds first- and third-person animation separately ([Game Developer](https://gamedeveloper.com/design/how-i-overwatch-i-communicates-character-from-a-first-person-perspective)).
- **Clarity over looks.** Riot puts gameplay clarity first; Valorant's skins must keep the base gun's silhouette ([Riot tech blog](https://technology.riotgames.com/node/110); [Riot](https://playvalorant.com/en-us/news/dev/the-craft-and-fantasy-of-valorant-weapon-skins)).

At 480p and 3-15 m, LICKS's four states should read through the arms and gun, pushed past realistic:
- **LOW:** muzzle at the floor, elbows in.
- **HIP:** gun level at the chest.
- **SIGHTS:** gun at the eye, head canted, elbows out, body bladed.
- **Reloading:** gun tilted, the off hand working under it.

Two signals already in the design do as much as the poses: the locked-back slide or open bolt on an empty gun, and the gun sounds placed in 3D.

**Aim is a layer, not more clips.** Unreal's standard is an "Aim Offset": a grid of additive poses laid over locomotion. Its docs warn that wrong base poses "bust" the result ([Epic](https://dev.epicgames.com/documentation/en-us/unreal-engine/aim-offset-in-unreal-engine); [Epic](https://dev.epicgames.com/documentation/en-us/unreal-engine/creating-an-aim-offset-in-unreal-engine)). Three r128 has the pieces, `makeClipAdditive` and `AdditiveAnimationBlendMode` ([three.js r128 source](https://raw.githubusercontent.com/mrdoob/three.js/r128/src/animation/AnimationUtils.js)), and the repo already plays additive layers (the mask-up) and post-clip IK (Lug Nut's shield arms).

The cheapest version needs no clips: after the mixer runs, spread the networked pitch across spine, neck and head, and turn the body to the yaw.

### Mixamo for this game

**Licence.** Mixamo's FAQ allows royalty-free use in commercial games, with no credit required ([Adobe FAQ](https://helpx.adobe.com/au/creative-cloud/faq/mixamo-faq.html)). What it forbids is redistributing the raw files as the product ([Adobe Community](https://community.adobe.com/t5/mixamo-discussions/mixamo-faq-licensing-royalties-ownership-eula-and-tos/td-p/13234775); [itch.io reading](https://itch.io/post/7765268)). Shipping clips baked to three's clip JSON inside the bundle, as the repo already does, fits that reading. The exact terms page was not retrieved, so it needs a check before launch.

**Coverage.** The catalogue is reportedly frozen ([Adobe Community](https://community.adobe.com/questions-696/8-way-support-for-multiple-stances-and-equipped-no-equipped-items-589229)), but the repo already holds what a duel needs, all on one rig:
- pistol and rifle idle / walk / strafe / shoot / reload;
- crouch walks, an 8-way set;
- hit reacts, deaths, a draw;
- `player-kick` (door kick), `player-pickup`, `player-vault`, a taunt.

**Rig.** The tracksuit's Mixamo upload zip gives the same `mixamorig` rig the crew clips use (PLAYER_MODELS.md), so those clips apply by name. Runtime `SkeletonUtils.retargetClip` exists in r128 but resamples every frame. Users report inverted feet and backward hands even between Mixamo rigs ([three.js forum](https://discourse.threejs.org/t/fixing-skeletonutils-retarget-and-retargetclip-functions/65149); [three.js forum](https://discourse.threejs.org/t/skeletonutils-retarget-doesnt-work-with-mixamorig-skeleton-inverted-feet-backward-hands/54892)). Never run it in the game.

**Filling gaps.** For goofy clips Mixamo lacks:
- Cascadeur has a free tier ([Cascadeur](https://cascadeur.com/plans)).
- Phone-video mocap: Move One from about $18 a month for 60 s ([Move docs](https://docs.move.ai/knowledge/move-one-pricing)), Rokoko Vision 30 s a month free ([Rokoko](https://rokoko.com/products/video)).
- Uthana stopped new subscriptions in August 2026 ([Uthana](https://uthana.com/pricing)). The repo used it for THE DROP's crowd.
- Quaternius's CC0 library is the licence-safe backup ([itch.io](https://quaternius.itch.io/universal-animation-library)). It is on another rig, and its weapon coverage is unverified.

### Options and cost

| Option | Cost (days, estimate) | Risk |
|---|---|---|
| **Rig: Mixamo auto-rig the tracksuit** (the owner uploads the zip, about an hour) and load the existing clips | 1-2 | Medium-low: Mixamo re-weights the custom hand, so check the fist and the cuff |
| Rig: keep Battle Royale's 49 bones; bake the clips offline through `BR_TO_GW` (the jackal-looks bake path) | 3-5 | Medium: name-map gaps, rest-pose differences |
| Rig: runtime `retargetClip` | 2 | High: known distortions, per-frame cost |
| **Upper/lower split:** legs from locomotion; upper body from a gun-state layer (LOW / HIP / SIGHTS / RELOAD / CARRY) per gun family | 3-5 | Low; the repo already filters clips to tracks |
| **Procedural spine aim** (pitch spread about 0.2 / 0.25 / 0.3 / 0.1 / 0.15 over Spine..Head, a starting guess) | 1-2 | Low |
| Additive aim poses (up / mid / down) from Mixamo frames | +2-3 | Medium: three's per-bone additive can lean |
| Comic clips (taunts, bag pickup gone wrong) from Cascadeur or phone mocap | about 1 a clip, cleanup included | Medium: foot-lock noise |

### Ranked recommendation

**Rig and layers.** Mixamo auto-rig first; fall back to the offline `BR_TO_GW` bake if the hands break. Then the upper/lower split with the procedural spine aim. The minimum is about 25-30 clips across pistol and Draco, most already in the repo.

**Do not share clips with the viewmodel.** The opponent's body plays its own pushed poses, timed to the same LOW / HIP / SIGHTS state machine, so "he's raising" reads across the room.

## Fairness: one eye, simple capsules, a capped rewind

### What the reference games do

**Valorant rewinds animation poses as well as positions when it checks a shot** ([Riot](https://playvalorant.com/en-us/news/dev/the-state-of-hit-registration/)). Its worst hit-registration bugs came from rewound poses that were wrong:
- poses mistimed after equipping abilities;
- Brimstone's head hitbox vanishing during the defuse ([Dexerto](https://dexerto.com/valorant/riot-devs-respond-to-major-valorant-brimstone-hitbox-issue-1362642); [Dot Esports](https://dotesports.com/valorant/news/hitbox-bug-prevents-headshots-from-registering-in-latest-valorant-update)).

Riot also found most "bad hitreg" reports were hits working as designed but *looking* wrong. It moved hit effects onto the body part actually hit ([Riot](https://playvalorant.com/en-us/news/dev/the-state-of-hit-registration/)).

**Lag compensation is a small mechanism:**
- **Source** keeps up to 1 s of player history and rewinds hitboxes to the moment of the shot ([Valve](https://developer.valvesoftware.com/wiki/Lag_Compensation)). Remote players are drawn 100 ms behind, so two snapshots are always on hand ([Valve](https://developer.valvesoftware.com/wiki/Interpolation)).
- **Gambetta's guide:** the client sends the exact shot time and aim, and the server rebuilds that moment ([Gambetta](https://gabrielgambetta.com/lag-compensation.html)).
- **Favour-the-shooter costs something.** You can be hit after reaching cover, and Apex players ask for a ~200 ms cap ([EA forums](https://forums.ea.com/discussions/apex-legends-feedback-en/re-stop-rewarding-laggers-limit-client-side-hit-registration-to-200ms-in-the-pas/8435747)).

**Peeker's advantage needs low tick and buffer times.** Riot judged it needed 128-tick servers, and pros found an ~80 ms window "fair" ([Riot](https://technology.riotgames.com/node/112); [PC Gamer](https://www.pcgamer.com/valorant-peekers-advantage-interview)). LICKS's planned 30 Hz snapshots with a two-snapshot buffer give about 67 ms of buffer alone (an estimate). 60 Hz with a 1.5-snapshot buffer is about 25 ms. At two to four players the bandwidth is trivial.

**Listen servers give the host "a large latency advantage"** ([Wikipedia](https://www.wikipedia.com/wiki/Gameserver)). A fixed added delay can even it out, at the host's responsiveness ([WPI paper](https://web.cs.wpi.edu/~claypool/papers/adaptive-fdg-24/paper.pdf)).

**Browser shooters don't help as models.** Krunker runs authoritative servers ([Krunker docs](https://docs.krunker.io/guides/multiplayer-networking)), and none of Krunker, Venge or Shell Shockers documents its lag compensation. Off-the-shelf pieces exist: geckos.io's snapshot-interpolation library works over any transport ([npm](https://www.npmjs.com/package/@geckos.io/snapshot-interpolation)).

**LICKS has no third-person camera, so the only geometry mismatch is your eye against your head hitbox.** Make them the same point on every machine:
- The head capsule sits on the networked eye, not on the animated head bone.
- The body is drawn to match the capsules, not the other way round.

### Options and cost

| Option | Cost (days, estimate) | Risk |
|---|---|---|
| **Capsules from networked state** (position, yaw, pitch, stance: head, chest, belly, arms, legs), head pinned to the eye | 1-2 | Low; maps onto the existing head / chest / body zones |
| Hit test against the animated skeleton, rewound | 5-10+ | High: Valorant's bug class |
| Shooter-side hits, host checks only "alive at t" | 1 | Medium: trusts the shooter fully |
| **Shooter-side hits, host replays the ray** against capsules interpolated to the snapshot pair and fraction the shooter drew (capped at about 250 ms, +10-15 cm tolerance, walls first) | 2-4 | Low-medium; needs no clock sync, since the client names the snapshots |
| 60 Hz snapshots, 1.5-snapshot buffer | under 1 | Low |
| Host plays through the same interpolation and shot path; optional input delay of half the guest's RTT; host rotates on REMATCH | 1-2 | Low; the delay needs a playtest |

### Ranked recommendation

Capsules from state, and the host replaying the shooter's ray at the named snapshot pair. That is the brief's "host checks loosely", made concrete. Also:
- Snapshots at 60 Hz from the start.
- The host runs through the same path as a guest.
- Hit sparks and blood come from the host's verdict, on the zone it hit.
- The tape shows the shooter's view at fire time.

## Injuries: kick the body, never the aim

### What players liked and hated

**Taking aim away is hated.** Apex removed aim flinch in 2024 ("no one really had love for aim flinch"), and players were "ecstatic" ([EA](https://www.ea.com/games/apex-legends/news/shockwave-patch-notes); [Dexerto](https://dexerto.com/apex-legends/apex-legends-players-ecstatic-over-season-22s-uncanny-aim-flinch-change-2847702)). Siege toned its flinch down ([Ubisoft](https://www.ubisoft.com/en-gb/game/rainbow-six/siege/news-updates/dgqT0JSmCGnA7wjReE3LC/y6s1-preseason-designers-notes)). A Sandstorm veteran asked for sway "a standard pattern that we can memorize" ([Focus forums](https://forums.focus-entmt.com/topic/40311/everybody-read-this-article-that-linkypoo-wrote-100-one-of-the-best-at-describing-the-games-main-issues)).

**Penalties that outlast the fight are hated.** Tarkov's blacked-out limbs need surgery to fix. Its leg damage spreads past armour, which produced a "leg meta" of shooting legs ([AFK Gaming](https://afkgaming.com/esports/guide/how-to-deal-with-blacked-out-limbs-in-escape-from-tarkov); [Tarkov wiki](https://escapefromtarkov.fandom.com/wiki/Leg_meta)).

**Predictable, visible effects are liked.**
- SWAT 4's limp and wider crosshair by hit location are the remembered ancestor of LICKS's wound table. Ready or Not players ask for them ([Gamicus](https://gamicus.fandom.com/wiki/SWAT_4); [Steam](https://steamcommunity.com/app/1144200/discussions/0/4036980542630939481)).
- Valorant's tagging slows a hit player as "30% slow for .5s on a smooth curve" ([Riot](https://riot.com/3jEbTJ1)).
- Hunt's health chunks and visible bleeds read as forgiving ([TechRadar](https://www.techradar.com/news/hunt-showdown-is-secretly-the-most-forgiving-online-shooter-around)).

LICKS's rules already match the liked side: no aim movement on hit, no drops, wounds only to the round's end, off by default.

**The cheap way to show a hit is a spring.** Commercial UE and Unity plugins put a spring-driven rotation on the hit bone and its parents, over whatever animation plays, with no hit clips ([Unreal forum](https://forums.unrealengine.com/t/kettunen-easy-procedural-hit-reactions/2741781); [Procedural Hit Reactions docs](https://ironsami-studio.gitbook.io/proceduralhitreactions/getting-started/core-concepts)). In r128 that is a few quaternion operations after `mixer.update`, run locally from the hit event.

**Active ragdoll is costly and stays off-the-shelf only in big engines.** Euphoria ended licensing in 2017 ([Wikipedia](https://en.wikipedia.com/wiki/Euphoria_(software))). One developer spent "weeks fighting" UE5 to get a GTA-style one ([Unreal forum](https://forums.unrealengine.com/t/how-i-spent-weeks-fighting-ue5-physics-to-create-a-gta-4-rdr2-style-active-ragdoll-and-the-exact-blueprint-to-do-it/2851065)). A three.js user asking for one was pointed only to a passive example ([three.js forum](https://discourse.threejs.org/t/active-ragdoll-physics/67247)).

### Options and cost

| Option | Cost (days, estimate) | Risk |
|---|---|---|
| **Spring hit-kick** on the hit bone (head snaps, shoulder spins, knee buckles), sized by gun, scaled by ACTION MOVIE | 2-3 | Low; presentation only, so nothing to sync |
| One or two clips for big hits (a stagger, a leg buckle) on top | 1 | Low; the clips exist |
| **Wounds, made visible** (the toggle): leg = additive limp + a footstep rhythm the opponent hears; off arm = one-handed hold on both the viewmodel and the body; trigger arm = a deterministic sway pattern and a shaking hand | 6-10 (the brief guessed 2-3 weeks for the one-handed long-gun poses) | Medium: four guns x one-handed poses x two views |
| Partial physics on big hits (pin weights ramped) | +5-10 | High: jitter, hitboxes drifting from the host |
| Bleed-out outside the 2v2 downed state | 1-2 | Bad for fairness ("never a bleed that kills a winner") |

### Ranked recommendation

1. The spring kick on every hit.
2. Wounds as visible poses, behind the existing toggle, with these additions:
   - A comic hop when a leg-wounded player tries to sprint.
   - The one-handed Glock flopping on recoil, the look layer only.
   - A dead man's gun flying from his hand. That is free comedy at death, and unfair in life.
3. No aim punch, no random drops, no tremor timer, no partial physics on the living: their hitboxes must stay where the host thinks they are.

**A balance flag:** the vest halves body damage, so a 0.75x leg hit beats a vested chest hit. That invites the leg meta unless limbs drop to 0.5x against a vest.

## Ragdolls: Rapier, passive, local, with the bag synced

### The engines

| Engine | State (measured from npm, Dec 2026) | Fit |
|---|---|---|
| **Rapier** (`@dimforge/rapier3d-compat` 0.21.0, Sept 2026, Apache-2.0) | ~1.2 MB gzipped WASM; revolute joints with limits; per-axis limits through generic joints; sleeping; collision groups; a deterministic build ([npm](https://registry.npmjs.org/@dimforge/rapier3d-compat); [Rapier joints](https://rapier.rs/docs/user_guides/rust/joints); [determinism](https://rapier.rs/docs/user_guides/javascript/determinism)) | **Best overall** |
| Jolt (`jolt-physics` 1.1.2, Nov 2026, MIT) | ~0.75-0.9 MB gzipped; a built-in `Ragdoll` with `SetPose` and `DriveToPoseUsingMotors`, and swing-twist joints; a lower-level Emscripten API with manual memory management ([npm](https://registry.npmjs.org/jolt-physics); [Jolt samples](https://jrouwe.github.io/JoltPhysics/md__docs_2_samples.html)) | Best if powered ragdolls ever matter |
| cannon-es 0.20.0 | 75 KB, but no release since 2022; the three.js manual calls it apparently unmaintained ([npm](https://registry.npmjs.org/cannon-es); [three.js manual](https://threejs.org/manual/en/physics.html)) | Bodies resting on stairs and couches look worst here |
| Ammo.js, oimo, PhysX WASM | stale, or oversized for this ([three.js manual](https://threejs.org/manual/en/physics.html); [npm](https://registry.npmjs.org/physx-js-webidl)) | Avoid |
| Hand-written Verlet / XPBD | Hitman shipped Verlet ragdolls in 2001 ([Jakobsen](https://edelkas.github.io/n/files/bib/jakobsen.pdf)); XPBD is the modern form ([Müller et al.](https://matthias-research.github.io/pages/publications/PBDBodies.pdf); [Ten Minute Physics](https://matthias-research.github.io/pages/tenMinutePhysics/25-joints.pdf)) | Zero download; you hand-write the collision against boxes and stairs |

Four ragdolls of 11-15 capsules each is far under any of these engines' load. On a weak laptop, drawing the skinned bodies costs more than the physics (an inference; no benchmark at this size was found). The work is glue. One note: an earlier LICKS report guessed a Verlet ragdoll at a few days. The ragdoll research puts a good one at about the same effort as Rapier, because contacts and joint limits are the hard part.

### The recipe

**Rig.** Map 11-13 bones to capsules, with joint limits:
- elbows and knees as one-axis joints, 0-140 degrees;
- hips and shoulders with about 70-90 degrees of swing and 30-45 of twist.

**Handoff.** On the death frame:
1. Read each mapped bone's world transform, and last frame's.
2. Create the bodies there, with the velocity from the two frames (the inference recipe, and the shape of Jolt's `SetPose`; [Jolt types](https://registry.npmjs.org/jolt-physics/-/jolt-physics-1.1.2.tgz)).
3. Apply the killing round's impulse at the hit point. A hit off centre spins the body for free.
4. Add a smaller impulse at the pelvis, toward the punchline prop the host named.
5. Clamp the speed, with CCD on the head and torso, so a body can't tunnel through a wall.

**Each frame:** write the bodies back into the bones, parent-relative, root first.

**The house** uses boxes from the existing colliders, and one ramp per staircase so bodies tumble instead of snagging on each step. A window pane's collider is removed when the glass breaks.

**Settling:** once the bodies sleep (or after about 5 s), freeze the pose and free the bodies. Load the WASM lazily, off the title's boot path.

### Networking

Source makes death ragdolls on each client; they "can differ between clients". Server-side ragdolls cost "very large amounts of network traffic" ([Valve wiki](https://developer.valvesoftware.com/wiki/Client_ragdoll); [Valve wiki](https://developer.valvesoftware.com/wiki/Ragdoll)). Unity developers accept that "the body's posture will be different for every client" ([Unity discussions](https://discussions.unity.com/t/ragdoll-synchronization/1534230)). Barotrauma's synced ragdolls snapped and desynced ([GitHub](https://www.github.com/FakeFishGames/Barotrauma/issues/13559)).

**What to sync per death:** victim, killer, gun, zone, hit point and direction, tick, the death pose (clip and time), and the punchline prop's id.

**What must be host-authoritative:** the bag, and anything else picked up. Drop the bag at a host-chosen point with a short scripted tumble, never knocked about by a local ragdoll.

**Collision:** corpses collide with the world only. They never block doors, players or rounds.

### Options and cost

| Option | Cost (days, estimate) | Risk |
|---|---|---|
| Clip deaths (already in the repo) + the spring kick | 0-1 | No flyback comedy |
| **Rapier passive ragdoll + flyback + punchline props** | 8-12 (glue 2-3, rig table 3-5, handoff 2-3, stairs, windows and cleanup 2-3) | Medium: tuning so it doesn't explode |
| Hand-written XPBD ragdoll | 8-15 | Medium-high: hand-written contacts |
| Jolt powered ragdoll (get-ups, stumbles) | 15+ | High; a different game |

### Ranked recommendation

1. Clip deaths for milestone 3.
2. Rapier passive ragdolls in milestone 5.
3. Jolt only if active bodies ever become a mode.

## Clips: a physical event plus a live voice

### What the viral friend games share

The pattern across the friend-game hits is a readable physical event (the trigger) and a friend's live voice reacting in the same clip (the witness).
- **Lethal Company:** press credited its viral run "in no small part" to the shouting on its proximity chat, which echoes by room ([PC Gamer](https://www.pcgamer.com/lethal-company-is-a-viral-hit-in-no-small-part-thanks-to-all-the-intense-shouting); [inkl](https://inkl.com/news/this-viral-lethal-company-clip-perfectly-illustrates-why-this-pc-game-is-blowing-up-right-now)).
- **R.E.P.O.:** joins the two. Its developer: "The proximity chat detaches your character's jaw relative to how much volume you're spitting through the mic" ([PC Gamer via Yahoo](https://tech.yahoo.com/gaming/articles/repo-kinda-blew-developer-asks-144451294.html)). It peaked at over 230,000 players at once ([80.lv](https://80.lv/articles/this-indie-co-op-horror-goes-viral-seeing-over-230k-concurrent-players)).
- **PEAK:** sold a million in about six days, with social video called "a huge driving factor" ([VGChartz](https://www.vgchartz.com/article/465038/co-op-climbing-game-peak-sales-top-1-million-units-in-6-days/); [Gamereactor](https://www.gamereactor.eu/?p=111372)).
- **Gang Beasts:** went to physics because its founders had no animator ([MCV/UK](https://mcvuk.com/?p=215072)).
- **Content Warning:** made filming friends the objective and reached 6.2M owners on its free first day ([Game Developer](https://gamedeveloper.com/business/content-warning-opens-to-near-205k-players-nets-6-2m-owners-at-launch)).
- **Buckshot Roulette:** the one duel among them, with no physics at all. It reports 8M sold on lethal stakes and tension ([KitGuru](https://www.kitguru.net/gaming/joao-silva/buckshot-roulette-hits-8-million-sales-console-port-gets-delayed/)).

The shareable unit is "15-second moments of unexpected chaos" ([Acer](https://blog.acer.com/en/discussion/3477/what-are-friendslop-games)). No source measures how much of that is voice and how much physics. For a duel, the Buckshot case suggests stakes and the reaction matter as much as flopping bodies.

### Clip tools in the browser

Steam's recorder and Timeline markers make clipping nearly free on PC later ([Steamworks](https://partner.steamgames.com/doc/features/timeline)). In the browser, `canvas.captureStream()` feeds `MediaRecorder` ([Chrome](https://developer.chrome.com/blog/capture-stream); [MDN](https://developer.mozilla.org/en-US/docs/Web/API/MediaStream_Recording_API)). Add the game's master bus and the peer's voice track, and the scream lands in the clip. Safari has produced blank canvas recordings ([WebKit](https://bugs.webkit.org/show_bug.cgi?id=229611)).

### Options and cost

| Option | Cost (days, estimate) | Value for clips |
|---|---|---|
| **Proximity voice** on the WebRTC link, faded by distance and walls | 3-5 | Highest (the witness) |
| **Mask mouth driven by mic volume.** The balaclava already has a mouth hole: scale a dark inner disc or the hole's ring by loudness | 1-2 | High; R.E.P.O.'s signature detail, cheap at 480p |
| **SAVE CLIP:** two staggered recorders, the last 15 s, game audio plus voice, an invite link burned in, 9:16 option | 2-4 | High |
| **Round tape:** the winning kill re-rendered from the host's snapshot buffer, a camcorder angle, the ragdoll reseeded | 4-6 | High; it also hides shooter / victim disagreement |
| Ragdoll flyback (the ragdolls section) | 8-12 | High (the trigger) |
| Your own legs or body camera | 2-30 | Low |

### Ranked recommendation

In this order, all in milestone 5:
1. Voice.
2. The mask mouth.
3. Ragdoll flyback.
4. SAVE CLIP.
5. The tape.

**Ask for consent:** tell both players when the voice is recorded.

## Conclusion: the plan

**Camera and body.** SLIDE CITY '04's viewmodel stays the view:
- drawn in a depth-cleared pass before the post effects;
- one FOV and offset for all;
- sleeves in the team's tracksuit colour;
- your presence as a blob shadow from your own hidden body's bones;
- no auto-lowering;
- the eye on a stabilised point, with a bob / shake toggle.

The opponent is the tracksuit body. Its capsule hitboxes are built from networked state, with the head on the eye.

**Animation source and pipeline.**
- The owner uploads the tracksuit to Mixamo (Standard Skeleton 65). The existing crew clips and new Mixamo downloads then load by name, baked to clip JSON as the repo does. If the hands break, bake through `BR_TO_GW` offline instead.
- Locomotion legs plus an upper-body gun-state layer (LOW / HIP / SIGHTS / RELOAD / CARRY) for pistol and Draco, with the procedural spine aim from networked pitch.
- Comic one-offs come from Cascadeur or phone mocap, later.

**Injury set.**
- Always on: a spring kick on every hit, sized by gun and ACTION MOVIE.
- Behind the wound toggle: the visible limp and its footstep rhythm, the one-handed hold on both views, a deterministic trigger-arm sway.
- Never: aim punch, drops in life, timed tremor, or bleed outside 2v2's downed state.

**Ragdolls.** Rapier passive, built per client from one host death event, pushed toward a host-named punchline prop, colliding with the world only, frozen once asleep. The bag stays host-authoritative.

**Against the build order:**

| Milestone | Body and animation work |
|---|---|
| 1 | None |
| 2 | The viewmodel pass; the Mixamo rig decision; the dummy as the tracksuit body with capsules from state and the spring kick; clip deaths |
| 3 | The remote body: upper/lower layers, spine aim, the empty-gun tells; 60 Hz snapshots; the host replaying shooter rays; death events |
| 4 | The bag-carry layer and a host-synced bag drop |
| 5 | Rapier flyback, proximity voice, the mask mouth, SAVE CLIP, the tape |
| 6 | The vest and face shield drawn on the body; the shield flying off |
| 7 | Downed crawl and revive; the wound poses; bots on the same body |
| 8 | Comic clips and emotes; legs on look-down if testers miss them |

The total is roughly 40-60 AI-session days of body and animation work spread across the milestones (an estimate).

**The owner's calls:**
1. Do the Mixamo upload (it needs your Adobe login and the marker step), or accept the slower offline bake.
2. Confirm Mixamo's licence wording before any public launch.
3. A comfort toggle for bob and shake: yes or no.
4. Limb damage against a vest: 0.75x as now, or 0.5x to avoid a leg meta.
5. Whether voice is recorded into clips (consent), and whether the dead keep talking in 2v2.
6. Ragdoll flyback in milestone 5 as planned, or earlier in milestone 3 if clip deaths feel flat in the first online duel.

**What the evidence does not settle:** no one has measured whether ragdoll deaths out-share animated ones, or how much of a clip's spread comes from voice. The fun test's own recordings are the cheapest way to find out.
