# Guns

- `castlebravo/HiPoint.json` / `.bin` (baked by `tools/bake-guns.mjs`): "Low-Poly Hi Point C9" by TastyTony
  (https://sketchfab.com/TastyTony), https://sketchfab.com/3d-models/low-poly-hi-point-c9-7d8c20f8669f42cc914abbc982288467,
  CC-BY-4.0 (http://creativecommons.org/licenses/by/4.0/). The Hi-Point C9, the gun a new save starts with
  (`src/gunModels.js` `PACK_GUNS.c9`). Changes: posed by its rig and split into slide, frame, barrel, trigger and magazine
  parts, turned into the game's gun frame and scaled to a real C9's length (17.15 cm), its colours baked into vertex colours.
  The source is `assets/incoming/hipoint-c9/low_poly_hi_point_c9.glb`.
- `castlebravo/SKS.json` / `.bin` (baked by `tools/bake-guns.mjs`): "Low-Poly SKS" by TastyTony (https://sketchfab.com/TastyTony),
  https://sketchfab.com/3d-models/low-poly-sks-7d7a27cf2c7a45ceb671701c8fa7c2e9, CC-BY-4.0
  (http://creativecommons.org/licenses/by/4.0/). THE SURPLUS 45 (`src/gunModels.js` `PACK_GUNS.sks`). Changes: posed by its
  rig and split into stock, receiver, barrel, dust cover, bolt, trigger and front post parts, turned into the game's gun frame
  and scaled to a real SKS's length (1.02 m), recoloured to the game's AK (its wood and its three steels), its fixed magazine
  and the rounds in it removed and the game's AK magazine, cut down to a 10-round length, put in its place. The source is
  `assets/incoming/sks/low_poly_sks.glb`.
- `castlebravo/Beretta.json` / `.bin` (baked by `tools/bake-guns.mjs`): "Beretta M9 (Low-Poly)" by GoldbergR
  (https://sketchfab.com/GoldbergR), https://sketchfab.com/3d-models/beretta-m9-low-poly-0738a010879c4622858e738751c02b19,
  CC-BY-4.0 (http://creativecommons.org/licenses/by/4.0/). The Beretta 92FS (`src/gunModels.js` `PACK_GUNS.m9`). Changes:
  split into slide, frame, grips, barrel, magazine, hammer and trigger parts, scaled to a real M9's length (21.7 cm), its colours
  replaced by the CASTLE BRAVO palette's swatches and baked into vertex colours, the loose 9 mm round removed. The source is
  `assets/incoming/beretta-m9/low_poly_beretta_m9.glb`.
- `castlebravo/Remington870.json` / `.bin` (baked by `tools/bake-guns.mjs`): "Remington 870 Shotgun" by Milin Andrei
  (https://sketchfab.com/milinam2002), https://sketchfab.com/3d-models/remington-870-shotgun-6db0ad4764d14eee8f063eea3600071b,
  CC-BY-4.0 (http://creativecommons.org/licenses/by/4.0/). THE 870 EXPRESS (`src/gunModels.js` `PACK_GUNS.r870`). Changes: split
  into receiver, barrel, stock, fore-end (with its action bars), bolt, trigger, sights and bead parts, scaled to a real 870 Express
  Tactical's length (0.978 m), its textured colours replaced by the CASTLE BRAVO palette's swatches (one a part) and baked into
  vertex colours, the bead raised onto the ghost ring's eye line at load (`R870_IRONS`). The source is
  `assets/incoming/remington-870/remington_870_shotgun.glb`.
- `castlebravo/Zastava.json` / `.bin` (baked by `tools/bake-guns.mjs`): "Zastava M75 Coach Gun" by thecalcman
  (https://sketchfab.com/calcman), https://sketchfab.com/3d-models/zastava-m75-coach-gun-4464f3e94c134959ad52ea06cf391c82, under the
  **Sketchfab Standard licence** (https://sketchfab.com/licenses), not Creative Commons: the owner to confirm he holds it before it
  ships. THE COACH 12. Each triangle recoloured to a CASTLE BRAVO swatch by its texture (wood the AK's, steel the pack's greys). The
  source is `assets/incoming/zastava-m75/zastava_m75_coach_gun.glb`.
- `castlebravo/Remington1100.json` / `.bin` (baked by `tools/bake-guns.mjs`): "Remington Model 1100 20GA" by calico16
  (https://sketchfab.com/calico16), https://sketchfab.com/3d-models/remington-model-1100-20ga-0dc8fea1e24246749f080263427afcc4,
  licensed CC-BY 4.0 (http://creativecommons.org/licenses/by/4.0/). THE BIRD GUN. Modified: CASTLE BRAVO swatches by mesh, the slug
  barrel's rifle sights removed, the barrel lengthened to 26", a vent rib and bead added. The source is
  `assets/incoming/remington-1100/remington_model_1100_20ga.glb`.
- `castlebravo/Mac10.json` / `.bin`: the MAC-10, CASTLE BRAVO's `Pistol_P` (Unity Asset Store, standard EULA; the owner's
  upload with its pack's palette, `assets/incoming/mac10/`), baked like the other pack guns; its rear notch's teeth and front
  post made thinner and taller at load (`MAC10_IRONS`).

The other guns are CASTLE BRAVO pack models (Unity Asset Store, standard EULA) and POLYGON Gang Warfare's revolver (Synty);
see `assets/CATALOG.md`.
