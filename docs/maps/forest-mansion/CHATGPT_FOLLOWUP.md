# Follow-up prompt for ChatGPT on Design 02 (paste as is)

Design 02 looks great. Two wings, two crossings, the double-height hall and the toss window are exactly the spirit. Now we need
it in a form we can build from automatically, plus a few fixes. Please deliver:

**A. Machine-readable plans (the most important part).** For each level (the ground at y 0, the upper at y +3), give an ASCII
grid covering the whole 60 x 60 m lot: one character per 2.5 m cell, so 24 x 24 rows and columns. Row 0 is the north edge and
column 0 is the west edge, matching your sheets' coordinates measured from the northwest corner. Use this legend and nothing else:

| Character | Meaning |
|---|---|
| `.` | outside ground (grass) |
| `,` | drive (paved) |
| `T` | trees (impassable) |
| `#` | solid wall |
| `F` | floor inside |
| `D` | doorway (open frame) |
| `E` | outside door (has a leaf) |
| `W` | window, glass |
| `G` | garage bay door, raised |
| `U` | stairs going up (the cell at its foot) |
| `u` | the rest of a stair run |
| `O` | open to the level below (double height) |
| `R` | roof, not walkable |
| `V` | van spot |
| `L` | loot spot (inside a room) |
| `J` | the jackpot spot |
| `S` | a spawn point by a van |
| `C` | cover (low furniture or wall, about 1 m) |
| `H` | full-height furniture that blocks a walk |
| `h` | **tall hedge** (about 2.2 m: blocks sight, a body can't pass, bullets go through weakened) |
| `p` | **low hedge or planter** (about 1 m: crouch cover) |
| `w` | **low garden wall or stone balustrade** (about 1 m: solid cover) |
| `B` | **outbuilding** (a shed, pool house, gazebo or greenhouse: give each its own small grid if it can be entered) |
| `~` | water (the fountain or a pool: not walkable) |

Walls sit on whole cells, a cell's 2.5 m. Each stair run must be listed with its start cell, its direction and its length in cells.
- **`U` is the stair's first step** (the bottom cell of the flight), and the `u` cells continue the flight in its direction,
  ending at the top landing.
- **Number the grid:** row numbers 0-23 down the left and column numbers 0-23 across the top, from 0. The JSON uses
  `[row, col]` with the same numbers.

**B. A JSON block** with:
- `rooms`: name, callout, level, its cells or bounding cells, and its exits;
- `vans`: three, each with its id, cell and facing;
- `spawns`: 4 per van;
- `loot`: 60-90 cells, each with its room;
- `jackpot`: a cell;
- `stairs`;
- `lights`: warm lamps and glowing windows.

**C. Block sight outside with LANDSCAPING, not stray walls** (the owner): tall hedge rows and garden mazes, tree clusters,
planters, low garden walls and balustrades, topiary, the fountain, and outbuildings (a pool house, a greenhouse, a gazebo, a
garden shed). The grounds should read as a real estate's garden. Use them to:
- break the long lines across the drive and the lawns;
- give each van's approach cover and two ways in;
- make outside fights happen at hedge corners and planters, not across open lawn.
No free-standing walls that make no sense on an estate.

**D. Fixes and answers:**
1. **The vans:** your site plan shows F (Fountain, south), G (Garden, north) and S (Service, west, future). The east side has none.
   We need **three vans that play fairly: equal walk distances to the loot on average, and to the jackpot**. Give each van's walk
   to the jackpot in metres along the routes. If the north and south sides differ (the front court against the garden), say how
   you balance them.
2. **The jackpot (the Ledger room with the safe):** list its exits. It needs **at least 3 routes in**. Show them.
3. **Dead ends:** check every room has 2 or more exits, especially Wine, Ledger, Keys, the upper Bath, Bunks and En suite.
   Fix any with one.
4. **Sightlines:** list the 3 longest in metres, for example the Fountain Court's colonnade to the hall and the garage lanes.
5. **The lot:** the looping drive takes much of the 60 x 60 m. Confirm where people actually fight outside, and that each van has
   cover and two approaches from the house.
6. **The roof:** the upper floor's "LOW ROOF" cells are not walkable. Mark them `R`. Confirm nobody can get onto a roof.
7. **A basement:** optional. If you add a wine cellar under the hall reached by a third stair, give its grid too (y -3).

Keep everything on the 2.5 m grid. **The grids are the source of truth**; the pretty sheets illustrate them.
