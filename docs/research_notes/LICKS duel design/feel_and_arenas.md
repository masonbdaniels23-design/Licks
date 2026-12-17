# LICKS duel design: goofy feel that stays fair (A), and small replayable arenas (B)

Research notes, 2026-12-17. Scope: close-range 1v1 / 2v2 PvP, browser, PSX look, a tiny team. Tool limits this session:
several primary hosts could not be fetched (developer.valvesoftware.com, www.ubisoft.com, www.gamedeveloper.com,
www.thespike.gg did not resolve from this sandbox), so many findings below rest on search-result summaries of those pages
rather than full reads. Where a claim is my own design reasoning or from memory, it is under Inferences or Gaps and marked.

## A1. Separating visual / camera recoil from aim recoil, and how much exaggeration players tolerate

### Takeaway
Every major shooter keeps two layers: what the camera, gun model and sight do (big, cosmetic) and what the bullets do
(the aim's own kick and spread, learnable). Players accept large cosmetic motion as long as the bullet path is predictable
and the cosmetic motion does not hide the target; complaints start when the "visual" layer visibly moves the sight off the
point of aim or when it is labelled cosmetic but players suspect it changes hits.

### Cited Findings
- CS2 separates **aim punch** (a server-applied camera jolt when you are *hit*, reduced by armour, applied to bullet
  trajectory immediately on the server) from **camera movement from your own weapon recoil** (view punch), listed as distinct
  effects; neither can be disabled in matchmaking, only on a practice server with `view_punch_decay` — [csdb.gg guide](https://csdb.gg/guides/how-to-remove-screen-shake-cs2/); [lis-skins](https://lis-skins.com/blog/how-to-remove-screen-shake-in-cs2/)
- A 2026 CS2 update reduced recoil camera motion "similar to CS:GO camera behavior", i.e. Valve tuned the *visual* camera
  motion down after player pushback while leaving the spray pattern alone — [escorenews](https://escorenews.com/en/news/77621-cs2-update-decreases-screen-shake-while-spraying-similar-to-cs-go-camera-behavior); [bo3.gg](https://bo3.gg/news/cs2-update-adjusts-recoil-camera-motion-and-brings-animgraph-2-fixes)
- Players complained CS2's view "instantly snaps" where CS:GO smoothed it (user claim, not official) — [r/GlobalOffensive mirror](https://lr.in.psf.lt/r/GlobalOffensive/comments/1e4orkv/recoil_in_cs2_is_still_not_fixed)
- Armoured aim punch is contested by the community (whether new or a visual-only fix) — showing that *being jolted when hit*
  is the most fairness-sensitive camera effect — [skin.club](https://community.skin.club/en/news/cs2-armored-aim-punch-ag2-debate)
- Battlefield players describe "visual recoil" as the screen and sight moving more while bullets still go where the sight
  aims (plus spread); others say DICE's "visual only" label was misleading because crosshair, screen centre, weapon and
  screen all move independently — [EA forums BF2042](https://forums.ea.com/discussions/battlefield-2042-general-discussion-en/another-pointless-recoil-change-/7167799/replies/7167849); [EA forums BF2042 #2](https://forums.ea.com/discussions/battlefield-2042-general-discussion-en/another-pointless-recoil-change-/7167799/replies/7167839)
- BF2042 players asked to revert visual recoil for **motion sickness** — [EA forums](https://forums.ea.com/discussions/battlefield-2042-general-discussion-en/revert-visual-recoil---motion-sickness/7184171/replies/7184199); BF6 players made the opposite case for *enhanced* visual recoil (feel) — [EA forums](https://forums.ea.com/discussions/battlefield-6-beta-feedback-en/the-case-for-enhanced-visual-weapon-recoil/12436451); and complained of "extremely high visual recoil" — [EA forums](https://forums.ea.com/discussions/battlefield-6-general-discussion-en/extremely-high-visual-recoil-and-bullet-projectile-velocity/13821611)
- Visual recoil grows with optic zoom (3x sight: "3cm on your screen"), and players argue the *actual* recoil should stay
  the same across magnifications — [EA forums BF6](https://forums.ea.com/discussions/battlefield-6-general-discussion-en/reduce-recoil-for-optics/12926885)
- In CoD Warzone, visual recoil is "what you actually feel in the sight", a hidden value affected by zoom and the FOV slider,
  argued to matter more than real recoil for perceived control — [mein-mmo](https://mein-mmo.de/en/cod-warzone-what-is-visual-recoil-and-why-is-it-more-important-than-the-real-recoil,781192)
- Internal precedent: SLIDE CITY '04 already splits the two. `GUN_FEEL` in `src/config.js` scales the flash, the gun's
  shove and flip, a per-shot FOV punch and smoke — "Look only: aim recoil (recoilPitch / recoilYaw), spread, damage and fire
  rate are untouched" (check 144); the Draco/C9 history shows the owner tuning visual kick (x1.3) separately — `/home/user/drill-city/CLAUDE.md` ("How a shot reads", "The Hi-Point C9")

### Inferences
- For LICKS the rule "big for the eyes, fair for the aim" maps cleanly onto the two-layer model: (1) **aim layer** =
  deterministic per-gun recoil pattern (pitch/yaw per shot, recovery), identical at every "action movie" setting;
  (2) **show layer** = gun model buck/flip, FOV punch, camera roll, screen shake, muzzle fireball, scaled by the lobby slider.
  The slider must never touch layer 1 (recommendation).
- The biggest fairness risk is not your own recoil but **being hit** (CS's aim punch). In a 1-3-hit game, a cosmetic jolt on
  the victim that moves the crosshair effectively decides trades. Recommendation: on-hit feedback for the victim should be
  roll/vignette/colour around the edge, never a pitch/yaw offset of the aim point; wounds (from the brief) may add sway, but
  as a *documented* gameplay rule, not a side effect of the show layer.
- Keep the crosshair / sight point honest: if the gun model bucks, the reticle (or iron sight's aim point) should return to
  the true aim within one shot interval. Players tolerate wild gun-model motion far more than reticle drift (inferred from
  the BF "visual only" disputes).
- Offer a client-side "camera shake" accessibility slider in addition to the lobby's action-movie setting (motion-sickness
  complaints above). The lobby setting can set the *maximum*; each player can reduce their own shake. Fairness is preserved
  because shake is cosmetic.

### Gaps
- No primary Valve/DICE/Riot/NWI documentation of their exact recoil-layer architecture was reachable; Valorant's and
  Insurgency: Sandstorm's specifics (Insurgency's "free aim" weapon sway, Valorant's minimal camera kick and first-shot
  accuracy) were not sourced in this session.
- No study quantifies "how much visual exaggeration before players call it unfair"; tolerance is inferred from forum
  complaints. Fun-test with a slider and watch for complaints about *missing a shot they aimed*.

## A2. Comedic physics: what makes deaths funny, and whether ragdoll flyback is networked

### Takeaway
Comedy comes from physics that is readable and exaggerated (slapstick), on characters designed for it; but full ragdoll
syncing is a known multiplayer pain point. Nearly every developer forum converges on: sync only death and the root/impulse,
simulate the ragdoll locally, accept that limbs differ per client, and make bodies non-blocking.

### Cited Findings
- Euphoria (GTA IV, Max Payne 3, RDR, GTA V, RDR2) combines physics simulation, AI and pre-made animation rather than going
  limp, which is why its deaths read as "acted" stumbles — [Giant Bomb](https://giantbomb.com/wiki/Concepts/Euphoria_Engine); [Wikipedia: Euphoria](https://en.wikipedia.org/wiki/Euphoria_(software)). NaturalMotion stopped licensing it in 2017 — [Wikipedia](https://en.wikipedia.org/wiki/Euphoria_(software))
- No source described Euphoria in multiplayer or how it is networked — (search found none; see Gaps)
- Gang Beasts' characters (pudgy avatars) were designed to suit the physics system; comedy compared to the Marx Brothers and
  Three Stooges — [MCV](https://mcvuk.com/?p=215072); [Kotaku](https://kotaku.com/the-slapstick-fighting-game-that-took-over-an-entire-fe-1639176888)
- PC Gamer credits ragdoll physics plus unreliable controls with spawning a genre (Gang Beasts, Overcooked) and frames the
  appeal as physical comedy — [PC Gamer](https://www.pcgamer.com/why-i-love-ragdoll-physics); its Gang Beasts review calls it a vehicle for pratfalls more than a deep fighter, "fleetingly fun" — [PC Gamer review](https://pcgamer.com/gang-beasts-review)
- Ragdoll desync is common: Barotrauma's ragdoll settles on a client while still active on the server and snaps back; "not
  synced in any way" — [GitHub Barotrauma #13559](https://www.github.com/FakeFishGames/Barotrauma/issues/13559)
- Unreal: capsule not updated until un-ragdolled, then jumps — [UE forums](https://forums.unrealengine.com/t/client-ragdoll-state-mismatched-between-server-all-other-clients/1197615); syncing only pelvis/root "works great" — [UE forums](https://forums.unrealengine.com/t/multiplayer-ragdoll-physics/1892978/3)
- Unity: "the body's posture will be different for every client"; sync the root and accept divergent limbs — [Unity discussions](https://discussions.unity.com/t/ragdoll-synchronization/1534230)
- Roblox: ownership hands off only the primary part, so others may see only the torso move; inconsistency between clients
  is a frequent complaint — [Roblox devforum](https://devforum.roblox.com/t/ragdoll-inconsistent-between-clients/3858938); [Roblox devforum](https://devforum.roblox.com/t/network-ownership-and-client-sided-ragdolls-messing-up/2866661)

### Inferences
- **Recommendation for LICKS: cosmetic, locally simulated flyback.** The host sends one "death" event: victim id, killing
  hit point, direction, gun class (impulse size), and a random seed. Each browser runs its own ragdoll from that. Because
  the dead player is out of the round (one life per round), divergence in where the body lands cannot change any outcome.
  Bodies are non-colliding for players and bullets (or collide only with world geometry), so a corpse never blocks a door
  differently on two screens. This avoids the whole desync class above at near-zero netcode cost.
- Deterministic seeding (the repo already has seeded randomness) means the *same* ragdoll can be replayed on the tape
  (A4) and will look near-identical across clients if physics steps are fixed — but floating-point differences between
  browsers mean "near", not exact (estimate; don't depend on it).
- What makes it funny rather than broken (synthesis of the slapstick sources + the brief): (1) the throw is *readable* —
  direction from the shot, size from the gun; (2) it ends in a punchline — over the couch, through the window, slumped in a
  bathtub — so add a few "magnet" props (windows, couches, tables, stairs) the ragdoll solver is nudged toward when within
  range; (3) it happens *after* the outcome is decided, never to the living (no knockback on survivors in PvP, or only a
  small, documented, deterministic shove); (4) it's quick — the round winner shouldn't wait on physics.
- Wounded-but-alive players should get *animation-driven* stumbles, not physics, so their hitbox stays where the server
  thinks it is.
- Cheap path in three.js r128 without a physics engine: a hand-rolled verlet ragdoll (~10-14 particles, distance
  constraints, collide against the arena's box colliders, which exist) is feasible (estimate: a few days). Alternatives:
  cannon-es / rapier.js — heavier; rapier is WASM and fast but adds a dependency.
- Hotline Miami, Brutal Doom, SUPERHOT, TABS, Content Warning, Ravenfield, Max Payne 3 multiplayer: no sources were reached
  on their networking or death design this session (see Gaps); in general they're single-player (Hotline, SUPERHOT, Brutal
  Doom mostly) so their lesson is presentation (gore/freeze/speed), not sync.

### Gaps
- No developer statement explaining *why* TABS / Gang Beasts physics is funny (Landfall/Boneloaf interviews were only
  snippets). No source on Max Payne 3 multiplayer or GTA Online death networking. No source on Content Warning or Ravenfield.

## A3. Juice and game feel when screen shake can hurt aim

### Takeaway
Vlambeer's "Art of Screenshake" (Jan Willem Nijman, 2013) layers many small feedback effects — camera kick, decaying shake,
10-20 ms hit freeze — each making a shooter feel better; but in PvP these must be split: juice on *outcomes* (hit confirm,
kill, death) is free, juice that moves the aim point or freezes the simulation is not.

### Cited Findings
- Nijman's talk progressively adds feedback to a plain top-down shooter, each addition improving feel; given at Control
  Conference, Amsterdam; widely recommended — [Game Developer (via search)](https://gamedeveloper.com/design/vlambeer-co-founder-shares-advice-on-building-better-action-games); [Kenney's must-see list](https://kenney.nl/learn/must-see-videos-for-indie-developers)
- Nuclear Throne's feel: camera kicked back a few pixels from the aim point, shake added as a value that decays quickly, and
  the game freezes ~10-20 ms when you hit something — [gamejuice screen-shake guide](https://gamejuice.pages.dev/articles/screen-shake-guide)
- GMTK's "Secrets of Game Feel and Juice" cites Nijman's talk — [amara transcript page](https://amara.org/v/C3BGA)
- An academic study on juiciness exists (arXiv 2011.09201) — [arXiv](https://arxiv.org/pdf/2011.09201) (not read in full)
- Internal precedent: SLIDE CITY '04 already has a hit-stop, camera roll about the line of sight "(the aim untouched)" and an
  exposure pump (lane 6A, `src/effects/feel.js`) and kill slow-mo via `state.timeScale` — `/home/user/drill-city/CLAUDE.md`

### Inferences
- **Do not use global hit-freeze or slow-mo in live PvP.** Time must stay real for both players; a freeze on one client is
  a de facto lag spike. Use *local presentation* freezes only: freeze the victim's ragdoll / the gun model / the hitmarker
  frame on the shooter's screen for 30-60 ms while the simulation and input keep running (estimate).
- Shake budget: camera **roll** about the view axis and **FOV punch** don't move what's under the crosshair centre; pitch/yaw
  shake does. Prefer roll + FOV + gun-model motion + flash + sound; keep translational/pitch shake tiny and decaying within
  ~100 ms (estimate). The repo's "camera roll, aim untouched" approach is the right one for PvP.
- Juice is free where nobody is aiming: the round-end freeze-frame, the kill (dead player's view), the tape replay, the buy
  phase. Spend the cartoon budget there.
- "Juice it or lose it" (Martin Jonasson & Petri Purho, from memory: a ~2012 talk adding tweening, particles, sound and
  shake to a Breakout clone) — could not be sourced this session; treat as unverified.

### Gaps
- No GDC gunfeel talk (e.g. id's Doom 2016/Eternal weapon feel, Bungie's gunfeel talks) was reachable. No data on shake
  levels that measurably reduce PvP accuracy.

## A4. Kill-cams and round-winning replays as a payoff

### Takeaway
CoD's final killcam (later "Play of the Game" in WWII) is the genre's model of a match-ending payoff; such replays are
reported to be re-simulations from recorded inputs and positions rather than video, which is exactly what a small
deterministic-ish browser game can do cheaply.

### Cited Findings
- Reported (viral, secondhand, unconfirmed by Activision): MWII killcams record inputs and position data and re-simulate,
  rather than recording pixels — [EssentiallySports](https://www.essentiallysports.com/esports-news-call-of-duty-modern-warfare-ii-players-will-get-stunned-to-know-how-kill-cams-actually-work-in-the-game)
- Doing a server-recorded, any-perspective replay well is "extremely complicated" (forum speculation) — [UE forums](https://forums.unrealengine.com/t/the-concept-behind-cods-killcam/22183/9)
- CoD traditionally ended matches with a final killcam; WWII's beta replaced it with an Overwatch-style "Play of the Game" — [GameSpot](https://www.gamespot.com/articles/call-of-duty-ww2-beta-replaces-match-ending-killca/1100-6452867/)
- Activision patented custom killcams and monetised killcam effects in Vanguard's season pass — [TheGamer](https://www.thegamer.com/call-of-duty-custom-killcams-activision-patent/); [PC Gamer](https://www.pcgamer.com/call-of-duty-vanguards-first-season-pass-arrives-with-monetised-killcams)
- The Finals added a killcam but not on lower-end platforms (cost signal) — [AOL/Windows Central](https://www.aol.com/news/finals-finally-gets-killcam-not-120749166.html)

### Inferences
- For LICKS: keep a rolling buffer (last ~6-8 s, estimate) of every player's snapshot (position, view angles, stance, fire
  events, hits) at the netcode tick — the host already has these. On round end, replay the round-winning kill from the
  host's snapshots through the existing camcorder / tape post-FX, in slow-mo and from a third-person "camcorder" angle,
  with the ragdoll seeded as in A2. Memory is tiny (2-4 players × ~60 Hz × 8 s ≈ a few thousand small records).
- Third-person angles also hide the shooter-vs-victim disagreement that killcams are famous for (lag shows up in first
  person). Pick the host's authoritative view and frame it like footage, not proof.
- Paid replay "captions"/tape stickers are a cosmetic hook (Vanguard monetised killcams).

### Gaps
- No primary source on Valorant's or CS's replay systems; no data on whether kill replays increase rematch rates.

## B1. How few small maps stay fun over hundreds of plays (CS wingman/aim, Siege houses, Valorant 2v2, Krunker, Hotline)

### Takeaway
The successful few-map games share: one objective area per small map (CS Wingman: one bombsite), side switching, a symmetric
or carefully balanced layout with several routes, and — crucially — variety from players (economy, utility, destruction)
rather than geometry. Maps that are too small turn into one-sided (Siege House was pulled from ranked for being too small and
attacker-favoured).

### Cited Findings
- CS Wingman (2v2): one accessible bombsite; any competitive map can be cut down with blockers that limit the playable area,
  and spawns/buyzones shifted — [Valve dev wiki (search summary)](https://developer.valvesoftware.com/wiki/Counter-Strike:_Global_Offensive/Game_Modes/Wingman)
- Wingman maps are tight with limited rotation paths; maze-like and not very vertical — [esports.net](https://www.esports.net/wiki/guides/cs2-wingman-ranks-maps/); [1v9.gg](https://1v9.gg/blog/what-is-wingman-gamemode-cs2)
- Valve's 2024 Vertigo rework named A as the Wingman site (Valve picks one site per map) — [hotspawn (search summary)](https://www.hotspawn.com/news/all-maps-in-cs2)
- Players petitioned to randomise Wingman's bombsite, a sign that one-fixed-site maps grow stale for some — [change.org](https://www.change.org/p/randomize-bomb-sites-in-cs2-wingman)
- Valorant Skirmish 2v2 uses compact purpose-built arenas; reportedly three variants (A a tight central corridor for 1v1/2v2,
  B larger with elevation, C largest), three randomly selected per match; the wiki instead says one map with three obstacle
  placements — sources conflict — [thespike.gg (search summary)](https://www.thespike.gg/valorant/maps/skirmish); [Valorant Wiki](https://valorant.fandom.com/wiki/Maps); [talkesport](https://www.talkesport.com/news/valorant-skirmish-2v2-new-game-mode-patch-12-03/)
- Riot reportedly uses Skirmish to test small-map ideas and gunplay in a controlled space — [talkesport](https://www.talkesport.com/news/valorant-skirmish-2v2-new-game-mode-patch-12-03/)
- Siege: creating new doors in walls is "core to the destructible strategy"; map buffs build on existing flow rather than
  overhaul — [Ubisoft dev blog: map buff philosophy (search summary)](https://www.ubisoft.com/en-us/game/rainbow-six/siege/news-updates/6JguYEHgWGjfPAWrdE7SFW/dev-blog-map-buff-philosophy)
- Siege House removed from ranked (Y2S3) for its small size and attacker-favoured win rate; brand director Alex Remy: "not
  balanced, it's too small"; devs said a faithful rework is "impossible" — [KitGuru](https://www.kitguru.net/gaming/damien-cox/like-tachanka-siege-devs-say-that-reworking-house-is-impossible-while-remaining-faithful/)
- Krunker's default map Burg is a remake of CS 1.6's De_Dust; its map editor lets players publish maps — [TV Tropes](https://www.tvtropes.org/pmwiki/pmwiki.php/VideoGame/Krunkerio) (low-reliability source)
- Arena-map guidance: several routes into each area so campers can't predict threats; small FFA maps around a central
  atrium — [Mind Studios](https://themindstudios.com/blog/multiplayer-level-design-techniques); [Red Eclipse discussion](https://www.github.com/redeclipse/base/discussions/1165)

### Inferences
- Siege House is the cautionary tale for LICKS's "a house" arena: a small house with fixed spawns favours whoever is outside
  pushing (or whoever holds an angle). Mitigate with side switching every round (or every 2), **multiple spawn sets**, and
  more than one way into every room.
- CS Wingman shows the cheap way to get small maps: carve one zone out of a bigger layout with blockers. For LICKS: one
  house + yard + street corner model can yield several arenas by blocking different parts (estimate: 3 arenas from 1 build).
- Valorant's Skirmish (if the "three obstacle placements" account is right) shows replay from **re-arranging cover** on one
  shell — very cheap content for an AI-directed pipeline.

### Gaps
- Primary map dimensions for Wingman/Skirmish/Siege House were not reachable. Hotline Miami level-design specifics not sourced.

## B2. Replay from players rather than content

### Takeaway
Few-map games lean on side swaps, economy decisions, randomised or multiple spawns/sites, destruction and variable
obstacle layouts. The evidence for these is strongest for economy + side swap (CS, Valorant) and destruction (Siege's
"new doors in walls"), and community demand for randomised sites (Wingman petition).

### Cited Findings
- Siege's destructible walls create new doors — "core to the destructible strategy" — [Ubisoft dev blog (search summary)](https://www.ubisoft.com/en-us/game/rainbow-six/siege/news-updates/6JguYEHgWGjfPAWrdE7SFW/dev-blog-map-buff-philosophy)
- Valorant Skirmish varies obstacle placement / randomly selects map variants per match — [Valorant Wiki](https://valorant.fandom.com/wiki/Maps); [talkesport](https://www.talkesport.com/news/valorant-skirmish-2v2-new-game-mode-patch-12-03/)
- Demand for randomised Wingman bombsites — [change.org](https://www.change.org/p/randomize-bomb-sites-in-cs2-wingman)
- Krunker sustains play partly through user-made maps and foliage that obscures sightlines — [seeles.ai overview](https://www.seeles.ai/games/action/krunker-fast-paced-pixel-fps-battle-arena) (low reliability)

### Inferences (recommendations, ranked by cost/benefit for a tiny team)
1. **Side swap + spawn sets**: 3-4 spawn pairs per arena, picked per round from a seed; swap sides each round. Near-free.
2. **Cover shuffles**: 2-3 authored cover layouts per arena (furniture tipped, a car parked differently), seeded per match
   (Valorant Skirmish model). Cheap with Synty props.
3. **Shootable lights (already decided: baked per-light, so shot-out lamps darken rooms)** paired with buyable night
   vision — a player-made change to the map each round. High comedic + tactical value.
4. **Doors that can be kicked/shot open and closed** (door kicks exist in the codebase) and a few breakable windows —
   the Siege lesson in cheap form; windows are also the ragdoll punchline target (A2).
5. **Random pickups** (one cash bag / armour / ammo tin spot drawn from 3 candidates) to make rounds start differently.
6. **Lobby rule presets** ("broke pistols only", "big budget Dracos") — the brief's own idea; costs nothing and changes the
   meta of the same map.
- User-made maps (Krunker) are probably out of scope for a 2-week test.

### Gaps
- No quantitative evidence of which variety lever most extends map lifetime.

## B3. Concrete metrics: engagement distance, room size, entry points

### Takeaway
I found no authoritative published numbers for 1v1/2v2 close-quarters map sizes or engagement distances this session; the
figures below are **estimates** from general level-design practice and the repo's own measurements, to be validated in the
fun test.

### Cited Findings
- Wingman maps are cut-down single-site versions of 5v5 maps with limited rotation paths — [esports.net](https://www.esports.net/wiki/guides/cs2-wingman-ranks-maps/)
- Siege House failed partly for being "too small" — [KitGuru](https://www.kitguru.net/gaming/damien-cox/like-tachanka-siege-devs-say-that-reworking-house-is-impossible-while-remaining-faithful/)
- Repo measurement (current game's failure): enemies at 15-40 m at 480p are "a few pixels tall"; the brief wants close
  range — `/home/user/drill-city/docs/LICKS_BRIEF.md`. The current falloff tables already use 20 m (pistols/SMGs),
  30 m (rifles), shotguns full to 6 m and a tenth at 20-26 m — `/home/user/drill-city/CLAUDE.md`

### Inferences (ESTIMATES — tune in the fun test)
- **Engagement distances**: most fights 3-12 m; longest sightline in an arena ~20-25 m (inside the pistol/SMG falloff, so
  shotguns own rooms and rifles own the yard/street). At 480p a 1.8 m man at 20 m with ~70° vertical FOV is roughly 25-30 px
  tall (rough calc) — readable, unlike 40 m.
- **Footprint**: a 1v1/2v2 arena ~30×30 m to 40×40 m playable (house ~12×15 m + yard + a strip of street). Time-to-contact
  from spawn 5-10 s at a run, so a 30-60 s round is mostly fighting.
- **Rooms**: 3×4 m to 5×6 m; every room ≥2 entries (door + door/window/breakable wall), no dead-ends where a spawn sits;
  the arena as 2-3 loops (inside-house loop, yard loop, street ↔ yard) so flanking exists but rotations stay short.
- **Routes between spawns**: 3 (left / middle / right), the middle the fastest and most exposed (classic three-lane).
- **Verticality**: one optional upper level or porch roof per arena; small, because a house's stairs create the
  attacker-favoured choke Siege House suffered.
- **Cover density**: a waist-high piece every ~4-6 m along each route; one long sightline per arena, broken by a piece of
  cover at its middle.
- **Spawns**: out of each other's sight, symmetric in time-to-centre (±1 s), with 3-4 seeded variants.

### Gaps
- Need primary numbers: CS 1v1 aim map dimensions (aim_map / aim_botz), Wingman site sizes in Hammer units, Siege House room
  sizes. Recommend the owner allow developer.valvesoftware.com and the Level Design Book host so a follow-up can fetch them,
  or measure them by loading the maps.
