# LICKS graphics: the build reference

Everything to build the look from, in one place. Not built yet: gameplay comes first (CLAUDE.md principle 5). How we got here
(the rounds, the references, what was tried and dropped) is `docs/LICKS_LOOK.md`. Every technique here has been seen in the look
test (`look.html`, `tools/look/`) unless it says otherwise; the numbers are the ones that looked right there. Nothing here is
measured on a real integrated GPU yet (every frame time so far is software rendering), so the first build step measures.

## The direction (the owner, 12-18)
- **Night.** "We lowkey have to go with night ... but we have to really nail it."
- **Outside: as in night round 3** ("perfect"). A low, strong, **blue** (not green) moon raking through the windows the way the
  golden-hour sun does, crisp moon shadows, a dark blue sky, streetlamps and porch lights on, the ground wet.
- **Inside: about as bright as golden hour**, colours readable, contrast kept. Not pitch black.
- **A few warm lamps on inside, their light shining out** of the windows as rays (the ground-floor bathroom lit up; the living
  room's standing lamp; the upstairs lamp). Warm against blue.
- **PS2 / PSX identity, as impressive as possible without hurting performance too much.** Synty low-poly, the 480-line picture.
- **A glowy CRT vibe**, and clips that can look like **camcorder footage**.
- Golden hour stays the second-best option (a second bake later if a mode or round wants it).
- **Per map, not one setting** (the owner, via the planning session, 12-18): map varieties are open (other houses, other places,
  other times of day), and the guns lean hood. The night PS2 look is **House 1's** direction. So the pipeline is per map: each map
  has its own bake preset (light, lamps on, indoor fill, wet, shafts) and its own post preset (exposure, grade, fog, bands, the
  tube); none of it is hard-wired to House 1 or to night. `tools/look/presets.js` already works this way per time of day.

## Designing a map for the light (night; asked by the forest mansion session, 12-18)
- **Moon:** House 1's night points at (-0.80, 0.40, 0.45): elevation 23.5 deg. Design at 20-25 deg. The floor patch runs from
  sill / tan(e) to head / tan(e) off the wall: at 24 deg, sill 0.6 -> 1.3 m, head 2.8 -> 6.3 m, a 6.5 m double-height head
  -> 14.6 m. Pick the side for crew symmetry (the mansion: due east).
- **Moon-side windows:** tall (sill 0.5-0.7, head 2.8-3.0), some French doors, one double-height hero window; **glazing bars**
  (5-8 cm), since they slat the shafts and print the window cross (needs 5-10 cm lightmap texels there). Glass is its own,
  glass-named material (the bake finds panes by material). Window about half the moon rooms, 2-3 windows each; rooms 5-7.5 m deep.
  Avoid reveals deeper than 0.3 m, porches, loggias, balconies or deep eaves over them, trees or hedges above the sill within
  about 10 m, and drawn curtains.
- **Warm lamps:** one pool per 2-3 rooms (2-4 a floor in a big house; a pool is about 4-6 m), on the side away from the moon and
  at chokepoints; never in a moon room. Each crew's approach sees 1-2 warm windows, matched. One hero warm room.
- **Accent lights** (the mansion, 12-18: picture lights, under-cabinet strips, sconces, desk lamps, candles, 30-60 of them):
  baked, so no per-frame cost; the baker needs **line lights** (sampled as 3-5 points) and **lobes** (a picture light about cos^4
  down the wall, about 1.2-1.5 m; an under-cabinet strip about cos^2 straight down, about 0.8-1 m; a sconce up and down; a candle a
  small point, about 1 m), each with a tiny emissive source that blooms. In moon rooms keep accents at 1.5 m range or less, with
  peaks at about half the moon patch or less, so the moon stays the key. Separate gains per light type in the map preset.
- **Bake:** lightmaps at about 10 cm inside, 5 cm on moon floors and walls, 30 cm outside. Close every seam (slabs overlap walls a
  few cm), no single-sided walls. A windowless room takes a lamp, or the indoor fill alone as a dark chokepoint.
- **Fairness:** both crews cross moon light equally; no spawn or entry staring into bright glass; burglars lit by the bake's
  probes plus a rim, never pure black; adjacent rooms within about 4:1 brightness; exposure eased about 1 s and capped at night.

## Tier 1: the owner's picks, in priority order

### 1. Held frames (stepped poses) for the burglars
- The third-person man's pose updates at a low rate and holds between updates; nothing interpolates the held pose.
- Rates: idle 10-12 a second, walk 12-16, run 16-20, reactions (hit kick, death) 12-18. Look test: 14 (`tools/look/men.js`).
- **The guardrail that makes it fair:** only the *pose* steps. His position and facing move every frame, and his hit capsules come
  from the simulation state as now (`src/body/hitbox.js`), so the drawn man never lags his hitbox by more than a limb.
- Stays smooth: your own first-person arms and gun, the camera, aim, the simulation, and every effect (flash, tracers, brass,
  impacts, shafts).
- Where: `src/body/man.js` `update()` already has a rate gate (off screen 8 Hz, far 20 Hz); add the stepped rate there and keep
  `root.position` / the blob shadow every frame.
- Cost: saves CPU (fewer pose evaluations).

### 2. Dithering
- **Ordered 4 x 4 Bayer** on the 480-line grid, never random noise (it must stay still when nothing moves):
  ```
   0  8  2 10
  12  4 14  6
   3 11  1  9
  15  7 13  5
  ```
- Used in three places: the colour quantisation (3), the light bands' edges (3), and dissolving fades (smoke, dust, a dying
  man's fade) by `discard` against the matrix instead of alpha blending (no sorting bugs; men stay readable through smoke).
- Anchored to the internal 480-line pixels, so the stipple is the same size whatever the window.
- Cost: a few instructions in passes we already run.

### 3. Banded colours (and banded light)
- **Colour quantisation:** the finished 480-line picture into **40 levels a channel** (32-48 is the range; 32 is the hard PSX
  look), dithered (2) so gradients become stipple, not stripes. Look test: `tools/look/page.js` (final pass).
- **Banded light:** the baked light snapped into **8 brightness steps** with dithered step edges, blended in at about 0.9, so
  walls and floors read as painted regions of light and shadow. Quantise in a perceptual space (we use the square root of light),
  or the dark end gets one band. Look test: `uBand` in the house shader.
- **Order matters:** tone map -> band and quantise at 480 lines -> *then* the glow and the tube, so the glow stays smooth.
  (The look test still adds the glow before quantising: fix this when building.)
- Cost: free (inside existing passes).

### 4. Light shafts: moonlight in, warm lamplight out
- **In:** every window pane the moon reaches from outside is swept along the moonlight into the room as a soft additive prism
  (fades away from the glass, brighter seen edge-on). Panes lit only *through* another window are skipped.
- **Out:** every pane a lit lamp inside reaches throws a warm prism outward from the lamp, about 4 m into the yard. The
  bathroom's is the hero.
- One draw call for all of them (per-corner colour). Built at bake time (`tools/look/bake.mjs` `shafts()`), tunable in seconds
  with `bake.mjs --extras`.
- Dust: a few hundred specks inside the shafts only (the owner: 2,500 was overkill; 450, dim). One draw call.

### 5. Baked light (the base everything sits on)
- The house never moves (but for the doors), so sun or moon, sky, one bounce, the lamps and their shadows are computed once,
  offline, against the drawn triangles (the bullets' BVH, `src/world/bvh.js`: it takes `{ x, y, z }`, see `docs/LESSONS.md`).
- **Indoor fill** (night): a neutral light added to everything under a roof, so rooms keep their colours without touching the
  outside. Lamps skip their own fixture (the last half metre of a shadow ray).
- **Ship it as lightmaps, not cut geometry.** The look test cuts the house to 0.4 m (194k -> 775k triangles) to stand in for
  lightmaps; the game keeps its triangles and gets a second UV set plus light textures (+3-6 MB). Crisp window shapes need this.
- Bake: about an hour at ship quality (256 rays) on 4 cores; once per layout change. The look test bakes at 32 rays (noisy).

### 6. Wet ground with streak reflections
- Where rain lands (faces up, open sky above): darker and glossier, puddles from a noise mask; every outdoor lamp and lit window
  reflected as a **vertical streak**, worked out per pixel from the mirrored light (no second scene draw). Plus the sky, by Fresnel.
- Inside: none, or a faint shine on kitchen and bathroom tiles.

### 7. The muzzle flash lights the room
- Each shot: a short warm light at the muzzle for a frame or two, as one shader value on the house (no `THREE.PointLight`: that
  forces lit materials and shader recompiles). No shadow, so it reaches through walls within 7 m: limit it to the room, or accept.
- The single best clip moment at night.

### 8. The glowy CRT (play) and the camcorder (clips)
- **Two presets, not one dial.** PLAY: a mild tube, flat. CLIP: the full tube or the camcorder, for replays and kill-cams.
- **The tube (at the screen's own pixels, after the 480-line picture):**
  | Setting | Value |
  | --- | --- |
  | Curve | 0 in play (warps aim); up to 0.06-0.08 for menus and replays |
  | Scanlines | one per internal line; trough at least 0.62; bright lines widen (luma); never squared colour, never added flicker |
  | Convergence | neutral: R one way, G centred, B the other, under a texel; never tinted taps |
  | Horizontal bleed | a tight 3-tap, to melt the dither |
  | Phosphor mask | aperture grille, 3 screen pixels a triad, 0.88-1.0 |
  | Gain | about 1.2-1.3 (makes up for mask and scanlines) |
  | Glow | from small buffers (quarter / eighth); tight halation about 0.06, wide glass about 0.04, warm-tinted |
  | Bezel vignette | dual-radius, flat UVs, strength about 0.4 |
  | Pre-sharpen | about 0.15, before the tube |
- **The camcorder:** colour smeared and late to the right of the brightness, each line drifting a little with a slow rolling
  band, the head-switch tear at the bottom, noise, slight desaturation, REC / SP / battery / time / date in a monospace font.
- **The HUD and crosshair are never inside the tube** (the game's HUD is already HTML).

## Tier 2: the supporting cast (liked, do alongside)
- **Auto exposure** (eyes adjusting), eased over about a second, capped at night so night stays night.
- **Tone map** (ACES) and a grade: shadows lifted slightly toward blue at night.
- **Lamp glows**: a soft HDR disc at each lit bulb (blooms). One draw call.
- **Fog tinted by area** (cheap): the night's dark blue outside, warmer near lit rooms.
- **Smoothed normals on the burglars** (faces under about 52 degrees averaged): the tracksuit man is heavily faceted (8,612
  vertices on 1,487 spots); smoothed, he shades round. Do it in `tools/body/` export, once. The house doesn't need it.
- **The burglars lit by the bake**: today they have their own two lights. They should take the room's light (light probes from the
  bake: warm in a lamp pool, blue by a window), plus a little rim so blue and red always read.
- **Contact shadows** under the burglars (the blob, already in) and, to test, one small shadow map (512) for the moon with only
  the men casting.
- **Lit windows glow from outside**: lit rooms' glass warm and bright from the yard (not yet in the look test).
- **Light spilling through doorways** into dark halls (not yet in the look test).
- **Guns read as chrome**: a matcap or painted environment map on the view model's metal.
- **The ski mask, painted** (art work): darker eye and mouth holes with a shadow ring just inside the knit, an eyelid shadow, grey
  (not white) sclera, a darker clenched mouth line, knit ribbing. The burglar's face is in every clip. Needs a real UV unwrap and
  texture: today his look is a 16 x 8 palette sheet.

## Tier 3: test only, low strength
- **World-space vertex snap on the burglars** (about 1 cm grid, half strength): a slight crawl on moving limbs. Never on the gun.
- **Screen-space vertex snap on the house**: at most very low; in first person it shimmers every edge while you turn and aim.

## Don't
- Drop below 480 lines (aiming at range on a phone; the perf budget is set at 480).
- Shrink Synty's textures to 64 px (they're palette swatches: nothing to lose, unrelated colours blend).
- Turn off mipmaps on the house (distant shimmer while moving; keep nearest-mipmap).
- Real-time GI, screen-space AO, ray-marched volumetrics, planar reflections (each a big per-frame cost for what the bake and the
  cards already give).
- Motion trails or tape wobble in play (they hurt aim; clips only).
- Post-process pixelation (the 480-line render already is the pixel grid).

## Frame order
```
simulation (full rate) -> poses (stepped for the burglars) -> skinning -> projection
Stage A, 480 lines:   the house (baked light, banded) + burglars + effects + shafts + glows + wet streaks + fog
                      -> tone map, grade, auto exposure -> 4x4 dither, 40 levels           (the game's own picture)
glow:                 bright parts of the HDR picture -> half / quarter / eighth blurs
Stage B, screen res:  curve (0 in play) -> convergence + bleed -> scanlines -> mask -> gain -> glow -> bezel  (or the camcorder)
HTML:                 HUD, crosshair, prompts
```

## Costs (the budget: under ~150 draw calls, 60 fps on integrated graphics at 480 lines, under 10 s to load)
| Piece | Per frame | Load | Build |
| --- | --- | --- | --- |
| Baked light (lightmaps) | one texture lookup | +3-6 MB | 3-5 days (UV2, packing, baker, loading) |
| Shafts, glows, dust | 3 draw calls, additive | ~0 | 1 day |
| Wet streaks | per wet pixel, up to 32 lights | 0 | 0.5 day |
| Muzzle light | a few instructions | 0 | 0.5 day |
| Band, dither, quantise | free | 0 | 0.5 day |
| Glow + tone map + exposure | about 5 small passes | 0 | 0.5 day |
| CRT / camcorder | 1 full-screen pass | 0 | 1 day |
| Stepped poses | saves CPU | 0 | 0.5 day |
| Smoothed normals | 0 | 0 | 0.5 day |
| Burglar light probes + rim | a few uniforms | ~0 | 1 day |
| Ski mask texture | 0 | small | art: 1-2 days |
Rough total: about two to three weeks of graphics work, bake and art included. To be measured: frame time on a real laptop.

## Build order (when graphics starts)
1. **Measure first**: run `look.html` on a real integrated-GPU laptop (add an fps / ms readout), night, with the CRT. This sets
   how much of the list fits.
2. The lightmap baker (from `tools/look/bake.mjs`), per map: second UVs, light textures, a preset file per map (House 1: night,
   indoor fill), ship quality. No map, light or time of day hard-coded in the baker or the post.
3. Stage A in the game: baked light, banding, tone map, exposure, dither and quantise at 480 lines; the colour order fixed.
4. Stepped poses and smoothed normals on the burglars; their light from the bake.
5. Shafts in and out, glows, dust, wet streaks, the muzzle light.
6. Stage B: the PLAY tube in play; the CLIP tube and the camcorder for replays and kill-cams.
7. Lit windows, doorway spill, fog by area, chrome guns, the ski mask.
Each step behind a switch with the plain path kept, and the checks' perf budget (`docs/PERF_BUDGET.md`) extended to the new passes.

## Open questions
- Golden hour as a second bake (a round or a mode), or night only?
- The muzzle light through walls: clip it to the room, or accept?
- Banding strength: subtle (as tested) or harder, fewer bands?
- The CRT in play: on by default, a setting, or clips only?
