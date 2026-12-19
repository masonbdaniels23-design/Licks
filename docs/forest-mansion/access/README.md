# Forest Mansion 03 · The west entrance and safe routes

**Play the high-window preview first.** Coming through the west vestibule, a carrier can follow the red stair or turn through the kitchen toward Motor. Watch whether they spot the return route before taking the second pickup.

| Original inner opening | 1.15 m toward the stairs |
| --- | --- |
| ![Looking through the doorway at the support pier](inner-before.jpg) | ![The runner and first newel now lead into the stair](inner.jpg) |
| ![Earlier view toward the Salon from the west vestibule](sight-before.jpg) | ![The wall now cuts across this specific line](sight.jpg) |
| ![Original paired windows on the west wall](front-wall-before.jpg) | ![The same two framed panes above eye level](front-wall.jpg) |

The inner doorway keeps its 1.1 m width. Moving it by itself exposed a 39.2 m firing line from the west yard to the Salon through the north window. In the final test both 1.5 × 1.2 m windows move up 1.1 m with their recessed frames. The sills sit at 2 m and the heads at 3.2 m. The low wall blocks shots at 1.08 and 1.62 m. The glass is still present at 2.55 m. The longest sampled lines return to 24.4 m indoors, 29.6 m between inside and outside, and 34.1 m overall.

These are player-height greybox views of the exported triangles, with simplified safe bodies for orientation. Moving doors, loot and characters are omitted. The [vestibule reference](../refboard/vestibule.jpg) informed the paired openings and clear center aisle. The [stair reference](../refboard/hall.jpg) informed the view of the runner. Entry trim, wall finishes, runtime lighting and frame rate remain open.

## Why the safe moves

![Measured routes from the Motor and Fountain banking zones](routes.png)

Ledger is 40.635 m from Motor and 15.303 m from Fountain. Even a straight line from Motor's closest banking sample would be 31.596 m. The two kitchen cuts at grid columns 7 and 8 shortened the Motor walk to 36.917 and 37.124 m respectively. Neither can fix Ledger alone. The western cut creates a second way into the vestibule that puts the drill point within 29 cm of equal travel. The walk gap is the absolute difference divided by the mean.

| Original vestibule | [Kitchen opening](west-entry.jpg) and safe position in the north–south trial |
| --- | --- |
| ![Blank kitchen wall](door-before.jpg) | ![Service opening to the left of the safe](service-door.jpg) |

**Design tradeoff.** Each of the three existing map exports now has its own set of four physical safes. Both crews see the same four all match, including when they swap sides. Players must learn which rooms are in play across different starts. This is a proposal to test. The six parallel van positions, visitor cars, grand stair, loot furniture and runtime rules stay in place. Salon is a new callout for the existing east seating bay beyond the display cases, with no extra partition.

| Pair in walk order | Location | First walk (m) | Second walk (m) | Gap |
| --- | --- | ---: | ---: | ---: |
| Motor / Fountain | Vestibule | 24.942 | 25.228 | 1.14% |
| | Hall | 19.432 | 19.932 | 2.54% |
| | Salon | 24.857 | 24.564 | 1.19% |
| | Guest upstairs | 49.449 | 52.563 | 6.11% |
| Garden / Service | Library | 29.342 | 27.960 | 4.82% |
| | Silver | 25.607 | 25.728 | 0.47% |
| | Hall | 22.917 | 23.260 | 1.49% |
| | Bridge upstairs | 41.381 | 43.674 | 5.39% |
| Orchard / Gatehouse | Library | 25.485 | 24.460 | 4.11% |
| | Silver | 23.089 | 22.710 | 1.65% |
| | Hall | 20.682 | 20.036 | 3.18% |
| | Bridge upstairs | 41.096 | 38.707 | 5.99% |

All 12 positions meet the 10% walk target with open doors, up from one. All three pairs also meet the overall and per-floor loot limits. Each safe has at least two navigation exits and an unobstructed view of its face from both eye heights. In 24 forced interactions, each crew started at each drill point and opened the safe with the normal hold command. The opponent stayed idle. These checks do not establish how easy it is to escape a defended room.

## Cover and construction

| Before | With the wardrobe and completed slabs |
| --- | --- |
| ![Uncovered corners and two guest doorways](guest-before.jpg) | ![Guest wardrobe returns from the wall between the doors](guest.jpg) |
| ![Both approaches in the same field of view](drill-before.jpg) | ![One approach screened from view](drill.jpg) |

A partner needs a position 2.5–5 m from the drill point where they can see the operator and one entrance standing, while another entrance cannot see them crouching from either eye height. In Guest, adding the wardrobe took that count from zero to 64 adjacent navigation samples. This tests visibility only. Both Guest doors lead to Oak. They are separate openings with a shared approach room.

The exporter left missing or partial slabs at 28 wall intersections. The preview fills 30 rectangles after subtracting the existing floors and partial stair lids. Checks probe each piece from both sides and preserve the 4 m ceilings and 55 cm floor assembly. All 36 walking and sprinting runs and 24 loaded returns passed. All 26 named areas were reachable. En Suite remains a dead end.

