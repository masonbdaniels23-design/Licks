# ChatGPT format test: the map report

`node tools/maps/report.mjs chatgpt-format`, 2026-12-18. The walk map has 31815 spots; THE LICK finds 21 loot spots in the map's loot zones; the jackpot in STUDY (the map).

## Van fairness (walk metres, the bots' walk map)

| Van | Side | Loot mean | median | min-max | by floor (y: mean) | Jackpot | Nearest door | Doors within 10 m of it | Jackpot's best routes (within 25%) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| back | N | 27 | 24.7 | 10.1-43.1 | ground: 16.9, upper: 40.5 | 43.1 | 7.5 m, HALL (28.8, 16.3) | 1 | 43.3 via HALL (28.8, 16.3); 51.3 via HALL (28.8, 33.8); 53.4 via HALL (35.9, 28.4) |
| front | S | 25.9 | 26.3 | 19.2-32.6 | ground: 23, upper: 29.9 | 32.6 | 7.3 m, HALL (28.8, 33.8) | 2 | 32.8 via HALL (28.8, 33.8) |
| service (not in THE LICK) | W | 27.8 | 26.2 | 10.8-38.8 | ground: 21.2, upper: 36.6 | 38.8 | 6.1 m, DINING (13.8, 31.3) | 1 | 39.1 via DINING (13.8, 31.3); 48.5 via HALL (28.8, 33.8) |

**Verdict: CHECK THE BOTS' ROUNDS: the jackpot walks 10.5 m (27.7%) apart; uneven by floor though the means match: ground nearer back by 6.1 m, upper nearer front by 10.6 m.** (Walks flag what to check; the bots' win rates decide: House 1 is flagged on both floors and its jackpot, and its bots split 52 / 48.)

Spread between THE LICK's two vans: loot 1.1 m (4.2%), jackpot 10.5 m (27.7%).
By floor: ground (12 spots) 16.9 / 23 m **uneven**; upper (9 spots) 40.5 / 29.9 m **uneven**.
 The design asks for equal walks (about 25-35 m to the loot); bots' rounds are the real test (`MAP=chatgpt-format node tools/lick/balance.mjs`).

## Rooms and their ways out

| Room | Floor | Ways out | To |
| --- | --- | --- | --- |
| KITCHEN | 0 | 2 | DINING, HALL |
| DINING | 0 | 3 | WEST YARD, KITCHEN, HALL |
| HALL | 0 | 7 | KITCHEN, DINING, GALLERY, NORTH YARD, FOUNTAIN COURT, EAST YARD |
| FOUNTAIN COURT | 0 | 5 | SOUTH YARD, HALL |
| NORTH YARD | 0 | 3 | WEST YARD, HALL, EAST YARD |
| SOUTH YARD | 0 | 6 | WEST YARD, FOUNTAIN COURT, EAST YARD |
| WEST YARD | 0 | 3 | NORTH YARD, SOUTH YARD, DINING |
| EAST YARD | 0 | 3 | HALL, NORTH YARD, SOUTH YARD |
| BEDROOM | 3 | 2 | STUDY, GALLERY |
| STUDY | 3 | 2 | BEDROOM, GALLERY |
| GALLERY | 3 | 4 | BEDROOM, STUDY, HALL |

Dead ends: none.

## The longest sightlines (eye height, glass and clutter see-through, doors open)

| m | Where | From | To |
| --- | --- | --- | --- |
| 17.6 | inside | KITCHEN (16.1, 18.1) | HALL (32.4, 24.6) |
| 15.4 | inside | HALL (34.1, 18.1) | HALL (28.1, 32.4) |
| 15.2 | inside | HALL (32.1, 32.1) | HALL (28.1, 17.6) |
| 13 | inside | KITCHEN (20.1, 20.1) | HALL (32.1, 25.1) |
| 12 | inside | HALL (34.1, 30.1) | DINING (22.4, 31.6) |
| 34 | in to out | HALL (32.1, 26.1) | SOUTH YARD (2.9, 43.1) |
| 31.6 | in to out | HALL (34.1, 18.1) | SOUTH YARD (46.1, 47.1) |
| 30.7 | in to out | DINING (16.1, 32.1) | SOUTH YARD (42.6, 47.1) |
| 46 | anywhere | EAST YARD (46.1, 20.1) | NORTH YARD (3.6, 2.9) |
| 45.4 | anywhere | WEST YARD (4.1, 30.1) | SOUTH YARD (46.1, 47.1) |
| 45.4 | anywhere | EAST YARD (46.1, 30.1) | SOUTH YARD (4.1, 47.1) |
| 45.1 | anywhere | SOUTH YARD (14.1, 46.1) | NORTH YARD (2.9, 2.9) |
| 45.1 | anywhere | NORTH YARD (14.1, 4.1) | SOUTH YARD (2.9, 47.1) |

1381 of 9848 sampled lines run over 25 m, 0 of them inside the house.

## Coverage

Every room is reached.
No unreachable floor (over 2 m2).


## Plans

Rooms in their tints (lighter where the walk map goes), walls black, cover brown, glass cyan, open door leaves red, stairs amber, loot spots yellow, the jackpot magenta, the vans in their colours with their dashed walks to the jackpot, the longest sightlines (inside white, inside to outside light blue, anywhere dashed grey), unreachable floor red.

### ground

![ground](plan-ground.png)

### upper

![upper](plan-upper.png)
