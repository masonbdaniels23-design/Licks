# LICKS maps: the format, the plan importer, the map tools

A map is a folder under `assets/maps/<name>/`. The game picks one by name: `?map=<name>` (House 1 by default), and so do Node and
the tools (`loadMapNode(name)`, `MAP=<name>`, `--map <name>`). Built 12-18 so THE FOREST MANSION can go from ChatGPT's plan to a
playable graybox in minutes.

| Map | What | Play |
| --- | --- | --- |
| `house1` | POLYGON Town's House_01 as Synty built it (`docs/house1/README.md`) | `?lick` |
| `sample` | the importer's sample in its own format: two storeys and a basement, four flights, three van spots | `?map=sample&lick` |
| `chatgpt-format` | a small house written in ChatGPT's legend (walls in cells, `F` rooms, `U u` stairs, a double-height hall, landscaping) | `?map=chatgpt-format&lick` |

## Bringing in THE FOREST MANSION (when ChatGPT answers)

1. Save ChatGPT's whole answer (the grids and the JSON block, `docs/maps/forest-mansion/CHATGPT_FOLLOWUP.md`) as a file.
2. `node tools/maps/from-chatgpt.mjs answer.md forest-mansion "The Forest Mansion"` writes `assets/maps/forest-mansion/plan.txt`
   and `map.json`, and prints what it couldn't read and the importer's warnings (a stair onto no floor, a stair too steep, floor
   with no room name).
