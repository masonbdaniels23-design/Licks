# Forest Mansion 03 · The portrait stair

**Current greybox** · [West entrance, paired safes and the guest room](access/README.md)

**Previous route test** · [Gallery pickup, loaded returns and 440 bot rounds](routes/README.md)

**Latest stair design** · [Revised sculpture, carpet and lighting · matching stair views and playable gallery export](stair/README.md)

![The new stair from the entrance](stair/arrival.jpg)

**Current review** · [Game direction](audit/direction-review.md) · [Map audit and comparisons](audit/README.md) · [New chat handoff](audit/HANDOFF.md)

**Latest exterior study** · [Opposite-side van parking and cargo cover](perimeter/README.md). The perimeter study supersedes the parking direction below. This page retains the previous paired-drive layout as the balance baseline.

**Design review · provisional.** The [execution plan](../maps/forest-mansion/PLAN.md) supplies the program. The separate brief and kit index were unavailable on the branches checked. This proposal targets the package importer at 514e6fd. It leaves the playable map alone.

[Room board and source register](refboard/README.md) · [Ground](ground.png) · [Upper](upper.png) · [Moon front](east.png) · [Entrance](west.png) · [Garden](north.png) · [Fountain](south.png)

Come in under the west portico. At the end of a low, black stone vestibule the ceiling jumps to two storeys. The first thing visible above the paired busts is a strip of blue glass. Turn left for the red stair. From the top step, the portrait on the landing and the piano below should both fit in frame. Look east along the rail for the start of the picture walk.

![Ground floor](ground.png)
![Upper floor](upper.png)

## Six positions, two live vans

![Three matched driveway configurations](forecourt.png)

Each three-match block visits every spot once. Shuffle the **pairs** before the first match. The two crews swap ends every round on that pair. Pick a fresh permutation for the next block. No third crew is enabled.

| Draw | Pull-in and return | Cover |
|---|---|---|
| Arrival · Garden / Fountain | Enter straight from the west. Both tails face the gates. Take the front walk along the house and return on the parked-car side. | The west yew island separates the crews. Estate SUVs occupy the east bays. |
| Staff · Motor / Service | Use the side entries off the west road. Turn in beside the trees. Motor backs toward the north, Service toward the south. | Shift both west SUVs toward the road to leave turning and unloading space. Keep the east SUVs. |
| Terrace · Orchard / Rose | Approach from the east on the two paved garden lanes. The tails face east. Run past the planted returns to the French doors. | Estate SUVs occupy the west arrival bays. Keep the center of the garden opening clear. |

The north garage apron stays independent. Service moves from its former southwest reserve bay to the south edge of the front court. The old bay averaged 47.8 m to loot, too far for an active start. The two visitor cars stay in the west court at x = 9 m. The new routes are parking and walking studies. Turning paths have not been verified with a vehicle simulation.

**Integration.** The [rotation adapter](rotation.mjs) is part of the design package. The game still needs to call it when loading a match. Use a shared integer from 0 through 5 for the block seed and an index from 0 through 2. Apply the result before building colliders, navigation, spawn candidates or loot. Do not instantiate all six candidate vans. The top-level vans and grid markers keep the original importer on the default pair. The precise transforms in vanRotation.spots override the cell centers.

```js
const match = forMatch(plan, blockSeed, matchIndex)
manifest.vans = match.vans
manifest.lickVans = match.lickVans
manifest.parkedCars = match.parkedCars
```

For graybox measurements use withCars on the fresh vanPieces result. Replace the envelopes with dressed vehicles and their colliders in the shell pass. The adapter does not render cars. Confirm the screen height from both driver seats, especially behind the east panes. The east drive and planted returns need a shadow test before the bake.

## The two plans studied

![The Breakers, ground floor](breakers.jpg)

