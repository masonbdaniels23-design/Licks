# Sample House: the map report

`node tools/maps/report.mjs sample`, 2026-12-18. The walk map has 21043 spots; THE LICK finds 58 loot spots in the map's loot zones; the jackpot in LANDING (the map).

## Van fairness (walk metres, the bots' walk map)

| Van | Side | Loot mean | median | min-max | by floor (y: mean) | Jackpot | Nearest door | Doors within 10 m of it | Jackpot's best routes (within 25%) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| front | S | 22.2 | 22.8 | 2.1-36.4 | basement: 24.1, ground: 18, upper: 24.1 | 17.1 | 0.5 m, ENTRY (18.8, 25) | 3 | 17.1 via ENTRY (18.8, 25) |
| back | N | 25.3 | 24.3 | 6.2-44.7 | basement: 35.6, ground: 17.1, upper: 23.6 | 19.8 | 2 m, BACK HALL (26.3, 10) | 1 | 20 via BACK HALL (26.3, 10) |
| side (not in THE LICK) | E | 25.8 | 25.4 | 5.9-47.8 | basement: 28.8, ground: 17, upper: 30.6 | 26.8 | 3 m, GARAGE (27.5, 21.3) | 3 | 26.8 via BACK HALL (26.3, 10); 32.4 via ENTRY (18.8, 25); 32.8 via GARAGE (26.3, 25) |

**Verdict: CHECK THE BOTS' ROUNDS: the loot walks 3.1 m (13.1%) apart; uneven by floor: basement nearer front by 11.5 m.** (Walks flag what to check; the bots' win rates decide: House 1 is flagged on both floors and its jackpot, and its bots split 52 / 48.)

Spread between THE LICK's two vans: loot 3.1 m (13.1%), jackpot 2.7 m (14.6%).
By floor: basement (18 spots) 24.1 / 35.6 m **uneven**; ground (18 spots) 18 / 17.1 m; upper (22 spots) 24.1 / 23.6 m.
 The design asks for equal walks (about 25-35 m to the loot); bots' rounds are the real test (`MAP=sample node tools/lick/balance.mjs`).

## Rooms and their ways out

| Room | Floor | Ways out | To |
| --- | --- | --- | --- |
| CELLAR | -3 | 3 | STORAGE, KITCHEN, BOILER |
| BOILER | -3 | 2 | CELLAR, WORKSHOP |
| STORAGE | -3 | 2 | CELLAR, WORKSHOP |
| WORKSHOP | -3 | 3 | STORAGE, GARAGE, BOILER |
| KITCHEN | 0 | 3 | LIVING, CELLAR, DINING |
| DINING | 0 | 3 | KITCHEN, STUDY, BACK HALL |
| BACK HALL | 0 | 5 | DINING, STUDY, GAMES, NORTH YARD, GARAGE |
| LIVING | 0 | 3 | WEST YARD, KITCHEN, ENTRY |
| ENTRY | 0 | 4 | LIVING, LANDING, SOUTH YARD, GARAGE |
| STUDY | 0 | 2 | DINING, BACK HALL |
| GARAGE | 0 | 5 | ENTRY, WORKSHOP, SOUTH YARD, BACK HALL, EAST YARD |
| NORTH YARD | 0 | 3 | WEST YARD, BACK HALL, EAST YARD |
| SOUTH YARD | 0 | 4 | WEST YARD, ENTRY, GARAGE, EAST YARD |
| WEST YARD | 0 | 3 | NORTH YARD, SOUTH YARD, LIVING |
| EAST YARD | 0 | 3 | GARAGE, NORTH YARD, SOUTH YARD |
| CLOSET **DEAD END** | 3 | 1 | MASTER |
| MASTER | 3 | 3 | CLOSET, KIDS, LANDING |
| LANDING | 3 | 5 | MASTER, ENTRY, OFFICE, BATH |
| OFFICE | 3 | 2 | LANDING |
| BATH | 3 | 2 | LANDING, GAMES |
| KIDS | 3 | 2 | MASTER, LOFT |
| LOFT | 3 | 2 | KIDS, GAMES |
| GAMES | 3 | 3 | LOFT, BATH, BACK HALL |

Dead ends: CLOSET.

## The longest sightlines (eye height, glass and clutter see-through, doors open)

| m | Where | From | To |
| --- | --- | --- | --- |
| 17.2 | inside | STORAGE (12.1, 24.1) | BOILER (26.9, 15.6) |
| 15.8 | inside | WORKSHOP (26.1, 22.1) | STORAGE (10.6, 20.1) |
| 15.1 | inside | BOILER (26.1, 12.1) | CELLAR (11.1, 10.6) |
| 14.8 | inside | WORKSHOP (26.1, 24.1) | BOILER (20.6, 10.6) |
| 14.2 | inside | KIDS (14.1, 24.1) | MASTER (14.1, 10.6) |
| 27.9 | in to out | BACK HALL (26.1, 12.1) | NORTH YARD (0.4, 1.4) |
| 26.5 | in to out | NORTH YARD (36.1, 6.1) | KITCHEN (10.6, 12.9) |
| 25.7 | in to out | LIVING (12.1, 24.1) | NORTH YARD (2.4, 0.4) |
| 37 | anywhere | EAST YARD (36.1, 12.1) | NORTH YARD (0.4, 2.6) |
| 36 | anywhere | NORTH YARD (36.1, 6.1) | NORTH YARD (0.4, 1.4) |
| 36 | anywhere | EAST YARD (36.1, 24.1) | SOUTH YARD (0.4, 28.9) |
| 35.7 | anywhere | NORTH YARD (36.1, 2.1) | NORTH YARD (0.4, 2.1) |
| 35.7 | anywhere | NORTH YARD (36.1, 8.1) | NORTH YARD (0.4, 8.1) |

316 of 4135 sampled lines run over 25 m, 0 of them inside the house.

## Coverage

Every room is reached.
No unreachable floor (over 2 m2).


## Plans

Rooms in their tints (lighter where the walk map goes), walls black, cover brown, glass cyan, open door leaves red, stairs amber, loot spots yellow, the jackpot magenta, the vans in their colours with their dashed walks to the jackpot, the longest sightlines (inside white, inside to outside light blue, anywhere dashed grey), unreachable floor red.

### basement

![basement](plan-basement.png)

### ground

![ground](plan-ground.png)

### upper

![upper](plan-upper.png)
