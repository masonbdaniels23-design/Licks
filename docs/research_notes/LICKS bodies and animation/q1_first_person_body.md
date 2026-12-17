# First-person view and the player's own body in shooters (for LICKS)

Research notes as of 2026-12-17. **Method caveat:** this session's network allowed web *search* but blocked *fetching* most primary hosts (gamedeveloper.com, technology.riotgames.com, dev.epicgames.com, unrealengine.com, discourse.threejs.org all failed DNS). So most findings below come from search-result summaries of the cited pages, not full reads. Where a claim leans on one community post, it says so. Items the writer should treat as unsourced background are under **Inferences** or **Gaps**, never in Cited Findings. To fetch the primaries, those domains have to be allowed in the session's network settings.

Local context used (repo files, not web): LICKS's pillars are "a heavy gun, handled by hand" (raise, recoil, reload, counting shots), free aim where the gun trails the view by up to 3-5 degrees, gun states LOW / HIP / SIGHTS, no jump / lean / slide, plus a 0.8 s scripted climb (`docs/LICKS_GAMEPLAY.md` sections 0-3). The look is PSX/PS2 at a low internal resolution, and it must run on integrated-graphics laptops (`docs/LICKS_BRIEF.md`). The existing game already draws a separate first-person arms rig at 0.15 scale a few cm from the eye, with its own near plane, and skins it near the eye relative to an anchor (`CLAUDE.md`: `viewArms.js`, `core/skinAnchor.js`). The new tracksuit model (Battle Royale's Sporty Male, 2,906 triangles, 49 bones) carries the FPV hand, skinned to its hand bones (`/tmp/claude-0/s/901537240119/scratchpad/PLAYER_MODELS.md`).

## How do CS2 / Valorant / Siege / Apex render viewmodels, and what do they give up?

### Takeaway
The arena shooters render a separate first-person arms+gun model ("viewmodel") at its own FOV, and often in a separate depth pass, so it never clips into walls and animators control its framing. Other players see a different third-person model. The cost is a disconnect between what you see and what others see, viewmodel settings that become competitive knobs, and no body, legs or real self-shadow unless extra meshes are added.

