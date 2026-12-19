# Decision record

18 December 2026 · [Vision](VISION.md) · [Unresolved calls](OPEN_QUESTIONS.md)

This branch is the direction workspace. The owner authorized the six Markdown files here. It has no game or map changes. A gameplay recommendation moves into the confirmed section only after an owner decision or an unambiguous update to the current public brief. Keep the reason and evidence when superseding an entry.

## Confirmed direction

| ID | Decision and reason | Authority |
| --- | --- | --- |
| D01 | One mode, THE LICK. Two rival crews loot and bank. Focus iteration on a rule someone can learn in a match. 1v1 and 2v2 with bot fills are in scope. | [Game brief ``1–2](../LICKS_GAME_BRIEF.md) |
| D02 | Browser first, mouse and keyboard plus Xbox and PlayStation pads. Friends should be able to join from a link. The audience includes players with no mouse. | [Brief ``1, 4](../LICKS_GAME_BRIEF.md), [input](../LICKS_INPUT.md) |
| D03 | A bank is final. A thrown bag can be recovered by anyone. Landing at the van alone never scores. Carrying money trades off against mobility and primary use. These rules create a vulnerable return. | [Rules](../LICKS_LICK.md), [game](../../src/lick/game.js) |
| D04 | Fair fights across progression levels. No persistent power. Current buys refresh for each round. Cash already banked contributes to score, separate from the buy. Preserve the heavy gun and pistol distinction. | [Brief ``3, 5](../LICKS_GAME_BRIEF.md), [buy](../LICKS_BUY.md) |
| D05 | Goofy masked crews, readable shots, warm interiors and cool night outside House 1. Preserve the 480-line readability and laptop budget. Look work follows gameplay. | [Brief ``6–8](../LICKS_GAME_BRIEF.md), [performance](../PERF_BUDGET.md) |
| D06 | Forest Mansion follows a real parent plan and room references. Greybox and owner review precede the shell. The v2 reference foyer is a proportions proof. | [Plan ``2, 6–8, 13](../maps/forest-mansion/PLAN.md), [hall notes](../maps/forest-mansion/reviews/hall/notes.md) |
| D07 | This session advises through `astra/game-direction`. Implementation and map edits remain with their respective owners. | Owner mandate, 18 December 2026 |

## Working constraints inherited from the map handoff

Preserve the six asymmetric parallel parking positions in three opposing pairs, two active vans per match, crew swaps, two driveway cars, fitted window frames and distinct entrances. These later [perimeter instructions](https://github.com/masonbdaniels23-design/Licks/blob/92edf39930b0c7dc7088bb6535209c86b5fb6e1b/docs/forest-mansion/perimeter/README.md) guide the 03 study. Exact spawn offsets and opaque panels are trials. The older three-van diagram is historical for this review.

## Current behavior that can change

- The live baseline is first to three round wins, 180 seconds each, final 30 seconds without respawns, a possible five-second bank grace and up to 15 seconds for each buy. Three to five decisive rounds use 9–15 minutes of regulation time before draws and transitions.
- Fresh Quick Lick opens easy 1v1 BROKE. A bare `?lick` defaults to regular. The menu remembers choices. [Tier locks](../../src/front/tiers.js) are off for testing. Proposed prices, Rep gates, lobby unlocks and deployment are open.
- House 1 is the default. Main's Mansion is 02.2. The 03 geometry is an isolated study. Main fills remote seats with bots. Local progression and matching query parameters do not establish a shared session.
- The latest [brief `7](../LICKS_GAME_BRIEF.md) lists controller tuning, clips, online with voice, the look, then content. The older [build order](../LICKS_BUILD_ORDER.md) and [duel draft](../LICKS_GAMEPLAY.md) contain superseded modes, health and budget assumptions. Use current code for observed behavior and the brief for intent. Log disagreement.

## Recommendations awaiting evidence

| ID | Recommendation | What changes it |
| --- | --- | --- |
| R01 | Advertise a recoverable robbery. Test a rival taking the last second of the drill with a single shared rate. | New players perceive arbitrary theft or waiting consistently beats starting. |
| R02 | Test a persistent friends room ahead of automatic clip export. Keep a manual clip and physical pad check in the same milestone. | Guests cannot understand a local reversal even with clear feedback. Repair that first. |
| R03 | Use House 1 for first thefts and 02.2 for handoff opportunities. Leave the public default alone. | Human pairs find more useful cooperation elsewhere, or 1v1 earns stronger rematches. |
| R04 | Recognize both sides of a successful handoff on the recap. Keep team cash single-counted and defer payout changes. | Players already understand and volunteer support, or the test encourages pointless passes. |
| R05 | Keep 03 in greybox. Test the Lounge connection and the vestibule separately. | Owner review plus route, architecture, fairness and performance evidence. |

See [experiments](EXPERIMENTS.md) for thresholds. None of R01–R05 authorizes a build change.
