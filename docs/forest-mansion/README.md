# LICKS • Forest Mansion • Fountain Court 02.2

[Review both grids](review.png) · [Importer data](plan.json) · [Ground](ground.txt) · [Upper](upper.txt)

Start with the two 24 × 24 ASCII files. Each character reserves 2.5 m square. JSON cells use zero-based [column east, row south, level]. From the northwest corner, a cell centre in game XYZ is (2.5 × column + 1.25, 3 × level, 2.5 × row + 1.25). Coordinates below are column and row on the stated floor.

**Importer change from 02.1.** Replace the single jackpot with the four entries in `safes`. Each J marks a walkable interaction, each corresponding H holds the safe. An L marks a pickup approach. Render the item on its adjacent furniture. The Garden bank moves to (10,4), Fountain to (13,19), and the front leaf to (11,15). Service stays at (3,10). Use the current grids and spawn list together.

## Safe event

Announce and illuminate a single site on roughly half of rounds. Other safes remain inert geometry. An eight-second loud hold pauses on movement, shooting or taking a hit. Spill approximately $1,500 as loose loot. This event is separate from ordinary stocking. The package describes rules for the importer and contains no runtime logic.

| ID and floor | H body | J crack | Teammate | Garden m | Fountain m | Service m | G/F gap |
|---|---|---|---|---:|---:|---:|---:|
| J1 Ledger, ground | 12,10 | 12,11 | 11,11 | 26.04 | 24.57 | 25.00 | 5.96% |
| J2 Dining, ground | 8,12 | 8,11 | 7,11 | 31.04 | 29.57 | 15.00 | 4.95% |
| J3 Keys, ground | 16,12 | 17,12 | 17,11 | 34.57 | 37.50 | 50.00 | 8.47% |
| J4 Lounge, upper | 12,11 | 13,11 | 13,10 | 45.83 | 47.90 | 48.33 | 4.52% |

- **Ledger** has doors north to Loggia (11,9), west to Wine (10,11) and south to Hall (12,12). The teammate holds Wine while the cracker faces north.
- **Dining** takes pressure from Wine and the west service door. Stand by the china cabinet to watch the west leaf. Kitchen and Motor provide flanks.
- **Keys** opens to the east drive, Library and the Showroom threshold. Guard the side door while the cracker faces west. The south approach bends around the safe through (17,13).
- **Lounge** is reachable from the west Landing and east Gallery via opposite stairs. Cover the Gallery frame (14,10) while the other player works the safe. Bridge also connects from the north.

Each safe includes body `cell`, `interactionCell`, `coverCell`, `watchCell`, three shortest paths and `walkMetres` to the interaction. Snap the safe face against the shared boundary. The adjacent teammate position provides a firing angle, not immunity. The gap is the difference divided by the shorter Garden/Fountain walk. The west bank's 15 m Dining rush and 50 m Keys trip need separate three-team tuning. Keep Service in reserve for two-team play.

## Ordinary loot

| Bank | Cell | Mean of 40 candidates m | Weighted mean m |
|---|---|---:|---:|
| Garden | 10,4 | 39.08 | 38.95 |
| Fountain | 13,19 | 39.10 | 38.95 |
| Service | 3,10 | 38.12 | 38.34 |

There are 24 downstairs and 16 upstairs candidates on 23 furnishings. Use `surfaceCell` to locate the C or H host, `surface` for its piece, `height` in metres above the storey and `face` for the horizontal direction from furniture to pickup cell. Snap to a supported point just inside that face. Reserve a distinct socket for each face. Use at most one candidate per host in a round. A full-height shelf blocks sight above its 1.2 m display surface.

Select by value up to about 2.5 bags in 1v1 or 3.5 in 2v2. At $1,200 capacity this gives $3,000 or $4,200 before any safe spill. Suggested item weights are 5 cash, 4 jewelry and 1 laptop. Fit laptops to broad surfaces. The central 8–15 columns and 8–14 rows have 14 candidates with twice the draw weight, or 52% of initial selection weight. Pair similarly priced draws favouring opposite banks. The weighted mean describes the initial draw. Actual stock depends on prices, host exclusions and random rolls.

## Sightlines with all leaves open

| Former line | Old length | Interruption in the ground grid |
|---|---:|---|
| Loggia to Fountain | 32.88 m | H coat cabinet (12,14) and offset front leaf |
| Dining to Showroom apron | 32.88 m | H hall secretary (10,14) |
| Motor across court to east drive | 32.50 m | H parts cabinet (16,16) |

| Three longest current cell-centre rays | Metres |
|---|---:|
| Garden drive (11,2) to Dining (6,10) | 23.58 |
| East drive (20,10) to gate curve (22,19) | 23.05 |
| Northeast garden (18,2) to Keys (16,11) | 23.05 |

Several rays tie at 23.05 m. Tall hedges stagger the long yard lanes. The fountain, clipped borders and stone terrace returns frame the two main approaches. The yard check confirms all outdoor walk cells connect with doors sealed. Gate lodges, greenhouse and garden shed are closed scenery. Close the boundary where the roads continue off-grid.

## Wall and floor import

The `walls` array classifies every # separately, including adjacent rooms by compass face. Only the two ground cells (13,10) and (13,11) form a full-depth structural core behind Ledger. The other 99 are 27 interior partitions and 72 exterior shell modules. For thin construction follow the room edge, return at corners, connect to frame jambs and retain a continuous outer skin. Avoid enlarging doorways or creating passages along an unused strip. The grid validator conservatively reserves the original cells. Recheck mesh sightlines, headroom and navigation after thinning.

- F, L and J are walkable interior space. D is an open frame. E starts shut and stays open once opened. Each joined G pair represents one raised garage bay. W is glass. The upper north (11,7) opening passes bags only. Keep people off roofs.
- Ground . is grass, comma paving, V a walkable bank interaction and S a spawn. Upper . has no floor. T, B and ~ are blocked trees, closed buildings and fountain. Lowercase h is 2.2 m hedge with bullet attenuation, p low planting and w solid low balustrade. C and H block walking. C remains below standing eye level.
- Ground U and u are a 5 m straight flight rising 3 m. Upper u marks its cut. Service starts (8,9) south to (8,11) upstairs. Oak starts (15,13) north to (15,11). Rail the sides and the 5 × 5 m O void over Hall. R is inaccessible low roof. Wine stays on grade.
- Open zones share edges. Each of 23 zones has at least two distinct exit cells and connected interior walk space. Multiple adjacent cells can belong to one broad opening. Use the included lamp and emissive window list for the lighting pass.

## Reproduce

Run `python3 measure.py` here to check and regenerate plan.json using the standard library. Run `python3 draw.py` for review.png with Pillow and DejaVu Sans. Keep zones.py and surfaces.py in this directory.

Dijkstra uses cell centres, straight steps through frames, diagonals in clear 2 × 2 floor or yard squares and 2.5 + √34 metres per stair connection including the approaches. Opens cost no time. Rays test same-storey node pairs with glass transparent, high furniture, stairs, walls, raised fountain and tall planting opaque. Grazing an opaque corner blocks sight. Real foliage, door timings, van hulls, the open gallery, player radius and collision meshes need graybox testing. The 10% check covers Garden versus Fountain only.
