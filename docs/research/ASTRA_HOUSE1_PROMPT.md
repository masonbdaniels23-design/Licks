# Prompt for Astra: House 1's layout for CAPTURE THE BAG

Paste everything below the line into a new Astra session on the repo `masonbdaniels23-design/drill-city`.

---

You are laying out the first map of a new game, **LICKS**, in this repository. You will produce a layout as data (a placements
file and a markers file), review renders and a short write-up. You will not change the game's runtime code.

## 1. What LICKS is (enough for this job)

LICKS is a goofy-burglar, PS2-styled, first-person shooter in the browser (three.js r128). Friends play 2v2 or 1v1 in a private
lobby. Every map is **a building, fought indoors**. The main round is **CAPTURE THE BAG**:

- **Defenders** start inside the house with **the bag** (a duffel full of the stash) at one of three spots. Both crews see
  which spot this round.
- **Attackers** start outside, in a narrow fenced ring round the house, out of sight of every window, 3-5 s from a way in.
- **Attackers win** by grabbing the bag and carrying it out of any door, or by dropping every defender. **Defenders win** by
  dropping every attacker, or by still having the bag inside when the 60 s break-in ends.
- In the 15 s buy phase, defenders move inside and may **lock one door**.
- **THE SCRAMBLE** breaks a tied match: both crews start outside on opposite sides, the bag in the living room.
- **The guns:** the Hi-Point C9, the Glock (and its switch), the Draco and a revolver. Fights run 2-8 m, with a few lines of
  12-18 m.
- **The skill is handling a heavy gun.** Holding the sights tires your arms after 2.5 s, so nobody can camp a doorway for long.
- **Movement:** no jumping, leaning or sliding. Walk 2.4 m/s, sprint 4.05 m/s. Crouching drops the eye to 1.08 m; standing,
  it's 1.62 m. A body is 0.3 m in radius.
- **The climb:** hold E at a few **marked** low windows and fences to climb through.

Read, on the branch `claude/licks-direction`:
- `docs/LICKS_GAMEPLAY.md`: sections 3.1, 5 (CAPTURE THE BAG, its fairness dials), 6.3 (doors and lights), 8
  (arenas) and 13 (fairness).
- `docs/LICKS_BRIEF.md`: "How a duel plays".

Skip the rest of `CLAUDE.md` except what section 4 below points to.

## 2. The house: House 1

House 1 is the POLYGON Town pack's demo house (the demo scene's group `House_01`): a finished two-storey family home built
from modular pieces, every room furnished.
- **Where it sits:** about 18 x 15 m with its attached garage (13 x 15 m without), plus a covered deck at ground level. In the demo's frame
  (three.js axes, metres) its pieces' origins run x -7.7..10.2, z -25.2..-6.9.
- **Storeys:** the ground floor's floor is at y 0.5, the upstairs floor's at y 3.5 (a storey is 3.0 m). Interior pieces are
  on a 2.5 m grid.
- **Downstairs:** the living room and dining area (one big open space), the kitchen, a bathroom, the laundry, the stairs and
  the garage, with a roll-up door and a side door.
- **Upstairs:** a bathroom, two bedrooms, an office and the landing.
- **The one staircase** (`SM_Bld_House_Interior_Stairs_01`) is at the front right, by the garage: x 3.5, z -11. Upstairs, its
  opening is framed by `SM_Bld_House_Interior_Stairs_WallGap_01/02`, `SM_Bld_House_Interior_StairsRail_*` and
  `SM_Bld_House_Interior_Stairs_Ceiling_01`. That assembly is your template.

**Why this house:** it is the pack's only house that is both two-storey and modular. Every wall, floor and ceiling tile is its
own piece, so a stair opening can be cut by swapping tiles. The other two-storey houses (`SM_Bld_House_Preset_09/10/11`) are
each a single solid shell mesh with nothing inside.

## 3. Your job

### 3.1 A second indoor staircase

House 1 has one staircase, which makes upstairs a fortress with one choke. Add a second **indoor** staircase. The owner chose
indoor over outside stairs or a ladder.

- **Opposite end.** Put it at the other end of the house from the first, about 8 m or more apart. The natural place is the
  back-left, the kitchen and dining end. Measure and propose the spot; don't assume.
- **A loop.** It must land upstairs in a different room or hall from the first, so a player can go up one and come down the
  other without retracing.
- **Pieces.** Use the pack's own stair pieces, in `assets/incoming/Synty-town-pack/PolygonTown/Models/Buildings/` (search the
  folder for `Stair`): `SM_Bld_House_Interior_Stairs_01/02/03`, `..._StairsSide_*`, `..._StairsWall_*`, `..._StairsRail_*`,
  `..._Stairs_WallGap_*`, `..._Stairs_Ceiling_01`, and if a turn is needed `SM_Bld_Base_Stair_Half_01` /
  `SM_Bld_Base_Stair_Quarter_01`. Copy how the first staircase is assembled.
