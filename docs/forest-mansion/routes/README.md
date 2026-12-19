# Forest Mansion 03 · Which stair would you take?

**Recorded on [ec8c54b](https://github.com/masonbdaniels23-design/Licks/tree/ec8c54b9292bfa6145408052bb347df50a3190bf).** Use that revision in a separate worktree for the exact comparisons and diffs below. The [new stair preview](../stair/README.md) retains the gallery layout and updates the geometry, cover details and sight checks.

**Try the gallery layout first.** A carrier leaving the new console for Fountain saves about eight seconds by choosing the grand stair. The same carrier going to Motor saves three to five seconds by taking the service stair. Both choices worked with a heavy bag. The two crews have different reasons to use the same room.

This is an optional branch preview. The [portrait stair](../stair/README.md) remains the comparison map. Both keep 4 m clear ceilings, a 55 cm floor assembly, the same turn and railing, six van positions in three pairs, two visitor car volumes and four safe locations. The live map stays unchanged. Safe balance and the advantage at Orchard still need work before we commit to the shell.

## The one change

Move the two loot spots on the Landing table near the service stair to a shallower console on Bridge. The 1.4 × 0.7 m surface sits beside the top of the grand stair. Leave 1.8 m between the front and the rail. Keep the top 1 m above the floor. The brown block marks the collision volume. The final piece should echo the dark stair wood and thin brass inlay, with a plain top so loose cash is easy to see.

| Camera | Portrait stair | Gallery test |
| --- | --- | --- |
| Looking east from Lounge | ![Clear gallery beside rail](bridge-a.jpg) | ![Console beside the stair opening](bridge-b.jpg) |
| Returning west | ![Previous view toward Lounge](return-a.jpg) | ![Way past the console along the rail](return-b.jpg) |

These are matched flat-color renders of the exported surfaces. Door leaves, players, runtime loot and game lighting are omitted.

## What the walk distances say

Both Library cuts left Motor ahead by more than 17% upstairs. Even the better doorway shortened Fountain's average upstairs walk by only 8 cm. Moving one table brought all three pairs inside the G5 limits. It costs Motor 1.69 m and saves Fountain 0.72 m on average upstairs. The other two upstairs gaps grew, so keep checking all pairs together.

| Van order | Upstairs before (m) | Upstairs now (m) | Upstairs gap before → now | Ground gap now | All 45 spots now (m) |
| --- | ---: | ---: | ---: | ---: | ---: |
| Motor / Fountain | 41.16 / 48.96 | 42.85 / 48.24 | 17.29% → 11.82% | 3.21% | 29.85 / 32.06 |
| Garden / Service | 48.02 / 50.07 | 47.58 / 50.52 | 4.17% → 5.99% | 1.42% | 33.06 / 33.72 |
| Orchard / Gatehouse | 47.49 / 46.53 | 47.94 / 44.96 | 2.04% → 6.43% | 3.01% | 31.77 / 31.36 |

[Measurements](measure.json) use the game's open-door navigation fields and the absolute difference divided by the pair mean. G5 requires both means within 25–35 m, an overall difference within 10% and each floor within 15%. There are 31 ground spots and 14 upstairs. Rounding the report's displayed distances before subtracting can change the last digit.

All three exports reached 25 rooms with eight working doors. En Suite remains a dead end. The maximum sampled sightlines were 24.4 m inside, 29.6 m mixed and 34.1 m overall. All 36 walk and sprint traversals passed on the flights and under the return.

## Can a carrier actually get home?

[24 controller runs](carry.json) started at the two pickup positions with $500 already in the bag. The player looked at the surface, took $250, walked through the chosen stair midpoint and followed the home distance field until the simulation credited exactly one $750 deposit. Both pickups passed standing and crouched line checks. Times start after collection and include the deposit. Ranges span two positions per route. Doors were open and the opponent was idle.

| Van | Grand stair (s) | Service stair (s) |
| --- | ---: | ---: |
| Motor | 20.83–21.78 | **16.75–17.78** |
| Fountain | **17.95–18.90** | 25.58–26.62 |
| Garden | **17.90–18.85** | 24.68–25.72 |
| Service | **20.35–21.30** | 23.97–25.00 |
| Orchard | **19.10–20.05** | 22.68–23.73 |
| Gatehouse | **15.50–16.45** | 26.20–27.23 |

## Does that make the match fair?

**Still unresolved.** Each cell gives wins in the listed van order over 20 rounds. Ten seeds each ran twice with sides swapped, regular BROKE bots and Glock starts. The replay moves each starting item with its piece of furniture. Normal stocking lets the game choose items from the new distances. Only three of 120 normal gallery rounds exactly matched the mapped initial stock. The replay matched all 120. Safe events and subsequent play can vary.

| Pair | Mode | Stair | Gallery replay | Gallery normal |
| --- | --- | ---: | ---: | ---: |
| Motor / Fountain | 1v1 | 3 / 17 | 3 / 17 | 9 / 11 |
| Motor / Fountain | 2v2 | 11 / 9 | 9 / 11 | 12 / 8 |
| Garden / Service | 1v1 | 11 / 9 | 12 / 8 | 8 / 12 |
| Garden / Service | 2v2 | 10 / 10 | 8 / 12 | 9 / 11 |
| Orchard / Gatehouse | 1v1 | 10 / 10 | 11 / 9 | 15 / 5 |
| Orchard / Gatehouse | 2v2 | 16 / 4 | 14 / 6 | 15 / 5 |

The Motor / Fountain solo result stayed 3 / 17 with the same items. Crediting the change to 9 / 11 entirely to the new walk would overstate the evidence. The normal gallery run had a pickup before first opposing damage in 108 of 120 rounds and a bank before it in 52. The corresponding stair counts were 110 and 57. Two rounds in each had no opposing hit. Every round recorded a deposit. Strict event order counts rounds with no hit if the other event occurred. See the [counts and first-hit coordinates](results.json). The sample cannot certify G12, which requires the largest side share below 55% in both modes.

## The entrance angle

All nine early long-range hits in normal Orchard / Gatehouse 2v2 crossed the ground-floor Hall toward or away from the west entry. Orchard won eight of those rounds. An early long-range hit here means the first opposing damage came within 10 s at 15 m or more. The recorded positions are at damage time. They do not establish that the shot decided the round.

| Gallery | Cabinet moved 65 cm toward the underpass |
| --- | --- |
| ![View through the west door toward the east table](crosshall-a.jpg) | ![The cabinet narrows the gap beside the supporting pier](crosshall-b.jpg) |

The [earlier screen](../audit/ENTRANCE.md) would cross the new walking path at z 30.22 m. Instead, shift only the existing cabinet beside the pier, preserving its material. The grand stair, service stair and underpass still passed in both directions. The three maximum sightlines held. The cabinet trial adds 80 rounds, 20 per mode and stocking method.

| Orchard / Gatehouse | Early long hits, 2v2 | Damage before pickup, 2v2 | Solo median first damage | Orchard wins, solo / team |
| --- | ---: | ---: | ---: | ---: |
| Gallery replay | 6 | 3 | 14.80 s | 11 / 14 |
| Cabinet replay | 6 | 3 | 44.38 s | 12 / 13 |
| Gallery normal | 9 | 6 | 28.27 s | 15 / 15 |
| Cabinet normal | 3 | 1 | 59.47 s | 13 / 13 |

**Keep the original cabinet.** The solo median exceeds 30 seconds under both stocking methods. All eight groups in this comparison had damage in every round. With matching items the cabinet gave no reduction in either early team count. In the data, each encounter lists seed, round, shooter position, target position and winning van. The three totals cover the all-pair runs. The two additional cabinet runs are listed only in the east–west groups.

## The safe problem

Only Garden / Service at Lounge meets the individual 10% walk target. Moving the four safes toward inner doors within their named rooms left **zero of twelve** pair-by-safe checks within target. An extra Hall doorway into Keys left Orchard / Gatehouse at 15.07 / 36.96 m. Motor / Fountain at Ledger is even farther apart at 40.64 / 15.30 m.

We also checked 12,674 indoor navigation positions present in all three gallery exports with their existing safe bodies. Zero had a walk gap of 10% or less for all three pairs. Even for Motor / Fountain alone, Hall was the only ground-floor room with a passing sample. The room counts in [measure.json](measure.json) follow Motor / Fountain, Garden / Service, Orchard / Gatehouse order. This screens possible standing positions. Installing a safe changes navigation, and the screen cannot establish body fit, cover or usable approaches.

**Next test.** Keep all four safe locations and six parking positions fixed. Start with Ledger. Measure a new Motor-side connection against its 25.33 m deficit and recheck the other three safes before changing any more doors. If local changes still leave the approaches this far apart, revisit the circulation plan before spending time on final furniture.

### Lounge to Bunks

| Looking from | Current wall | Test opening |
| --- | --- | --- |
| Bunks | ![Bunks before](bunks-a.jpg) | ![Bunks toward Lounge](bunks-b.jpg) |
| Lounge | ![Lounge before](lounge-a.jpg) | ![Lounge toward Bunks](lounge-b.jpg) |

A third door at upper grid column 8, row 10 gives the safe room a way through sleeping quarters when both gallery doors are held. It also turns a private room into a shortcut. Removing the two original thresholds from the walk graph cut off both van zones before the change. Both became reachable afterward. Both adjacent pickups stayed visible from their approach points. Of 330 sampled positions on west Bridge, 220 could see the centers of both old thresholds and 52 of those could see the third as well. Results agreed across the four standing and crouching combinations. These are geometric checks with the doors open.

**Leave this wall intact.** The Motor / Fountain walk to Lounge stayed at 35.91 / 46.01 m, a 24.67% gap. That fails the 10% prerequisite for the held-exit playtest. No human escape test or forced safe event was run.

## Play and reproduce

Run from the Licks root using Node 24 and the repository's kit and ref-foyer geometry. For the single gallery preview, run the following.

```sh
S=docs/forest-mansion/stair
node "$S/build.mjs" northSouth fm03-gallery-northsouth gallery
node "$S/verify.mjs" fm03-gallery-northsouth
node "$S/../routes/carry.mjs" fm03-gallery-northsouth
```

Append `?map=fm03-gallery-northsouth&lick&mode=2v2&tier=broke&level=regular` to the local game URL. Try the two other pair names after building them. For the first human check, have a fresh player take the console cash and pick a way home with no instructions. Record which stair they notice first and whether they can identify the van side from the landing.

For all tests, use a clean worktree with no previous previews. The builder refuses to overwrite existing previews. The following creates 14 local previews under assets/maps. Omitting the last argument skips only the bot rounds.

```sh
R=docs/forest-mansion/routes
D=$(mktemp -d)
bash "$R/check.sh" "$D" rounds
diff "$R/measure.json" "$D/measure.json"
diff "$R/results.json" "$D/results.json"
```

The raw round logs stay in the sweep subdirectory. [carry.json](carry.json) combines the three individual carry logs. The visitor cars are already in the geometry, so the probe's extra car count is zero. For matched views with Blender 4.3 use the following.

```sh
for name in stair-northsouth gallery-northsouth r-bunk
do
  FLAT=1 blender -b -P "$R/../stair/render.py" -- "fm03-$name" "$D/$name" 704 4 bridge return bunks lounge
done
for name in gallery-eastwest cabinet-eastwest
do
  FLAT=1 blender -b -P "$R/../stair/render.py" -- "fm03-$name" "$D/$name" 816 4 crosshall arrival reverse landing
done
```
