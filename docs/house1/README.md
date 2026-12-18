# House 1 in LICKS

The map: POLYGON Town's demo house `House_01` with its lot (x -15..15, z -40..0) **as Synty built it** (the owner, 12-18: the
composed house "doesn't feel like a house"; bring Synty's over unchanged). Every piece the demo places in the lot square stands at
the demo's own matrix, in the demo's own frame (LICKS's frame: no move). The composed house it replaced (drill-city
`claude/licks-direction`: `tools/licks/compose_house1.py`, `HOUSE1_LAYOUT.md`, `HANDOFF.md` here) is history.

What changed from the demo, and only this (each asked for by the owner once the house came over as built):
1. The six inside door leaves are left out (all six shut in the demo); their frames stay (the brief: every inside frame is empty).
2. The front garden's picket gate leaf is swung 90 degrees open on its own hinge, into the garden.
3. Walking steps up 0.4 m (`src/player/tuning.js` FOOT.step, was 0.3): the back door is 0.39 m over the patio with no steps.
4. The stairwell's two side triangles (Stairs_WallGap_01) stopped 10 cm short of the ceilings beside them and of the sloped
   ceiling's low end, a dark wedge into the roof space on each side: each has a stretched copy of itself 1.5 cm behind it
   (`stairs-side-west`, `stairs-side-east` in `docs/house1/synty/`).
5. Makeshift cover, one or two pieces a room (`take_synty.py` COVER; `cover-*` in `docs/house1/synty/`): the living room's coffee
   table tipped on its end, its top to the hall; the dining table on its side, its top to the kitchen, the bench dragged into its
   place; the fridge pulled out and laid on its side across the kitchen; the garage's workbench on its side, its top to the
   roll-up, the tool cabinet dragged clear; the west room's desk on its side, its chair dragged back; the bedroom's couch pulled
   into the room, its back to the door; the kids' bookshelf swung out to face the door, its end almost against the wall but a little off square. What sat on them lies on the floor. The baths
   keep their tubs and showers; the entry, hall and gallery have no furniture.
6. The gallery's rail closed over the stairwell: Synty's stopped at its post on x 2.5 and the stair's began at its end post on
   x 3.5, a metre open over the drop to the entry; the last metre of the gallery's rail section (its rails and last four
   balusters, at their own spacing) fills it
   (`gallery-rail*` in `docs/house1/synty/`).
Left out as outside the lot: the road crossings on its corners and House_01's strays down the street (10-50 m off). Added under
everything: LICKS's grey ground plane (3 cm under the lawn). The lot's edge walls are LICKS's (`EDGE_WALLS`).

## From the demo to the game
1. In drill-city (read access; its Town pack, `assets/incoming/Synty-town-pack`, is the Unity project tree), once:
   `ln -s ../../assets/incoming/Synty-town-pack .verify/unity/town` then
   `python3 -I tools/unity/scene.py town .verify/unity/town/PolygonTown/Scenes/Demo.unity .verify/licks/town-demo.json`.
2. Here: `python3 -I tools/house1/take_synty.py ../drill-city/.verify/licks/town-demo.json` writes
   `tools/house1/source/layout.json` (every piece and its matrix). The rest is set by hand on the house in
   `assets/maps/house1/map.json` (12-18, out of the code and the old markers.json and rooms.json: the rooms, the outside doors, the
   vans, the spawns, the dummies, the duel's ends, the markers: entrances, climbs, lights, cover, starts, bag spots, the stairs;
   `docs/LICKS_MAPS.md`).
3. `npm run export:house1 [drill-city checkout]` (below), then `npm run checks`.
4. `node tools/house1/compare.mjs [drill-city checkout]`: the house beside Synty's own demo scene from the same cameras
   (`tools/house1/cameras.json`, plus four outside views and a plan of each floor) into `docs/house1/synty/`. **Every map change
   ships with these, looked at room by room for "does this read as a real house"** (docs/LESSONS.md), not just the audit's numbers.