- **The opening.** Cut the stairs' opening in the upstairs floor by removing or replacing that floor's tiles; nothing may
  float over the hole. There must be at least 2.0 m of headroom over every step.
- **The rise.** The stairs climb exactly 3.0 m, from the ground floor at y 0.5 to upstairs at y 3.5.
- **Moving rooms.** If a room has to move or shrink to fit (likely the upstairs bathroom or the ground-floor laundry), move
  it with its own pieces and say what moved.

### 3.2 Dress it as a lived-in house someone fortified in 20 minutes

The owner's words: *"the interior should be like a normal interior but someone scrambled for 20 minutes to fortify it so
maybe tables turned over as cover, and just kinda more gameplay style placements."* So keep it a recognisable family home (the
demo's rooms, its style, its clutter), then fortify it in a hurry:

- **Plausible:** only things one or two people could drag, tip or stack in 20 minutes. No new walls, no welded plates, no
  sandbags.
- **Tipped over as cover:** the dining table on its side facing an entrance, the coffee table, a desk. Each a little off
  square and crooked, not a neat row.
- **Dragged into place:** a couch shoved at an angle partly across a hallway (always leaving a gap to walk through), a dresser
  pulled out from a wall, the fridge pulled out of its slot, an armchair on its back, chairs stacked.
- **Windows:** a mattress or a bookcase against some windows, and boards over a few (never the two marked climb windows).
- **Mess from the night:** drawers pulled out and dumped, pizza boxes, cans, a knocked-over lamp, cushions on the floor.
  Town's `Items` and `Props` folders have them.
- **Pieces:** use the Town pack (`assets/incoming/Synty-town-pack/PolygonTown/Models/`) first, then pieces the repo already
  ships from other packs. Every piece rests on the floor or another piece: none floating, none sunk, none through a wall.