**Chosen · [The Breakers, Newport](https://images.squarespace-cdn.com/content/v1/539dffebe4b080549e5a5df5/12d51b9b-e388-4907-ba7c-237b4f9aef44/breakers-floor-1-vintage-architectural-drawing--museum-outlets.jpg?format=1000w).** In the drawing, a projecting entry and vestibule open straight into the Great Hall. The stair lies to the dining side. The kitchen and pantry extend out past that flank. A salon balances it opposite, with a pair of smaller rooms framing the rear loggia. Turn the bottom of the sheet west and the kitchen goes north. That puts the two crews on opposite sides of the arrival axis, with a shared landmark visible before either commits to a stair. The main block takes 30 × 30 m between outside wall centers. The two lower projections keep the total north–south span to 47.5 m, leaving space for paths on the 60 m plot.

![Marble House, ground floor](marble.jpg)

**Alternative · [Marble House, Newport](https://www.loc.gov/item/2014645403/).** The terrace cutout between dining and library is nearly twice the width of the protruding entrance. At this scale a generous open center would fit, and either van could aim for a matching corner room. The terrace would put the central glazing well behind both wings, however. A short dash across the terrace would bypass the interior stair, and the pantry stair sits at the far edge of the plan. The entrance order and pale stair stone remain useful details.

### Changes to The Breakers

- Compress the colonnade into a four-column portico and run the vestibule into the hall. Put the stair inside the north edge of that hall. Move the loggia outside as an unroofed terrace to protect the 24° shaft. Give the rear pair to Dining and Keys. Remove the original dining and salon scale duplicates.
- Combine breakfast, back passage and pantry functions in Silver. Carry the service projection north into a small motor court and fold the showroom into Motor. Keep one bay and a pedestrian door. The service flight occupies a screened strip of Silver. The current graybox leaves its sides open.
- Use the library side for Ledger and put Library beside it. Add a glazed garden room beyond Keys. Omit the separate reception closet, powder room and secondary front rooms to keep the west approach short. Add secondary leaves for escape.
- The source sheet covers the ground only. The private floor is an interpretation. Put family bedrooms above the side rooms, a games lounge above the entrance and a portrait walk above Dining. Combine the suite and primary bedroom. There is no separate upstairs parlor.
- Two configurations approach the west door and one approaches the garden. The extra garden drive shortens access to Dining and Keys. The portrait stair remains the key route upstairs.

## Elevations and light

![East](east.png)
![West](west.png)
![North](north.png)
![South](south.png)

These are orthographic bay studies. Roof outlines and the portico indicate shell intent. Projected wings can hide openings behind them. The grid and the openings list control location.

| East bay, numbered by row | Brief for the shell and bake |
|---|---|
| 7, 9 | Dining below, Moon above. Two tall lights per level. Dining is 7.5 m deep on the occupied grid. The gallery is one cell deep, with a 12.5 m walk including the return. |
| 11–13 | Lower flanking lights beside the French doors on 12. Join that door head and the upper glass into a 6.5 m high opening across the void. No balcony. End the rail short of the glass. |
| 15, 17 | Keys below, Primary above. Keep the central pier solid for J3. Primary is 5 m deep on the occupied grid. |
| 19 | Winter opens directly onto the terrace. Keep the palms against the south panes. |

Tall lights use a 0.6 m sill, heads at 2.8 m and 2.7 m upstairs, 1.65 m wide. Use 2 m French doors, 0.9 m service leaves, 1.8 m paired leaves and small service panes with a 1.2 m sill and 2.1 m head. Keep reveals under 0.3 m and bars at 65 mm. Name the glass separately. At 24° due east the ordinary patch runs 1.35–6.29 m inward, the great light reaches 14.6 m. Preserve alternating solid piers. Test any clipped hedge near a pier for spill onto the panes.

Moon has four gilded frames on the west face, two on either side of the bath opening. Each gets a downward brass hood with three emitters. Keep the busts shallow and stagger them opposite the piers. The [cards](refboard/README.md) and plan give each room its fixture and finish. Cap east accents at 1.5 m and half the patch peak. Kitchen gets the ground pool, Lounge the upper pool and the hero west pane. Pair the north Bunks light with the south Guest lamp. Keep the chandelier off and limit adaptation across thresholds to 4:1. Lighting comes after the shell and dressing.

## Architecture review

| Rule | Finding and action |
|---|---|
| A1 | The Breakers supplies the arrival, hall, dining flank, service tail and paired garden rooms. Changes are listed above. |
| A2 | Service connects Motor → Kitchen → Silver → Landing. Guests have a separate west door. Bridge joins the private wings and is shared circulation. |
| A3 | The stair export goes from a 4 m vestibule to an 8.55 m hall. The old 2.85 m tray is omitted. |
| A4 | Entry and garden doors share row 12. Dining, Hall, Keys and Winter share column 16. Furnished screens interrupt fire along both axes. |
| A5 | Reception modules are typically 56.25 m² of occupied cells. Bedroom modules are 37.5, baths and dressing 18.75. These exceed targets and the cells importer adds perimeter strips. Retain two routes beside furniture. Narrow with fitted storage in the shell. |
| A6 | Kitchen reaches Dining through Silver. Study adjoins Library. Keys serves Winter. The primary sequence is intact. Guest is farther from the back flight and family bath than requested. The powder room is omitted. |
| A7 | All living rooms have exterior panes. Oak and Bridge are circulation. The stair hall uses the central east light. |
| A8 | The main perimeter and transverse partitions stack. Both stair cuts register. Carry the shifted upper suite walls and all void edges on beams. Bath sits over Dining and the en suite over Library, so run a service chase through the ceiling edge. No working chimneys. The 85% bearing target is unverified. |
| A9 | The passage beside the void is one cell. No bedroom leads to another. Bath has a second door onto Moon for escape. Guest and Bunks each have two doors back to the same corridor. |
| A10 | One high block, centered entrance, lower motor and garden projections. The two wings differ in depth. Align west upper bays over the lower openings. |
| A11 | More than half of east rooms receive light. Alternate glazed and blind bays to preserve dark cover between patches. |
| A12 | West arrival court, north service yard, east terrace. The south bank rises 0.5 m with ramps at both ends. Only one of five sampled high spots sees inside. Hedge fingers near solid piers trade part of the clear strip for short exterior sightlines. |
| A13 | The east portrait walk turns onto the gallery at the stair head. Only Bath opens through the art wall. Avoid an opaque divider at the turn. |

## Import and measurements

Run `python3 docs/forest-mansion/measure.py` at the repository root. It checks the six schedules and runs the repository report on a temporary import for each selected pair. The in-memory report adds the parked-car boxes and checks all 16 lines between the opposing sets of four starting points with exterior doors open.

The [current stair export](stair/README.md) supersedes the old 20-rise scheme. Use 4 m clear on both floors, a 0.55 m slab and 26 rises of 175 mm, split 12 and 14 on the grand stair. The base converter still uses the earlier blockout. Use the stair generator for the revised section.

### Earlier paired-drive baseline in metres

| Van | All 45 | Ground | Upper | Stock by value | J1 | J2 | J3 | J4 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Garden | 33.1 | 28.3 | 43.5 | 33.7 | 15.6 | 36.2 | 34.6 | 36.9 |
| Fountain | 33.9 | 29.5 | 43.6 | 33.7 | 15.5 | 36.3 | 34.5 | 37.0 |
| Motor | 32.6 | 27.6 | 43.7 | 33.7 | 15.7 | 36.3 | 34.8 | 37.0 |
| Service | 34.0 | 29.6 | 43.8 | 33.7 | 15.6 | 36.4 | 34.7 | 37.1 |
| Orchard | 34.7 | 26.6 | 52.6 | 43.1 | 36.2 | 17.7 | 17.6 | 46.5 |
| Rose | 34.8 | 26.7 | 52.7 | 43.1 | 36.1 | 17.8 | 17.5 | 46.6 |

The largest difference to any one safe is 0.1 m at report precision. Stock uses 100 seed draws. The east pair has a longer return from upstairs, with a 43.1 m value-weighted mean across stocked loot. Watch for repeated ground-floor runs there. Every room is reachable. En suite is the sole single-exit pocket. The flood flags 112.5 m² of isolated yard floor around planting and edges.

All three configurations measure 24.4 m inside and 33.9 m overall. The 31.1 m hall line to a point reported between rooms exceeds the approximate 30 m indoor-to-outdoor target. Inspect that endpoint in the shell. The parking screens matter. Removing the SUVs exposed a sampled 43.1 m diagonal during development. Repeat after dressing and fitting the actual window glass.

### Pair screening

All 15 combinations were compared using ground-level starting rays and the walk report. Same-pocket configurations are incompatible. Opposite sides of the house favor different safes. Garden / Service also cleared the basic screen, but using it would leave the other west pairing with a visible start and break the once-per-block schedule.

| Candidate | Visible starts out of 16 | Largest safe gap | Decision |
|---|---:|---:|---|
| Garden / Fountain | 0 | 0.6% | Selected |
| Garden / Motor | 8 | 0.6% | Shared pocket |
| Garden / Service | 0 | 0.6% | Alternate only |
| Garden / Orchard | 0 | 79.5% | Safe access |
| Garden / Rose | 0 | 79.3% | Safe access |
| Fountain / Motor | 1 | 1.3% | Visible start |
| Fountain / Service | 9 | 0.6% | Shared pocket |
| Fountain / Orchard | 0 | 80.1% | Safe access |
| Fountain / Rose | 0 | 79.8% | Safe access |
| Motor / Service | 0 | 0.6% | Selected |
| Motor / Orchard | 0 | 79.0% | Safe access |
| Motor / Rose | 0 | 78.8% | Safe access |
| Service / Orchard | 0 | 79.5% | Safe access |
| Service / Rose | 0 | 79.3% | Safe access |
| Orchard / Rose | 0 | 0.6% | Selected |

### Bot playtest

Regular mixed bots, six matches per pair per mode. Counts below are round wins in the order shown. These are early samples. The 200-round balance gate and the performance pass remain open.

| Pair | 1v1 | 2v2 |
|---|---:|---:|
| Garden / Fountain | 12 – 17 | 9 – 18 |
| Motor / Service | 8 – 18 | 11 – 12 |
| Orchard / Rose | 13 – 12 | 12 – 12 |

Prioritize the terrace pair in the first owner playtest. It stayed near even in both modes. Recheck Fountain in 2v2 and Service in 1v1 with more seeds before enabling rotation for live matches. Record first contact, banking interruptions and safe selection. Equal walk distances alone did not predict the results.

To repeat the bot smoke test in an integration checkout, apply each adapter result to its own imported map and include the parked-car boxes with both crews' vans before building the world. Run `MAP=<map> node tools/lick/balance.mjs 6 1v1 regular 1 mixed-mixed` and repeat with `2v2`. These tests used the branch engine in a scratch checkout with solid proxy cars.
