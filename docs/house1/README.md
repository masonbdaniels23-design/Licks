# House 1 in LICKS

The map: POLYGON Town's demo house `House_01` with its lot (x -15..15, z -40..0), composed in drill-city
(`claude/licks-direction`: `tools/licks/compose_house1.py`, `HOUSE1_LAYOUT.md`, `HANDOFF.md` here). LICKS takes the composer's
output only: `tools/house1/source/layout.json` (every piece and its matrix), `markers.json` (entrances, starts, bag spots, stairs),
`rooms.json`.

## The export (`npm run export:house1 [drill-city checkout]`)
`tools/house1/export.mjs` loads each FBX in headless Chromium (`export-page.js`, the same loading as drill-city's
`tools/unity/preview-page.js`) and writes `assets/house1/`:
- `house1.bin` + `house1.json`: the static house merged per material in 8 m chunks, indexed, with a fixed flat shade per face in the
  vertex colours (no lights at runtime); the four outside door leaves as pieces of their own; the colliders.
- `textures/`: the palette textures those materials use (drawn nearest-filtered).

## Colliders: what a round meets, and what a body walks into
**Rounds hit the drawn triangles** (`src/world/shots.js`): every triangle of House 1 as drawn, in a bounding-volume hierarchy
(`src/world/bvh.js`, our own, no three.js, so it runs headless), each carrying its piece's cover from `docs/LICKS_COVER.md`
(`tools/house1/classify.js` bulletCover: glass GLASS; small clutter, plants and curtains SEE-THROUGH so they never eat a round;
the outside doors WOOD). The door leaves are tested where they stand (their triangles turned about the hinge or lifted); the lot's
edge walls are drawn and hit like the rest. What you see is what you hit by construction: no invisible blocker, no visible surface
a round passes, and every round that meets something reports a point and a normal on a drawn face.
- **The rounds API:** `world.castRound(from, dir, maxDist)` -> hits nearest first `[{ point, normal, distance, material, door, item,
  stops }]` (`src/world/house1Data.js`); the gun code calls only this.
- `shots.first(o, d, far)` the nearest surface; `shots.trace` every surface along the ray; `shots.round` what one round meets
  until it stops (SOLID, or a third layer: `cover.js`). Cost: about 10 us for the nearest hit, 20 us for a full round (Node).

**Walking uses boxes** (`src/world/colliders.js`; also the door's look-at test, later the bots' movement), fitted per piece in its
own heading by `tools/house1/decompose.js`, as tight as the drawn geometry in each cell:
- walls, frames, fences, rails and the door leaves: rastered in their own plane (openings stay open), each box only as deep as
  the faces in its cells;
- everything else: columns over a 5 cm grid (10 cm for pieces over 3 m across), each cell keeping its separate height spans, each
  span only as wide as its own triangles (stairs become steps, a table its top and legs, a doorway's sill and header stay apart);
  props up to 6 m from their base (a tree's crown is out of reach);
- clutter and foliage you walk through: none.
Walking steps up 0.3 m (stairs yes, a sofa no). The lot's edge: `EDGE_WALLS` in `src/world/house1Data.js`, the same boxes walked
into, shot at and drawn.

## The audit (`npm run audit:colliders`; `--fast --check` in `npm run checks`)
`tools/audit/colliders.mjs`, doors open: from every spot a player can walk to from the spawn (a 0.5 m grid, both floors, stairs
included), level rays at knee, waist and chest height compared between the walking boxes and the drawn surfaces of the pieces that
have boxes. An **invisible wall** is a box whose hit point is more than 5 cm from that piece's drawn triangles; a **walk-into** is a
drawn surface a body could stand against with no box of that piece within 5 cm; a **hole** is a downward round that meets nothing.
Plans from above (boxes grey, drawn walls green, invisible walls red, walk-intos blue) and report.json go to `.verify/audit/`.
`BOXES_FROM=<dir>` audits another export's boxes.

| Audit (full) | Before (17a53a3) | Now |
| --- | --- | --- |
| Invisible-wall rays | 25,702 (3,001 over 20 cm, 201 over 50 cm) | 5,136 (330 at 10-20 cm, none over 20 cm) |
| Walk-into rays | 2,308 (1,511 over 20 cm) | 0 |
| Holes under a round | 0 | 0 |
| Walking boxes | 8,026 | 49,300 |

What's left: boxes are square, so on round and slanted pieces (lamp poles, trees, the pool, the pickup, the swing) a box's corner
stands up to about 0.7 of a cell (3-7 cm) proud of the drawn curve, a few to 20 cm on slanted rails. That's walking only: rounds
never see a box.

## Doors (`src/world/doors.js`)
Front, back (off the deck), garage side, roll-up; all shut at a round's start (`sim.resetRound()`). Hold use 0.5 s: a swing door
opens slowly (1.6 s) with a creak heard within 5 m; a kick (F; provisional, `src/core/keys.js`) opens it in 0.12 s with a bang heard 40 m away. Nobody
closes them. The roll-up rises over 4 s (heard 30 m) and can't be kicked (a thud). Sounds are synthesised placeholders.
