# LICKS look

The graphics direction: what the owner has decided, what's still open, and the look test that shows the options. Gameplay comes
first (CLAUDE.md principle 5); nothing here is in the game yet.

## Decided (the owner)
- **The PS2 / PSX identity stays**: low-poly Synty, the 480-line render scaled up unsmoothed, nearest-filtered textures.
- **As impressive as possible inside that identity without hurting performance too much** (12-18): "best possible front end
  work". The reference is a three.js scene lit with pre-baked multi-bounce light, light shafts and bloom (an abandoned pool hall,
  a custom engine on three.js).
- **A glowy CRT vibe**, and clips that can **look like camcorder footage** (12-18).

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

## Open questions
- Sign off golden hour / dusk, or see night and day bakes side by side first?
- Does the vertex bake's softness do, or is it worth 2-3 days for lightmaps (sharp window light on the floors)?
- How strong a CRT in play: always on, a setting, or only for clips and kill-cams? The curve crops a 9:16 phone frame a little.
- Camcorder: for replays and kill-cams only, or a full "found footage" mode?
- The burglars under orange light: a rim light or slightly brighter team colours so blue and red always read (not tested yet).