- **Precedent:** the repo has done tipped cover before. `tools/den/bake-backhouse.mjs` tips the dining table and an armchair
  (`tip`: a turn about the piece's own x, a few degrees off square), and its header comments describe the room it furnished
  after this same demo house.

### 3.3 Make it play: the gameplay rules (estimates the owner will tune)

| Rule | Value |
| --- | --- |
| Crouch cover (hides a crouched man) | 0.9-1.1 m tall |
| Full cover | 1.7 m or more |
| Cover in a big room | Every 3-4 m, mostly crouch cover; nowhere in the house more than about 4 m from some cover |
| Walkways | At least 1.0 m clear everywhere a player is meant to pass (doorways, round barricades, both stairs) |
| Every room | Two or more ways in (doors, a gap left by a barricade, a marked window) |
| Two stairs | 8 m or more apart, landing in different rooms, forming a loop |
| Long lines | Keep at least two open lines of 12 m or more: the living room to the kitchen, and the upstairs hall. Barricades must not close them |
| Entrances | The front door, the back door off the deck, the garage's roll-up door, the garage's side door, and **two marked climb windows** on the ground floor (sill at most 1.0 m, on different sides). None fully blocked |
| Lockable doors | Mark **three** exterior doors the defenders may choose to lock (one a round) |
| Bag spots | Three: the upstairs office, the garage workbench and the kitchen (move one if your stairs change the plan, but keep one on each floor). Each with crouch cover 3-5 m away for a defender and at least two ways for attackers to reach it |
| Defenders' start | Inside, in the living room, not in sight of any entrance |
| Attackers' starts | Two, outside: the front street side and the back yard side. Each behind cover (a van, the fence, a shed), out of sight of every window, and 7-12 m from its nearest entrance (3-5 s at 2.4 m/s) |
| The approach ring | A fenced ring round the house, 4-8 m deep. Fence it on the property's lines; a few marked low fence spots to climb. Its cover is for approaching, not for fighting across |
| THE SCRAMBLE | The bag in the living room's middle; from the front start and the back start, walking times to it equal within 1 s |
| Lights | List every lamp and light fixture inside with its position. Every lamp is shootable, so make sure each room has its own |

You may add pieces outside for the approach ring: fences, a van or car, a shed, bins, from Town or the demo's own yard. Keep it
plain; it is not a play space.

### 3.4 Measure it

Write a small script that measures your layout and puts the numbers in the write-up. A grid walk over the floors at 0.25 m
cells, minus everything standing between 0.2 and 1.8 m over the floor, is enough. Measure:

- the walking distance (and time at 2.4 m/s) from each attacker start to each bag spot, through each entrance;
- the same from the defenders' start;
- stair to stair;
- the three longest open lines inside;
- the narrowest walkway;
- for each room, its ways in.

Flag any rule from 3.3 your layout breaks, and why.

## 4. Setup and tools

**Branch.** Start from `claude/licks-direction`. Work on a new branch, `astra/house1-layout`, and push there. Don't open a pull
request.

**The Town pack** is unpacked in the repo at `assets/incoming/Synty-town-pack/`. Never edit anything under `assets/incoming/`.

```sh
npm install
mkdir -p .verify/unity .verify/licks
ln -s ../../assets/incoming/Synty-town-pack .verify/unity/town     # tools/unity/scene.py reads the pack there
python3 -I tools/unity/scene.py town .verify/unity/town/PolygonTown/Scenes/Demo.unity .verify/licks/town-demo.json
python3 -I tools/licks/extract_house1.py .verify/licks/town-demo.json .verify/licks/house1-base.json
node tools/licks/house-views.mjs .verify/licks/house1-base.json .verify/licks/views before
```

- Write outputs **outside** `.verify/unity/town`: through the link, they would land in the repo's assets.
- `.verify/` is git-ignored.
- The browser for the renders is preinstalled at `/opt/pw-browsers/chromium` (Playwright). Use `CHECKS_CHROMIUM` if yours is
  elsewhere.

**The placements format** (`tools/unity/scene.py`'s output; the renderer `tools/unity/preview-page.js` reads it):
- `meshes[]`: `{ fbx, name, scale }`. `fbx` is relative to the pack's root (`PolygonTown/Models/...`); `name` is the mesh
  inside that FBX (one FBX can hold several, such as a counter's drawers); `scale` is 0.01 (the pack is in centimetres).
- `materials[]`: the pack's atlases (`PolygonTown_01_A.mat` and its alternatives, glass and so on).
- `items[]`: `{ mesh, mats, M, path }`. `M` is a column-major 4x4 world matrix in metres, three.js axes (Unity's x already
  flipped). `path` is the scene path, e.g. `["Demo", "House_01", "GroundFloor_Props"]`.
- To add a piece, add a `meshes` entry for its FBX and mesh, and an item with its matrix and the material the pack gives it.
  Copy that from a demo item of the same mesh where one exists; else read the piece's `.prefab` beside its FBX.

**Your composer.** Write `tools/licks/compose_house1.py`. It reads `.verify/licks/house1-base.json`, applies your edits as
readable code (pieces removed by mesh name and position, pieces added or moved, each edit with a one-line comment saying why)
and writes:
- `docs/house1/layout.json`: the placements, the same format.
- `docs/house1/markers.json`: every gameplay marker, in the demo's frame. The schema:

```json
{
  "entrances": [{ "id": "front-door", "kind": "door|rollup|climb-window", "at": [x, y, z], "faces": [x, z], "lockable": true }],
  "bagSpots": [{ "id": "office", "at": [x, y, z], "floor": "upper" }],
  "starts": { "defenders": [[x, y, z]], "attackers": [{ "id": "front", "at": [x, y, z] }, { "id": "back", "at": [x, y, z] }],
              "scramble": [{ "id": "front", "at": [x, y, z] }, { "id": "back", "at": [x, y, z] }], "scrambleBag": [x, y, z] },
  "stairs": [{ "id": "front", "bottom": [x, y, z], "top": [x, y, z] }, { "id": "back", "bottom": [x, y, z], "top": [x, y, z] }],
  "climbs": [{ "id": "dining-window", "at": [x, y, z], "faces": [x, z] }],
  "lights": [{ "id": "living-ceiling", "at": [x, y, z], "piece": "<mesh name>" }],
  "cover": [{ "id": "tipped-dining-table", "at": [x, y, z], "height": 0.95, "kind": "crouch|full|thin" }]
}
```

Keep it deterministic: the same output every run (seed any randomness).

**Renders.** Run `node tools/licks/house-views.mjs docs/house1/layout.json docs/house1/renders after` and keep the
`before` set beside it in `docs/house1/renders/`. Add any views you need to show the stairs and the barricades: copy
the shot calls in `house-views.mjs`. Draw the markers on the two plans (entrances, bag spots, starts, stairs, climbs) in a copy
of each plan, e.g. with Python's PIL.

## 5. What to hand back

Commit to `astra/house1-layout`:
1. `tools/licks/compose_house1.py`, plus your measuring script `tools/licks/measure_house1.py`.
2. `docs/house1/layout.json`, `markers.json` and `renders/` (before and after; plans with markers).
3. `docs/house1/HOUSE1_LAYOUT.md`:
   - room by room, what is there and what changed;
   - where the second staircase went, and why there;
   - the fortification, piece by piece in short;
   - the measurements from 3.4 against each rule in 3.3, with every break flagged;
   - the open questions for the owner.

Then send a short summary: where the stairs went, the three things you're least sure about, and the links to the plan
renders.

## 6. Don't

- Don't edit `src/`, `legacy/`, `CLAUDE.md`, `assets/incoming/`, or anything outside `tools/licks/` and `docs/house1/`.
- Don't bake light or build colliders: that is the next job, once the owner approves the layout.
- Don't invent pieces: every mesh must exist in the repo.
- Don't block an entrance, a stair or a long line completely; a barricade always leaves a way through or round.
