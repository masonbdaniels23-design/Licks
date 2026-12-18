# LICKS look

The graphics direction: what the owner has decided, what's still open, and the look test that shows the options. Gameplay comes
first (CLAUDE.md principle 5); nothing here is in the game yet. **The build reference is `docs/LICKS_GRAPHICS.md`** (the chosen
techniques, prioritised, with numbers and a build order); this file is the history behind it.

## Decided (the owner)
- **The PS2 / PSX identity stays**: low-poly Synty, the 480-line render scaled up unsmoothed, nearest-filtered textures.
- **As impressive as possible inside that identity without hurting performance too much** (12-18): "best possible front end
  work". The reference is a three.js scene lit with pre-baked multi-bounce light, light shafts and bloom (an abandoned pool hall,
  a custom engine on three.js).
- **A glowy CRT vibe**, and clips that can **look like camcorder footage** (12-18).

## Per map (the owner, via the planning session, 12-18)
- Map varieties are open (other houses, places, times of day); the guns lean hood. Night is House 1's look; the baker and the
  post presets stay per map, never hard-wired to one setting (`docs/LICKS_GRAPHICS.md`).

## Night (the owner, 12-18)
- The owner likes magic hour ("really good") and asked how night could be as impressive with a sneakier vibe: light through
  windows and reflective wet ground. Reference shared: a flooded mansion lit by one cold window (taken from it: one cold key light,
  silhouettes against lit openings, a teal-green palette with small warm accents, dust in the light, haze).
- **Night direction: teal-green moonlight and a few warm lamps on inside** (12-18). In the look test: the moon high at the back,
  three lamps inside (living room, kitchen, upstairs), the street and porch lights, the ground wet.

- **Night round 3** (12-18, the owner: "we lowkey have to go with night ... but we have to really nail it"; asked for more
  aggressive moon rays like golden hour's, bluer and less green, warm light shining *out*, e.g. a lit-up bathroom): the moon low and
  strong from the golden sun's side (it rakes through the same windows), blue not teal; inside only the ground-floor bath (bright),
  the living room's standing lamp and the upstairs lamp; every lit pane throws a warm shaft out into the yard (`lampShafts`), with
  dust in it. `node tools/look/bake.mjs --extras` redoes shafts, glows and reflections in seconds without the light bake.
  The owner on round 3 (12-18): **the outside is perfect; the inside too dark** ("not pitch black, you should be able to see
  the colors ... as bright as with the golden hour", keep the contrast); the dust by the window overkill. Done: a neutral
  indoor fill baked onto everything under a roof (`indoorFill`, night only; the porch, being roofed, gets a little too), dust
  cut from 2,500 specks to 450 and dimmer. Raising the auto exposure instead was tried and dropped: it blew out the street.
  Next ideas: lit windows glowing from outside (emissive glass for lit rooms), light spilling through doorways into dark halls,
  the burglars in the shots.

## Leaning (proposed, not yet signed off)
- **Time of day: late golden hour into dusk.** A low orange sun, a purple sky, the lamps just on. Bloom and the CRT glow need bright
  highlights against dark areas; light shafts only exist with a low sun; a dusk home video reads as real camcorder footage; and
  it's still light enough to read blue from red on a phone. Night is the moodiest, but players get hard to read; day is the
  most readable, but the flattest. A night bake of the same house could come later as a second set (+3-5 MB).
- **Baked light, not live light.** The house never moves (but for the doors), so every expensive part (sun shadows, bounce
  light, AO, lamps) is computed once before the game ships and costs a texture or colour lookup in play. Live: only bloom, the
  CRT pass and (maybe) a small shadow for the men.
- From the reference's list: bake the GI, lightmaps, AO and shadows; fake the volumetric shafts with additive cards (one draw
  call); keep HDR, bloom and the tone map; skip screen-space AO, ray-marched volumetrics and planar reflections.

## The look test, second round (12-18): golden, blue hour, night
`node tools/look/bake.mjs [rays] [sub]` now cuts the house's triangles to `sub` metres (0.4: 194k -> 775k triangles, a stand-in
for lightmaps) and bakes all three presets in one run, plus where rain lands (faces up, open sky above). Then `/look.html`
(P cycles presets, F fires a flash). `node tools/look/shots.mjs dir --cells golden:baked-crt,night:baked-cam+flash`.
- Added: wet ground (darker, glossier puddles; every outdoor lamp and lit window reflected as a streak, worked out per pixel, no
  second scene draw); lamp glows (one draw call); dust in the moonlight (one draw call); a muzzle flash that lights the room (one
  shader value; no shadow, so it leaks through walls within 7 m); auto exposure (eyes adjusting; night capped so it stays dark);
  the 4x4 dither into 40 levels; the guide's tube numbers (curve 0.03, trough 0.62, mask 0.88).
