# Evidence log · 18 December 2026

[Direction](VISION.md) · [Next tests](EXPERIMENTS.md) · [Developer brief](DEVELOPMENT_HANDOFF.md)

**Verdict.** A stolen return is demonstrable on the default map, even with pistols and two players. The prior [direction review](https://github.com/masonbdaniels23-design/Licks/blob/92edf39930b0c7dc7088bb6535209c86b5fb6e1b/docs/forest-mansion/audit/direction-review.md) was right to move a friends test forward. Its proposed 2v2 HEIST hook needs human evidence. A change to one bot preference makes successful handoffs common with little movement in the number of rounds with a new leader.

## Scope and authority

- [Licks main a683e42](https://github.com/masonbdaniels23-design/Licks/tree/a683e42fe6850979c1ef597ab61e746dbeeed0d6) supplied the runtime, live House 1 and Forest Mansion 02.2. [Game brief](../LICKS_GAME_BRIEF.md), [rules](../LICKS_LICK.md), [frontend](../LICKS_FRONTEND.md), [controls](../LICKS_INPUT.md), [map plan](../maps/forest-mansion/PLAN.md) and [performance budget](../PERF_BUDGET.md) establish current intent. Main's older duel and roadmap files describe several superseded rules.
- [Mansion 03 at 92edf39](https://github.com/masonbdaniels23-design/Licks/tree/92edf39930b0c7dc7088bb6535209c86b5fb6e1b/docs/forest-mansion) supplied the [perimeter](https://github.com/masonbdaniels23-design/Licks/tree/92edf39930b0c7dc7088bb6535209c86b5fb6e1b/docs/forest-mansion/perimeter), [audit](https://github.com/masonbdaniels23-design/Licks/tree/92edf39930b0c7dc7088bb6535209c86b5fb6e1b/docs/forest-mansion/audit), door records, reference board and review procedures. The top-level driveway drawing predates this perimeter.
- Inspected code and ran headless simulation, scripted rule checks, navigation, shot rays and matched collision views. Node 24.24.0. In `node --test test/sim/{buy,front,lick,lickBots}.test.js`, 21 passed, zero failed and one opt-in long balance test was skipped. This was a targeted run from the necessary files. No full release build, player study, live network, hardware performance test, physical controller or commercial measurement was performed.

## What actually happened

Each row below covers 20 rounds, the first two per seed with normal stocking, swapped vans, real buys, mixed bots and page-style IDs. Times run from live play. First event can belong to either side. Count a round once per column, including quiet rounds in the denominator.

| Map and setup | Visual contact by 30 s | Sound by 30 s | Recognized by 30 s | Enemy hit by 30 s | Any bank by 30 s | Bank before enemy hit | Hit before any positive grab |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| House 1 easy 1v1 BROKE | 20 | 20 | 20 | 18 | 6 | 2 | 7 |
| House 1 regular 1v1 BROKE | 20 | 20 | 20 | 19 | 8 | 1 | 4 |
| House 1 regular 2v2 BROKE | 20 | 20 | 20 | 20 | 14 | 1 | 6 |
| House 1 regular 2v2 HEIST | 20 | 20 | 20 | 20 | 15 | 0 | 8 |
| Mansion 02.2 regular 2v2 HEIST | 19 | 16 | 17 | 16 | 15 | 5 | 5 |

Visual contact means a bot tracked a visible opposing body part before the recognition delay. Sound means any retained bot hearing cue, which can include friendly or world sounds. Recognition requires the reaction threshold. Enemy hit excludes drivers and friendly fire. These are bot perception proxies. One House 1 easy round had no pickup or deposit. Each of these five samples had zero rounds without opposing damage.

**The lesson changes by house.** The prior easy 1v1 BROKE result on 02.2 was 3/20 rounds with an opposing hit by 30 seconds and 17/20 with an earlier bank. Both reproduced. On House 1 those figures were 18/20 and 2/20. The default risks teaching a gunfight first. On 02.2 the risk is two disconnected errands. The intended learning path needs a recoverable loss and a clear first opportunity to score.

**The most useful tape.** In House 1 easy BROKE, seed 116037, round one, Blue banked $550 twice, Red banked $800. At 145.30 s Red killed Blue carrying $700. At 146.17 s Red grabbed $450, then the loose $250 at 146.92 s. The siren began at 150 s. At 153.95 s Red banked $700 and took the final lead. The event trace verifies this sequence. No footage was captured. [Drop logic](../../src/lick/game.js) distributes whole items between a bag and loose pieces. A thief can recover the full amount. The shorthand “robbing pays half” is wrong.

## What a throw actually bought

A **relay** below is a deliberate throw, a first positive recovery of at least one of its items by a *different teammate*, and that receiver banking before dropping or throwing again. This sequence cannot establish intent or necessity. Follow item object identity in the simulation. Do not count a zero-value hold, a thrower's own pickup, or a bank after the receiver lost possession.

In the natural regular 2v2 HEIST rows above, House 1 produced two throws in two rounds, one relay round and **16/20 rounds with someone banking after a positive enemy-bag pickup** before their next loss or throw. Mansion 02.2 produced 13 throws over ten rounds, seven relay rounds and 15/20 rounds with that enemy-bag recovery sequence. An enemy bag can be deliberate or dropped. Loose spill-only steals are excluded. A bank can include unrelated items. None of these counts measures the counterfactual winner.

### Controlled test of one bot decision

[Bot logic](../../src/lick/bots.js) needs a receiver 3–9 m away, within one vertical meter, with room, visibility and at least 8 m closer to the van. A full bag travels about 6 m on level ground. **Only the required improvement in distance to home changed** in the treatment, from 8 m to 5 m. Both crews used the same rule.

Fresh first rounds, regular 2v2 HEIST, ten seeds played from both sides per condition. The safe was disabled after stocking in all conditions. Initial loot, coordinates, IDs and loadouts matched within every seed including reversed starts. Both sides had the revolver and Draco. This separate test avoids the natural second-round safe and damage history.

| Map | Required gain | Throws | Rounds with throw | Rounds with relay | Rounds with change of leader |
| --- | ---: | ---: | ---: | ---: | ---: |
| House 1 | 8 m | 2 | 2/20 | 1/20 | 7/20 |
| House 1 | 5 m | 40 | 16/20 | 15/20 | 8/20 |
| Mansion 02.2 | 8 m | 3 | 3/20 | 3/20 | 11/20 |
| Mansion 02.2 | 5 m | 25 | 15/20 | 9/20 | 10/20 |

The first lead is excluded. A later different crew moving strictly ahead counts, including after a tie. On House 1, 14 paired rounds gained a relay and none lost one. The 15 treatment successes split 7 street starts and 8 yard starts for crew zero. On 02.2 the nine successes split 5 Garden and 4 Fountain. The bot rule strongly affects whether the mechanic appears. The small paired samples do not resolve a benefit to competitive drama. Test a **threatened** handoff against escorting before changing a map or shipping 5 m.

### Is camping settled?

A camper can hold 8.5 m from a van while its target filter excludes loot within 11.5 m. A partner collecting elsewhere can keep the whole crew off the idle scanner. A pure camper losing to a looter leaves that team strategy unresolved.

House 1, six seeds, both starts, fresh no-safe 2v2 BROKE, identical Glock purchases and stock. Crew zero against two mixed bots won 4/12 with two mixed bots and 5/12 with one mixed runner and one camper. In a separate HEIST comparison the result was 10/12 vs 5/12, but the camper also bought a pump and vest. That row changes two things and cannot isolate strategy. Neither sample supports a balance verdict. Retest a human ambusher who actually takes reachable cash.

## Rules worth deciding deliberately

- **Shared safe.** In HUSTLE, seed 3, 2v2, one uninterrupted player needed 481 ticks at 60 Hz. After 420 ticks another crew at the same stand could finish in 61 ticks in both House 1 Hall and 02.2 Ledger Study. Two simultaneous opposing users in valid Ledger positions took 241 ticks total. The same offset did not give two eligible users in House 1 Hall. Eligibility and geometry matter. The [marker](../../src/lick/page.js) hides held progress well before the five-second grace expires. Try showing the progress and limiting the drill to one rate.
- **Timing.** The safe appears 60 seconds elapsed, with two minutes remaining. A tied deciding round can override the usual nonconsecutive rule. Whole items are drawn until at least $1,500, so payouts vary. Observed $1,550 on the example tape. An unbroken safe can still support a comeback. Even allowing $2,000 for any pending safe and giving all unbanked cash to the trailer, only 0/20 natural House 1 HEIST rounds were mathematically decided by the siren versus 3/20 on 02.2. No reason yet to add early endings.
- **Incentives.** [Local awards](../../src/front/progress.js) use the depositor's own bank. If applied unchanged to two people in a win with a single $1,200 handoff as the only deposit, the passer would earn the $250 floor and the receiver $1,800. This is a projection. Online testing is pending. Show the assist before redesigning payouts.
- **Fairness.** The [implementation list](DEVELOPMENT_HANDOFF.md#regression-cases) covers the 200/70 HP driver, prior-round drilling failure, deterministic purchases, false interceptions, exact enemy scoreboard and misleading buy panel. Resolve these before comparing weapons or marketing competitive integrity.

## The mansion

**Later study from the map session** · The [portrait stair study at edc2f9d](https://github.com/masonbdaniels23-design/Licks/blob/edc2f9d7c057bfa3dad66577bb0dc8579674bd25/docs/forest-mansion/stair/README.md) supersedes the earlier straight flight for design review. The study reports 4.00 m standard clearances, a 0.55 m floor assembly, a 4.55 m upper walking surface and a 26-rise grand stair. The team reports 36/36 unobstructed controller traversals. The longest sampled mixed sightline fell from 31.1 m in the earlier study to 29.6 m on this export. Different geometry changed together, so the reduction cannot be attributed to the stair alone.

The reported Motor / Fountain upper walks of 41.2 / 49.0 m differ by about 17.3% of their mean, over the 15% goal. Keys is 15.1 / 37.0 m away for Orchard / Gatehouse. Two swapped team rounds establish that play proceeds. Player comprehension and competitive balance remain open. This update reviews the map session's records. The independent reruns below used the earlier grid.

### Earlier perimeter baseline

All six 03 baseline rows and the original/south 2v2 event records matched the archived data. Each row has 20 regular BROKE rounds, two cars, stock van geometry and ordinary starts. The three pairs are not interchangeable.

| Pair | Opposing hit by 30 s solo / duo | Hit before first positive grab solo / duo | No hit solo / duo | Bank before hit solo / duo |
| --- | ---: | ---: | ---: | ---: |
| Garden / Service | 7 / 10 | 0 / 3 | 2 / 0 | 13 / 9 |
| Motor / Fountain | 7 / 9 | 0 / 0 | 2 / 0 | 13 / 13 |
| Orchard / Gatehouse | 14 / 19 | 9 / 13 | 0 / 0 | 5 / 3 |

On Orchard / Gatehouse, 13/20 duo first hits crossed x=23.75 m within ten seconds at 15 m or farther. Shifting the inner door south reduced all long duo first hits from 14 to 1. Solo median first damage moved from 10.29 to 60.25 s. That comparison preserves seeds but changed geometry can change stock. Keep the original door.

**Update from the design session.** Reviewed [922e548, entrance comparison](https://github.com/masonbdaniels23-design/Licks/blob/922e5487ec52bbbb4c0a5c66b4bed3bbd47a9b33/docs/forest-mansion/audit/ENTRANCE.md), its JSON scores, stock restoration, geometry and five-column image after the baseline reruns. Those four additional alternatives were reviewed from the recorded evidence. I did not rerun their full matrix. With starting loot restored, staggered piers left 11/20 early distant team hits. The Hall screen cut that to 5/20 but solo median first damage rose to 56.47 s. The plinth hides the arrival and the screen changes both shape and material. Next isolate the south edge of that screen while preserving the pale doorway. Only one of 40 natural plinth rounds had the original item layout. The latest tools make this comparison much cheaper. Keep the original as the baseline.

**G5 is hiding two problems.** Each pair passed set-spot mean and floor checks. Value-weighted stocked walks in the 100-draw solo report reached 36.4 / 36.6 m for Garden / Service and 38.3 / 38.6 m for Motor / Fountain. Report the extra walking separately from formal G5. Ten of twelve individual G6 comparisons failed. Worst relative gap was Ledger at 39.55 m Motor vs 15.30 m Fountain, 88.4% relative to their mean. All 1,758 common eligible safe stances of 13,015 were upstairs. Stances alone do not guarantee a safe fits.

**A new Lounge test.** On a disposable perimeter copy, changed only upper `[8,10,1]` from wall to door. At Motor / Fountain, flood from the Lounge safe stand while excluding upper thresholds at column 9, rows 11–13. Neither bank was reachable originally and both were after. Standing Bridge eyes with a clear line to both old approach points numbered 472/1,209. Of those, 169 also saw the third approach in the trial. The counts held for standing and crouched targets. This tests separate lines in any viewing direction, ignoring turn time, aim and field of view. A third opening gives another route and can still be watched.

For reproduction, use the two original targets at (22.375, 28.875) and (22.375, 33.875) in x,z meters and the trial target at (21.375, 27.875), all on y=3.5. Sample Bridge navigation with the doors open, eye height 1.62 m, target 1.62 or 1.08 m, `clearLine`. J4 remained 40.18 / 41.35 m. The same ten safe failures and longest lines remained. The 31.1 m mixed shot runs from Hall (44.1, 32.1) toward (17.1, 16.9). The trial is discarded pending human and architecture checks.

**Import and sight.** Grand / back widths of 2.0 / 1.2 m both became 2.5 m. Twenty risers became twelve. Thirty of 45 loot heights became 1 m. Across all pairs the stock vs tight panel files reproduced. For the same tight markers stock left 1,747/4,898 standing rays open vs 65/4,898 with panels. Crouch gave 1,766 vs 61 of 4,968. Orchard's second position accounts for 44 remaining standing rays, 36 from Keys. These correlated lines of sight cannot establish shot odds or bank eligibility.

**Visual judgment.** Rerendered the [nine diagnostic views](https://github.com/masonbdaniels23-design/Licks/blob/92edf39930b0c7dc7088bb6535209c86b5fb6e1b/docs/forest-mansion/audit/views.png) with zero changed pixels. Against the Hall board's illuminated return stair, the central cabinet and narrow upper slit obscure the landing. The compact option loses the blue window. Lower cover reveals more of the exit but lengthens exposure. Preserve a cool focal point and inspect a lateral shift before adding ornament. The colors represent collision surfaces. Final art remains untested.

## Reproduce

Use a disposable checkout of the pinned main. Bring the design revision's `docs/forest-mansion` directory into that checkout. Run from its root with no map or van overrides.

```sh
A=docs/forest-mansion/audit
node "$A/review.mjs"
node "$A/shield.mjs"
node "$A/shield.mjs" --tight
python3 docs/forest-mansion/perimeter/measure.py
LEVEL=regular TIER=broke DETAIL=1 node "$A/rounds.mjs" 10
PAIR=eastWest HALL_TRIAL=south LEVEL=regular TIER=broke DETAIL=1 node "$A/rounds.mjs" 10
node "$A/direction-probe.mjs" forest-mansion 10
node "$A/direction-probe.mjs" house1 10
```

The stock probe emits first notice, opposing hit, grab, bank and throw attempts. For the additional measures, sample `test/sim/lickKit.js` with `lickGame`, `createBotRunner` and `lickBrain` at 60 Hz in the same order as the probe. Seeds are 116037 + 19021 × k for k=0…9 and bot seeds are 31 × seed + zero-based seat. See the [replay recipe](EXPERIMENTS.md#replay-the-passing-comparison) for the controlled test. The separate role check uses the first six seeds, identical no-safe setup, `passGain=8` and changes only the second seat's strategy. Retain actual stock and equipment. Opposing side, starting seed and the related second round are not independent observations.

## What outside work changes

| Source | Use here | Limit |
| --- | --- | --- |
| [Ryan, Rigby and Przybylski, 2006](https://selfdeterminationtheory.org/SDT/documents/2006_RyanRigbyPrzybylski_MandE.pdf) | Ask if a player felt capable, chose their own solution and mattered to a friend. Test each separately. | Motivation research cannot predict this game's retention. |
| [Mason and Clauset, Friends FTW!](https://arxiv.org/abs/1203.2268) | Study existing friend groups separately from strangers. Observe whether they reunite. | Observational evidence from another shooter. |
| [Embark's Cashout experiments](https://www.reachthefinals.com/patchnotes/cashoutblog) | Measure who starts, steals, recovers and scores. Their late-theft incentive is a warning for the drill. | Different player count and objectives. Preserve bank-only scoring here. |
| [Booth, Replayable Cooperative Game Design](https://cdn.fastly.steamstatic.com/apps/valve/2009/GDC2009_ReplayableCooperativeGameDesign_Left4Dead.pdf) | Allow a quiet choice before pressure. Track encounter order, not just average damage time. | Do not silently bias a PvP match with adaptive spawns. |
| [Ambinder, Valve's Approach to Playtesting](https://cdn.fastly.steamstatic.com/apps/valve/2009/GDC2009_ValvesApproachToPlaytesting.pdf) | Write the prediction and comparison first, observe players, change one variable and repeat. | The thresholds here are local pilot choices. |

## Tools worth the time

1. **Use now.** Current headless kit, fixed-seed event tracing, matching player-height cameras and the project's playtest workflow. Ask a second reviewer to judge unlabeled variants before revealing the desired outcome. [Playwright](https://github.com/microsoft/playwright) is already in the project. Use separate contexts for link, rematch and reconnect assertions. Verify physical pads by hand.
2. **Next engineering investigation.** [fast-check](https://github.com/dubzzz/fast-check) for generated sequences of grabs, spills, partial transfers, deaths and restarts. Assert money conservation, one owner and no duplicate bank. [WebRTC samples](https://github.com/webrtc/samples) can isolate connectivity and relay issues from simulation errors. They do not supply game authority or fair hit handling.
3. **When logs outgrow direct inspection.** [DuckDB](https://github.com/duckdb/duckdb) can query exported event files by room, side, tier and safe. Start with local consented files. Defer a hosted analytics platform and replay stack until a human pilot identifies the decision they would improve.

No dependencies were added to the project.
