# Forest Mansion 03 · The portrait stair

**Design review · provisional.** The [execution plan](../maps/forest-mansion/PLAN.md) supplies the program. The separate brief and kit index were unavailable on the branches checked. This proposal targets the package importer at 514e6fd. It leaves the playable map alone.

[Room board and source register](refboard/README.md) · [Ground](ground.png) · [Upper](upper.png) · [Moon front](east.png) · [Entrance](west.png) · [Garden](north.png) · [Fountain](south.png)

Come in under the west portico. At the end of a low, black stone vestibule the ceiling jumps to two storeys. The first thing visible above the paired busts is a strip of blue glass. Turn left for the red stair. From the top step, the portrait on the landing and the piano below should both fit in frame. Look east along the rail for the start of the picture walk.

![Ground floor](ground.png)
![Upper floor](upper.png)

## Arrival by car

![Driveway and spawn study](forecourt.png)

Treat the west entrance as two parallel carriage drives separated by a clipped yew island. Cut the perimeter planting at rows 8–10 and 14–16. Continue the paving to the boundary. The off-map drive is scenery and the lot edge stays closed to players. The inner lane takes each van nose first, with rear doors facing west. The outer strip holds a guest car against the house end. Run a pale stone curb flush with the paving at the front walk. Avoid bollards, props and steps in the return lanes.

The active vans retain their measured centers. The nominal gap between each car and van is 3.1 m. The narrower hedge side is planting clearance, so bring bags back along the guest-car side. Both approaches meet at the front door. The north motor apron feeds the garage directly. The reserve van has a separate southwest drive through columns 1–2. No active crew must thread through that bay.

C1 and C2 in plan.json are static dressing targets, pending model selection. Use matched collision envelopes and distinguish the cars by paint and silhouette. The importer reads paving and hedges. It does not instantiate vehicles from driveway metadata. For the design test, two temporary solid boxes at the specified dimensions were included in both walking and shot queries alongside vanPieces. Both active vans retained four spawn candidates each. Mean loot walks, safe distances and longest sampled sightlines matched the ordinary report below. Confirm sight through the actual windscreens, driver exposure, rear banking and opening crossfire with the finished cars.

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
- The two active vans sit in the **north and south pockets of the west forecourt**, facing each other across a clipped island. They do not stand beyond the extremities of the service and winter wings. A test from the north and south ends gave one crew a 14.1 m walk to Dining against 29.6 m for the other. The offset keeps both arrivals on the same entry sequence at the cost of more pressure on the front door. Check spawn visibility and camping in the first bot run.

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
| A3 | Specify 2.85 m under the vestibule tray, then open to the hall roof. The tray and portico await shell work. |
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

Run `python3 docs/forest-mansion/measure.py` from the repo root. It verifies hosts and safe cells, imports a disposable map with heights, applies the **explicit van transforms** from plan.json, and runs the repository walk report with checks. The importer alone infers west for all three vans from the bounding box. Carry the same transforms into the trial manifest. The current converter also uses generic openings, a common storey height, full-cell stairs and proxy tops. The authored dimensions, lamp and fixture tags are shell instructions. Use 20 rises of 175 mm over 19 goings of 263 mm per flight. The upper storey target is 3.25 m and slabs are 0.35 m.

| Walk in metres | Garden | Fountain |
|---|---:|---:|
| All 45 candidates | 32.6 | 33.4 |
| Ground | 27.9 | 29.0 |
| Upper | 43.1 | 43.2 |
| Seeded stock, 100 rounds | 33.4 | 33.4 |
| J1 Ledger | 15.1 | 15.0 |
| J2 Dining | 35.7 | 35.8 |
| J3 Keys | 34.2 | 34.1 |
| J4 Lounge | 36.4 | 36.5 |

The overall gap is 2.4%. Upper loot costs both crews more time than the 02.2 baseline. All rooms are reachable. The outdoor flood still flags 91.75 m² of isolated yard floor across the west and north edges. Inspect the planting pockets before playtest. The only one-exit pocket is En suite. Multiple loot faces on a long host denote separate candidate positions. Recheck spacing and actual top heights after dressing. The safe teammate positions use tall casework.

**G8 review.** Longest indoor line 24.4 m, longest overall 34.7 m. The longest inside-to-outside line runs 31.9 m from Vestibule (18.1, 30.1) to South Yard (2.4, 57.9). Check that diagonal against the service approach in the dressed pass. Rerun after opening the full-height glass. G11 performance, G12 bot balance, individual kit validation and owner gates remain open.