### Cited Findings
- Rendering first-person meshes at a separate FOV from the camera is "a common technique many first-person games use". It lets animators animate at a fixed FOV while designers change the camera FOV freely. — [Unreal forums tutorial](https://forums.unrealengine.com/t/render-your-first-person-arms-weapons-at-a-separate-fov-than-your-camera-fov/237944)
- Source engine (CS lineage) renders first-person weapons on a separate layer, which avoids wall clipping; Unreal lacks this by default. — [Unreal Answers: weapon through walls](https://answers.unrealengine.com/questions/156115/view.html)
- In CS, `viewmodel_fov` changes how much of the weapon model you see, not how much of the play space is visible. The guides cite 68 as the maximum. — [win.gg](https://win.gg/news/you-can-get-a-real-advantage-by-customizing-your-viewmodel-in-csgo/); [bo3.gg](https://bo3.gg/articles/all-counter-strike-2-fov-and-viewmodel-commands-explained); [totalcsgo](https://totalcsgo.com/commands/categories/fov-and-viewmodel)
- Whether viewmodel tweaks give a real competitive edge is disputed. Some guides call it mostly placebo; others recommend moving the gun to the side opposite the dominant eye. Sources also disagree on whether `cl_righthand` still works in CS2. — [white.market guide](https://white.market/blog/guides/cs2-viewmodel-settings-the-ultimate-guide-2026); [dignitas](https://dignitas.gg/articles/cs2-best-viewmodel-settings); [esports.net](https://www.esports.net/news/counter-strike/cs2-viewmodel-commands/)
- Riot, on viewmodel options in Valorant:
  - The art "rarely" views first-person weapons and arms from different angles, so a viewmodel option means art has to hold up from those angles.
  - It raises competitive-integrity concerns.
  - Riot gave no date for the option.
  - [Ask VALORANT #8](https://playvalorant.com/en-us/news/game-updates/ask-valorant-8/)
- Valorant's camera FOV is locked at 103 degrees with no slider. — [Sportskeeda](https://www.sportskeeda.com/valorant/valorant-fov-guide-the-best-screen-settings-shooter-2022)
- Each Valorant map has a single static directional light that can cast dynamic shadows on the first-person arms and weapons. This is a deliberate first-person lighting choice. — [Unreal Engine tech blog: VALORANT's foundation](https://www.unrealengine.com/tech-blog/valorant-s-foundation-is-unreal-engine)
- Apex Legends' first-person animation used "mouth cameras", a camera placed at the character's mouth rather than the eyes, per a GDC 2024 write-up. I read only the title and snippet. — [Game Developer: the secret to Apex Legends' first-person animation](https://gamedeveloper.com/art/the-secret-to-apex-legends-gorgeous-first-person-animation-mouth-cameras)
- Apex players report a skin whose shadow is wrong only in first person. That suggests the first-person shadow comes from a separate, first-person-specific setup, though it is an inference from a bug report. — [EA forums: Horizon shadow skin bug](https://forums.ea.com/discussions/apex-legends-feedback-en/horizon-shadow-skin-bug/8582051)
- Giant Bomb: many older games hid the player's body and used separate first-person models, often lower quality, to hold frame rate. — [Giant Bomb: Full Body Awareness](https://giantbomb.com/wiki/Concepts/Full_Body_Awareness)
- Unreal Engine 5.5 added native "First Person Rendering":
  - A separate first-person FOV and a "First Person Scale" squash first-person primitives toward the camera to avoid clipping.
  - It reshapes geometry rather than using a separate pass.
  - It is turned on by camera flags plus a FirstPerson primitive type.
  - [Epic docs](https://dev.epicgames.com/documentation/en-us/unreal-engine/first-person-rendering); [80.lv](https://80.lv/articles/unreal-engine-5-5-received-native-first-person-rendering-support)
- Known problems with that feature:
  - Its scale/FOV wasn't applied to the depth prepass, a bug fixed Feb 2025 ([UE-250355](https://issues.unrealengine.com/issue/UE-250355)).
  - Scale fixes short guns but not long rifles. Shrinking enough for a rifle makes the hands clip. One user reported this still in 5.6.1 ([UE forum](https://forums.unrealengine.com/t/first-person-rendering-feature-clipping-issues/2500287)).

### Inferences
- A viewmodel gives:
  - complete authored control of the gun's framing, which is what "gun feel" studios tune;
  - no wall clipping at all with a depth clear;
  - a cheap rig (arms only).

  It gives up:
  - diegetic truth (what your hands do isn't what your opponent sees);
  - body awareness;
  - correct self-shadow;
  - some fairness arguments, because players can tune viewmodel size and position.
- Fixing the viewmodel's FOV and offset for everyone (Valorant-style) removes the fairness question in a friend duel. That fits LICKS's "the same for everyone" lobby rules.

### Gaps
- I could not open Riot's or Valve's own technical write-ups on viewmodel depth/FOV. I found no primary source on Siege's viewmodel pipeline. The claim that Siege and CS2 use depth-range partitioning or a separate pass is unsourced here.

## How do Tarkov / Ready or Not / Arma / Insurgency do true FPP, and what goes wrong?

### Takeaway
"True first person" puts the camera on (or driven by) the same animated body other players see. That gains honest hand/gun placement and body presence, and makes weapon length physical: guns hit walls, so games add lowering or muzzle-raise behaviour. The known problems:
- the gun clipping through walls, or the view seeing through them;
- auto-lowering that fires at the wrong moment;
- desync between body and camera animation;
- motion sickness from head-bone motion.

These games usually add head-bob toggles or filter the head motion.

### Cited Findings
- True first person (TFP) is a camera attached to an animated body rather than a floating camera. The main difficulty is synchronizing two animations during full-body actions (e.g. fall recovery). "Body Awareness" is a synonym. — [Fabrice Piquet, "True First Person Camera in UE4", Game Developer](https://gamedeveloper.com/programming/true-first-person-camera-in-unreal-engine-4) (summary only)
- TFP uses the same model and animation as the third-person model others see. — [UE forum: downsides to true first person](https://forums.unrealengine.com/t/what-are-the-downsides-to-true-first-person/29356)
- Camera placement differs. Arma-style games put the camera in the middle of the head; Ground Branch puts it at the eyes. — [Steam: Ground Branch discussion](https://steamcommunity.com/app/16900/discussions/0/4594180031249377547)
- A common TFP technique is to drive the camera from a skeleton bone while control rotation drives the animation. — [UE forum: First person camera tech](https://forums.unrealengine.com/t/first-person-camera-tech/2670673); [80.lv: realistic FP controller bodycam](https://80.lv/articles/developer-recreates-bodycam-game-using-realistic-first-person-controller)
- An old GameDev.net suggestion for jittery TFP cameras: add some physics or damping to the body so the animated motion doesn't pass straight to the view. — [GameDev.net thread](https://gamedev.net/forums/topic/669278-ways-to-setup-true-first-person-viewpoint/)
- Tarkov reportedly turns wall contact into a feature: the muzzle goes up via IK when you approach a wall. This is a forum claim, not an official BSG statement. — [UE forum: FP rendering clipping thread](https://forums.unrealengine.com/t/first-person-rendering-feature-clipping-issues/2500287/7)
- Arma 3 bug reports:
  - With a raised weapon you can sprint against a wall and see through it in first person ([BI feedback T129197](https://feedback.bistudio.com/T129197)).
  - One proposal is to shorten the weapon's collision to about 3/4 of its length ([BI feedback](https://feedback.bistudio.com/T115935)).
- Arma mod "Tactical Position Ready" adds weapon obstacle avoidance: weapon length decides whether a wall triggers the ready (lowered) stance. — [Bohemia forums](https://forums.bohemia.net/forums/topic/216733-in-game-animations-mod-tactical-position-ready-by-patch-laxemann)
- Ready or Not lowers the weapon automatically when something with collision is near (walls, objects, NPCs, players). This is a player explanation, unofficial ([Steam discussion](https://steamcommunity.com/app/1144200/discussions/0/4036979087649568289)). Players complain the gun lifts at the wrong moment when peeking a door and they die ([Steam discussion](https://steamcommunity.com/app/1144200/discussions/0/4035852333642704552)).
- Generic fixes for gun-in-wall:
  - Trace forward and raise or lower the weapon by animation when the trace hits ([UE Answers](https://answers.unrealengine.com/questions/156115/view.html); [Godot forum](https://forum.godotengine.org/t/how-to-stop-gun-from-clipping-through-walls/101990)).
  - Use IK to push the weapon back ([Urho thread](https://urho4d.github.io/t/using-ik-to-deal-with-mesh-collision-how-to-detect-and-rotate/7291)).
- Insurgency: Sandstorm has a "View Bob" toggle that players prone to motion sickness are advised to turn off ([gamersdecide](https://gamersdecide.com/articles/insurgency-sandstorm-best-settings)). The game ties weapon sway to stamina ([Xbox Wire](https://news.xbox.com/en-us/2021/09/13/creating-immersion-and-intensity-in-insurgency-sandstorm/)). Players complain that camera and weapon shake together on recoil ([Steam](https://steamcommunity.com/app/581320/discussions/0/1644292549024516942)).
- Battlefield 6 players report head bob and camera shake causing nausea. — [EA forums](https://forums.ea.com/discussions/battlefield-6-general-discussion-en/head-bobbing-and-camera-shake-causing-nausea/12760421/replies/12760842)
- Mirror's Edge:
  - DICE found fast first-person movement caused motion sickness quickly, and it lessened with a cleaner, less detailed world. That was part of the reason for the white look ([MTV](https://www.mtv.com/news/1j3myl/ea-discusses-mirrors-edge-sickness-concerns-lack-of-color-green); [Notebookcheck](https://www.notebookcheck.net/Devs-Mirror-s-Edge-s-clean-white-city-a-practical-fix-not-a-pure-artistic-vision.1208014.0.html)).
  - Owen O'Brien said they aimed to simulate the eyes, not the head, and criticised cameras "stuck in the head" moving like robots ([MTV](https://www.mtv.com/news/1j3myl/ea-discusses-mirrors-edge-sickness-concerns-lack-of-color-green)).
  - For Catalyst: "You can't just translate third-person into first and expect it to work". They mocapped with a camera on the actor's head to check how moves read ([EA](https://www.ea.com/news/the-world-from-faiths-perspective)).
- Unrecord / Body Cam-style bodycam looks are recreated with TFP: a camera on an animated body (the GASP character) plus wobble, jolt and zoom hooks. These are community recreations, not the developers' own. — [80.lv tutorial](https://80.lv/articles/tutorial-setting-up-an-unrecord-style-bodycam-effect-in-ue5); [UE forum: BodycamKit](https://forums.unrealengine.com/t/han-interactive-entertaiment-free-bodycam-for-gasp/2874115)
- Simulator sickness is a subset of motion sickness typically experienced in first-person games. — [Wikipedia: Simulator sickness](https://EN.wikipedia.com/wiki/Simulator_sickness)

### Inferences
- In a heavy-gun duel, auto-lowering near walls is a fairness hazard: Ready or Not's door-peek deaths are exactly a duel's corner fight. If LICKS lowers guns near walls, it must be predictable and readable:
  - a fixed trace length per gun;
  - a visible state, e.g. it drops to LOW;
  - and it must not fire during a deliberate peek.

  Better: don't simulate gun length against walls for gameplay at all (keep shots from the eye/muzzle line as now), and render the gun clip-free with a depth-cleared pass.
- Camera-on-head-bone motion multiplies sickness risk on desktop. Mirror's Edge's "simulate the eyes, not the head" is the transferable rule: stabilise the camera, then add authored, toggleable bob.

### Gaps
- No primary BSG source on Tarkov's weapon-length / overlap system.
- No official Ready or Not or NWI statement.
- I could not fetch Piquet's full article for its specific near-clip and head-hiding details.
- No study isolates head bob as a sickness cause; the search returned VR-focused papers only ([Springer](https://link.springer.com/article/10.1007/s10055-022-00634-6)).
- Receiver 2's hand rendering was not researched in the budget.

## What do games do for legs, shadows and body awareness cheaply?

### Takeaway
The cheap standard is a hybrid:
- a first-person-only mesh (arms, maybe legs) for the owner's view;
- a full third-person mesh that is hidden from the owner's camera but still casts the shadow.

Head hiding is done by shrinking the head bone to near zero, or by a headless copy.

### Cited Findings
- Epic's guidance: the shadow-casting primitive is invisible to the owning first-person camera. An advanced setup adds visible legs in first person plus a full character mesh, visible to the world, for casting shadows. — [Epic: First Person Rendering](https://dev.epicgames.com/documentation/en-us/unreal-engine/first-person-rendering) (summary via search)
- Some games use a body mesh visible only to the player, with a full body version used for shadows (TV Tropes cites recent Call of Duty games). — [TV Tropes: First Person Ghost](https://TVTropes.org/pmwiki/pmwiki.php/Main/FirstPersonGhost)
- VRChat's Head Chop scales the head bone (and chosen child bones) to almost 0 so it doesn't block the first-person view. — [VRChat docs: VRC Head Chop](https://creators.vrchat.com/avatars/avatar-components/vrc-headchop)
- In Unreal, hiding the head with "Hide Bone by Name" also kills its shadow. The workaround is a separate mesh with Hidden Shadow on and Visible off. — [UE forum: Hide head but still cast shadow](https://forums.unrealengine.com/t/hide-head-but-still-cast-shadow/390006); [UE forum: beheaded mesh shadow](https://forums.unrealengine.com/t/set-shadow-of-the-head-of-my-beheaded-character-mesh/415191)
- A hidden shadow mesh may stop animating if the engine skips animation for unrendered meshes, a known Unreal gotcha. — [UE forum: Hidden shadow mesh does not play animations](https://forums.unrealengine.com/t/hidden-shadow-mesh-does-not-play-animations/2364699)
- S.T.A.L.K.E.R. (IX-Ray engine) ships a "legs from the first person" feature, i.e. legs-only body awareness added to a viewmodel game. — [IX-Ray docs](https://ixray-team.github.io/ixray-1.6-stcop/en/gameplay/general/legs-from-the-first-person.html)

### Inferences
- LICKS has **no real-time shadow maps** by rule: blob and offset shadows (`CLAUDE.md` Look rules). So the "shadow-only third-person mesh" trick, which needs a shadow map, mostly doesn't apply. The cheap equivalent is to:
  - lay the player's own blob shadow from his bones, as `placeBodyBlob` already does for the crew;
  - and/or project an offset shadow like the hub's `CREW_SHADOW`.

  Body awareness via the shadow is then nearly free.
- Legs when looking down are the main body-awareness payoff in a no-jump, no-slide game. LICKS looks down rarely, so this is low value for TikTok clips compared with the hands and gun, which are always on screen.

### Gaps
- I found no developer statement for Halo Infinite (no legs) or Overwatch. Battlefield's and Apex's shadow and leg setups are unconfirmed by primaries.

## Hybrid approaches and three.js r128 techniques

### Takeaway
In three.js the standard viewmodel is two passes on one renderer:
1. `autoClear = false`;
2. render the world;
3. `clearDepth()`;
4. render the arms+gun (own scene or layer, own camera and FOV).

Hide the owner's own body with layers or a near-zero head bone. Draw the remote players' full body as normal.

### Cited Findings
- Three.js pattern: `renderer.autoClear = false`, render the scene, `renderer.clearDepth()`, then render the gun with its own camera. Reversing the order gave a black screen. — [three.js forum: Rendering a gun on another layer](https://discourse.threejs.org/t/rendering-a-gun-on-another-layer/80805); [three.js forum: always render a mesh on top](https://discourse.threejs.org/t/always-render-an-custom-mesh-on-top/47635)
- Alternative: high `renderOrder` plus `depthTest: false` on the gun material. It loses correct occlusion against smoke and other effects. — [three.js forum](https://discourse.threejs.org/t/always-render-an-custom-mesh-on-top/47635)
- The same depth-clear viewmodel approach is used in PlayCanvas, Defold, Godot and Unreal, so it is engine-agnostic. — [PlayCanvas: layer architecture for FPS weapon](https://forum.playcanvas.com/t/solved-layer-architecture-for-fps-weapon/7660); [Defold forum](https://forum.defold.com/t/how-to-stop-3d-weapon-clipping-solved/81797)
- Hiding part of a skinned avatar in three.js comes up in forum threads (e.g. hiding one hand of a Ready Player Me avatar). — [three.js forum](https://discourse.threejs.org/t/how-to-hide-one-hand-of-a-ready-player-me-avatar/41628)

### Inferences
These are three.js r128 facts from my own knowledge of the API; they need verifying in code.

**Layers**
- `Object3D.layers.set(n)` and `camera.layers.enable(n)` decide what each camera draws.
- Own-body parts go on a layer the local camera doesn't render.
- The viewmodel goes on a layer only the viewmodel camera renders.

**Hiding the head**
- Per-frame head hiding: set the head bone's scale to ~0.001 in the local player's `onBeforeRender` and restore it in `onAfterRender`. Remote views then see the head.
- Per-client is simpler: the local client never needs its own head drawn, so it can just collapse the bone.

**Near-plane tricks**
- The repo already uses its own near plane for the rig (0.15 scale a few cm from the eye) and an anchor-relative skin (`core/skinAnchor.js`). Both carry over.
- A separate viewmodel camera with near ~0.01 and its own FOV (e.g. 55-60° against a world FOV of 75-90°) keeps the gun's apparent size fixed whatever world FOV the player picks.

**Post-processing order**
- The repo's postfx chain (trails, grade, CRT) runs on the composited frame. The viewmodel pass must render into the same target before the trail and grade, or it escapes the PS2 look.
- The existing game already draws the arms in-scene with log depth. A second pass with `clearDepth` is the new step.

**Cost**
- A second render pass for one skinned arms mesh plus a gun is cheap: a few draw calls. That is fine on integrated GPUs.
- Full-body TFP for the local player costs a skinned body (2,906 tris, 49 bones) plus IK to make the hands meet the gun. That is also cheap in GPU terms. The real cost is animation authoring: aim offsets and clip sync, which is LICKS's slowest resource.

**The cheapest hybrid for LICKS**
1. Keep `viewArms.js` as the viewmodel: one depth-cleared pass, fixed FOV and offset for everyone.
2. Use the new tracksuit body (already skinned with the same FPV hand) for the remote players and the TikTok replay or kill-cam.
3. For the local player:
   - draw nothing of the body except its blob/offset shadow, read from the body's bones;
   - optionally draw its legs and torso below the chest (head bone collapsed) when pitch is below about -45°.

**Matching the hands across both views**
- The local viewmodel hand and the remote body's hand are the same mesh (PLAYER_MODELS.md), so the arms look consistent between your view and your opponent's view of you, at no extra art cost.

### Gaps
- I couldn't open the three.js threads in full to quote code. Two things need a quick spike to confirm r128 specifics:
  - that `clearDepth()` works with `logarithmicDepthBuffer: true`;
  - that the frame-trail / postfx target pipeline accepts a second scene render.

## Which fits a heavy-gun duel game best?

### Takeaway
A separate viewmodel (CS/Valorant model), uniform for everyone and depth-cleared, plus a cheap hybrid for body presence (own shadow, optional legs) and a full third-person body for opponents and clips. True FPP's gains (diegetic gun, body awareness) don't pay for its costs in a 1v1 corner duel:
- wall-lowering ambiguity;
- sickness;
- animation sync;
- a slow animation pipeline.

### Cited Findings
- Auto-lowering near collision costs players fights at doors in Ready or Not, the exact situation of an indoor duel. — [Steam discussion](https://steamcommunity.com/app/1144200/discussions/0/4035852333642704552)
- A viewmodel at a separate FOV/layer cannot clip into walls. — [UE Answers on Source](https://answers.unrealengine.com/questions/156115/view.html); [three.js forum](https://discourse.threejs.org/t/rendering-a-gun-on-another-layer/80805)
- Riot keeps the viewmodel uniform partly for competitive integrity. — [Ask VALORANT #8](https://playvalorant.com/en-us/news/game-updates/ask-valorant-8/)
- Head-driven cameras and bob are a recognised sickness source, and shipping games offer a bob toggle. — [MTV / Mirror's Edge](https://www.mtv.com/news/1j3myl/ea-discusses-mirrors-edge-sickness-concerns-lack-of-color-green); [Sandstorm settings guide](https://gamersdecide.com/articles/insurgency-sandstorm-best-settings)
- Unreal's own first-person scale fails for long guns: shrinking a rifle enough makes the hands clip. — [UE forum](https://forums.unrealengine.com/t/first-person-rendering-feature-clipping-issues/2500287)

### Inferences
**Gun feel** is LICKS's pillar, and it lives in the viewmodel. Recommendations:
- Keep the authored raise, trail-behind-view free aim, two-layer recoil and reload rhythm on the separate arms rig, where every frame can be tuned.
- Put the "look layer" (roll, FOV punch, buck) on the viewmodel camera.
- The Draco's length is a free design lever in a viewmodel, but a clipping liability in TFP.

**Fairness in a duel**
- One rule for everyone: same viewmodel FOV and offset, no user tweaks. Shots come from the eye line, or the aim-dot muzzle line, not from a body bone that animation lag could move.
- The opponent sees the third-person body, so make its gun-raise timing match the viewmodel state machine (LOW / HIP / SIGHTS). That way "he's raising" reads from across the room. This is where a shared state, not a shared mesh, gives honesty.

**Wall handling**
- Don't push the gun back for gameplay; render it clip-free.
- If a "gun bumps wall" feel is wanted, make it cosmetic only: a small tuck in the viewmodel within 0.5 m of a wall that never blocks firing. That avoids Ready or Not's door-peek problem.

**Comfort**
- Keep the camera on a stabilised eye point, not the head bone.
- Keep the authored bob and the ACTION MOVIE look slider (already in LICKS_GAMEPLAY 3.3), and add a bob / shake comfort toggle.

**Body awareness, cheaply**
- The player's own bone-driven blob/offset shadow, and optionally legs when looking down.
- Highest clip value: the remote opponent's full tracksuit body and the replay/kill-cam, which are third person anyway.

**Cost estimate** (my estimate, not sourced), for a small AI-assisted team on the existing code:

| Work | Estimate |
|---|---|
| Viewmodel second pass + uniform FOV | ~1-2 sessions |
| Own-body blob/offset shadow from bones | ~1 session |
| Legs-on-look-down with head bone collapsed | ~2-4 sessions, mostly animation sync to walk speed |
| Full TFP with IK hands on gun, aim offsets, wall handling and comfort tuning | many sessions plus a stream of animation fixes; the slow resource LICKS's brief warns about |

### Gaps
- I found no primary data on how much a viewmodel versus TFP changes player-perceived gun feel or sickness rates in desktop (non-VR) shooters.
- Not researched in the budget: Receiver 2's hands (relevant to its manual-reload feel), Body Cam (Reissad), and Unrecord's actual implementation.
