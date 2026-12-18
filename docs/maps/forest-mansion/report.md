# THE FOREST MANSION: the map report

`node tools/maps/report.mjs forest-mansion`, 2026-12-18. The walk map has 44693 spots; THE LICK has 40 loot spots (the map's set spots) and 4 safes (LEDGER STUDY, DINING ROOM, KEYS SALON, LOUNGE); a round stocks about $3212.9.

## Van fairness (walk metres, the bots' walk map)

| Van | Side | Loot mean | median | min-max | by floor | A round's stock (100 rounds, by value) | The safes (each; mean) | Nearest door | Doors within 10 m of it |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| garden | N | 25.2 | 25.3 | 4.4-43 | ground: 22.1, upper: 29.9 | 27.8 | LEDGER STUDY 17.1, DINING ROOM 16.5, KEYS SALON 24.7, LOUNGE 32.2; 22.6 | 0.3 m, KITCHEN (23.8, 14.5) | 5 |
| fountain | S | 26.5 | 26.8 | 8.7-46.8 | ground: 19.6, upper: 37 | 27.8 | LEDGER STUDY 19.5, DINING ROOM 20.6, KEYS SALON 18.7, LOUNGE 30.2; 22.2 | 4.9 m, SHOWROOM (36.3, 41.3) | 5 |
| service (not in THE LICK) | W | 26.1 | 27.2 | 6.8-46 | ground: 22, upper: 32.4 | - | LEDGER STUDY 19.7, DINING ROOM 9.7, KEYS SALON 35, LOUNGE 35.1; 24.9 | 2 m, DINING ROOM (13.8, 28.8) | 2 |

**Verdict: CHECK THE BOTS' ROUNDS: uneven by floor though the means match: upper nearer garden by 7.1 m.** (Walks flag what to check; the bots' win rates decide: House 1's are uneven floor by floor and its bots split about even.)

Spread between THE LICK's two vans: the set spots 1.3 m (5%), a round's stock 0 m (0%), the safes 0.4 m (1.8%).
By floor: ground (24 spots) 22.1 / 19.6 m; upper (16 spots) 29.9 / 37 m **uneven**.
 The design asks for equal walks (about 25-35 m to the loot); bots' rounds are the real test (`MAP=forest-mansion node tools/lick/balance.mjs`).

**The bots' balance trials** (map.json `balanceTrials`): 02.2's Fountain lean, measured by the bots (12-18), NOT applied (the planning session: 02.3 re-plans the house; a starting point for it). Garden van share of rounds, 1v1 (about 360 rounds) / 2v2 (about 120): as imported 45.3% / 41.2%. The Garden van a cell west (x 23.75, column 9): 47.9% / 45.5%, the only lever that helped both modes, and it evened the Ledger Study's rounds (19-18). The Fountain van a cell farther south: 39.9% / 45.2%; a cell nearer: 42.9% / 42.2%; the Garden van two cells west: 42.9% / 43.8%. Walk metres didn't predict it: Fountain led with the walks even.

**Each mode's van moves** (map.json `vansByMode`, tuned by the bots' rounds; the walks above are the vans as placed): 1v1: garden to x 23.75 · 2v2: garden to x 23.75

## Rooms and their ways out

| Room | Floor | Ways out | To |
| --- | --- | --- | --- |
| KITCHEN | 0 | 4 | DINING ROOM, LOGGIA, NORTH YARD, WEST YARD |
| SUNROOM | 0 | 4 | NORTH YARD, EAST YARD, LIBRARY |
| LOGGIA | 0 | 6 | KITCHEN, DINING ROOM, WINE PANTRY, LEDGER STUDY, EAST YARD, LIBRARY |
| WINE PANTRY | 0 | 5 | LOGGIA, DINING ROOM, HALL, LEDGER STUDY |
| DINING ROOM | 0 | 9 | WEST YARD, KITCHEN, MOTOR GARAGE, LOGGIA, LANDING, WINE PANTRY, HALL |
| LEDGER STUDY | 0 | 3 | WINE PANTRY, LOGGIA, HALL |
| LIBRARY | 0 | 5 | LOGGIA, SUNROOM, OAK ALCOVE, KEYS SALON |
| OAK ALCOVE | 0 | 3 | HALL, LIBRARY, KEYS SALON |
| KEYS SALON | 0 | 5 | OAK ALCOVE, LIBRARY, HALL, SHOWROOM, EAST YARD |
| HALL | 0 | 10 | DINING ROOM, MOTOR GARAGE, WINE PANTRY, WEST YARD, LEDGER STUDY, OAK ALCOVE, SHOWROOM, GALLERY, KEYS SALON |
| MOTOR GARAGE | 0 | 5 | WEST YARD, DINING ROOM, HALL |
| SHOWROOM | 0 | 6 | EAST YARD, HALL, KEYS SALON |
| NORTH YARD | 0 | 7 | WEST YARD, KITCHEN, EAST YARD, SUNROOM |
| SOUTH YARD | 0 | 4 | WEST YARD, EAST YARD |
| WEST YARD | 0 | 12 | SOUTH YARD, NORTH YARD, DINING ROOM, MOTOR GARAGE, KITCHEN, HALL, EAST YARD |
| EAST YARD | 0 | 14 | NORTH YARD, WEST YARD, SOUTH YARD, LOGGIA, SUNROOM, SHOWROOM, KEYS SALON |
| BUNKS | 3 | 3 | LANDING, BRIDGE |
| SUITE | 3 | 3 | BRIDGE, GALLERY |
| BRIDGE | 3 | 3 | BUNKS, LOUNGE, SUITE |
| LOUNGE | 3 | 6 | LANDING, BRIDGE, BATH, EN SUITE, GALLERY |
| LANDING | 3 | 7 | BUNKS, GUEST ROOM, DINING ROOM, BATH, LOUNGE |
| GALLERY | 3 | 6 | LOUNGE, SUITE, EN SUITE, HALL, DRESSING ROOM |
| DRESSING ROOM | 3 | 3 | EN SUITE, GALLERY, PRIMARY BEDROOM |
| BATH | 3 | 5 | GUEST ROOM, LANDING, LOUNGE, EN SUITE |
| EN SUITE | 3 | 6 | BATH, LOUNGE, GALLERY, PRIMARY BEDROOM, DRESSING ROOM |
| GUEST ROOM | 3 | 2 | LANDING, BATH |
| PRIMARY BEDROOM | 3 | 2 | EN SUITE, DRESSING ROOM |

