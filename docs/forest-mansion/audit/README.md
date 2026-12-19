# Forest Mansion 03 · What needs to change before art

**Latest entrance tests** · [Five side-by-side options and local playtest builds](ENTRANCE.md) · [23 room and stair references](../refboard/README.md)

**Hold the shell.** The heist should tempt a player to go back for one more pickup. On this layout one pairing regularly trades shots through the front door before a player has made that choice. Another lets both crews collect in peace. Fix those two routes separately. Keep the six van options.

[Game direction and pilot](direction-review.md) · [Separate chat brief](HANDOFF.md) · [Parking plan](../perimeter/README.md) · [Room board](../refboard/README.md)

These checks use [Licks a683e42](https://github.com/masonbdaniels23-design/Licks/tree/a683e42fe6850979c1ef597ab61e746dbeeed0d6) and the **perimeter** package. The root drawings predate these driveway changes. The playable mansion on main is 02.2. The current [plan](https://github.com/masonbdaniels23-design/Licks/blob/a683e42fe6850979c1ef597ab61e746dbeeed0d6/docs/maps/forest-mansion/PLAN.md) and later owner directions govern the audit. I couldn't locate the separate ChatGPT 03 brief or the compiled kit index. Exact frame selection and the owned-piece proof for each room remain open.

## 1 · Trace the first fight

Regular BROKE mixed bots, ten seeds per row with the first two swapped rounds of each match. Counts out of 20. Two parked cars, stock vehicles and normal spawn slots. [Raw counts](rounds.json)

| Pair | Players | Notice by 30 s | Damage by 30 s | Bank before damage | First hit ≥15 m | Throw attempted |
|---|---|---:|---:|---:|---:|---:|
| Garden / Service | 1v1 | 8 | 7 | 13 | 0 | 0 |
| Motor / Fountain | 1v1 | 11 | 7 | 13 | 0 | 0 |
| Orchard / Gatehouse | 1v1 | 19 | 14 | 5 | 10 | 0 |
| Garden / Service | 2v2 | 13 | 10 | 9 | 4 | 7 |
| Motor / Fountain | 2v2 | 10 | 9 | 13 | 3 | 3 |
| Orchard / Gatehouse | 2v2 | 19 | 19 | 3 | 14 | 7 |

A notice is a bot's visual recognition. Damage is opposing player damage. A bank with no enemy damage counts as bank first. Throws can miss. Each row repeats the same seed schedule, with the game's normal round stocking. All 360 seat purchases were Glocks. Fix the numeric bot seed issue in the [direction review](direction-review.md) before judging weapon balance. No conclusions about human preference or the G12 win-rate gate follow from these counts.

**Orchard / Gatehouse.** Replaying the 2v2 sample with positions reproduced all six measures. Thirteen of 20 first hits crossed the inner vestibule opening at x=23.75 m at ranges of at least 15 m in the first ten seconds. This one threshold explains most of the long openings. [Hit locations and timing](door-trial.json) show the pattern.

**Temporary one-bay shift.** Move only the inside door from ground cell (9,12) to (9,13), keeping the outer entrance and furniture. Same seeds and tier. Layout changes can alter stocked items.

| East–west measure out of 20 | Original solo | South solo | Original 2v2 | South 2v2 |
|---|---:|---:|---:|---:|
| First hit ≥15 m | 10 | 1 | 14 | 1 |
| First hit under 15 m by 30 s | 4 | 6 | 5 | 12 |
| Bank before damage | 5 | 13 | 3 | 5 |

**Keep the original for now.** The south door creates a 35.9 m shot from the west yard into the Hall and puts a table directly ahead of the incoming player. The walk across this bay bends around the table. Solo median first damage rose from 10.3 to 60.2 seconds. Try staggered columns inside the original vestibule. Keep the blue window visible on approach. Reject an increase in the longest shot, a blocked carrier return or a repeat of the solo delay.

**Motor / Fountain.** Preserve a safe small deposit. Move the *second* attractive pickup toward the shared landing, with one audible door and a return by service. Keep total value and gun tier fixed. Compare time to first bank, bank before damage and how often people independently discover the second exit. Avoid forcing every run through the landing.

## 2 · Compare shape from a player's eye

![Left is the original hall, center is the compact opening and right is low cover. From top to bottom, the threshold, stair approach and looking back from the landing.](views.png)

These are ray views of actual imported shot surfaces, at 1.62 m above navigation, 84° horizontal field of view, doors open. Color identifies geometry. This is a collision diagnostic. It cannot show final lighting, art, animation, glass rendering or performance.

| Trial | What changed | Decision |
|---|---|---|
| Left | Seven open bays above the long axis, one bay deep beside the stair | Retain the distant strip of blue. The foreground cabinet competes with the stair, and the top rail hides the turn. |
| Middle | Gather the opening into a 7.5 × 5 m pocket beside the flight | Reject. The rail turns convincingly but the east window disappears behind a floor. |
| Right | Lower only the tall cabinet at ground column 12, row 12 | Reject. It reveals the exit but the longest mixed sightline grows from 31.1 to 33.8 m. |

The [owned reference target and v2 foyer review](https://github.com/masonbdaniels23-design/Licks/tree/a683e42fe6850979c1ef597ab61e746dbeeed0d6/docs/maps/forest-mansion/reviews/hall) explain the difference. In the Synty hall, the dark near rail frames a bright floor, a chandelier stands clear of the far wall, and a returning stair carries the eye up. In the separate v2 proof the hanging light merges with the far railing from above and the sofa interrupts the entry view. In **03** the long slit and straight stair cannot deliver that view, even with expensive props.

Next shape test: retain the east aperture, widen just the two bays at the stair head and shift the near obstruction sideways. Keep the stair landing and gallery return visible from below. From above, frame one route under the rail and leave a clear silhouette behind a moving bag. Test each change alone before combining. Recheck the east sightline, the stair head and both return paths.

**Window test.** Use a wall panel with a real opening and a separate inset frame. The current imported glass is 1.5 × 1.2 m with a 0.9 m sill. The tall-light proposal is 1.65 m wide with a 0.6 m sill and 2.8 m head downstairs. Measure the actual kit socket, reveal and pivot first. Put one bay beside another and inspect both faces, at an angle, crouched and standing. Test movement, shots, glass and bag throws independently. A throw stops at glass. A handoff needs an actual opening.

## 3 · Check the design after import

[Results by room and van](results.json) list authored then imported stair dimensions and zero-based loot indices.

- **Scale.** Grand and back stairs request 2.0 and 1.2 m widths with 20 risers. Both become 2.5 m wide with 12 risers. The converter transmits start, direction and cell count. At 3.5 m rise that yields 29 cm steps. Target 17.5 cm. Twenty 26–28 cm treads need 5.2–5.6 m, so allow the run or use a return landing before placing rails.
- **Surfaces.** Of 45 loot points, 19 table, eight counter and three nightstand placements became 1 m high. Carry a furniture profile through collision and pickup generation together. Verify that the model top and interaction point agree before dressing.
- **Fairness.** All three pairs meet G5 on mean walks and each floor. Ten of twelve individual safe comparisons fail G6. Of 13,015 common interior floor samples, 1,758 meet the 10% walk spread for all pairs. Every one is upstairs. Each sample is a potential player's stance with the existing safe bodies still present. It says nothing about fitting a safe, teammate cover or two entrances. Redesign ground return links before relocating objectives. Keep four distinct zones.
- **Visibility.** Indoor maximum 24.4 m, combined 34.1 m, indoor to outdoor 31.1 m against about 30 m. Check the last endpoint by hand. All rooms were reached and all 48 level spawn rays were screened. Those checks missed the first fight at the door.

## 4 · Make the van work as cover

For each of 12 proposed opening positions, trace from standing interior navigation points on both floors. Ignore glass and see-through surfaces. Count a ray only if it reaches the target with its own van removed. Compare two bodies at the same position. These are correlated samples of eye visibility, **not hit probabilities**. The separate banking zone stays unchanged.

| Standing target | Rays reaching the van area | Open with stock body | Open with cargo panels |
|---|---:|---:|---:|
| [Original markers](shield.json) | 4,850 | 2,630 | 713 |
| [Closer markers and revised directions](tight.json) | 4,898 | 1,747 | 65 |

**Prefer the closer trial for the next playable check.** Keep the centers and long sides parallel. Reverse the nose and tail on Garden, Fountain, Orchard and Gatehouse. Move both start markers 25 cm toward the van and bring the rear marker inward by another 25 cm wherever the gap was 2.5 m. All six gaps now measure 2.25 m. The two players still clear the vehicle and all proposed opposing pairs remain screened. With panels, the crouched count drops from 735/4,810 to 61/4,968. Of the 65 remaining standing rays, 44 reach Orchard's second position, including 36 from Keys. Inspect that angle first.

These positions and the solid cargo sides are **previews**. The parking drawing and round data preserve the baseline. Match opaque bodywork to the new collision, leave the cab visible and verify the walk around the rear doors with a bag. Only 2–9 of 46 sampled outer-side points bank on the initial plan. Keep banking legible and test the final approach under pressure.

## 5 · Use short, repeatable reviews

1. **Start with one question.** For example, can a carrier glimpse a pursuer without taking an unavoidable hit across the entire Hall? Write the current map revision, one change, expected player behavior and what would make you undo it. Assign one person or agent to edit the map. Give the reviewer the goal, same views and blind alternatives before sharing the author's preference.
2. **Keep a room small enough to review.** Supply the room grid plus its neighbors, one owned reference, measured kit sockets, intended exits and one corner where a player will make a decision. Mark which dimensions survive import. Save the two player-height approaches and the reverse view, plus a crop around each suspect seam. Return a single change and the exact command to repeat it. Record the negative result too.
3. **Screen cheap mistakes first.** Import into a temporary map. Check stair, surface and collision differences, then G5 per floor and G6 per safe. Check the actual shot lines through openings. Compare the same cameras. Only simulate layouts worth keeping or a deliberate diagnostic. Start with the suspect pair, rerun all three after success. Keep seed schedules, crew sizes and purchases fixed. Log actual stock when claiming an identical-loot test.
4. **Play it both ways.** Have a first-time player take a half bag back while someone holds the obvious door. Can they spot a second return without directions? Try a friend waiting outside the automatic bank range. Log first sight, first sound, damage, throw, catch, bank or spill separately and include quiet rounds. Swap crews. Ask what they would try next and observe an unprompted rematch. See [the pilot](direction-review.md).
5. **Keep the owner gates.** After the playable greybox and owner review, finish one connected arrival, stair and moon-gallery route. Judge a dark foreground, readable carrier, warm landing and cool exit at play resolution. Limit bright details around loot. Test again with final colliders, 480-line footage, real controllers and frame budgets before extending the treatment to other rooms.

### Reproduce

From the Licks root with Node 24 and Python 3. The image tools live only in this design folder. The first three probes need no extra packages. Use a fresh output directory for each comparison. Unset test overrides before measuring the baseline.

```sh
A=docs/forest-mansion/audit
P=docs/forest-mansion/perimeter
node "$A/review.mjs" > /tmp/mansion-review.json
node "$A/shield.mjs" --tight > /tmp/mansion-shield.json
python3 "$P/measure.py"
LEVEL=regular TIER=broke node "$A/rounds.mjs" 10 > /tmp/mansion-rounds.json
npm ci --prefix "$A" --ignore-scripts --no-audit --no-fund
D=$(mktemp -d)
node "$A/views.mjs" "$D/hall"
node "$A/compare.mjs" "$D/hall/current.png" "$D/hall/pocket.png" "$D/change.png"
```

The [review](review.mjs) accepts `--strict`. Exit 2 flags a design or transfer issue. Exit 0 covers its measured subset only. The legacy Python report can complete with red G6 or G8 lines. Its in-memory import adapter depends on the exact report source. The new probes use game modules directly. [Shield](shield.mjs) without a flag runs initial positions. [Rounds](rounds.mjs) accepts a seed count per configuration. Select one case with `PAIR=eastWest MODE=2v2 LEVEL=regular TIER=broke DETAIL=1`. Add `HALL_TRIAL=south` to test the shifted interior door. Run with `MODE=1v1` for solo. These maps exist only while a probe is running.

[Pixelmatch](https://github.com/mapbox/pixelmatch) and [PNGJS](https://github.com/pngjs/pngjs) are pinned with a local lockfile. The same diagnostic strip rendered twice produced zero changed pixels. At threshold 0.08 the compact opening changed 23,155 pixels and low cover changed 9,762. Use this to find changes, then judge the view yourself. Always match camera, build and output size.
