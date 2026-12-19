# THE LICK · Development handoff

**18 December 2026 · Ready for review**  
Read [the decision record](DECISIONS.md) before adopting any proposal. Based on [main a683e42](https://github.com/masonbdaniels23-design/Licks/tree/a683e42fe6850979c1ef597ab61e746dbeeed0d6) and [Mansion 03 study 92edf39](https://github.com/masonbdaniels23-design/Licks/tree/92edf39930b0c7dc7088bb6535209c86b5fb6e1b/docs/forest-mansion/audit). This is advice. No runtime, asset, balance or map changes have been made.

## What to prove next

Can a first-time player tell a friend **who took the money, who banked it, and what they would do differently**? Can that friend actually join the next round? Use House 1 now. Keep Mansion 03 on its own review path.

**Recreate this first.** In the main simulation, House 1, easy mixed 1v1, BROKE, seed 116037, bot seeds 3597147 and 3597148, first round. At 145.30 s Blue leads $1,100 to $800 and dies with $700. Red takes $450 in the bag and $250 from the floor, then deposits at 153.95 s. Red wins $1,500 to $1,100. Keep both totals in a muted phone crop. Show the money staying at risk between death and deposit. Capture manually. The direct game URL does not set these seeds.

## First work for the game team

1. **Make the rehearsal trustworthy.** Add the regression cases below before interpreting another balance sweep. Run the existing tests with the real buy path. Preserve a snapshot of the old bot seed schedule for comparisons.
2. **Teach a deposit in play.** Start the rule on `lick-live`. Let a new player ready the sensible starting kit immediately. On the first grab, say “You can bank that now.” Show the nearest usable return. Preview a primary lock at $600 and lost sprint over $600 when relevant. For a full solo bag, say “Get to your van.” At the safe, use “Hold to drill.” Test one held interaction at a time at the door on both pads.
3. **Show who earned the reversal.** Test a carried bag readable at 480 lines, a clear separation of dropped, collected and banked, a short cue when a deposit would take the lead, and one truthful recap. Keep the current combat model for the presentation comparison. Score the bank once. Mark the recovery or assist separately.
4. **Build a small private room before automatic clip export.** Extend the existing player command boundary. Have one host resolve hits, time, item ownership and score. Check two browsers first, bots in spare seats, one rematch without leaving, clean recovery or explicit end on host loss. Try opposing friends and paired friends. Validate four humans before claiming the four-seat pitch. Voice and public matchmaking can wait.

## Regression cases

| Priority | Reproduce | Acceptance |
| --- | --- | --- |
| P0 | [Game](../../src/lick/game.js) and [sim reset](../../src/core/sim.js). Ready all players in each budget. Check `body.hp` on first live frame and replacement. Observed 200 vs 70. No-buy starts at 70. | Both obey the same intended 70 HP. Repeat after side swap. |
| P0 | HUSTLE, 1v1, seed 12302. Inject a hurt at round one t=165. Start round two. At 60 s hold on the safe for three seconds from its stand. Got 0 s progress vs 3 s in the clean control on both maps. | Prior damage cannot block this round. Fresh damage still pauses drilling. Audit round-local warning and narration timestamps, bad spawn history and rematch reset separately. |
| P0 | [Bot purchases](../../src/lick/bots.js) multiply string IDs by a number. Page-style IDs collapse to seed zero. [Balance tool](../../tools/lick/balance.mjs) omits the buy. | Numeric seat, match seed and round give stable, varied, legal buys. Report actual weapons and armor. Keep fixed-loadout tests separate. |
| P0 | A $1,150 carrier attempts a rival $150 dropped bag. A second player picks up a rival's deliberate throw. The first can count as an interception with $0 taken and the second can be missed. | Positive value only. A zero-transfer attempt leaves exposure and counters alone. Keep item identity through split, throw, death and bank. Test simultaneous pickups and deposits. |
| P1 | [Buy copy](../../src/ui/buyPanel.js) promises two body shots for the revolver and one blast up close for the pump. The current 200 HP target needs four unarmored full-damage body hits or two full pump blasts. | Copy agrees with [tuning](../../src/weapons/tuning.js). Verify shielded, armored and bare hit feedback before diagnosing latency. |
| P1 | [Page restart](../../src/lick/page.js) retains funnel fields and prior safe history. [Scoreboard](../../src/main.js) reveals both rivals' exact live bag values. | New match ID and fresh first-event times. Explicit first-side and safe reset policy. Choose whether rivals should learn cargo from the scoreboard or the visible carrier. |

## One cheap bot experiment already ran

With fixed loot, mirrored starts and the safe disabled, lowering the required homeward gain for a pass from 8 m to 5 m raised House 1 rounds with a teammate recovery followed by a bank from **1/20 to 15/20**. Rounds with a change of leader moved from **7/20 to 8/20**. [Protocol and results](RESEARCH.md#what-a-throw-actually-bought).

**Do not enlarge House 1 to manufacture passes.** A bot can be taught to throw almost constantly. Try a pass only when the receiver can reach a safe landing and the throw improves a threatened return. Compare that with simply escorting. Confirm with people before tuning. Keep the throw physics.

## To the Mansion designer

**Current priority** · Start with the [portrait stair study at edc2f9d](https://github.com/masonbdaniels23-design/Licks/blob/edc2f9d7c057bfa3dad66577bb0dc8579674bd25/docs/forest-mansion/stair/README.md). The quarter-turn stair and 4 m room clearances change the earlier sightlines and routes. Retain the turn for the next test. Use the stair exporter. The original converter produces the old blockout.

1. Measure Motor and Fountain to upstairs loot and both approaches to Keys from Orchard and Gatehouse. The study reports a 7.8 m upstairs advantage for Motor and a 21.9 m advantage for Orchard at Keys. First test a connection that shortens the longer approach. Keep the lower landing, sight of the turn and 4 m clear heights fixed.
2. Run the [held exit test](EXPERIMENTS.md#e5--a-held-exit) on the new geometry. Inspect the chandelier and bust in motion from the gallery. Preserve the distinction between art renders and the player view.
3. Recheck first pickup versus damage on all three pairs before changing cover. Keep the old screen experiment parked unless the long opening shot persists.

### Earlier grid findings for comparison only

- Preserve the six starts, paired rotation, parallel bodies, two cars, working frames and the greybox approval. The tight cargo panels remain a preview. Check Orchard seat two from Keys and walk around the rear into a valid deposit under fire.
- **First fight.** Orchard / Gatehouse regular 2v2 BROKE took opposing damage before anybody picked up value in 13/20 rounds. Motor / Fountain did so in 0/20. Do not apply a house-wide contact fix. The [newer entrance study](https://github.com/masonbdaniels23-design/Licks/blob/922e5487ec52bbbb4c0a5c66b4bed3bbd47a9b33/docs/forest-mansion/audit/ENTRANCE.md) already tried piers. Keep the arrival clear. Compare the Hall screen with a version shortened only at its south end, keeping the same material. See [E5](EXPERIMENTS.md#e5--a-held-exit). Preserve a view of the blue window. Reject a longer line or an obstructed carry.
- **Second exit.** Both Lounge doors go onto Bridge. In a disposable copy, one extra opening at upper `[8,10,1]` connected Lounge to Bunks. With both old thresholds excluded from navigation, neither bank was reachable before and both were reachable after on Motor / Fountain. Some defenders can still see all three approaches. Shortest Lounge walks stayed 40.18 / 41.35 m. [Run the held exit check](EXPERIMENTS.md#e5--a-held-exit) before adopting. Verify both adjacent pickups and architectural plausibility.
- **Fairness.** Motor / Fountain to Ledger is 39.55 / 15.30 m. Fix approach options before moving every safe upstairs. Keep four distinct zones. Verify imported stair widths, risers, furniture and window collision before dressing. A zero-error script exit can coexist with red G6 and G8 checks.

## How to coordinate

Pull this file explicitly from `astra/game-direction` when starting a development pass. Keep local edits in your own branch. The direction branch is a record and does not notify other sessions automatically. Return a commit or report link, map and game revisions, one change, exact fixture, outcome by side, contrary evidence and recommendation. On the next direction review, record the result in [research](RESEARCH.md), change the relevant [experiment](EXPERIMENTS.md) and move owner-approved calls into [decisions](DECISIONS.md). No automatic merge.

**Response status** · Awaiting a development readback. No implementation commitment has been made.
