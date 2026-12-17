# Research prompt: bodies, cameras, animation, injuries and ragdolls for LICKS (2026-12-17)

The owner asked for research before any approach is chosen. Read docs/LICKS_BRIEF.md and docs/LICKS_GAMEPLAY.md
first (sections 1-4, 7, 13). LICKS: goofy ski-masked burglars in 2v2 / 1v1 friend duels fought inside one house (House 1's lot
is the whole world for now), CAPTURE THE BAG. The skill is handling a heavy gun (the raise, recoil, reload rhythm, counting
shots, reading the buy). The goal is TikTok clips: gameplay before looks.

## Constraints the answer must fit
- three.js r128 (pinned), in the browser, on a non-gaming laptop (integrated graphics, ~8 GB RAM). Steam-ready later.
- Netcode: private lobbies, one player hosts (listen server) over WebRTC; the team has never written netcode.
- One owner directing AI coding sessions on a weekly budget: systems and data are cheap, bespoke art and hand animation slow.
- What exists: SLIDE CITY '04's first-person arms rig fitted to the four guns (C9, Glock, Draco, .357) with raise, recoil,
  reloads (`src/viewArms.js`, `src/foot/`); crew characters on Mixamo-style clips with blended locomotion; fake death tips, no
  physics engine. New: the tracksuit player (Battle Royale's Sporty Male, 49 bones, FPV hands skinned on it;
  docs/models/PLAYER_MODELS.md on branch claude/licks-player-models) and a Mixamo-ready unrigged copy.

## Questions
1. **First-person view and own body.** Separate arms rig + third-person body (CS2, Valorant, Siege) vs a true body camera
   (Tarkov, Ready or Not, Arma, Insurgency Sandstorm, Receiver 2's hands). What each costs and gains for gun feel, clipping,
   motion sickness, and in a duel. Legs / shadow / bag on your shoulder when you look down: who does it and how.
2. **The other player's body.** How shooters make gun states readable at 3-15 m (lowered / raised / ADS / reloading), aim
   offsets (spine and head following pitch and yaw), locomotion blending, and how few clips a small team can ship and still read
   well. Procedural layers (IK, additive aim, look-at) vs authored clips. Mixamo for this game: what it covers (door kick, carry,
   crouch walk, pistol / rifle sets), its rig vs Battle Royale's, retargeting in three.js r128, licences.
3. **Fairness across the two.** Eye height vs third-person head, peeker's advantage, which body the host hits against, lag
   compensation for a 2-player listen server, how CS2 / Valorant / indie WebRTC shooters (Krunker, Venge, Shell Shockers) do it.
4. **Injuries and hit reactions.** Limb damage, limps, one-handed holds, flinch, stagger, bleed (Tarkov, Ready or Not, Receiver
   2, Rainbow Six, Insurgency, SWAT 4, Hunt: Showdown, Hotline-style comedy games): what made them fun or annoying, how they show
   on the body to the opponent, and the cheapest version that keeps them readable. Partial ragdoll / physical hit reactions
   (Euphoria-like, active ragdoll) vs clip-based.
5. **Ragdolls.** Browser physics options (Rapier, cannon-es, Ammo.js, Jolt WASM, verlet by hand) for ~4 bodies on a weak
   laptop with three.js r128: cost, joint limits, handing off from an animated pose, the killing round's push, bodies on
   furniture and stairs. Networked games: client-side cosmetic ragdolls vs synced; what to sync (the bag).
6. **What makes friend-shooter clips go viral** on TikTok / Shorts in this space (Lethal Company, R.E.P.O., Content Warning,
   Gang Beasts, TABS, Roblox shooters, Ready or Not and Tarkov funny moments, Standard Procedures): which body, animation and
   death mechanics produce the clips (ragdolls, proximity voice, physical comedy, replays, a clip button), with examples.

## Deliver
`reports/LICKS bodies and animation.md`: for each question what the reference games do, the options with rough cost for this
team (days of AI-session work, risk), and a ranked recommendation that fits the constraints. End with one recommended plan:
the camera / body approach, the animation source and pipeline, the injury set, the ragdoll approach, the build order against
docs/LICKS_BUILD_ORDER.md, and the owner's calls. Cite sources (links). Plain, brief English.