- **A correction: the first round's shots had no shadows.** The bake passed arrays to the BVH, which takes `{ x, y, z }`, so no
  ray ever hit (docs/LESSONS.md). With real shadows the bake is much slower: **7.4 min for the three presets at 32 rays** on the
  cut house (1M vertices, 4 cores); 32 rays leave blotchy noise on ceilings. Ship quality (256 rays) would be about an hour on
  this machine, once per layout change. The earlier "1-2 min / 10-15 min" estimates were wrong for the same reason.

## The look test (`look.html`, not the game)
`node tools/look/bake.mjs golden 256` (about 4 s on 4 cores: 334k vertices, 256 rays each, BVH from `src/world/bvh.js`) writes
`assets/look/` (ignored by git); then `npm run dev` and open `/look.html`. Keys 1-5 switch the modes, V the view; drag and
WASD (Q / E) to fly. `node tools/look/shots.mjs [dir] [--tall]` photographs every view in every mode and puts them side by side.

| Mode | What it is |
| --- | --- |
| flat | today's game: unlit, the export's flat face shade |
| flat-crt | today's game through the CRT pass |
| baked | the rough bake: sun with shadows, sky, one bounce, the lamps (`markers.json`) in vertex colours; light-shaft cards from the sunlit windows; bloom, an ACES tone map, a cool lift in the shadows; a dusk sky dome with the sun's disc; light fog |
| baked-crt | the bake through the CRT pass: lines kept as lines, scanlines that bloom on bright rows, a mild curve, RGB mask, colour fringe, warm halation, vignette, grain |
| baked-cam | the bake as camcorder footage: chroma smeared and late, tape line wobble and a rolling band, the head-switch tear at the bottom, noise, REC / SP / battery / PM 7:42 / DEC.18 2004 |

What the rough test shows (12-18):
- The bake alone changes the house most: dark corners, warm window light, lamps that glow.
- The vertex bake's limit: big walls have few vertices, so light and shadow smear across their large triangles (the kitchen's
  wall shows a dark triangle). Sharp window shapes on the floor need **lightmaps** (a second UV set and light textures).
- The CRT and camcorder passes are each one full-screen pass at the end; together with bloom, about 6 small passes at 480 lines.

## Cost
| Piece | Runtime | Load | Dev time |
| --- | --- | --- | --- |
| Vertex bake (this test) | none: replaces the export's vertex colours | +2 MB (RGB16 a vertex), or 0 if baked into the export | done (rough) |
| Lightmaps instead | one more texture lookup on the house | +3-6 MB | 2-3 days (UV2 unwrap, packing, loading) |
| Light-shaft cards | 1 draw call, additive | ~0 | done (rough) |
| Bloom + tone map | ~5 quarter / eighth-res passes, under 1 ms on a real GPU (to measure) | 0 | done (rough) |
| CRT or camcorder pass | 1 full-screen pass | 0 | done (rough) |
| Sky dome | 1 draw call | 0 | done |

## From SLIDE CITY's PSX / CRT guide (the owner shared it 12-18; proposed, not signed off)
Take:
- **Two stages.** Stage A, the game's picture at 480 lines: light, fog, then ordered 4x4 dither and 32-48 levels a channel.
  Stage B, the tube at the screen's own pixels: scanlines, mask, glow. Glow comes from the finished picture. Three views kept
  side by side: RAW, PSX (Stage A only), PSX + CRT.