Dead ends: none.

## The longest sightlines (eye height, glass and clutter see-through, doors open)

| m | Where | From | To |
| --- | --- | --- | --- |
| 24.1 | inside | BRIDGE (34.1, 20.1) | GUEST ROOM (22.4, 41.1) |
| 23.7 | inside | KITCHEN (16.1, 18.1) | LIBRARY (39.6, 21.1) |
| 23.7 | inside | BRIDGE (26.1, 20.1) | PRIMARY BEDROOM (37.9, 40.4) |
| 23.6 | inside | SHOWROOM (40.1, 42.1) | DINING ROOM (21.4, 27.9) |
| 22.9 | inside | DINING ROOM (18.1, 30.1) | HALL (39.9, 35.9) |
| 44.5 | in to out | DINING ROOM (16.1, 28.1) | SOUTH YARD (57.1, 45.1) |
| 42.8 | in to out | KEYS SALON (44.1, 32.1) | WEST YARD (2.9, 43.1) |
| 42.6 | in to out | KITCHEN (20.1, 16.1) | SOUTH YARD (31.1, 57.1) |
| 53.7 | anywhere | NORTH YARD (56.1, 10.1) | NORTH YARD (2.9, 10.1) |
| 53.7 | anywhere | SOUTH YARD (56.1, 50.1) | SOUTH YARD (2.9, 50.1) |
| 49.7 | anywhere | NORTH YARD (52.1, 10.1) | NORTH YARD (2.9, 10.1) |
| 49.7 | anywhere | SOUTH YARD (52.1, 50.1) | SOUTH YARD (2.9, 50.1) |
| 49.5 | anywhere | SOUTH YARD (8.1, 50.1) | SOUTH YARD (57.1, 50.1) |

487 of 8951 sampled lines run over 25 m, 0 of them inside the house.

## Coverage

Every room is reached.
Floor a body fits on but can't get to: SOUTH YARD 8.5 m2 (e.g. 2.8, 0, 51.3); NORTH YARD 6.25 m2 (e.g. 2.8, 0, 13.8); EAST YARD 4.5 m2 (e.g. 56.3, 0, 37.3); WEST YARD 4.25 m2 (e.g. 2.8, 0, 15.3).


## The grounds dressed (Synty pieces: assets/maps/kit/landscape.json)

the grounds dressed: 17 retainer-short, 76 grass-edge, 21 retainer-tall, 2 ground-edge, 2 steps; still primitive: 2 retaining edges, 1 ramp. (A ramp has no fitting piece: the slopes are 12.5 x 25 m hillsides. A retaining edge against a ramp or steps, or under 1 m long, stays the box's stone side.)

## High ground (elevation)

high ground: 35 raised spots outside (up to +1 m among those that see in), 27 see into the house's ground floor (68 eye-to-eye lines, the longest 38.8 m: NORTH YARD (54.1, 8.1, +1 m) -> KITCHEN (16.1, 16.1))

## Plans

Rooms in their tints (lighter where the walk map goes), walls black, cover brown, glass cyan, open door leaves red, stairs amber, loot spots yellow, the safes magenta, the vans in their colours with their dashed walks to the safes, the longest sightlines (inside white, inside to outside light blue, anywhere dashed grey), unreachable floor red.

### ground

![ground](plan-ground.png)

### upper

![upper](plan-upper.png)
