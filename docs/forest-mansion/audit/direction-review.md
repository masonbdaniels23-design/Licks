# THE LICK · Make the trip home worth a rematch

**Keep easy 1v1 for learning. Test 2v2 HEIST as the reason to invite a friend.** Prove it on House 1 with bots, then two friends and two bot seats. In parallel, test the same decisions in Forest Mansion 03's greybox against the playable 02.2 baseline.

You're holding a Draco and $550. There's another $150 under a picture light. Taking it means a pistol, no sprint and louder footsteps. Someone just kicked the door downstairs. Bank now, take the cash and use the back stair, or throw the bag to your friend and turn to fight?

**My hypothesis** is that a change of hands that changes the score earns the rematch. The heavy gun makes the choice hurt. The masks, a bag bouncing off a head and a furious wheelman make it funny. Players should leave with a specific idea for beating the same crew in the same house.

## What the owner has decided

- **One mode, THE LICK.** Friends join by browser link, learn by playing one match, and leave with a readable clip. Support mouse and keyboard, Xbox and PlayStation pads, and bots for empty seats. The [current game brief §§1–2](https://github.com/masonbdaniels23-design/Licks/blob/a683e42fe6850979c1ef597ab61e746dbeeed0d6/docs/LICKS_GAME_BRIEF.md#L9-L28) and the [later owner decisions in the planning brief](https://github.com/masonbdaniels23-design/Drill-CIty/blob/796f4ab09136fe1bd80293d627ea7676d971f299/docs/licks/LICKS_BRIEF.md#L322-L339) supersede the older capture-and-defend format. Progression grants no combat power. In the build the van budget refreshes each round and banked cash scores.
- **The bag must be walked in.** Anyone can take a throw. A heavier bag costs mobility. The safe spills more than one bag holds. See [THE_LICK.md §0](https://github.com/masonbdaniels23-design/Drill-CIty/blob/796f4ab09136fe1bd80293d627ea7676d971f299/docs/licks/THE_LICK.md#L7-L32), [the pistol decision](https://github.com/masonbdaniels23-design/Drill-CIty/blob/796f4ab09136fe1bd80293d627ea7676d971f299/docs/licks/THE_LICK.md#L84-L88) and `src/lick/game.js`. At exactly $600 the primary locks. Sprint stops **above** $600.
- **The mansion has to work as a house.** Preserve the real parent plan, an opened reference per space, owned pieces, double-height stair hall and gallery, contrasting service stair, and east moonlight opposite warm picture lights. [PLAN.md §2](https://github.com/masonbdaniels23-design/Licks/blob/a683e42fe6850979c1ef597ab61e746dbeeed0d6/docs/maps/forest-mansion/PLAN.md#L25-L45) records those decisions. The owner subsequently requested fitted windows, driveway cars and six starts in three opposite pairs, with each parallel van shielding the crew on its outer side. Two vans play at a time.

## What 100 bot rounds revealed

I tested Licks main [a683e42](https://github.com/masonbdaniels23-design/Licks/commit/a683e42fe6850979c1ef597ab61e746dbeeed0d6), **Forest Mansion 02.2 only**. Each row counts **rounds out of 20** using the same ten seeds, two rounds per seed, swapped vans, mixed bots and the real buy phase.

| Setup | Enemy noticed by 30 s | Enemy damage by 30 s | Bank before damage | No enemy damage all round | First hit ≥15 m | Throw attempted |
|---|---:|---:|---:|---:|---:|---:|
| 1v1 BROKE easy | 8 | 3 | 17 | 3 | 4 | 0 |
| 1v1 BROKE regular | 14 | 7 | 13 | 1 | 5 | 0 |
| 1v1 HEIST regular | 13 | 7 | 12 | 3 | 2 | 0 |
| 2v2 BROKE regular | 18 | 16 | 4 | 0 | 7 | 7 |
| 2v2 HEIST regular | 17 | 16 | 5 | 0 | 10 | 10 |

Time starts at live play. Notice means visual recognition after a bot's reaction delay. Damage counts opposing players only. A bank counts as first if damage never occurs. Throws include misses. These small, related samples cannot establish human enjoyment, fairness or 03's performance.

**2v2 created pressure sooner.** Changing tier alone left the early damage count unchanged with regular bots. HEIST triggered a pistol switch in all 20 of its 2v2 rounds, but half the first hits came from at least 15 m. Let the gallery reveal a crossing without exposing its entire length. In 1v1, let a small first bank teach the rule, then place the next valuable pickup where the other burglar can hear or glimpse the run.

**Fix bot buys before balancing weapons.** All 160 BROKE buys were Glocks. All 120 HEIST buys were revolver plus Draco. [The buy seed](https://github.com/masonbdaniels23-design/Licks/blob/a683e42fe6850979c1ef597ab61e746dbeeed0d6/src/lick/bots.js#L47-L53) multiplies string player IDs such as `bot1` by a number. The result becomes zero after unsigned conversion, regardless of round. Seed by numeric seat, match and round. Test for reproducible variety, then rerun. Mixed bots head home at 45% full and only pass to a teammate at least 8 m closer. A full throw travels about 6 m on level ground. Track who actually collects and banks it.

## Build in this order

1. **Teach on the first trip.** Quick Lick starts easy, BROKE and solo. All tiers are selectable. Move the three-second rule card from spawn during the buy to the start of live play. Have the wheelman say “You can bank that now” on the first grab. Give the safe an explicit drill prompt. Its $1,500 value always triggers the HUD's over-capacity color against a $1,200 bag. At 200 HP the .357 needs four full-damage body hits and one pump blast cannot kill. Correct the buy panel. Test the doorway and pickup together on a real pad. See `src/front/{store,tiers}.js`, `src/lick/{page,tuning}.js`, `src/ui/{lickHud,buyPanel}.js` and `src/weapons/tuning.js`.
2. **Make a handoff visible and worthwhile.** Show the carried duffel against the tracksuit at 480 lines, with a distinct release, pickup and deposit sound. The current view draws loose and flying bags. Preserve the true aim point through the comic kick. Keep the real bank and spill visible in the recap. Personal Cred rewards the depositor. Credit the assist on screen before changing payouts. See `src/lick/view.js`, `src/body/man.js`, `src/main.js` and `src/front/progress.js`.
3. **Record one reversal, then test the private link.** The [roadmap](https://github.com/masonbdaniels23-design/Licks/blob/a683e42fe6850979c1ef597ab61e746dbeeed0d6/docs/LICKS_GAME_BRIEF.md#L175-L197) puts clips before online play. Main currently fills other seats with bots. Manually capture a vertical clip showing the score, carrier and van. Move the two-browser test ahead of automated highlights. Reuse the player commands in `src/core/sim.js`. Let the host settle hits, bag ownership, banks and clock. Start with friends opposed in 1v1, then together against two bots. Keep the room through RUN IT BACK. Voice can follow once the game works without it.

## Design the mansion for a moving player

- Give each start a recognizable threshold, a small pickup in the natural view and **two distinguishable ways home**. Stage a fast exposed return past the art and a longer concealed return by service rooms. A coat stand, painting or garden urn should tell a moving player where to turn. Leave uncluttered space behind the carrier and around the loot.
- Test each paired start with one exit held. Swap crews, preserve the stock for the comparison, and ask the carrier to find another return unaided. In 2v2, test a receiver near cover beyond the 2.2 m van snap distance. Use a real opening. The throw trace stops at glass (`src/lick/game.js`, `flyBags`). Verify the shield from upper and oblique views, access to a working bank spot, and a visible wheelman. Keep the driveway cars from forcing both returns through one gap.
- Keep the plan's walk, safe, sightline, architecture, performance and owner gates. Add the encounter test above. The [original import](https://github.com/masonbdaniels23-design/Licks/blob/a683e42fe6850979c1ef597ab61e746dbeeed0d6/docs/LICKS_MAPS.md#L284-L293) had equal 27.8 m stocked walks, yet Fountain won 54.7% in 1v1 and 58.8% in 2v2. This probe uses the current Garden x=23.75 override in `assets/maps/forest-mansion/map.json`. Break out each pair, side, safe room and no-safe rounds before changing a van. Recheck after dressing.

## The next playable milestone

After bot checks, test one private room with six new pairs, including real Xbox and PlayStation pads. Record both views with permission. These proposed pilot thresholds supplement the owner’s gates.

| Question | Evidence to proceed | If it fails |
|---|---|---|
| Can people start and learn? | 5/6 guests control a player within 30 s of opening a link. 10/12 players bank unaided in round one and explain the win rule after the match. | Separate load and buy time from time spent finding loot and the return. Fix the slowest step. |
| Is the game worth repeating? | 4/6 pairs choose the same map again without prompting within 60 s of results. Four pairs can describe a different move for next time. | If runs stay separate, move the second reward. If players enjoy the reversals but quit between rounds, compare first-to-two with first-to-three. |
| Does the moment travel? | 4/5 fresh viewers of a muted 15 s clip can tell who had the bag, what changed and who scored. | Fix the silhouette, sound-independent score cue or crop before building automatic export. |
| Can it be trusted? | Test 50 and 100 ms round trips plus a relay run. Require zero duplicate bags or conflicting scores after reconciliation. Review disputed kills from both views. | Resolve divergent state, stalls or unfair shots before adding voice, post effects or more players. |

On a real integrated GPU check 60 fps at 480 lines, under 150 draws, under 300k triangles and under 10 s to play (`docs/PERF_BUDGET.md`).

Measure rematches **from results**. Three to five decisive rounds already consume 9–15 minutes before buys, draws and recaps. The [older ten-minute rematch test](https://github.com/masonbdaniels23-design/Drill-CIty/blob/796f4ab09136fe1bd80293d627ea7676d971f299/docs/licks/LICKS_BRIEF.md#L313-L320) can punish a close match. Start a fresh `licks.funnel` entry on restart and record link open, live start and rematch. The page reuses the record (`src/lick/page.js`). Human replay, controller comfort and network quality remain unverified.

**Defer** extra modes, third crews, new gun families, progression expansion, full ragdoll and clip production, and final night effects. Continue reference and window design now.

### Reproduce the diagnostic

From the Licks root run `node docs/forest-mansion/audit/direction-probe.mjs forest-mansion 10`. Set `DETAIL=1` for per-round records. Use `--cars` only on a prepared map with `parkedCars` and the adjacent rotation adapter. It adds solid car boxes and retains stock van geometry and spawn points. `tools/lick/balance.mjs` skips the buy and averages the first damage event by a player per match, using that round's clock and dropping nulls. This probe counts each round separately.
