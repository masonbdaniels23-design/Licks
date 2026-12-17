# First-person arms

The arms the game draws are one rig, `playerArms.json + .bin`, baked by `tools/bake-player-arms.mjs`: the player's own arms
and sleeves (`assets/models/characters/player.fbx`, Synty POLYGON Gang Warfare, under the owner's Synty licence) with the human
hands and the wrist end of the lower arms of Synty's SIDEKICK Characters starter pack (`SK_HUMN_BASE_01_15HNDL_HU01` / `16HNDR`, `13ALWL` / `14ALWR`, from
`assets/incoming/new-arms-and-hands-synty/`, under the owner's Synty licence) at the wrists, and every animation of the rigs
below retargeted onto that skeleton (their hands' and arms' moves, their guns' moves). The rigs' own meshes and textures
are not shipped; their animations are, inside `playerArms.bin`.

The rigs are CC-BY-4.0 (http://creativecommons.org/licenses/by/4.0/):

- `fpsArms.glb`: "FPS Animations LowPoly MP5" by Cransh
  (https://sketchfab.com/ccransh),
  https://sketchfab.com/3d-models/fps-animations-lowpoly-mp5-568f00dd76944baaa5eae1a1cc871423
  (its idle, fire, reload and draw: the rifles)
- `fpsPistolArms.glb`: "heavy pistol animated" by DJMaesen
  (https://sketchfab.com/bumstrum),
  https://sketchfab.com/3d-models/heavy-pistol-animated-b7c78c533ced40cd986c44594b778ed6
  (its idle, fire, reload and draw: the pistols and SMGs)
- `magnum.glb`: "Animated Magnum" by JUST
  (https://sketchfab.com/teenjust500),
  https://sketchfab.com/3d-models/animated-magnum-643b9d61ff49407b84ead78eaf815252
  (its five clips: the .357's draw, shot, reload, inspect and holster; only its skeleton and clips are kept here)

Since 11-22 the shipped hands are the owner's own low-poly hand (`assets/incoming/hand-lowpoly/hand4.fbx`, the owner's model) in
SIDEKICK's place, and the pistols' clips (all but the .357's) are, in place of the heavy pistol's:

- "Pistol Animated" by DJMaesen (https://sketchfab.com/bumstrum),
  https://sketchfab.com/3d-models/pistol-animated-f4d14fe2e7d94070afe730ab99458714, **CC-BY-NC 4.0**
  (http://creativecommons.org/licenses/by-nc/4.0/: non-commercial, as THE PRESIDENT's model; `assets/incoming/pistol-animated/`:
  its Idle, Fire, ReloadClip and Weild clips, inside `playerArms.bin`; its meshes are not shipped)

THE SURPLUS 45's arms are DJMaesen's second "rifle animated" (CC-BY 4.0,
https://sketchfab.com/3d-models/rifle-animated-452f1533cdf74333aefe53b85050ddc3, `assets/incoming/rifle-animated/rifle_animated_1.glb`:
its shot, reload, draw and idle, inside `playerArms.bin`; its meshes are not shipped). The first "rifle animated"
(https://sketchfab.com/3d-models/rifle-animated-90bcf5760adb4fae862288d776f51083, CC-BY 4.0, `rifle_animated.glb`) is kept beside it, unused.

(`node tools/bake-player-arms.mjs` bakes these by default; `ARMS_HAND=sidekick ARMS_PACK=old ARMS_HAND_SCALE1=0` the old hands.)

Two more are the owner's downloads, kept in `assets/incoming/` (CREDITS.md beside each), also CC-BY-4.0:

- "M4 - FPS Weapon Animations Pack (v.1)" by BarcodeGames (https://sketchfab.com/barcodegames),
  https://sketchfab.com/3d-models/m4-fps-weapon-animations-pack-v1-662fc74dda2646cfb48fc610705768ef
  (`assets/incoming/m4-fps/`: the rifles' arms, its draw, hold, shot and reload, its hands' grip as animated; the Uzi's
  second hand under its handguard)
- "Pistol 43 Tactical | FPS Animations" by Vlasov Daniil (https://sketchfab.com/dan741vlasov),
  https://sketchfab.com/3d-models/pistol-43-tactical-fps-animations-1a4c9d15818a4522aedbeb70919a17da
  (`assets/incoming/pistol-43/`: the pistols' gun hand, its right hand's hold on its Glock 43)

And one by DJMaesen (https://sketchfab.com/bumstrum), CC-BY-NC-4.0 (non-commercial, as his "Pistol Animated"):

- "Shotgun Animated", https://sketchfab.com/3d-models/shotgun-animated-963e540358b84ca9b72a5e4d59acd57c
  (`assets/incoming/shotgun-animated/`: THE 870 EXPRESS's arms, its shot, pump, shell-by-shell reload and draw, its hands as animated)

The GLBs here are the bake's sources, cut down from the downloads in `source/` by `tools/slim-arms.mjs` (only the clips the
game plays and the arms' colour map at 128 px; the magnum's nodes, clips and joint bind poses only). Same licence and credits.