## What happened in matches

The first comparison covers 504 rounds. Six seeds each played twice with sides reversed in both 1v1 and 2v2 for each pairing. Each cell below reports wins in van order over 12 rounds with regular BROKE bots buying Glocks. The baseline uses the previous gallery with its original safes. Three layouts each got both an exact replay of the initial items and a normal game stocking run. All comparisons use the same seeds and purchases. Later events can diverge.

| Vans | Mode | Baseline | High windows, replay | High windows, normal |
| --- | --- | ---: | ---: | ---: |
| Motor / Fountain | 1v1 | 7 / 5 | 5 / 7 | 5 / 7 |
| Motor / Fountain | 2v2 | 6 / 6 | 8 / 4 | 9 / 3 |
| Garden / Service | 1v1 | 5 / 7 | 7 / 5 | 7 / 5 |
| Garden / Service | 2v2 | 6 / 6 | 7 / 5 | 8 / 4 |
| Orchard / Gatehouse | 1v1 | 7 / 5 | 5 / 7 | 8 / 4 |
| Orchard / Gatehouse | 2v2 | 8 / 4 | 11 / 1 | 2 / 10 |

The earlier safe layout with the kitchen door, wardrobe and slab repairs still had the centered entry. In east–west 2v2 the first opposing damage came within ten seconds at 15 m or farther in 5/12 replays and 2/12 normally stocked rounds. Shifting the door alone reduced those counts to 0/12 and 0/12 but failed the yard sightline check. Raising the windows gave 1/12 and 0/12. The baseline had 2/12. All rounds count, including one east–west solo round without hits in each of the two shifted layouts with natural stocking. The [measurements and scores](results.json) include the other groups.

**Hold the balance verdict.** The east–west 2v2 result reversed with the stock setting. None of those 12 naturally stocked rounds reproduced the baseline items exactly. An even walk gives both teams a chance to get there. It says little about how well they can defend a bank or which team gets the first valuable pickup.

### Fresh east–west seeds

The [36 additional rounds](holdout.json) used the next six seeds with the same side swaps in 2v2. Orchard won 9/12 on the original layout, 5/12 with replayed stock and 4/12 with normal stock on the high-window layout. The first sample's extreme replay result did not repeat. The Gatehouse advantage under normal stocking did.

| Across both samples | Orchard / Gatehouse wins | Early long hits | Bank before first damage |
| --- | ---: | ---: | ---: |
| Original gallery | 17 / 7 | 6 / 24 | 4 / 24 |
| High windows with replayed stock | 16 / 8 | 4 / 24 | 5 / 24 |
| High windows with normal stock | 6 / 18 | 0 / 24 | 11 / 24 |

All 72 east–west team rounds had opposing damage. The entrance change looks promising for preventing immediate long fights. The side shares exceed the 55% balance limit. Keep this preview separate from the live game. Next, hold the doors and safe locations fixed, track the value and location of the first two pickups per van and swap the starting loot between the two layouts in both directions. A human check should record whether a fresh carrier finds the home route without a prompt and whether a partner can hold the Guest doors while the safe is opened.

## Replay

The baseline design is [b9dd8a6](https://github.com/masonbdaniels23-design/Licks/tree/b9dd8a649c6364650ca4bfb6204aa265a7ac2aae/docs/forest-mansion). The headless checks used local game files. The core game, van, bot, nav, player, importer, report and simulation entry points matched [a683e42](https://github.com/masonbdaniels23-design/Licks/tree/a683e42fe6850979c1ef597ab61e746dbeeed0d6) after trimming whitespace. The plan and the owner's later parking and stair decisions supplied the constraints. The separate CHATGPT_03 brief was unavailable on both checked branches.

Use a clean game checkout with the design folder present and Node 24. To try one layout, use a fresh name for each export.

```sh
S=docs/forest-mansion/stair
node "$S/build.mjs" eastWest fm03-try-east clerestory
node "$S/verify.mjs" fm03-try-east
```

Open the local game with `?map=fm03-try-east&lick&mode=2v2&tier=broke&level=regular`. Substitute `northSouth` or `diagonal` when building the other starts. Use `gallery` for the previous layout, `access` for centered entry with the revised safe plan, or `offset` for the shifted door alone on that plan. No game files are replaced.

For all comparisons, use Bash from the project root. Omitting the rounds argument skips the main bot sample. Run the extra seeds only after creating the maps. The output folder also contains the vector route diagram.

```sh
R=docs/forest-mansion/access
D=$(mktemp -d)
bash "$R/check.sh" "$D" rounds
bash "$R/holdout.sh" "$D/hold"
S=docs/forest-mansion/stair
for v in access high; do
  FLAT=1 blender -b -P "$S/render.py" -- "fm03-$v-eastwest" "$D/$v" 864 4 inner sight front-wall
done
for v in trim bay access; do
  FLAT=1 blender -b -P "$S/render.py" -- "fm03-$v-northsouth" "$D/$v-ns" 864 4 guest drill service-door west-entry
done
```
