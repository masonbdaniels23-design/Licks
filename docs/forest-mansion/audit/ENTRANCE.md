# West entrance · Forest Mansion 03

**New stair study** · [Before and after, gallery view, measurements and playable export](../stair/README.md)

![The replacement stair from the west entrance](../stair/arrival.jpg)

## Earlier entrance comparisons

**Keep the original grid as the baseline.** None of the four experiments has earned a permanent change. The useful discovery is where to intervene. Leave the arrival path clear, then interrupt the angle *inside* the Hall, on the side of the existing cabinet. The next experiment should keep the stair in view and let two players see a crossing without trading hits straight down the long axis.

## What the entrance should look like

![Vestibule design reference](../refboard/vestibule.jpg)

The [vestibule study](../refboard/README.md#vestibule) pairs a low dark stone threshold with pale columns, a clear center and a reveal into the high stair hall. The [Hall study](../refboard/README.md#hall) puts off-axis sculpture and the first newel where the room changes direction. Preserve that sequence. The [room board](../refboard/board.png), [interior guide](../../maps/MANSION_INTERIOR_GUIDE.md) and [Synty studies](../../maps/research/synty_demos.md) remain the visual references. The compilation of individual kit meshes and the separate 03 brief are still unverified.

![Original, pale pair, staggered pair, tall display and stair screen, seen from four fixed positions](threshold.png)

**Read left to right.** Original, paired pale columns, staggered piers, display, stair screen. Rows show entry, south-side approach, stair reveal and return from the far hall. These are measured eye-height views of the loaded shot geometry with doors open. The flat colors label surfaces. Lighting, detailed assets and character visibility still need an in-game review.

| Build name | Intervention | What it taught us |
|---|---|---|
| original | Both doors share the same axis | The exit reads at once. The opening also frames distant opponents. |
| paired | Two 70 cm columns with 1.4 m clear between | Closest to the visual brief. The pair channels players into a very predictable lane. Move them out toward the jambs before testing again. |
| piers | Stagger the same columns | The entry hides the inner door. Players still have the diagonal to the Hall from beside the north table. |
| plinth | One 1.2 m square, 1.9 m tall display in ground cell (7,12) | More early close encounters in both formats. Its face fills the entry view. Keep it as a comparison only. |
| screen | Replace the Hall cabinet at (12,12) with a solid 2.65 m wide stair screen | Preserves the arrival view and reduces distant team hits. Solo pacing suffers. This tests a new shape and cover material together. |

## Measure the same decision

East–west only. Each configuration plays 10 seeds with a side swap over two rounds per seed. Regular BROKE bots, two parked car volumes, stock vans, all Glock purchases. “Close” means opposing players first dealt damage within 30 s at under 15 m. “Distant” uses the same clock at 15 m or more. All counts include quiet rounds in the denominator. Median first hit uses only rounds with hits. No row measures human enjoyment or establishes win-rate balance.

The game chooses stock using walk distances. Only one of 40 display rounds naturally reproduced the original stock exactly. To isolate the layout, the controlled replay restores the original kind, value and coordinates at time zero and uses each layout's own navigable pickup point. It checks the van assignments and guns per seed. This controls initial items. The later safe event, spills and subsequent play can still differ. The [scores](entrance-results.json) report both runs.

| East–west · same item layout | Solo close / distant | Team close / distant | Solo / team median seconds | Solo / team bank first |
|---|---:|---:|---:|---:|
| original | 4 / 10 | 5 / 14 | 10.29 / 7.07 | 5 / 3 |
| paired | 2 / 16 | 5 / 12 | 8.27 / 7.65 | 2 / 5 |
| piers | 10 / 1 | 6 / 11 | 21.71 / 9.78 | 7 / 4 |
| plinth | 9 / 7 | 7 / 9 | 11.78 / 13.39 | 3 / 6 |
| screen | 4 / 3 | 9 / 5 | 56.47 / 16.88 | 13 / 8 |

In the display study, both paths around the case pass a 0.6 m diameter body with the door fully open. The straight diagonal to the north clips the open leaf. Walk past the leaf before turning. Two tested routes between the same inside points measure 7.75 and 7.41 m. They converge on the same 1.1 m doors, so do not promise two independent exits. A real player carrying a bag alongside a teammate has not been tested.

**Cross-check.** With the display and normal stocking, Motor won 15 of 20 north–south team rounds. Garden won 13 of 20 diagonal solo rounds. This is a warning for larger tests, not an estimate of a stable edge. All five layouts passed the mean and floor walk screens across three pairs. The display still missed nine of twelve safe checks. No layout yielded a ground-floor safe stance within 10% for all pairs. The sampled indoor, mixed and overall maxima for east–west remained 24.4 m, 31.1 m and 34.1 m. The mixed line and safe routes still need work.

## Try it locally

Use the game root on `astra/forest-mansion-03`, with the game's usual dev environment. Each command creates a fresh optional map under `assets/maps`. Existing folders are refused. Pass a third argument beginning with `fm03-` to keep another copy. No existing map or source is overwritten. Start with the original and the visual reference pair.

```sh
A=docs/forest-mansion/audit
for layout in original paired piers plinth screen
do
  node "$A/playtest.mjs" eastWest "$layout"
done
npm run dev
```

Append the printed query to the local server URL. For example, use `?map=fm03-eastwest-paired&lick&mode=2v2&tier=broke&level=regular`. Change mode to `1v1` for solo. Other pairs are `diagonal` and `northSouth`. The cars are colored greybox volumes. The preview cargo panels and closer van markers are separate tests. Browser play and frame rate remain unchecked.

### Repeat the checks

Run the following in a fresh shell after creating the five builds. Only the contact sheet needs the isolated npm packages. The parity test compares the exported map against the temporary test scene. Across the five builds every navigation coordinate, spawn, loot spot and safe matched. At two eye heights all 14,400 sampled first-hit surfaces matched by cover material and distance within 1 mm.

```sh
A=docs/forest-mansion/audit
node "$A/parity.mjs"
node "$A/clearance.mjs"
npm ci --prefix "$A" --ignore-scripts --no-audit --no-fund
D=$(mktemp -d)
node "$A/threshold.mjs" "$D/threshold.png"
export LEVEL=regular TIER=broke DETAIL=1 PAIR=eastWest
node "$A/rounds.mjs" 10 > "$D/original.json"
for layout in paired piers plinth screen
do
  node "$A/direction-probe.mjs" "fm03-eastwest-$layout" 10 > "$D/$layout.ndjson"
  STOCK_FROM="$D/original.json" node "$A/direction-probe.mjs" "fm03-eastwest-$layout" 10 > "$D/$layout-fixed.ndjson"
  node tools/maps/report.mjs "fm03-eastwest-$layout" "$D/$layout" --check
done
node "$A/score.mjs" "$D/original.json" "$D"/*.ndjson
```

Use `HALL_TRIAL=paired node "$A/review.mjs" --strict` for the three-pair geometry screen. Exit 2 flags outstanding design issues. Quick probes can use `HALL_TRIAL` with `rounds.mjs` instead of exporting. The earlier south-door comparison is still available under `south`. A run of `direction-probe.mjs` without `--cars` on an exported study reads car geometry directly from the map.
