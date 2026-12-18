> **Superseded 12-18:** House 1 is now Synty's demo house as built (`README.md`); this documents the composed house it replaced.

# House 1 · Capture the Bag

[Ground plan](renders/marked-ground.png) · [Upper plan](renders/marked-upper.png) · [Rear stair](renders/after-rear-flight.png) · [Dining](renders/after-dining.png) · [Living](renders/after-living.png) · [Game room](renders/after-game-lounge.png) · [Bedroom](renders/after-bedroom.png) · [Rooms plan](renders/rooms-plan-upper.png)

**Play the loop first.** Enter off the yard and climb beside the dining table into the game room. From there, go through the shared bath into the bedroom where the upstairs bag is, or out of the game room's door onto the gallery and in by the bedroom's own door. The front stair comes down by the garage. A defender at the top of either flight must turn away from it to check the other route. Each bag names the start its attackers use, the far side of the house: the bedroom and kitchen from the street, the garage from the yard. Every round's best route is then 10-13 s and runs through a choice of entrances; the bedroom is 12-13 s from either side.

## Walkway and geometry review

[Ground width plan](renders/widths-ground.png) · [Upper width plan](renders/widths-upper.png) · [Entry](renders/after-entry.png) · [Garage](renders/after-garage.png) · [Landing](renders/after-landing.png) · [Game room from the stair](renders/after-game-lounge.png) · [Game corner](renders/after-game-corner.png) · [Bedroom](renders/after-bedroom.png) · [Bedroom, bath door](renders/after-bedroom-bath-door.png) · [Upper bath](renders/after-upper-bath.png) · [Kids' room](renders/after-kids.png) · [Kitchen](renders/after-kitchen.png) · [East elevation](renders/after-side-elevation.png)

The door frames keep their single-file feel. The sofa moved 18 cm toward the foyer and the garage dresser moved 22 cm toward the wardrobe. The two main furniture bypasses now clear 1.20 m, up from about 1.03 m. The upper landing has room to pass a teammate. In the game room the walk from the bath's door to the stair's head clears 1.0 m past the arcade cabinet and 1.4 m past the TV console. Interior doorways stand open (the owner, 12-17): the leaves are out of every interior frame, the cased openings stay; the outside doors keep theirs. In the width plans, dark areas include the 30 cm body margin. Pale strips can carry the normal player radius but fail the wider test. Gold marks locate the measured sections. Stair treads use separate links.

I filled a missing garage wall bay, seated both gable ends between the gutter and ridge, closed the front stair soffit seams, aligned the porch railing and moved the two hanging lights off the open atrium. The fan, extractor, kitchen cabinets, mirror backs, TV stand accessories, shelf contents and roof mounts now use their measured support surfaces. I also separated the chair backs, pulled one drawer out toward the bench and assembled the pizza box contents using the original prefab pivots.

The measurement script checks prop, item and fence triangles against adjacent meshes for edges crossing face interiors by more than 6 mm. It also flags isolated props whose bounding boxes are over 12 mm from another piece above ground. It allows joints within a multipart prefab and does not test building-to-building joints, coplanar overlap or complete containment. The checks passed on this revision. Door swings, window animations and character movement still need runtime testing.

The revised perspective previews use sRGB output, 2× supersampling and screen-space contact shading. Those adjustments affect the review images only. The original before set keeps the extractor’s default rendering for comparison.

## Stair and rooms

The stock stair measures 1.50 × 4.00 m. I rotated the flight and its left rail 180° and placed the foot at (−6.60, 0.50, −21.50). It climbs toward +Z to (−6.60, 3.50, −17.50). The nearest ends of the two runs are 11.13 m apart horizontally. The west strip avoids the kitchen counters and the garage connection. The original front landing feeds the gallery; the rear flight rises into the game room, its own stair as a bonus room's back stair is (a stair lands in circulation, a loft or a bonus room, never a bedroom).

[Front guard](renders/after-front-guard.png) · [Front descent](renders/after-front-descent.png) · [Rear return](renders/after-rear-return.png) · [Rear guard](renders/after-rear-guard.png) · [Rear descent](renders/after-rear-descent.png)

The front landing now has three equal guard panels spanning the former 97 cm gap to the stair post. The rear uses paired corner posts to turn the handrail back along the well's edge, two equal panels the well's full 4.75 m, the far one dying into the bath's partition as the front gallery's guard dies into its wall (the well runs on past the stair's foot to the partition: no dead strip of floor between a guard and a wall). Both guards use the stock cap height of 1.238 m above the floor. The rear treads extend 15 cm farther west to the wall, giving a 1.65 m tread width while keeping the walking line and 3 m rise. The game room's armchair and couch back onto that guard. The floor edges have 10 cm of facing down to the ceiling below, including the seam on the garage wall.

The measurement script checks the endpoints of each tread and riser against the wall and stringer planes. It intersects the level handrail caps along their centrelines and checks for gaps over 1 mm through the corners. This checks the static placement geometry only.

I replaced two floor tiles and their matching dining ceiling tiles with scaled strips around the opening. The remaining upper ceiling already spans the run at 6.40 m. This lets the rear flight use the full room height in place of the front flight’s sloped roof enclosure. Town rail sections and posts guard the cut. The existing wall under the high end moves 20 cm with its mirror and switch.

| Area | Changes and ways in |
|---|---|
| Living | The sofa angles into the passage. A bookcase shields the defender pocket and another covers the porch window. The coffee table and armchair are down. Enter from the foyer, dining gap or west climb. The TV and console stay put. |
| Dining | The fireplace, laundry pile and dresser give up the west strip. The table faces the yard door on its side, two chairs stack seat to seat and the floor lamp is down. Routes go to the yard, living room, kitchen and rear flight. |
| Kitchen | Pull the fridge 68 cm clear of its slot. Keep the counters and appliances around the kitchen bag. Approach from dining or the inner passage past the island. |
| Bath and laundry | The east window enters the bath. The hall door and a shortened partition by the sink lead out. The vanity loses a cabinet and the mirror narrows. A step connects to the washer alcove, which also opens to the garage. |
| Garage | The bench and safe remain. The dining dresser sits out from the wall, one drawer dumped. Reach the bag from either exterior door, the hall or laundry. The slab is at 0.10 m. |
| Upstairs rooms | Rooms first, then furniture (the owner, 12-17). Every partition is the demo's own wall pieces, running wall to wall into L and T junctions with no free ends: x -2.6 from the back wall to the front, x 1.6, z -17.5 east of x -2.5, and the bath's z -22.35 (its two bays swapped end for end). [Rooms plan](renders/rooms-plan-upper.png) (a section at chest height: walls, doorways, rails), [the rooms at eye height](renders/rooms-eye-level.png). Furnishing follows the demo's own rooms as shipped; a moved piece stands against its new wall at the demo's gap (3 cm); only pieces dragged for cover stand out from a wall. |
| Game room | The west side, 4.9 x 9.85 m, around the rear stair's well behind its guard. Its front is the demo's office: the desk dragged out and tipped as cover, the monitor, globe, books, lamp and peripherals scattered, the bookcase on its wall. Beside the well, the game corner: Town's TV console with its TV and POLYGON Shops' zombie arcade cabinet, flush on the partition's wall, the armchair and the couch along the guard facing them. Ways in: the rear stair, the gallery's door, the bath's door. |
| Upper bath | The demo's bath. A Jack-and-Jill: a door to the game room (the partition's east bay) and one to the bedroom (the x -2.6 bay). The shower moved from the corner the game room's door opens through to the far one, against the outside wall and the partition, turned so its solid sides stand against them; the basin and mirror slid 0.7 m along their wall. |
| Bedroom (the bag) | The demo's study: the single bed on the back wall, the dresser with the TV on it. Its desk stood across the bath's new door: dragged out and tipped, top to that door, so whoever comes in from the bath lands in the strip along the back wall and must go round it, and a defender holds the gap between the desk and the bed. The futon is pulled off its wall in front of the gallery's door, back to the door, as the barricade. Two ways in: the gallery and the bath. |
| Kids' room | The demo's bunk room: the bunk bed, the bookcase and a box, with the old west bedroom's dresser flush on the east wall. One way in, off the gallery at the front stair's head: a risk room, not on any route to a bag. |
| Gallery | The front stair's landing over the entry, its guard refitted. Three open doorways off it: the game room, the bedroom, the kids' room. |

Town wood posts laid sideways board two unmarked windows. Three pizza boxes, cans, a cushion, controller and remote break up the clean demo floor. The boards use the closest available demo timbers. The rear door gets a small deck and steps, the porch gets working-size steps and the climbs get low steps outside. The composer also compensates for offsets in the preview geometry of exterior wall panels, eaves and roof courses. Compare [before](renders/before-outside.png) with [after](renders/after-outside.png). **The lot** (the owner, 12-17: the house's actual yard from the demo, everything outside the lot's square grey and inaccessible): the demo's own block corner round the house, curb to curb, x -15..15 and z -40..0 in the demo's frame (the owner's square on the demo's plan), as the demo places it: the sidewalk ring and its corners, the grass strip with its trees, lamps, signs and bins, the lawn, the driveway with the pickup, the path blocks, the white picket fence across the front garden (its gate left open: shut, it sealed the front door and the living window off), the board fences round the back yard and on the neighbour's side, the raised beds, the paddling pool, the patio, the shed, the tree house and swing, the swing set and sandpit, the barbecue. Five of its pieces met our own additions: the barrel by the garage's side door moved 9 cm off the wall, the porch's deckchair up onto the deck, and the pot plant that stood in the back door, the ball on the living window's climb steps and the bins in our back deck left out. Outside the square: one flat grey plane (70 x 70 m, 3 cm under the lawn); markers.json's `lot` is the play area's edge. Bushes are foliage: they hide you and stop sightlines, but you push through them (the side path to the living window runs between two).

## Rules and exceptions

- **Six entrances, none locked.** House 1's inside door frames are empty; its outside doors stay (the owner, 12-17): the demo's front, deck and garage-side doors and the garage's roll-up. No entrance locks (the brief: no locked door or breaching charge on this map). The outside doors' rules (the owner, 12-17, in the brief): shut at every round's start; hold E about 0.5 s to open one slowly (a creak heard within a few metres) or kick it open (instant, a bang heard across the house); defenders can't close them; the roll-up is slow and loud to raise. The measure treats them as open. West living and east bath glass starts 0.71 m above the interior floor, about 0.86 m above the outside step. The clear glass spans about 0.89 m. **Exception** to a literal metre-wide opening. These need a controlled climb through the frame. The marker sits on the sill.
- **Cover.** Dining top 1.09 m, armchair 1.06 m, game room desk 0.94 m, bedroom desk 1.14 m, bedroom futon 1.06 m, arcade cabinet 1.93 m, garage dresser 0.99 m. The coffee table is only 0.83 m. Bookcases and fridge exceed 1.70 m. Crouch cover centre distances are 3.04 m from the old office bag to the desk, 3.66 m from garage to dresser and 4.46 m from kitchen to dining table. **Exception** to the 4 m spacing target at the rear threshold and upper landing. Thin objects and the 0.94 m desk may leave a crouched head visible at 1.08 m.
- **Sightlines.** Both required lines clear 12 m. **Exception** to the preferred 18 m ceiling when both internal doors are open. The longest rays graze walls on the dining-to-garage diagonal. Their endpoints are geometric limits, not necessarily places a player can stand.
- **Approach.** The demo's own lot, curb to curb (x −15..15, z −40..0). The attackers start on the driveway's apron at the front curb and in the back yard by the pool. **The back corner** (the owner, 12-17: "just put a gap in the fence so the walkway is clear, no gate", then "just open this part", drawn on the view from the deck): the board fence's bay between the back yard and the side path down the house's west wall, and the back yard's west fence from there to the raised bed, are left out, so the side path runs on into the back yard. In the corner, the deck's own concrete steps copied onto the deck's west side take it up onto the back deck by the back door, and the corner's raised bed is cut to Town's single box at its south end (it keeps the corn, the vegetables and the back row of cabbages). From the back yard the front door is now 40 m (53 before) and the living window's climb 17 m (70); from the front the back door is 40 m (46). No bag's rush changes: each bag's far-side start still has the slower way in. How much the windows see of each start (the old spawn screens are gone with the plot) is for the play test.
- **Lighting.** There are 19 fixture markers including the fan light, fallen lamps and exterior security light. Every room has a local fixture. The positions are mesh centres for review. Shootability and door state belong to the later runtime pass.

## Measurements

The script projects transformed Town triangles between 0.2 and 1.8 m above each floor onto 25 mm pixels. It samples a 25 cm grid, expands obstacles by the body radius and forbids diagonal corner cutting. Dijkstra searches separate outside and indoor grids. Each forced entry joins the closest grid points on either side. The two stair links include their rise. Doors are open, climbs have no animation cost and porch steps are treated as walkable. Times exclude interactions, sprinting, combat and carrying penalties.

Room counts test reachable cells at named passage sections on the wider grid. They count openings, not independent paths. Sightlines sweep standing eye height in 1° increments at 10 cm offsets, grouping similar endpoints. Whole triangle projections can trim oblique gaps. The spawn test projects glass vertices against the wooden screen bounds. The review does not simulate door swings, every fence slat, player silhouettes, furniture stability or collision response. Check the original roof seams, door jambs and the stepped garage transitions in the playable pass.

<!-- metrics -->
Each cell gives metres / seconds at 2.4 m/s. The first column of numbers ends at the threshold. The others include the approach. Defenders stay indoors.

| Start via entrance | Threshold | Bedroom | Garage | Kitchen | Scramble |
|---|---:|---:|---:|---:|---:|
| Front via front-door | 11.64 / 4.85 | 32.49 / 13.54 | 24.49 / 10.21 | 25.72 / 10.72 | 19.91 / 8.29 | 34.40 / 14.33 | 25.11 / 10.46 | 25.85 / 10.77 |
| Front via back-door | 39.57 / 16.49 | 60.38 / 25.16 | 59.01 / 24.59 | 47.78 / 19.91 | 50.94 / 21.23 | 61.17 / 25.49 | 59.63 / 24.85 | 46.38 / 19.33 |
| Front via rollup | 8.10 / 3.37 | 43.50 / 18.12 | 14.76 / 6.15 | 26.37 / 10.99 | 25.65 / 10.69 | 45.41 / 18.92 | 13.41 / 5.59 | 26.50 / 11.04 |
| Front via garage-side | 12.56 / 5.23 | 49.50 / 20.62 | 20.76 / 8.65 | 32.37 / 13.49 | 31.65 / 13.19 | 51.41 / 21.42 | 19.41 / 8.09 | 32.50 / 13.54 |
| Front via living-window | 28.37 / 11.82 | 58.85 / 24.52 | 46.56 / 19.40 | 42.55 / 17.73 | 32.76 / 13.65 | 59.64 / 24.85 | 47.19 / 19.66 | 42.09 / 17.54 |
| Front via bath-window | 23.90 / 9.96 | 58.74 / 24.48 | 36.21 / 15.09 | 37.73 / 15.72 | 40.89 / 17.04 | 59.74 / 24.89 | 36.98 / 15.41 | 37.86 / 15.77 |
| Back via front-door | 40.09 / 16.70 | 60.93 / 25.39 | 52.94 / 22.06 | 54.16 / 22.57 | 48.35 / 20.15 | 62.84 / 26.19 | 53.56 / 22.32 | 54.29 / 22.62 |
| Back via back-door | 6.91 / 2.88 | 27.71 / 11.55 | 26.35 / 10.98 | 15.11 / 6.30 | 18.28 / 7.62 | 28.51 / 11.88 | 26.97 / 11.24 | 13.72 / 5.72 |
| Back via rollup | 36.54 / 15.23 | 71.94 / 29.98 | 43.20 / 18.00 | 54.82 / 22.84 | 54.09 / 22.54 | 73.85 / 30.77 | 41.85 / 17.44 | 54.95 / 22.89 |
| Back via garage-side | 31.73 / 13.22 | 68.67 / 28.61 | 39.94 / 16.64 | 51.55 / 21.48 | 50.82 / 21.18 | 70.59 / 29.41 | 38.58 / 16.08 | 51.68 / 21.53 |
| Back via living-window | 17.39 / 7.24 | 47.87 / 19.95 | 35.58 / 14.83 | 31.56 / 13.15 | 21.78 / 9.07 | 48.66 / 20.28 | 36.20 / 15.08 | 31.11 / 12.96 |
| Back via bath-window | 20.18 / 8.41 | 55.02 / 22.92 | 32.49 / 13.54 | 34.00 / 14.17 | 37.17 / 15.49 | 56.02 / 23.34 | 33.25 / 13.86 | 34.13 / 14.22 |
| Defenders (each at its bag) | — | 2.21 / 0.92 | 1.85 / 0.77 | 1.81 / 0.75 | — |

**Scramble** takes 10.77 s from the street and 5.72 s from the yard. The difference is 5.05 s.

**Paired starts** (each bag's attackers start on the far side; metres / seconds): bedroom from the front via front-door 32.49 / 13.54 (the other start 27.71 / 11.55); garage from the back via back-door 26.35 / 10.98 (the other start 14.76 / 6.15); kitchen from the front via front-door 25.72 / 10.72 (the other start 15.11 / 6.30).

**Stairs** are 15.10 m apart in plan. Walking between their approach cells takes 18.59 / 7.75 downstairs and 11.37 / 4.74 upstairs.

Repeating the search with a 0.50 m radius retains every start, entrance and bag connection. This gives a 1.00 m minimum tested route width, excluding window animations and the stair links. The normal 0.30 m radius search can take tighter shortcuts.

Ground floor’s farthest reachable cell from a marked furniture centre is 4.41 m at [-6.25, -25.0]. This proxy includes thin cover and ignores intervening walls.

**Ground floor, three longest distinct sampled sightlines**

- 20.13 m from [-7.48, -24.98] to [9.95, -14.9]
- 19.38 m from [-7.48, -22.12] to [9.95, -13.65]
- 18.93 m from [-7.48, -23.0] to [9.95, -15.6]

The living room to kitchen diagonal from (−5.5, −14.5) to (2.25, −24.85) clears 12.93 m. The defenders' starts seen at standing eye height from the entry samples 45 cm inside each threshold: the garage's by rollup; the kitchen's by none (the bedroom's is upstairs: both its doorways see the whole room standing).

Upper floor’s farthest reachable cell from a marked furniture centre is 4.40 m at [1.75, -15.75]. This proxy includes thin cover and ignores intervening walls.

**Upper floor, three longest distinct sampled sightlines**

- 13.22 m from [-2.85, -24.98] to [-7.38, -12.55]
- 12.70 m from [-2.72, -24.98] to [-5.38, -12.55]
- 12.70 m from [-7.48, -17.75] to [4.95, -15.12]

The yard is the demo's own lot (no spawn screens): how much of each attacker start the windows see is for the play test.

Reachable passage samples by room are Living 3, Dining 4, Kitchen 2, Bath 3, Laundry 2, Garage 4, Game room 3, Upper bath 2, Bedroom 2, Kids 1, Landing 4.

- Front flight minimum headroom is 2.63 m across five probes on each of 16 treads.
- Back flight minimum headroom is 2.90 m across five probes on each of 16 treads.

### Walkway widths

Door rows sample the open threshold. Aisle rows report the narrowest perpendicular span along the specified segment, sampled every 25 mm. The target is a design minimum in metres. The last column shows grid estimates, with about 25 mm uncertainty at each edge.

| Passage | Target (m) | Sampled (m) |
|---|---:|---:|
| Front door | 1.00 | 1.025 |
| Deck door | 1.00 | 1.025 |
| Garage side | 1.00 | 1.075 |
| Garage roll-up | 3.50 | 3.750 |
| Garage to hall | 1.00 | 1.075 |
| Bath door | 1.00 | 1.075 |
| Laundry step | 1.10 | 1.200 |
| Garage dresser bypass | 1.20 | 1.250 |
| Living to dining | 1.20 | 1.225 |
| TV side of barricade | 1.20 | 1.575 |
| Game room door | 1.00 | 1.075 |
| Bedroom door | 1.00 | 1.075 |
| Kids door | 1.00 | 1.075 |
| Bath door, game room | 1.00 | 1.075 |
| Bath door, bedroom | 1.00 | 1.075 |
| Upper landing | 1.80 | 2.025 |
| Game room front | 1.80 | 2.950 |
<!-- end metrics -->

## Owner decisions

1. ~~Is the office pickup too close to the rear landing when the deck door is unlocked?~~ Superseded by the rooms rebuild (12-17): the upstairs bag is in the bedroom, behind two doors, 12-13 s from either start.
4. ~~Defenders start at one point on the ground floor, 10 s from the bedroom bag. Should their start follow the round's bag?~~ Decided (the owner, 12-17): **defenders start by the bag in play**, 1.8-2.2 m of walk from it (markers' `bagSpots[].defenders`): the bedroom's at the back of the room behind the tipped desk, the garage's toward the front (only the roll-up sees it), the kitchen's behind the island (no entrance sees it).
2. ~~Should the garage keep its open-door revolver angle, or should a tall cabinet break the diagonal?~~ **Decided (owner, 12-17): keep it open**: the ground floor's one long-gun line.
3. ~~Should the two bath openings count as separate approaches in play?~~ Superseded by the rooms rebuild (12-17): the bath is a Jack-and-Jill with real doors into two rooms (the game room and the bedroom).

## Reproduce

From the repository root with npm dependencies, Python with NumPy, SciPy, Pillow and DejaVu Sans, and the Town link described in the extractor header, run the following. Set CHECKS_CHROMIUM to the local Chromium executable as needed. The before run caches local FBX vertices under .verify/licks for both scripts. The measurement pass refreshes this section and both pairs of annotated plans.

```sh
mkdir -p .verify/unity .verify/licks
test -e .verify/unity/town || ln -s ../../assets/incoming/Synty-town-pack .verify/unity/town
test -e .verify/unity/shops || ln -s "../../assets/incoming/Humble Bundle/Synty Shops Pack/POLYGON_Shops_SourceFiles_v5/SourceFiles/Shops" .verify/unity/shops
python3 -I tools/unity/scene.py town .verify/unity/town/PolygonTown/Scenes/Demo.unity .verify/licks/town-demo.json
python3 -I tools/licks/extract_house1.py .verify/licks/town-demo.json .verify/licks/house1-base.json
node tools/licks/house-views.mjs .verify/licks/house1-base.json docs/house1/renders before
python3 tools/licks/compose_house1.py
node tools/licks/house-views.mjs docs/house1/layout.json docs/house1/renders after
python3 tools/licks/measure_house1.py
```
