# THE REFERENCE FOYER (`?map=ref-foyer`)

The mansion's stair hall at the plan's proportions, built to prove them before ChatGPT's 03. The reference is PLAN L8: Synty's
POLYGON Dark Fantasy Manor hall (https://cdn.shopify.com/s/files/1/2231/6843/files/ImageSequence_007_0004.png), a double-height
hall with a gallery round the void, the stair rising along a wall to it, and a chandelier in the void.

Only the hall and the grand stair are built. The study, the corridor and the back stair wait for their reference board rows.
It isn't a LICK map: it has no vans, loot or safes.

- **Build:** `node tools/maps/ref-foyer.mjs [../drill-city]` writes `tools/maps/ref-foyer/layout.json` and
  `assets/maps/ref-foyer/map.json`, then runs House 1's exporter on the layout. That gives textured Synty geometry, merged per
  material, with colliders fitted per piece.
- **Measure:** `node tools/maps/synty-measure.mjs <list> <out>` measures pieces where the exporter draws them, which is where
  every size below comes from.

## Shots (each beside the reference)

| View | File |
|---|---|
| from the gallery's top step, down and across the void (the photo's camera) | `docs/maps/forest-mansion/reviews/hall/ref-foyer-gallery-top-v3.png` |
| from the stair's foot, up the flight | `docs/maps/forest-mansion/reviews/grand-stair/ref-foyer-stair-foot-v3.png` |
| on the landing, halfway up | `docs/maps/forest-mansion/reviews/grand-stair/ref-foyer-halfway-v3.png` |
| from the double doors, eye height | `docs/maps/forest-mansion/reviews/hall/ref-foyer-front-door-v3.png` |
| wide, from the south-west gallery corner | `docs/maps/forest-mansion/reviews/hall/ref-foyer-wide-corner-v3.png` |

## As built (metres; x east, z south)

