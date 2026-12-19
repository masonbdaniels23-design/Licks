# Parallel parking · perimeter trial

![All six parallel positions and solid side lengths](parking.png)

The [latest cover check](../audit/README.md#4--make-the-van-work-as-cover) keeps these parking centers and tests closer starting positions with four vans facing the other way. This drawing preserves the first perimeter configuration. The main design folder retains the earlier walk-balanced comparison. Two vans appear per match, with opposite approaches. Both crews swap ends between rounds.

| Match | Van | Center x, z in m | Long axis | Primary entry | Mean loot walk |
|---|---|---|---|---|---:|
| Diagonal | Garden | 8.75, 18.75 | N–S | Kitchen side door | 32.8 m |
| | Service | 50.25, 39.60 | N–S | Winter garden | 34.4 m |
| North–south | Motor | 31.50, 7.75 | E–W | Silver, near garage | 29.8 m |
| | Fountain | 30.50, 51.50 | E–W | Library | 31.9 m |
| East–west | Orchard | 52.00, 29.75 | N–S | French doors | 32.5 m |
| | Gatehouse | 7.25, 32.50 | N–S | Vestibule | 31.5 m |

The body runs parallel to the nearby facade. The face vector points from the vehicle's long side toward the house. Each van uses the existing 4.6 × 1.9 m footprint. Four cardinal orientations keep the collision boxes, exposed cab and rear doors aligned. Leave the full outer edge walkable. The two proposed first spawns sit beyond the cargo section, with at least 2.2 m between them. The ordinary four respawn candidates remain available.

The kitchen, Silver and library have new exterior openings for the trial. All other interiors retain the previous layout. The north and south courts are paved flat, including the old raised south bank. The garden lanes displace some planting on the moon side. Keep the existing visitor cars in the west court at their revised coordinates. These are stationary starts. Vehicle turning paths are untested.

## What the van actually shields

At both 1.62 m and 1.08 m eye height, the standard open window band leaves just the 0.70 m rear end and 0.35 m nose solid to a perpendicular shot. The optional collision preview fills the cargo section to 0.50 m past center toward the nose. This gives a contiguous **2.80 m cargo side** plus the nose, with 1.45 m still open at the cab. Dress both sides with opaque sheet metal if adopted. Keep the driver visible through the front side windows.

The probe samples 46 points at 10 cm intervals along each van, 1.60 m outward from its centerline. All points are on reachable ground. With the stock geometry 10–11 rays hit the van per height. The panel trial blocks 31–32. The one-sample difference comes from rays on box boundaries. These are level, perpendicular shots. Upstairs and oblique angles can see past cover.

Only 2–9 of those 46 points per vehicle count for banking under current rules. Keep ordinary deposits near the ends and verify the zone on foot. The panel preview does not expand deposit eligibility.

## Integration and checks

Run `python3 docs/forest-mansion/perimeter/measure.py` from the repository root. Use the parent folder's rotation adapter with this folder's plan. Pass the chosen IDs when importing and apply the explicit van transforms. The grid markers alone represent Motor and Fountain. The script tests all three pairs in temporary maps. Its final G6 and G8 lines report open design issues separately from the walk check.

The optional functions in [cover.mjs](cover.mjs) add cargo collision boxes to a fresh set of vehicle pieces and propose opening positions from navigation points. They are preview helpers only. No runtime, renderer or banking changes ship with this package.

- Every room is reachable. The three pairs pass the mean and floor-by-floor loot checks. All 16 ordinary opposing spawn rays per pairing are screened.
- The longest sampled indoor and overall lines are 24.4 and 34.1 m. The mixed line reaches 31.1 m against a roughly 30 m target.
- **Safe balance fails.** For example, Motor reaches Dining in 15.7 m and Fountain in 31.6 m. Test the safes closer to the central cross routes before promoting this version. Earlier bot results belong to the old driveway layout.
