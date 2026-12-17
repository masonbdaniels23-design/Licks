# LICKS: the opponent's third-person body (readability) and the Mixamo animation pipeline

Researched 2026-12-17. Network limits: helpx.adobe.com (the official Mixamo FAQ) and quaternius.com were not reachable from this
session's network, so the claims from those pages come from search-result snippets of the same URLs. GDC Vault recordings were not
reachable either. Local-repo facts are cited by path (repo `/home/user/drill-city`).

## What do shooter dev talks say makes gun states readable at distance?

### Takeaway
Primary sources on *third-person gun-state readability* are thin. The citable material is about silhouette, exaggerated poses,
readable head-on poses, and first-person and third-person animation being built separately (Overwatch). Riot's published Valorant
material is about keeping silhouettes and gameplay information legible on every quality setting. No source found gives a
"lowered / raised / ADS / reloading at 3-15 m" spec. That part is inference.

### Cited Findings
- Overwatch's senior animator David Gibson (GDC) showed that Tracer's jump frames are "hyper-exaggerated and kinda goofy looking":
  "We're trying to just push it a little further than normal." — [Kotaku](https://kotaku.com/this-is-not-an-overwatch-glitch-1777612546)
- Overwatch first-person and third-person animation are rendered and authored differently. At GDC 2017 Matt Boehm showed a
  first-person melee whose hands pass through each other when seen in third person. — [Inven Global](https://labs.invenglobal.com/articles/1187/how-overwatchs-first-person-animation-breathed-life-into-heroes); [Game Developer](https://gamedeveloper.com/design/how-i-overwatch-i-communicates-character-from-a-first-person-perspective)
- Blizzard's Overwatch 2 animators rejected a pose for Wuyang because it "didn't read well when he was viewed head on since his
  staff was facing the same direction as his body". The weapon has to break the body's silhouette from the angle the enemy sees. — [Blizzard, Weekly Recall: Animation Station](https://overwatch.blizzard.com/en-us/news/24239492/weekly-recall-animation-station/)
- Riot builds Valorant for gameplay clarity over beauty. There are no dynamic shadows in playable space, because low settings would
  drop information players need. — [Riot Tech Blog, VALORANT Shaders and Gameplay Clarity](https://technology.riotgames.com/node/110)
- Valorant weapon skins must match the base weapon's first- and third-person silhouette, so the gun's silhouette is a gameplay
  signal. — [Riot, The Craft and Fantasy of VALORANT Weapon Skins](https://playvalorant.com/en-us/news/dev/the-craft-and-fantasy-of-valorant-weapon-skins)
- Valorant's characters are deliberately visually restrained for team readability. This is commentary, not Riot's own words. — [PC Gamer](https://www.pcgamer.com/valorants-boring-characters-are-a-feature-not-a-bug)
- Distinct character silhouettes give instant readability (TF2 and Overwatch analysis; a blog, low authority). — [Medium, Character Readability in TF2 and Overwatch](https://medium.com/@xavierck/character-readability-in-team-fortress-2-and-overwatch-68c41d454465)
- Third-person shooter animation differs from first person because the full body is always on view. This is a mocap vendor's
  guide, secondary. — [MoCap Online TPS guide](https://mocaponline.com/blogs/mocap-news/third-person-shooter-animation-guide)

### Inferences
- At 3-15 m in a browser game rendered at low resolution, a gun-state reads through **silhouette changes of the arms and gun**, not
  through finger or face detail:
  - **lowered**: the gun pointing at the floor, elbows in;
  - **raised / hip**: gun level at the chest;
  - **ADS**: gun at the eye, the head canted onto the stock or sights, elbows up and out, the body bladed;
  - **reloading**: the gun tilted with the off hand moving below or beside it.
  Each pose should be pushed further than a realistic one (Gibson's point), and checked from the front, which is the view the
  opponent actually gets (the Wuyang point).
- Non-animation channels carry state cheaply and reliably, and the Valorant clarity philosophy supports them:
  - the muzzle flash (the old game already enforces a pixel floor on crew flashes, CLAUDE.md "The crew's muzzle flash" `minPx`);
  - the reload sound from the opponent's position;
  - a laser or sight glint when ADS (optional).
- Build first-person and third-person animation separately (Overwatch). LICKS' own view arms and the opponent's body should not
  share clips.

### Gaps
- No primary source found (GDC Vault not reachable) that specifically documents third-person ADS or reload readability in CS2,
  Valorant, Lyra or indie shooters. The Lyra project's specific animation-layer setup was not documented in the results: only Unreal's
  generic Aim Offset docs.
- No numeric guidance found (e.g. minimum pixel size of the gun at 15 m).

## How are aim offsets done cheaply (additive poses, bone rotation split across spine)?

### Takeaway
The industry standard (Unreal / Lyra lineage) is an **Aim Offset**: a 2D blend space of *additive* poses (yaw x pitch), made in mesh
space against a base aim pose and laid over locomotion. three.js r128 has the primitives: `AnimationUtils.makeClipAdditive` and
`AdditiveAnimationBlendMode`. The cheapest route is procedural: split the pitch (and the leftover yaw) rotation across the spine
bones and the head after the mixer runs.

### Cited Findings
- "An Aim Offset is a type of Blend Space in which the animation samples are additive", typically for multi-directional weapon
  aiming, applied on top of a base pose. — [Epic, Aim Offset in Unreal Engine](https://dev.epicgames.com/documentation/en-us/unreal-engine/aim-offset-in-unreal-engine)
- Samples must use Additive Anim Type **Mesh Space**, not Local Space, because local-space additives produce leaning artifacts. The base
  pose is a selected frame of a base aim animation (e.g. Idle_Rifle_Hip). — [Epic, Creating an Aim Offset](https://dev.epicgames.com/documentation/en-us/unreal-engine/creating-an-aim-offset-in-unreal-engine)
- Wrong base poses or non-additive inputs "can cause the entire animation to get really busted". — [Unreal forum](https://forums.unrealengine.com/t/aim-offset-is-messed-up-when-blended-with-idle/301767)
- three.js r128 `AnimationUtils` defines `makeClipAdditive(targetClip, referenceFrame = 0, referenceClip = targetClip, fps = 30)` and
  `subclip(sourceClip, name, startFrame, endFrame, fps = 30)`. — [three.js r128 source, AnimationUtils.js](https://raw.githubusercontent.com/mrdoob/three.js/r128/src/animation/AnimationUtils.js)
- `makeClipAdditive` is mandatory before using `AdditiveAnimationBlendMode`: it makes each track relative to the reference frame. The
  official example is `webgl_animation_skinning_additive_blending`. — [three.js forum](https://discourse.threejs.org/t/how-to-use-the-makeclipadditive-method/18419); [blendMode guide](https://salivity.github.io/three.js/article/three-js-additive-animations-and-blendmode-guide)
- The drill-city codebase already plays additive layers on Mixamo clips in three r128: the mask-up is an additive layer over the pistol
  idle (CLAUDE.md "The mask-up": `made/mask-on` "played additively over the pistol idle", characters.js leaves additive layers alone in
  its fades). It also already does procedural post-clip arm IK: Lug Nut's `poseShield`, two-bone IK after his clip each frame.
  — local `/home/user/drill-city/CLAUDE.md`, `/home/user/drill-city/assets/models/animations/jackals/README.md`

### Inferences
- **Cheapest working aim for LICKS (no new clips):**
  1. Play the locomotion or aim clip.
  2. After `mixer.update`, add the pitch as rotations about the character's right axis across Spine / Spine1 / Spine2 / Neck / Head.
     A common split is about 0.2 / 0.25 / 0.3 / 0.1 / 0.15 of the pitch.
  3. Turn the whole body to the yaw, with the leftover yaw spread the same way and a turn-in-place step past about 60-90 degrees.
  This is unsourced common practice, and the split numbers are a starting guess.
- **Upgrade path:** author or pick 3-5 additive aim poses (up / mid / down, optionally left / right) from Mixamo single frames:
  - `makeClipAdditive` against the base aim frame;
  - three actions with `AdditiveAnimationBlendMode`, cross-weighted by pitch.
  three's additive is effectively local-space per bone, not Unreal's mesh space, so the leaning artifacts Epic warns about can appear.
  The procedural spine split avoids that.
- Network: replicate one quantised pitch (and yaw) per tick and smooth it on the receiver. The aim offset makes the opponent's head
  track where they actually look, which is a strong readability cue in a 1v1.
- Foot IK and look-at IK are secondary for a flat-floored house. Foot sliding matters more; drill-city already scales the walk clip's
  playback to speed (CLAUDE.md "Opp locomotion").

### Gaps
- No verified source on Lyra's exact aim offset layers or on CS2's or Valorant's third-person aim implementation.
- three.js r128 has no built-in mesh-space additive or two-bone IK. That would be custom code; the CCDIKSolver example exists in
  three's examples but was not verified for r128 here.

## Minimum clip list for a pistol/rifle duel character?

### Takeaway
No talk gives a canonical "minimum set". The drill-city crew already ships a near-complete Mixamo set on one rig: pistol and rifle
idle, walk and run in 4 directions, an 8-way run and walk, crouch walks, reloads, shooting, hit and death, kick, pickup and vault.
LICKS' minimum is a subset of these plus a bag-carry, a door kick and a melee or taunt.

### Cited Findings
- The crew clip folder already has, per file name, all from Mixamo on the crew rig:
  - pistol: `pistol-idle`, `pistol-walk`, `pistol-walk-back`, `pistol-strafe-left/right`, `pistol-run`, `pistol-crouch`, `pistol-shoot`;
  - rifle: `rifle-idle`, `rifle-walk(-back)`, `rifle-strafe-left/right`, `rifle-crouch-idle`, `rifle-shoot`, `rifle-reload`, `rifle-hit-heavy`;
  - crouch: `crouch-walk(-left/right)`, `crouch-to-stand`, `crouch-death`;
  - death and hit: `death1..3`, `hit`, `hit-side`, `walking-hit-reaction`;
  - draw: `draw-pistol`, `draw-rifle`.
  — local `/home/user/drill-city/assets/models/animations/`
- The Jackal folder adds:
  - the `loco-*` 8-way set: run and walk forward, back and diagonals, crouching walks in 8 directions, turns, and pistol run and walk
    backward and strafes;
  - `reload-walk`, `reload-crouch`, `rifle-aim-idle`, `rifle-run`, `head-hit`, `duck`, `dodge-left/right`;
  - `player-kick` (door kick), `player-pickup`, `player-vault`, `quick-turn`, `shotgun-pump-fire`.
  Download settings: "FBX, without skin, 30 fps, keyframe reduction none", In Place, Mirror for the other side.
  — local `/home/user/drill-city/assets/models/animations/jackals/` and its README.md
- Unreal: aim offsets layer over locomotion, so you need only one base aim pose per gun family plus additive samples, not aimed
  versions of every move. — [Epic Aim Offset docs](https://dev.epicgames.com/documentation/en-us/unreal-engine/aim-offset-in-unreal-engine)
- Commercial packs show the "full" scale: Rifle Locomotion Pro is 403 animations and poses. A Pistol Locomotion Pack is built from
  cycles, starts, stops and turns. — [Fab, Rifle Locomotion Pro](https://www.fab.com/listings/7dead42b-fd1a-4b5e-9189-4780fa0aaffc); [Fab, Pistol Locomotion Pack](https://www.fab.com/listings/da3b5cae-054a-4a5e-906c-8413c5b59126)

### Inferences
Proposed minimum per gun family (pistol, rifle). About 25-30 clips total, most already in the repo:

| Group | Clips |
|---|---|
| Idle and aim | relaxed / lowered idle, aim idle (base pose for the aim offset), ADS idle (could be the aim idle plus a procedural head cant and gun raise) |
| Locomotion | walk F / B / L / R (diagonals by blending neighbours), run F (with strafes reused at speed), crouch idle and crouch walk in 4 directions |
| Weapon actions | fire (additive upper body or a short one-shot), reload standing, swap / draw |
| Hit and death | hit react front, hit react back or side, 2 deaths |
| LICKS-specific | door kick (`player-kick` exists), carry-bag walk and run (upper-body layer over locomotion), bag pickup (`player-pickup` exists), jump / vault (`player-vault` exists), 1 taunt (`taunt.fbx` exists) |

- Upper / lower split is the key multiplier:
  - legs from locomotion;
  - upper body from a gun-state layer: lowered / aim / ADS / reload / carry-bag;
  - per-bone weights via separate clips filtered to the spine-up tracks.
  This gives every move x every gun state without authoring combinations. three r128 can do it by stripping tracks from a clip copy
  (as drill-city's "made" layers already do).

### Gaps
- Mixamo's own catalog for "carry heavy box / bag walk" was not verified online (mixamo.com is a logged-in app). Search terms to try:
  "Carrying", "Box Walk", "Heavy Walk". It probably exists, given Mixamo's well-known "Carry" clips, but this is unconfirmed.
- No verified indie shooter postmortem with an explicit clip count.

## Mixamo coverage, licence, rig compatibility and three.js r128 retarget path?

### Takeaway
Mixamo's FAQ allows royalty-free use of its characters and animations in commercial games with no credit required. Shipping the raw
FBX as an extractable asset or as a pack is the restricted case. It needs a free Adobe account. The cleanest path for LICKS is
already set up: upload the tracksuit OBJ to Mixamo's auto-rigger, which gives a `mixamorig:*` rig identical to the crew clips. The
clips then apply with no retargeting. Runtime `SkeletonUtils.retargetClip` exists in r128 but is buggy and bakes per-frame, so
retarget offline if you must.

### Cited Findings
- Official FAQ: characters and animations are usable "royalty free for personal, commercial, and non-profit projects including
  creating video games". Credit is welcome but "not required". — [Adobe Mixamo FAQ](https://helpx.adobe.com/au/creative-cloud/faq/mixamo-faq.html) (via search snippet; the page itself was blocked from this session)
- An Adobe community FAQ post lists as not permitted: blueprints, templates or asset packages for game engines that "redistribute
  character or animation raw files as the product". — [Adobe Community, Mixamo FAQ: licensing](https://community.adobe.com/t5/mixamo-discussions/mixamo-faq-licensing-royalties-ownership-eula-and-tos/td-p/13234775)
- An itch.io reading of the same terms: you can sell a game made with them, but you may not distribute the downloaded FBX files. — [itch.io post](https://itch.io/post/7765268)
- A community comment from 2022 (not official) says Mixamo receives no new content: "nothing is being added to Mixamo and what you see
  is all there is". The catalog is frozen; an 8-way rifle pack exists, an 8-way pistol pack did not. — [Adobe Community thread](https://community.adobe.com/questions-696/8-way-support-for-multiple-stances-and-equipped-no-equipped-items-589229)
- Local pipeline:
  - The Mixamo upload zip is `assets/models/characters/licks/mixamo/tracksuit-<blue|red>.zip`.
  - Choose Standard Skeleton (65) for finger bones.
  - The result is "a Mixamo rig (`mixamorig:*`), the same rig the old game's crew clips use".
  - The rigged GLB instead uses Battle Royale's own 49-bone names (`Root`, `Hips`, `Thumb_01..03_L`, `IndexFinger_01..04_L`,
    `Finger_01..04_L`); it needs a name map (`BR_TO_GW` in `tools/jackal-outfits/br/page.js`) or a bake (`tools/jackal-outfits/bake-looks.mjs`).
  — local `/tmp/claude-0/s/901537240119/scratchpad/PLAYER_MODELS.md`
- If source and target share exactly the same bones, a clip applies directly. `retarget` / `retargetClip` are only for different
  skeletons. — [three.js forum](https://discourse.threejs.org/t/retargeting-animation-to-mixamo-rig/6172)
- r128 `SkeletonUtils.retargetClip(target, source, clip, options)`:
  - resamples at `fps` (default 30) by calling `retarget` per frame;
  - outputs only hip position and bone quaternions, matched by name through `options.names` (target name to source name);
  - options include `hip`, `preserveHipPosition` and `useFirstFramePosition`.
  — [three.js r128 SkeletonUtils.js](https://raw.githubusercontent.com/mrdoob/three.js/r128/examples/jsm/utils/SkeletonUtils.js)
- Users report `retarget` and `retargetClip` giving distorted output even between identical Mixamo rigs (inverted feet, backward hands),
  and a community fix thread exists (May 2024). — [three.js forum, fixing retarget](https://discourse.threejs.org/t/fixing-skeletonutils-retarget-and-retargetclip-functions/65149); [inverted feet thread](https://discourse.threejs.org/t/skeletonutils-retarget-doesnt-work-with-mixamorig-skeleton-inverted-feet-backward-hands/54892)
- `retargetClip` output must be played on a mixer created on the SkinnedMesh itself, not an ancestor. — [three.js forum](https://discourse.threejs.org/t/retargeting-animation-to-mixamo-rig/6172/6)

### Inferences
- **Recommended path:** auto-rig the tracksuit on Mixamo, which keeps the Mixamo rig. Then:
  - the crew's 100+ existing clips plus new downloads apply by name with zero retargeting, reusing characters.js's blended locomotion;
  - you lose Battle Royale's 49-bone rig and the custom finger-bone placement for the FPV hands;
  - the third-person body's fingers barely matter at 3-15 m.
- **If keeping the BR rig:**
  - retarget offline: Blender with a retarget add-on, or a Node script with r128's `retargetClip` and the `BR_TO_GW` map, baked to
    clip JSON as drill-city already bakes Jackal clips (`node tools/crew-clips/bake-jackal-clips.mjs`);
  - never retarget at runtime on weak laptops.
- **Licence practicality:** ship clips converted to three's AnimationClip JSON or a binary inside the game bundle (as drill-city does),
  not raw Mixamo FBX in a public folder. This matches the "not easily extractable" reading. It is not a legal opinion.

### Gaps
- The official Adobe Terms of Use text on redistribution was not retrieved: the helpx and Adobe ToS pages were blocked from this
  network. Confirm the exact wording.
- Whether Mixamo still requires an Adobe ID with a paid plan: the FAQ snippet says free, but this was not re-verified for late 2026.
- No 2025-2026 confirmation of Mixamo's service status.

## Alternatives, and AI/video mocap tools' current state (2025-2026) and cost?

### Takeaway
For a solo owner:
- Quaternius's CC0 Universal Animation Library 1 and 2 (about 250 clips, one humanoid rig, commercial OK) are the free alternative,
  but their weapon coverage is unverified.
- Synty's ANIMATION Base Locomotion ($69.99) is unarmed and built for Unity Mecanim.
- Video mocap is cheap per second but needs cleanup: Move One from about $18/month for 60 s, Rokoko Vision 30 s/month free.
- Uthana closed new subscriptions in Aug 2026 (pay-as-you-go instead).
- Cascadeur has a free tier and an Indie plan of about $19/month (conflicting sources).

### Cited Findings
- **Quaternius**:
  - Universal Animation Library: 120+ animations on a universal humanoid rig, CC0 for personal and commercial use; a Source
    download from $14.99. — [itch.io](https://quaternius.itch.io/universal-animation-library); [OpenGameArt](https://opengameart.org/content/universal-animation-library)
  - UAL2: over 130 clips; the free standard version has about 70% of them; CC0. — [Digital Production, Feb 2026](https://digitalproduction.com/2026/02/10/130-animations-one-rig-zero-drama/); [itch.io UAL2](https://quaternius.itch.io/universal-animation-library-2)
- **Synty ANIMATION - Base Locomotion**: $69.99. Idle, crouch and standing movement, masculine and feminine, designed for the Mecanim
  humanoid avatar. Reviewers ask for combat packs, so there is no weapon locomotion in it. — [Synty Store](https://syntystore.com/products/animation-base-locomotion)
- **Uthana**: stopped offering new subscriptions in August 2026, and existing subscribers keep their plans. The API has pay-as-you-go
  billing. Third-party tier prices ($10-$99/month) conflict and are probably stale. — [Uthana pricing](https://uthana.com/pricing); [Uthana API pricing](https://uthana.com/docs/api/pricing); [aisotools (third-party)](https://aisotools.com/pricing/uthana)
- **The old game already used Uthana** for THE DROP's crowd clips, carried onto the crew rig by `tools/crew-clips/drop-crowd.mjs`. — local `/home/user/drill-city/CLAUDE.md`
- **Move.ai Move One** (single-phone video mocap):
  - Plans: Starter $18/month for 60 credits, Standard $48/month for 180, Plus $225/month for 240, Advanced $490/month for 700.
  - 1 credit = 1 person for 1 second.
  - Free users are capped at 30 s videos, paid at 60 s.
  - A different help-center page lists other tiers (Starter $15 for 180 credits), so the pricing is in flux.
  — [Move docs, Move One pricing](https://docs.move.ai/knowledge/move-one-pricing); [Move help center](https://help.move.ai/en/articles/8851451-move-one-pricing)
- **Rokoko Vision** (video mocap, version 3.0): 30 s a month free under Rokoko Create; paid tiers listed as $20 and $50 a month
  billed yearly (which product they cover is unclear); aggregators say $25. — [Rokoko Vision](https://rokoko.com/products/video); [Rokoko pricing](https://rokoko.com/pricing/); [Capterra](https://www.capterra.com/p/10014709/Rokoko-Vision/)
- **Cascadeur** (AI-assisted keyframing and physics):
  - a free tier;
  - Indie listed at $19 a month, with annual Indie, Pro and Teams plans reportedly removed 2026-11-04 (unverified);
  - yearly Pro and Indie licences become perpetual after one year.
  — [Toolradar](https://toolradar.com/tools/cascadeur/pricing); [Cascadeur licensing FAQ](https://cascadeur.com/blog/general/cascadeurs-new-licensing-structure-comprehensive-faq); [Cascadeur plans](https://cascadeur.com/plans)

### Inferences
- **Priority order for LICKS:**
  1. Mixamo: free, already matched to the crew rig and the tracksuit's Mixamo upload.
  2. The repo's existing crew clips.
  3. Gap fillers: Cascadeur's free tier to key a goofy taunt, a bag-carry or a door-kick variant onto the Mixamo rig; or a phone
     video through Move One or Rokoko Vision for comedic, owner-performed clips (seconds of capture are cheap).
  4. Quaternius CC0 if a non-Mixamo licence is ever needed. It is on a different rig, so it needs an offline retarget.
- Video mocap output needs foot-lock and noise cleanup. Budget cleanup time (Cascadeur or Blender) per clip; this is general
  practice, not sourced here.

### Gaps
- Quaternius pack contents (whether it has pistol or rifle aiming, reload, carry or kick) were not verified: quaternius.com was
  blocked from this session.
- Uthana's pay-as-you-go per-second rates were not retrieved.
- No official 2026 Cascadeur price confirmed on cascadeur.com.
- Kenney's animation offerings were not researched (time limit). Kenney's characters are generally CC0 but have small clip sets;
  this is unverified.
