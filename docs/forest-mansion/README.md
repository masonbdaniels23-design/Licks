# LICKS • Fountain Court 02.1

Start with ground.txt and upper.txt. Both are plain ASCII, 24 rows of 24 characters plus LF. The two grids supersede the older sheets. plan.json supplies cell metadata. review.png is generated from those same characters. Run python3 measure.py here to validate and rebuild the JSON with the standard library. zones.py contains room assignments. If changing the grids, update the zone ranges, flight endpoints, van labels and route targets to match. draw.py optionally uses Pillow and DejaVu Sans.

## Import

Coordinates are zero-based [column, row, level]. X runs east, Z south, Y up. NW cell corner is (2.5 × column, 3 × level, 2.5 × row) metres. Add 1.25 in X and Z for its centre. Never transpose the rows. All addresses below omit the level when discussing one floor.

* Ground . is grass, comma is paving. Upper . means the ground below is outdoors, with no upper surface. T is impassable clustered trees, h a 2.2 m bullet-permeable hedge, p a 1 m planted border and w a 1 m solid balustrade. B is closed scenery. NW greenhouse, NE equipment shed and two gate lodges at the south. No interiors. The four ~ cells are the fountain with a raised central spray. Close the lot boundary at the road exits.
* Reserve the full # cell for solid construction. F, L and J are interior walk space. Attach loot to the edge of L without filling its walking lane. The safe body is H at (12,10), the interaction is J just south of it. C blocks feet at crouch height, H blocks feet and standing sight. No unlisted colliding props. This includes cars. Use the garage furniture footprints or omit additional vehicles.
* D is an open frame, E a hinged exterior leaf and G a raised bay. Group vertically adjacent G pairs. A doorway cell reserves the passage through the module. Keep the approach open on all adjoining floor sides, including the T junction at (7,8). Same-floor room boundaries without a frame are open. The JSON lists each usable adjoining cell, so adjacent openings can represent a single broad threshold. W is closed glass except the north-facing bag slot at upper (11,7). Leave an opening for bags only and guard against player passage.
* U and u replace ground slab walking nodes with a straight ramp connection. Upper u is its cut, not a second flight. Service starts (8,9) south for two cells to (8,11) upstairs. Oak starts (15,13) north for two cells to (15,11). Each climbs 3 m over 5 m. Keep the entire cuts clear, rail the sides, close the low end upstairs, and leave the two landings clear. Allow 2 m headroom. O is the 5 × 5 m opening over Hall. Rail its walkable perimeter. R caps the four wing ends. No roof, exterior upper ground, window or void has a player link. No basement. Wine remains on the ground floor.
* V is a walkable bank interaction, with facing given for the vehicle. S is a spawn. Treat both as paved apron where they intersect the drive. Avoid placing a vehicle body on a route. All three banks are evaluated together. Service is reserved for a third team. No east bank.
* Each L is a candidate. Stock a subset in fair pairs at runtime. The file contains every candidate's walk from each van. Warm lamps use the ceiling of their zone, including the high ceiling above the hall void. Lit windows are emissive surfaces. Batch lights and glass for performance.

## Playing the grounds

The 35 × 35 m bounding box includes both recessed courts and whole-cell walls. Two crossings flank the study. Dining, the Wine passage, Oak alcove, Keys and upstairs circulation include open zones. The bedrooms have paired bathroom connections. The deck-side crossing is Loggia. The front crossing is Hall. Use the room cells to dress these zones without adding partitions.

* Garden (11,4) can run the garden doors or cut west across the balustrades to Kitchen. The two stone returns and clipped topiary frame the landing area for throws. The one-cell offset from the garden door to Ledger adds a turn.
* Fountain (13,20) takes the right lip of the fountain to the front door. For a flank, circle left past the planted border and enter a garage from the court. The basin and gate hedges create two lanes. The direct run is straighter inside than Garden's.
* Service (3,10) can cut through Dining or take the hedge bend to Motor. The two hedge corners just south of the van screen the garage run. The straight shot from the opened west door through Wine is the main camping risk.
* Expect yard fights at the terrace returns, fountain shoulders and garage aprons. The east drive is a rotation past Keys. Keep the gate buildings closed. Use curved paving edges within the marked drive. This is a pedestrian routing plan, not a vehicle turning simulation.

## Checks and limits

The grid check found 23 internally connected rooms and zones, each with two or more distinct exit cells. Ledger has west (10,11) to Wine, north (11,9) to Loggia and south (12,12) to Hall. The three quickest routes use different doors. Neither stairs nor a window is required. All walk cells and all 60 ordinary candidate cells are reachable. No bank centre has a direct standing line to J under the stated model.

| Bank | Safe m | Mean ordinary loot m | Example second approach to safe m |
|---|---:|---:|---:|
| Garden | 23.54 | 33.66 | 37.07 via Kitchen |
| Fountain | 23.54 | 33.66 | 50.61 around west rim to Showroom |
| Service | 23.54 | 33.66 | 48.54 via Motor |

The alternate routes deliberately avoid reusing the direct route's outdoor nodes after leaving V. They can merge inside. These are specific flanks, not estimates of the second-shortest path. The quickest Fountain-to-Showroom option sharing the east rim is shorter. Shortest bank walks each use eight straight steps plus one diagonal. Different detours, spawn visibility, horn reach and randomized loot prices still need bot testing.

Distances use Dijkstra on cell centres, with open doors, diagonal travel only in clear 2 × 2 interior or yard areas and no diagonal through frames. Stair edges include 5.83 m of slope plus two half cells. No animation, banking, unlocking or collision time. This is a reproducible grid estimate. It does not model actual van hulls, muzzle clearance, mesh fit or bots.

Longest same-level standing rays, with all leaves open, measured between walkable centres and including windows. Trees, tall hedges, closed outbuildings, construction, full furniture, stairs, raised fountain and low roofs occlude. Low planting and glass do not. Rays touching opaque corners are rejected. Vehicle bodies are excluded. Recheck after placement and test cross-floor angles over the rail separately.

1. 32.88 m from Loggia (11,8) through the study and front door to Fountain apron (13,21).
2. 32.88 m from Dining (6,13) diagonally over Hall to the Showroom apron (19,15).
3. 32.50 m from Motor (8,16) across the porch through both open court leaves to the east drive (21,16).

These lines exceed the preferred 25 m. They depend on open doors or raised garage bays. The two court doors make the last one a particularly risky crossing. Test it first with loaded carriers. The shortest walks are matched by construction and the mean is balanced over all candidates, not every possible loot roll.