3. Fix the plan by hand (`plan.txt` is the source; it's text), until the warnings are only the ones you accept.
4. `node tools/maps/report.mjs forest-mansion` (about 2 s): van fairness, dead ends, sightlines, coverage, a plan image per level
   (`.verify/maps/forest-mansion/`). Move vans, doors and loot until the vans' walks are within a few metres, **floor by floor**.
5. `npm run dev`, `?map=forest-mansion&lick`. `node tools/maps/shots.mjs forest-mansion` photographs every room.
6. `MAP=forest-mansion node tools/lick/balance.mjs 12` (about 2-4 min): the bots' rounds. They are the real test (below).
7. Commit the folder; to keep it in the checks, copy the sample's lines in `tools/checks.mjs` and `test/sim/maps.test.js`.

## The folder

- `map.json`: the map's description. For an exported map (House 1) everything is set by hand here; for a plan, the importer works
  it out and anything written here wins over it.
- the geometry: `geometry.json` + `geometry.bin` (an exporter's: merged triangles per material, the doors' leaves, the walking
  boxes, each triangle's cover class; House 1's from `npm run export:house1`), or `plan.txt` (a plan: imported at load, in the
  browser and in Node alike; nothing generated is committed).
- `textures/` if the geometry has any.

`map.json`'s fields (`src/world/active.js` lists them):

| Field | What | House 1 / a plan |
| --- | --- | --- |
| `name`, `title` | | |
| `geometry` or `plan` | `"geometry"` (the basename) or `"plan.txt"` | |
| `lot` | `{ x: [x0, x1], z: [z0, z1], top, bottom }`: the playable area (walled off by `edge`), where the walk map looks for floors | by hand / the grid's extent |
| `edge` | `{ y: [y0, y1], thick }`: the lot's edge walls | |
| `doors` | the outside doors' leaves: `{ id, item (the leaf's piece), kind: swing / rollup, inward: [x, z] }` | by hand / every outside door |
| `rooms` | `{ name, floor (y), box: [[x0, z0], [x1, z1]], boxes? (an L-shaped room), outside?, tint? }` | the bots' rooms, THE LICK's inside |
| `vans` | THE LICK's van spots `{ id, x, z, hx, hz, h, face: [x, z] or house: -1 / 1 }`: a match plays `lickVans` (two ids) or the first two | |
| `lootSpots` | THE LICK's set loot spots `[{ x, y (the top it lies on), z, room, on }]`: a round stocks a seeded, centre-leaning, even set of them (`docs/LICKS_LICK.md`) | `node tools/maps/surfaces.mjs <map> --write` (furniture tops) / the `$` (`L`) cells |
| `safes` | THE SAFE's 4 spots `[{ room, x, y, z, yaw, stand: [x, z] }]` (where it stands, where its cracker stands) | `surfaces.mjs --safes ROOM,ROOM,ROOM,ROOM` / the `*` (`J`) cells |
| `loot` | (old) loot zones `[{ x, y, z, hx, hz }]`, used only with no `lootSpots` (the spots then anywhere in the house) | null |
| `spawn`, `dummies`, `duelEnds` | the sandbox's start and dummies, the duel's two ends | by hand / the `@` cells |
| `navSeed` | a spot inside the house the walk map floods from | |
| `bagRooms` | rooms the bots patrol more | House 1's bag spots' rooms / the safes' |
| `levels` | `{ name, y }` per floor, for the tools | |
| `lights`, `labels`, `markers` | data for later (lights), the graybox's floor labels, House 1's hand-set markers | |

What moved behind it (unchanged in behaviour, 12-18): the lot (`src/world/map.js` `LOT`, `EDGE_WALLS`), the outside doors
(`src/world/doors.js` `DOOR_DEFS`), the rooms (`src/bots/rooms.js` `ROOMS`, `roomAt` now also reads `boxes`), the vans
(`src/lick/tuning.js` `VANS`), the duel's ends (`src/core/duel.js` `DUEL.ends`), the dummies (`src/combat/dummy.js`
`DUMMIES`), the walk map's seed and its floor range (`src/bots/navmap.js`), the bots' bag rooms (`src/bots/tuning.js`
`SMART.bag`), the sandbox's start (`src/main.js`). Each is the same array or object as before, filled in place by `useMap`
(`src/world/active.js`), so no gun, bot or LICK code changed to read it. Proof: House 1's checks pass as before, both balance
runs (`node tools/lick/balance.mjs 12`, `6 2v2`) print the same numbers line for line, and the full collider audit's report is
identical field by field.

## The plan format (`src/maps/plan.js`)

```
// comments
title: Sample House
cell: 2.5            (m a cell; the default)
storey: 3            (m a level)
origin: 0 0          (x z of the grid's top-left corner; x right, z down = south, north up)
walls: lines         (lines: the native format below; cells: ChatGPT's)
format: chatgpt      (ChatGPT's legend and walls: cells)

level 0 GROUND
<one character a cell, a row a line>
level 1 UPPER
...
level -1 BASEMENT
...

rooms:               (native: a letter and its room)
K KITCHEN [#d9c7a0] [outside]
areas:               (rooms by rectangles of cells, rows and columns from 0: ChatGPT's F floors)
KITCHEN: 0 7 6 9 8 [; r0 c0 r1 c1 ...] [#tint] [outside]
vans:
1 front              (the van written 1)
17 9 front           (the van on row 17, column 9)
stairs:              (a flight the grid doesn't draw: level row column n/s/e/w cells)
0 12 10 n 2
legend:              (change or add a character)
X = wall
```

Rows and columns in messages and in `areas:` count from 0 (row 0 the top, as ChatGPT counts). Levels stack `storey` m apart.

### Walls: `lines` (the native format) and `cells` (ChatGPT's)

- **lines**: a wall drawn one character thick with rooms on both sides is a wall LINE: it takes no metres; its wall is 0.2 m
  thick, centred on the grid line between the cells round it. So every room is a whole number of 2.5 m cells between wall centres,
  as Synty's modules are. A row or column is a wall line if any of its wall characters is one (a wall elsewhere in it is fine:
  where it isn't a wall, the line is a 0.2 m strip of whatever is written there). A wall written two characters thick is solid.
- **cells** (`format: chatgpt`): a wall character keeps its whole 2.5 m cell; the wall runs through the cell's middle along its
  wall neighbours (a corner or a T gets a post and an arm to each), with floor either side under it. The plan's coordinates stay
  ChatGPT's (60 m is 24 cells). A room loses 1.15 m to each wall cell beside it; the bots' rooms run to the cells' edges.

### The legend

| Native | ChatGPT | Kind | Becomes |
| --- | --- | --- | --- |
| `#` | `#` | wall | a 0.2 m wall a storey high (WALL inside, SOLID outside); with no room either side, a 1.1 m garden wall |
| `+` | | door | a 1.1 x 2.2 m doorway; to the outside, a leaf (a swing door, `src/world/doors.js`) |
| | `D` | doorway | a doorway, never a leaf |
| | `E` | outer-door | a doorway with a leaf (swings in) |
| `!` | `W` | window | a sill to 0.9 m, glass (GLASS) to 2.1 m, 1.5 m wide |
| `=` | | garage | a 2.3 x 2.4 m opening with a roll-up |
| | `G` | bay | a garage opening, raised (no leaf) |
| `^ v < >` | | up-n / s / w / e | a flight rising that way to the next level: 12 steps (0.25 m each, under the body's 0.4 m step) |
| | `U` + `u` | stair-foot, stair | the same: U the flight's first (bottom) step, the u's the rest (as the prompt says; `stairfoot: landing` reads U as the floor before it). A flight under 4 m for a 3 m storey is too steep to walk (warned) |
| `_` | `O` | well, open | no floor (a stairwell, a double-height drop), no ceiling under it, 1 m rails on its edges to floor (not the edge a stair arrives over) |
| `.` | `.` | outside | ground |
| | `,` | drive | ground, paved grey |
| ` ` | `R` | void / roof | nothing (a roof over a room below is made anyway) |
| letters (`rooms:`) | `F` (`areas:`) | floor | a room's floor, in its tint, its name on the floor; F with no area: each connected stretch is a room ("UPPER ROOM 3", warned) |
| `1 2 3 4` | `V` | van | a van spot (touching cells of one character are one van, at their middle); the vans north and south of the house first |
| `$` | `L` | loot | a loot spot on a table (0.8 m square, 0.8 m tall, against the cell's wall if it has one): a cell beside a C / H stands for that furniture |
| `*` | `J` | safe | a safe spot (against the cell's wall; its cracker stands on the open side); a map wants 4 |
| `@` | `S` | spawn / van-spawn | outside: the sandbox's start; inside: the duel's ends (east and west of the house's middle). THE LICK places its own spawns round each van |
| `%` | `C` | low | crouch cover: a 1.4 m square, 1.0 m tall (WOOD) |
| `&` | `H` | tall | standing cover: 1.2 m square, 1.9 m (WOOD) |
| | `T` | trees | a trunk (SOLID) and a crown from 1.2 m to 5.5 m (SOFT): can't be walked into, blocks sight |
| | `h` | hedge | 2.2 m, dark green (HEDGE: rounds pass at 60%, a layer; sight and bodies don't); a row joins up |
| | `p` | planter | a low hedge or planter, 1.0 m, light green (HEDGE): crouch cover |
| | `w` | garden-wall | 1.0 m, 0.4 m thick (SOLID) |
| | `B` | outbuilding | a 2.8 m block (SOLID; a shed you can enter needs its own rooms in the grid) |
| | `~` | water | a 0.45 m basin (not walkable; rounds pass) |

Markers (`$ * @ % & L J S C H V`) stand in the room round them (the nearest room cell on their level). Outside, the cells with no
room become the yards: NORTH / SOUTH / WEST / EAST YARD by side of the house.

### Elevation: the grounds' heights (12-18)

The house stands on a flat pad; its grounds can rise and fall. Under a level's grid, a `heights <level>` grid of the same size,
a character a cell (in the native format a wall line's character too: give it its neighbours' height):

| Character | Meaning |
| --- | --- |
| `0`-`9` | the ground's height in steps of `heightstep` (0.5 m), counted from `heightbase` (the pad's digit; 0 by default). With `heightbase: 2`, `1` is a sunken cell (-0.5 m), `2` the pad, `4` a terrace (+1 m), `9` +3.5 m. |
| `/` | a ramp: it joins the heights at either end of its line of `/` cells (rows or columns, whichever pair differs more), rising evenly; walkable up to about 30 deg (a warning above: 1.4 m in a 2.5 m cell) |
| `=` | garden steps: the same join, as steps of 0.2 m or less (any rise in a cell or two) |
| anything else (`.`, a space, a missing row) | the pad |

- **Any other height change at a cell's edge is a retaining wall**: the higher cell's side, stone, solid. You walk up it only by
  a `/` or a `=`. A drop of 0.5-1 m can be hopped down.
- **What stands on a cell stands on its ground**: hedges, trees, planters, garden walls, crouch and standing cover outside, spawns.
- **Must stay at the pad, or the importer warns:**
  - the house's cells (rooms, their walls, their stairs);
  - the vans' cells.
  Keep the spawns' cells flat.
- **Built as:**
  - a cell's ground is a column from below the level's lowest ground up to its height, with stone sides;
  - a ramp is a sloped wedge that is drawn (rounds and eyes meet its surface, and its crest hides what's behind it) over 0.1 m steps that are walked but not drawn;
  - steps are drawn and walked;
  - a house floor beside a sunken cell reaches down to it, so the house never shows a gap under its edge;
  - an outside room records the heights its ground spans, for the bots' room lookup.
- **The report** adds **high ground**: outside spots 0.3 m or more over the ground floor that see into it, eye to eye, within 40 m.

**Dressed with Synty's own pieces** (`assets/maps/kit/landscape.json`, `npm run export:kit [../drill-city]`, `tools/maps/kit.mjs`):
a plan with heights loads the kit, and the importer draws pieces where one fits. The boxes stay the walk; each piece stands
flush on its box and shares its item, so rounds, eyes and the colliders audit meet the stone where the box face was.

| Where | Piece | How it's fitted |
| --- | --- | --- |
| a retaining edge (a drop of 0.25 m or more to an outside cell) | POLYGON Construction's `SM_Bld_Retainer_Wall_01_Short` (drops up to 0.75 m) or `_Tall` | 2.56 m long, scaled to the edge and the drop, its face on the column's side (that side not drawn), its 0.24 m inside the higher cell |
| behind a retainer's coping | Town's `SM_Env_Grass_Edge_03` | grass tufts along the terrace's edge, about one a 1.2 m |
| steps `=` | Town's `SM_Bld_House_Concrete_Steps_01` (two treads) | a piece a 0.5 m of rise down the run, scaled to the cell; the walked steps cut to its treads (its top tread 56% of its depth, the lower to 94%); a stone filler under an upper piece |
| a ramp `/`'s foot and crest | Generic's `SM_Gen_Env_Ground_Edge_02` | a soil lip across the cell, 0.14 m: walked over, not walked on |

Still primitive, and listed by the report ("the grounds dressed"):
- **a ramp `/`:** Generic's `Ground_Slope` pieces are 12.5 x 25 m hillsides with a 5 m undulating rise, so in a 2.5 m cell they'd no longer match the walk;
- **a retaining edge** against a ramp or steps, or under 1 m long (a native plan's wall line).

We don't have Town's `Retainer_Wall_Stone` or `SM_Env_Steps_01-04`. Construction's `Retainer_Wall_01` is used instead.
`"dress": false` in map.json draws the boxes alone.

Measured on the sample and the mansion:
- the vans' walks are unchanged;
- the walk map changes only on the steps' cells (their treads);
- the colliders audit: 0 invisible walls, no walk-into over 20 cm; 1 and 12 rays at 5-10 cm (the stone's relief).

Before and after: `docs/maps/elevation/*-dressed-before-after.png`.

For ChatGPT, the same legend: send a `heights` grid per level with the plan, the house's and the vans' cells at the pad's
digit, ramps `/` at least two cells for a metre or more, and steps `=` where a terrace meets a path.

Tried on:
- **the sample's north garden:** a sunken lawn at -0.5 m with a ramp up, a terrace at +1 m with steps and a ramp;
- **THE FOREST MANSION's north garden** (`docs/maps/forest-mansion/heights-trial.txt`, through `from-package.mjs --heights`): the north-west garden at +0.5 m with a ramp from the drive, the north-east at +1 m with steps; the south court flat.

### What the importer builds

Plain boxes, each drawn flat-shaded (fixed face shades in its room's tint; ceilings grey) and the same box as a walking collider
with its cover class: walls with their openings, floors (0.2 m slabs, under walls too), ceilings and roofs (over any room or wall
with no floor above), stair steps, rails, cover, the grounds, the outside doors' leaves (moving pieces). It writes them in the
exporter's format (`header` + `buffer`), so they go through the same colliders, the rounds' BVH (`src/world/shots.js`), the walk
map and THE LICK as House 1. What's drawn is what's walked into and what's shot, by construction (the sample's collider audit:
0 invisible walls, 0 walk-intos). The sample: 1,200 boxes, 15k triangles, 38 draw calls in view (labels one draw).

Its warnings (printed by `from-chatgpt.mjs`, kept in `importPlan(...).warnings`): unknown characters, a stair arriving at no floor
or starting from none, a stair too steep, a floor or wall over a stair, a `_` with no stair under it, a door or window where no
wall runs, floor with no room, fewer than two vans, not 4 safes.

### Limits (judgement calls, 12-18)

- **Vans face any of the four grid directions** (12-18, for THE FOREST MANSION's west van; `src/lick/world.js` `vanFrame`): a van
  has a `face` (a unit grid direction to the house; House 1's `house: -1 / 1` means `[0, house]`), lies along x when it faces north
  or south and along z when it faces east or west (its `hx` / `hz` stay world half sizes), and its body, back doors, driver's seat
  and facing, bank zone, spawns, first-grab item, honk answer and the driver's slide follow it. For a z-facing van every formula is
  the old one: House 1's balance runs print the same numbers. A match plays two vans: `lickVans` in `map.json` (two ids), else the
  first two (a plan sorts the vans north and south of the house first); `LICK_VANS=<id>,<id>` for the tests and
  `tools/lick/balance.mjs`. Three crews (1v1v1) are the game's to add; the map side is ready.
- **One cell is one storey's stair in plan**: flights are straight, whole cells long and wide; a flight's width is its cells'.
- **No sloped roofs, no ladders, no balconies' railings** beyond the rails round openings; an outside `.` on an upper level is a
  walkable deck with no rail.
- **The bots' room graph keys pairs below 64 rooms** (`src/bots/rooms.js`); the importer warns at 64.
- **Lights** are data only (one per room); the game is unlit until the PS2 look.

## Floors and ceilings: every exposed floor edge gets a slab face (the rule, 12-18)

Thin slabs read as paper (the owner: House 1's ceilings and upstairs floors looked "super thin"). For every map, and for the
dresser later:
- **A floor between storeys is a slab, about 0.35 m:** its top at the level's floor (+3 m upstairs), the ceiling under it 0.35 m lower (2.65 m).
- **Wherever a floor's edge shows, a solid face covers it:** a stairwell's cut, a double-height void, a gallery or landing's
  drop, a window or roof edge where the slab is seen. Use a beam or trim face as deep as the slab, flush with the edge.
- **An exposed floor edge meets a wall with a return or a pilaster, never through it.** No wall plane passes through a beam,
  and no beam through a wall. Stop the beam against the wall's end, or wrap the wall's end in a pilaster (the moulding's white)
  the beam rests on. Check every place a fascia meets a wall, a corner or the stair's stringer.
- **Rails stand on a solid kerb,** about 0.15 m.
- **Headroom over a stair stays 2 m or more,** and none of this moves the walk map or the stair ramps.

How each kind of map does it:
- **The graybox (`src/maps/plan.js`):** `PLAN.slab` is 0.35. A floor over a storey has trim-coloured sides, so where a cut, a
  void or a drop shows its edge you see a beam face. Every rail has a kerb (drawn and shot, not walked). A test holds 2 m+ over
  every stair step on every plan map, a kerb under every rail and trim faces on the slabs. The walk map's floors are unchanged.
- **An export (House 1):** Synty's floors and ceilings are planes 0.1 m apart, so an edge is a slit. map.json's `fill`
  (`[{ name, box: [x0, y0, z0, x1, y1, z1], tint }]`) adds plain boxes drawn with the export: rounds and eyes meet them; they have
  no colliders, so walking is unchanged. House 1 has fascias, 0.4 m deep, under the upstairs floor's edges over the entry (the
  gallery, z -15, and its west side, x -2.5), with these junctions:
  - The middle wall's Synty end cap ran 0.26 m past the edge and up through the beam; its end is now wrapped in a white pilaster the beam rests on.
  - The beam now stops against the east wall's end cap, with a pilaster there and a crown strip over that wall's top. It used to run over that wall.
  Before and after: `docs/maps/floors/house1-junctions-before-after.png`.
- **In the graybox** walls stop under the slab and slab edges stop at the wall cells, so nothing passes through.

Before and after: `docs/maps/floors/`.

## THE FOREST MANSION (ChatGPT 02.2)

`assets/maps/forest-mansion/` comes from ChatGPT's package (branch `astra/forest-mansion-02-2`, `docs/forest-mansion/`: two 24 x 24
grids and `plan.json`, cells `[column, row, level]`): `node tools/maps/from-package.mjs <package dir> forest-mansion` writes its
plan.txt (ChatGPT format) and map.json. Kept as written, except:
- an upper level's `.` (no floor) is void, its `u` (the cut over a flight) open;
- L (a pickup approach) and J (a safe's crack cell) are floor;
- a safe's H body cell is floor, because THE LICK stands its own safe there;
- an H that hosts loot is a display cabinet (`K`, kind `display`, 1.2 m: the package's display height).

map.json holds:
- the 40 loot spots, on their host's top just inside the face toward the pickup cell (a C's top is 1.0 m, so the package's 0.55-0.9 m heights become 1.0 m);
- the 4 safes J1-J4, against the edge they share with their crack cell, the cracker on that side;
- `lickVans` garden / fountain (Service, the west van, waits for a third crew).

`#` cells are walls 0.2 m thick through the middle of the cell (the ChatGPT format), so a room reaches the wall's centre line.
The package's `walls` classification (thin partitions, the shell, the core) isn't used yet. Play it: `?map=forest-mansion&lick`.

**For the dressing pass (noted, not fixed: the planning session, 12-18):**
- the three corner windows at (9,5), (14,5) and (14,15), read as running east-west;
- loot on C hosts lies on the 1.0 m box top, not the package's 0.55-0.9 m;
- the H shelves that host loot are 1.2 m display cabinets: no block to sight above 1.2 m, where the package wants a full-height shelf;
- the walk map stands on wall and roof tops (about 64 spots by the stair openings, 2.65 m): a body may climb onto them from a stair;
- the trial terrace's 38.8 m line from the north-east terrace through the Kitchen's glass, over the 25 m rule (02.3 redraws the grounds).

**Measured (12-18):** `docs/maps/forest-mansion/` (the report, the plans, `eye-grid.png`: the hall, the ledger study, the loggia,
the garage, the fountain court, the garden terrace, the lounge, the upper north rooms, over the hall).

| | 1v1 (24 matches a pairing, 354 rounds) | 2v2 (8, 119 rounds) |
| --- | --- | --- |
| vans, garden / fountain | 45.3% / 54.7% (fountain's edge 5.4 points, about 2 standard errors) | 41.2% / 58.8% (8.4, about 2) |
| looter v camper | 94% | 96% |
| banked a round, both crews | $1,933 | $3,221 |
| the safe decided the round | 16% of its rounds | 19% |

The report: walks even (loot 25.2 / 26.5 m, stocked 27.8 / 27.8 m, safes 22.6 / 22.2 m), the upper floor 7.1 m nearer the garden;
the longest sightline inside 24.1 m, inside to out 44.5 m (the dining room's glass to the south yard). Fountain leads in rounds without a safe
(64-90 in 1v1) and with the safe in the Ledger Study (16-29): a lever to try is the Garden van a cell nearer the house, or the Ledger's safe.

## The map tools (any map, headless)

- `node tools/maps/report.mjs <map> [out dir] [--check]` (1-3 s): from the bots' own walk map (built through the open doors) and
  the drawn triangles:
  - **van fairness**: each van spot's walk to THE LICK's loot spots (mean, median, range, and per floor), to each safe (and their mean), to
    what a round stocks (100 seeded stockings by the game itself, value-weighted), its nearest door and how many doors are within
    10 m of that one; the spread between the two vans a match plays, and a **verdict** that flags a round's stock over 5% apart,
    the set spots over 10%, the safes over 15%, and any floor whose walks
    differ by over 3 m and 12% even when the means match (the sample's basement, House 1's both floors: flags to check the bots'
    rounds against, not a ruling: House 1 is flagged and its bots split 52 / 48);
  - **room exits**: every room's ways out (doorways, arches, the stairs), dead ends flagged;
  - **sightlines**: the longest clear lines at eye height between places a player can stand (glass and see-through clutter don't
    block; doors open), inside the house, from inside to outside, and anywhere, and how many run over 25 m;
  - **coverage**: rooms the walk map never reaches, floor a body fits on that it can't get to, loot spots with no walk-map spot in reach;
  - `report.md`, `report.json` and a plan image per level (rooms in their tints, walls, cover, glass, open leaves, stairs, loot, the
    safes, the vans with their walks to them, the sightlines, unreachable floor in red) into `.verify/maps/<map>/` (the committed
    ones: `docs/maps/<map>/`).
- `node tools/maps/shots.mjs <map>`: the page's own render, from above, cut away per level, and from every room at eye height.
- `npm run audit:colliders -- --map <map>`: walking boxes against what's drawn (a plan's match by construction).
- `MAP=<map> node tools/lick/balance.mjs [n] [1v1|2v2]`: THE LICK's bot matches on it (the vans' split by the round's safe too).
- `node tools/maps/surfaces.mjs <map> [--write] [--safes ROOM,...]`: THE LICK's loot spots from the drawn geometry (flat tops
  0.3-1.6 m up in reach of the walk map, not seats, sinks or vehicles; up to 3 a piece, 1 m apart; the floor in a room with none)
  and the safe candidates (against a wall, off doorways, scored by their walks' evenness); `--write` puts them in `map.json`.
- `npm run export:props [../drill-city]`: THE LICK's props (`assets/lick/props.json`: Heist's money and jewelry, Shops' laptop,
  Town's safe), colours baked per triangle from Synty's textures (`tools/lick/props.mjs`).

**Walk metres aren't rounds.** On the sample the two vans' mean walks to the loot are 22 and 25 m and to the jackpot 17 and 20 m,
yet over 178 bot rounds the back van won 66.5% (`MAP=sample node tools/lick/balance.mjs 12`, 12-18; an earlier layout with 24 / 25 m
gave 71%). The per-floor walks show why: the back van is nearer the ground floor and the upstairs (where the dearer items spawn),
the front van only nearer the basement, which the bots rarely clear. House 1's vans are uneven per floor too (the street nearer the
upstairs, the yard the ground floor) and balance at 52 / 48. So balance a map by the bots' win rates, using the per-floor walks to
see which way to move things, as `docs/LICKS_LICK.md` did with House 1's back van. The sample is left as it is: a test map, and a
worked example of the report catching an unfair layout.
With its east van playing instead of the back one (`LICK_VANS=front,side MAP=sample node tools/lick/balance.mjs 12`, 12-18): 172
rounds, 1,002 banks, no death within 5 s of a respawn, the east van 67.6%. The front van loses to whichever van it faces, so the
fault is the front van's spot (its zone reaches the front door; why that loses isn't measured yet), not the facing.

**And a van nudge tuned for one loot layout doesn't carry to the next.** House 1's 1v1 back van sat 1.5 m nearer the house
(z -31.5) to even the random loot's rounds; with the set spots on furniture the yard then won 63% of 1v1 rounds, at z -33 48.8%
(about 365 rounds each). The stock's walks were even either way. Re-run the balance whenever the loot moves.

## Dressing later (swapping the graybox for Synty Town's pieces)

Not built. The hook: `importPlan(...).modules` lists every 2.5 m piece the graybox stands for, with where it is and which way it
runs: `wall-outer`, `wall-inner`, `wall-door`, `wall-door-outer`, `wall-window`, `wall-inner-window`, `wall-garage`, `wall-corner`,
`fence`, `floor` and `ground` per cell (with its room), `stair` per flight (direction, extent), `cover-low` / `cover-tall`,
`hedge`, `planter`, `garden-wall`, `water`, `outbuilding`. Every graybox box also keeps its `name` in the geometry's `items` (as
House 1's pieces keep their Synty names). A dresser would map each module type to a Town prefab (`SM_Bld_House_Wall_01`,
`..._Wall_Door_01`, `..._Window_01`, `SM_Bld_House_Interior_Stairs_01`, ...), place it at the module's line and cell (the wall
lines sit on the 2.5 m grid, as Synty's modules do: so `walls: lines` plans dress directly; a `cells` plan's walls are in the middle
of 2.5 m cells, half a module off Synty's grid, and would be snapped onto the nearest line first), run the result through
`tools/house1/export.mjs`'s path (merged per material, boxes fitted per piece: `tools/house1/decompose.js`) into a
`geometry.json` / `.bin`, and set `map.json`'s `"geometry"` in place of `"plan"`, keeping the rooms, vans and loot the importer
worked out (write them into `map.json`: `importPlan(text).data` has them all).

## Adding a map

- **A plan**: `assets/maps/<name>/plan.txt` and a `map.json` of `{ "name": "<name>", "plan": "plan.txt" }`. That's all.
- **An export**: `geometry.json` + `.bin` in the exporter's format, and a `map.json` with every field above set by hand.