- **The tube's guardrails.** Scanline trough at least 0.62, gain 1.15-1.35, mask 0.85-1.0, convergence under a texel, curve
  **0-0.02 in play** (the look test's 0.07 is too much for aiming).
- **The interface stays off the tube.** The crosshair, ammo and prompts get no bend, fringe or quantising.
- **Stepped poses for the men** (walk 14-16 poses a second, run 18-24). The simulation, hit capsules and aim stay at full rate.
- **Contact shadows plus a single 512 shadow map** for the dominant light, with only the men casting. Test it: it's the guide's
  path C, and a shadow across a doorway is a fair tell (bots would need to read it too).
- **Shading lift** (albedo soften around 0.2, AO floor around 0.32), so dark tracksuits and sofas still read.
- Measurement on a real GPU: median and p95 frame time, alternating runs.
Drop or defer:
- Street-specific work (hedges, tunnel, pedestrians, sodium lamps).
- Ray-marched shafts (our cards do it).
- Motion trails or tape wobble **in play** (they hurt aim; keep them for clips and kill-cams).
- Per-material wear tiles (big art work; later, if ever).
- Vertex snap: test it at 0.25 at most, never on the gun.
- Two presets, not one dial: **PLAY** (mild tube, flat) and **CLIP** (full CRT or camcorder for replays and kill-cams).

## From the @gardensoon PSX breakdown (the owner shared a write-up 12-18; proposed, not signed off)
- Take: **stepped poses for the burglars** (12-16 a second) with the body's *position* still moving every frame, so the drawn man
  never lags his hit capsules by more than a limb; effects (flash, tracers, brass, shafts) stay full rate; the first-person gun
  stays smooth. **Banded light**: the baked light quantised into about 8 steps with the dither, blended in part (one line in the
  house shader). Normal smoothing on the tracksuit man (he's lit live; the house's light is baked, so it doesn't need it).
- Test only, low: world-space snap on the men (about 1 cm, half strength). Screen-space snap on the house: off or very low (it
  wobbles the walls while you aim). Never on the gun.
- Skip: shrinking textures to 64 px (Synty's palette atlases have no detail to lose; it would blend unrelated swatches; the bake
  already gives the broad painted light); painting new detail tiles (big art work). Keep 480 lines (360 is too coarse to aim at
  range on a phone).
- Already in: the 480-line render, the 4x4 dither into 40 levels, baked light and shadow, the blob shadow.

## The "PSX-Core + Adaptive CRT" master spec (the owner shared it 12-18; evaluated, not signed off)
- Matches what the look test already does: the 480-line picture apart from the tube; a neutral R/G/B split (no tinted taps);
  scanline trough 0.62 and above, no squared colour, no additive flicker; a mask around 0.88-1.0; gain about 1.2-1.3; the
  dual-radius bezel; glow from small buffers; the HUD drawn outside the tube (the game's HUD is already HTML).
- Take: **flat screen in play** (curve 0; the test's 0.03 goes; a curve only for menus and replays); **quantise before the glow**
  (the test adds bloom first; move the tone map, dither and 40 levels into a 480-line resolve, then glow); a light pre-sharpen
  (about 0.15) before the tube; **Bayer-discard smoke and dust** when smoke comes (no sorting bugs, men stay readable through it);
  **fog tinted per zone** (cheap); a **matcap / painted envMap on the guns** so the view model reads as chrome; the muzzle light
  as the test does it (one shader value), not a THREE.PointLight (that would force lit materials and recompiles).
- Take, but as art work for later: its **ski mask notes** (darker eye and mouth holes with a shadow ring, an eyelid shadow, grey
  sclera, knit ribbing). The burglar's face is the face of every clip; today his look is a 16 x 8 palette sheet, so this needs a
  real UV unwrap and a painted mask texture.
- Skip for LICKS: **360 lines as the default** (480 stays: aiming at range on a phone, and the perf budget is set at 480);
  **screen-space vertex snapping** (in first person it shimmers every edge while you turn and aim; at most a low test, never on
  the gun); **no mipmaps on the house** (shimmer at distance while moving; keep nearest-mipmap); the **UV seam, texel density and
  weathering/AO vertex-channel pipeline** for the house (Synty's palette atlases have no texel detail to align; our bake already
  gives occlusion); **planar floor reflections** (a second scene draw; the per-pixel streaks are cheaper).
- Still unmeasured (its last checklist line, and ours): frame time on a real integrated GPU. Every number here is from software
  rendering.

## Open questions
- Sign off golden hour / dusk, or see night and day bakes side by side first?
- Does the vertex bake's softness do, or is it worth 2-3 days for lightmaps (sharp window light on the floors)?
- How strong a CRT in play: always on, a setting, or only for clips and kill-cams? The curve crops a 9:16 phone frame a little.
- Camcorder: for replays and kill-cams only, or a full "found footage" mode?
- The burglars under orange light: a rim light or slightly brighter team colours so blue and red always read (not tested yet).