| | Plan (G2, G3, L8, 5.2) | Built |
|---|---|---|
| Storeys | ground 3.5, upper 3.25, slabs 0.35 | 3.5 / 3.25 / 0.35. Ceilings at 3.15 under the galleries and 6.4 over the void; the walls run through the slab, so no gap |
| The hall | about 3 × 3 cells, double height | 10 × 12.5. The void is 7.5 × 7.5 (x 2.5-10, z 2.5-10), 6.4 clear |
| Gallery | round the void on at least two sides, 1.5 m deep or more | north, west and south, 2.5 deep, floor at +3.5 |
| Balustrade | on a knee wall, the fascia finished (L10) | Town's balustrade panels and posts on a 0.31 knee wall. A 0.41 slab-face fascia under the edge |
| Grand stair | rises about 0.175 on treads of 0.26-0.28, 1.5 m wide or more, a landing if it turns, 2.4 m headroom | along the east wall, 1.6 wide. Two flights of 10 rises of 0.175 on 0.27 treads (2.7 m of run each), with a 1.6 m landing at +1.75. Straight, no turn. Headroom: open to the 6.4 ceiling |
| Newels | one at the foot | at the foot and at the landing's two corners |
| Two-storey window (A13, 5.2) | on the hall's east wall, facing the void; bars 5-8 cm; reveal 0.3 or less; glass its own material | in the east wall's middle bay (z 5-7.5), over both storeys, behind the landing. Glass is its own material (`Window_Glass_01.mat`). Reveal about 0.16 (Heist's wall depth) |
| Doors | double doors into the hall; one ordinary door off the gallery | Heist's 5 m double-door wall in the west front (the entrance, 5.2); Town's door off the north gallery |
| Finishes (v3) | dark timber ceiling, two-band walls, dark-wood stair and balusters, a dark floor, a runner | each piece painted one atlas texel (`swatch`, the `FINISH` map in the generator): a dark-wood wainscot to 1.1 m with a rail cap, oxblood above, a cream crown; a dark ceiling with three beams over the void; dark-wood stair, balusters, newels and floor; a red runner 1.0 m wide up both flights |
| Something to look at | on the landing or the gallery wall facing the stair | a focal painting at 2.6× on the north gallery wall, which the stair climbs toward; the west gallery's art wall (three frames at 2.2×, each under a picture light) faces the window (A13); a painting at 2.4× on the south wall |
| Furniture group | on a rug at the stair's foot | a Town rug at 1.9×, a leather sofa and two leather armchairs, coffee table, standing lamp and plant; a Heist bust on a plinth; a piano; at the stair's foot a console (Dresser_03) with candles between two urns (plants at 1.4×) |
| Lights | wall lights in pairs; a chandelier in the void at gallery height | Town wall lights, a pair beside the double doors and a pair on the south wall, plus one over each painting. The chandelier is a gold hoop 2.3 m across at 5.1 m, gallery eye height, on three chains, with ten shades on the hoop and five inside |
| Walk | | every gallery is reached by the stair (the walk map: 1,309 spots on the ground, 788 at +3.5, 24 on the landing) |

Totals: 13.4k triangles, 8 draw calls, 2,863 colliders, 0.8 MB of geometry and textures.

Props: 35 decor and furniture pieces (counting the chandelier as one and the wall lights) over 125 m² of hall floor and 75 m²
of gallery. That's about 0.18 a m², or about 0.3 a m² on the ground floor's furnished half.

## The Synty pieces (all in drill-city's assets/incoming)

| Use | Piece | Pack | How |
|---|---|---|---|
| walls | `SM_Bld_House_InteriorWall_01`, `_02` (2.5 × 2.9 × 0.2) | Town | scaled to each storey's height: ×1.207 for the ground's 3.5 (through the slab), ×1.12 for the upper's 3.25 |
| floors, ceilings | `SM_Bld_House_Interior_Floor_01`, `_Ceiling_01` (2.5 m tiles) | Town | the floor at 0 and +3.5; the ceilings at 3.15 and 6.4 |
| gallery door | `SM_Bld_House_InteriorWall_Door_01` | Town | |
| stair | `SM_Bld_House_Interior_Stairs_01` (1.5 wide, 16 steps of 0.1875 on 0.25) | Town | clipped to 10 whole steps (a new `clipZ` in the exporter) and scaled to 0.175 on 0.27, 1.6 wide |
| stair's open side | `SM_Bld_House_Interior_StairsSide_Left_01` | Town | scaled to each flight's run and rise |
| balustrade | `SM_Bld_House_Interior_Rail_01`, `_Rail_04` (short), `_Rail_02` (posts) | Town | on the galleries' knee walls; up the flights sheared (the rail along the slope, the balusters still upright) |
| newels, gallery posts | `SM_Bld_House_Interior_StairsRail_Post_01` | Town | the two gallery posts drawn up to the ceiling (×2.67), 0.23 square |
| double doors | `SM_Env_Wall_Interior_DoubleDoor_01` (5 × 3) | Heist | ×1.167 high for the ground storey |
| two-storey window | `SM_Env_Wall_Glass_Ground_01` + `_Glass_Ground_Glass_01`, `SM_Env_Wall_Glass_01` + `_Glass_Glass_01`, `SM_Env_Wall_Glass_Ground_Panels_01` (bars) | Heist | the 5 m frames scaled to the 2.5 m bay, the ground's over the upper's |
| chandelier | `SM_Env_Ceiling_Light_03` (rod), `SM_Prop_CeilingLight_06` (×1.6), six `SM_Prop_CeilingLight_05` (×0.75) | Heist, Town | made of our own pieces (below) |
| furniture | `SM_Prop_Rug_03`, `Couch_04`, `Couch_06`, `CoffeeTable_02`, `LampStanding_02`, `PotPlant_01`, `Dresser_03`, `Candles_01`, `Piano_01`, `Clock_02` | Town | |
| art, lights | `SM_Prop_Art_02`, `_05`, `_06`, `_07` (×1.4-1.6), `SM_Prop_WallLight_01` | Town | |
| bust | `SM_Prop_Statue_01` on `SM_Prop_Pillar_02` | Heist | |

## Stand-ins and home-made pieces (we lack these; no more packs are bought)

- **A chandelier.** Heist's pendant rod, Town's ornate three-arm pendant at 1.6×, and a home-made gold hoop (ten bar segments)
  on three chains carrying fifteen of Town's small shades. There are no candles on it.
- **Turned balusters.** Town's balustrade (square balusters) stands in. It's sheared up the flights, so the balusters stay upright.
- **A gilt frame.** Town's art frames, scaled up.
- **Gallery columns.** Town's newel post drawn up to the ceiling. Heist's interior pillar read as a black box.
- **A grand stair piece.** Town's house stair, clipped and scaled. Its open side is Town's own side panel, which reads as a dark
  brown wedge, not a moulded stringer.
- **A stair runner.** A second copy of the stair, 1.0 m wide and 1 cm proud, painted red; it has no collider.
- **Wall panelling.** Town's walls are plain paint; the wainscot, rail and crown are wall pieces painted swatches, with no
  moulding. The finishes are flat colours with no grain (one texel each).

## What failed or is open

- **The night look.** The PS2 night look isn't on main (it's on the graphics branch), so the foyer shows main's current look.
- **Glazing bars.** Heist's bars are the ground pane's, stretched over the upper pane; checked only from a distance. They may be
  wider than 8 cm at the upper pane's scale.
- **Heist's pieces** (doors, glass walls) are a modern bank's. Beside Town's painted walls they read a little office.
- **The moon gallery** (A13) has only its art wall started, on the north gallery. The window side runs along the stair here, not a
  gallery, because the stair takes the east wall.
- **Light leaks.** Town's walls are single quads seen from both sides. The shell work (W12a) has to close them.
