# House 1: the map report

`node tools/maps/report.mjs house1`, 2026-12-18. The walk map has 13333 spots; THE LICK finds 66 loot spots; the jackpot in UPPER BATH (the game (deepest, even)).

## Van fairness (walk metres, the bots' walk map)

| Van | Side | Loot mean | median | min-max | by floor (y: mean) | Jackpot | Nearest door | Doors within 10 m of it | Jackpot's best routes (within 25%) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| street | S | 30.3 | 30.6 | 16.5-46.4 | ground: 26.3, upper: 36.9 | 46.4 | 15.1 m, ENTRY (1.3, -9.5) | 3 | 46.5 via ENTRY (1.3, -9.5) |
| yard | N | 29.3 | 25.7 | 7.6-54.4 | ground: 19.9, upper: 44.9 | 54.4 | 5.3 m, DINING (-5.9, -25.9) | 2 | 54.4 via DINING (-5.9, -25.9); 57.8 via ENTRY (1.3, -9.5) |

**Verdict: CHECK THE BOTS' ROUNDS: the jackpot walks 8 m (15.9%) apart; uneven by floor though the means match: ground nearer yard by 6.4 m, upper nearer street by 8 m.** (Walks flag what to check; the bots' win rates decide: House 1 is flagged on both floors and its jackpot, and its bots split 52 / 48.)

Spread between THE LICK's two vans: loot 1 m (3.4%), jackpot 8 m (15.9%).
By floor: ground (41 spots) 26.3 / 19.9 m **uneven**; upper (25 spots) 36.9 / 44.9 m **uneven**.
 The design asks for equal walks (about 25-35 m to the loot); bots' rounds are the real test (`MAP=house1 node tools/lick/balance.mjs`).

## Rooms and their ways out

| Room | Floor | Ways out | To |
| --- | --- | --- | --- |
| ENTRY | 0.5 | 3 | HALL, FRONT YARD, GALLERY |
| HALL | 0.5 | 5 | KITCHEN, LIVING, ENTRY, BATH, GARAGE |
| LIVING | 0.5 | 2 | DINING, HALL |
| DINING | 0.5 | 4 | BACK YARD, LIVING, KITCHEN |
| KITCHEN | 0.5 | 3 | DINING, HALL |
| BATH | 0.5 | 2 | HALL, GARAGE |
| GARAGE | 0.1 | 5 | HALL, FRONT YARD, BATH, EAST SIDE |
| GALLERY | 3.5 | 4 | WEST ROOM, BEDROOM, KIDS, ENTRY |
| WEST ROOM | 3.5 | 2 | UPPER BATH, GALLERY |
| UPPER BATH **DEAD END** | 3.5 | 1 | WEST ROOM |
| BEDROOM **DEAD END** | 3.5 | 1 | GALLERY |
| KIDS **DEAD END** | 3.5 | 1 | GALLERY |
| FRONT YARD | 0 | 6 | WEST SIDE, ENTRY, GARAGE, EAST SIDE |
| BACK YARD | 0 | 6 | WEST SIDE, DINING, EAST SIDE |
| WEST SIDE | 0 | 6 | BACK YARD, FRONT YARD |
| EAST SIDE | 0 | 5 | BACK YARD, GARAGE, FRONT YARD |

Dead ends: UPPER BATH, BEDROOM, KIDS.

## The longest sightlines (eye height, glass and clutter see-through, doors open)

| m | Where | From | To |
| --- | --- | --- | --- |
| 14.6 | inside | DINING (-6.9, -19.9) | ENTRY (4.6, -10.6) |
| 13.8 | inside | ENTRY (3.1, -11.9) | KITCHEN (-2.1, -24.6) |
| 11.6 | inside | LIVING (-0.9, -13.9) | DINING (-6.6, -23.9) |
| 11.6 | inside | DINING (-6.9, -19.9) | BATH (3.9, -18.4) |
| 11.6 | inside | KITCHEN (1.1, -21.9) | ENTRY (2.6, -10.4) |
| 24.3 | in to out | DINING (-2.9, -23.9) | between rooms (-9.1, -0.6) |
| 22.8 | in to out | DINING (-2.9, -19.9) | between rooms (-14.4, -39.6) |
| 22.8 | in to out | DINING (-6.9, -19.9) | between rooms (4.6, -39.6) |
| 37.8 | anywhere | between rooms (-12.9, -37.9) | between rooms (-7.9, -0.4) |
| 35.7 | anywhere | between rooms (-10.9, -3.9) | between rooms (-10.9, -39.6) |
| 33.5 | anywhere | between rooms (11.1, -33.9) | between rooms (11.1, -0.4) |
| 32 | anywhere | between rooms (-8.9, -7.9) | between rooms (-13.1, -39.6) |
| 32 | anywhere | between rooms (-10.9, -33.9) | between rooms (-10.9, -2.4) |

78 of 2019 sampled lines run over 25 m, 0 of them inside the house.

## Coverage

Every room is reached.
Floor a body fits on but can't get to: EAST SIDE 10.25 m2 (e.g. 13.3, 0.2, -21.2).


## Plans

Rooms in their tints (lighter where the walk map goes), walls black, cover brown, glass cyan, open door leaves red, stairs amber, loot spots yellow, the jackpot magenta, the vans in their colours with their dashed walks to the jackpot, the longest sightlines (inside white, inside to outside light blue, anywhere dashed grey), unreachable floor red.

### ground

![ground](plan-ground.png)

### upper

![upper](plan-upper.png)