**Where Unity draws a mesh** (`tools/house1/unityMesh.js`, used by the export and by the comparison's Synty side): three's
FBXLoader puts an FBX node's own translation and its pivots into the mesh's place; Unity bakes only the pivots into the mesh, and a
Synty prefab places the mesh by its own transforms. Without the fix, drill-city's loader (and the composed house built on it) drew
the window and door walls 2.5 m off their bays (the doubled wall beside the front door, the hole where its own wall belonged), roof
caps 3 m up, gutters a storey low, the porch steps 1.7 cm across, and the garage's side door 0.8 m off its opening. A part of a model
placed on its own (that side door: a leaf of SM_Bld_House_Door_02.fbx at its hinge) is marked `own` in the layout.

## The rooms
Downstairs (floor y 0.5; the garage 0.1): the entry (x 0..5, z -12.5..-10: the front door, the stair's foot), the hall (x 0..2.5)
to the kitchen, the living room (front left: couches, coffee table, TV) open to the hall through x 0 at z -14.7..-12.5 and to the
dining room (back left: table, fireplace) through a 2 m gap in z -17.5, the kitchen (x -2.5..2.5 at the back, its peninsula on
z -21..-20), the bath and laundry (x 2.5..7.5 at the back), the garage (x 5..10: the roll-up, the side door, steps up to the
house). The one staircase: x 3.5..5, foot z -11 (reached between the front wall and the rail's end, 0.79 m), top z -15, under a
ceiling that follows the flight. Upstairs (y 3.5): the gallery (z -17.5..-15) over the entry behind a rail, the west room
(x -7.5..-2.5: bed and study), the bath behind it, the bedroom and the kids' room (x -2.5..5 at the back, split at x 1.6).

## The export (`npm run export:house1 [drill-city checkout]`)
`tools/house1/export.mjs` loads each FBX in headless Chromium (`export-page.js`: drill-city's `tools/unity/preview-page.js`
loading, each mesh where Unity draws it) and writes `assets/maps/house1/`:
- `geometry.bin` + `geometry.json`: the static house merged per material in 8 m chunks, indexed, with a fixed flat shade per face in the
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
  stops }]` (`src/world/map.js`); the gun code calls only this.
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
Walking steps up 0.4 m (stairs and the back door yes, a sofa no). The lot's edge: `EDGE_WALLS` in `src/world/map.js` (from the map's `lot` and `edge`), the same boxes walked
into, shot at and drawn.

## The audit (`npm run audit:colliders`; `--fast --check` in `npm run checks`)
`tools/audit/colliders.mjs`, doors open: from every spot a player can walk to from the spawn (a 0.5 m grid, both floors, stairs
included), level rays at knee, waist and chest height compared between the walking boxes and the drawn surfaces of the pieces that
have boxes. An **invisible wall** is a box whose hit point is more than 5 cm from that piece's drawn triangles; a **walk-into** is a
drawn surface a body could stand against with no box of that piece within 5 cm; a **hole** is a downward round that meets nothing.
Plans from above (boxes grey, drawn walls green, invisible walls red, walk-intos blue) and report.json go to `.verify/audit/`.
`BOXES_FROM=<dir>` audits another export's boxes.

| Audit (full) | Before (17a53a3) | Composed house | Synty's house (12-18) |
| --- | --- | --- | --- |
| Invisible-wall rays | 25,702 (3,001 over 20 cm, 201 over 50 cm) | 5,136 (330 at 10-20 cm, none over 20 cm) | 6,015 (384 at 10-20 cm, none over 20 cm) |
| Walk-into rays | 2,308 (1,511 over 20 cm) | 0 | 6 (10-20 cm), none over 20 cm |
| Holes under a round | 0 | 0 | 0 |
| Walking boxes | 8,026 | 49,300 | 50,064 |

The walk is a 0.25 m grid (the stair's foot is a 0.79 m way), rays from every other spot.

What's left: boxes are square, so on round and slanted pieces (lamp poles, trees, the pool, the pickup, the swing) a box's corner
stands up to about 0.7 of a cell (3-7 cm) proud of the drawn curve, a few to 20 cm on slanted rails. That's walking only: rounds
never see a box.

## Doors (`src/world/doors.js`)
Front, back (off the deck), garage side, roll-up; all shut at a round's start (`sim.resetRound()`). Hold use 0.5 s: a swing door
opens slowly (1.6 s) with a creak heard within 5 m; a kick (F; provisional, `src/core/keys.js`) opens it in 0.12 s with a bang heard 40 m away. Nobody
closes them. The roll-up rises over 4 s (heard 30 m) and can't be kicked (a thud). Sounds are synthesised placeholders.
