# What earns the next build

18 December 2026 · [Measured baselines](RESEARCH.md) · [Development handoff](DEVELOPMENT_HANDOFF.md)

**First decision** · You carry enough to take the lead. The main exit is watched. Do you bank via service or give the money to a friend and cover them? The separating cues are a visible threat, a teammate with room in the bag and a recognizable safe route. If players simply fight every time, find out whether the alternative was invisible or unattractive.

These are proposed decision thresholds for small pilots. They are not statistical guarantees, commercial forecasts or substitutes for the owner's map gates. Start with E0. Run E1 while preparing E2. Observe choices before asking questions. Record permission before taking video.

## E0 · Can we trust the rules?

**Status** · Headless baseline complete. Regressions still open.

Run the [handoff cases](DEVELOPMENT_HANDOFF.md#regression-cases) on both live maps with the buy enabled. Require the same driver HP across buys and lives, clean drill timing on round two, no zero-value steals, reproducible purchases, and one score event per deposited item. Test the controller door and loot overlap on physical Xbox and PlayStation pads. Log simultaneous positive ties separately.

Use the original 8 m pass threshold as control. Retest a receiver-aware bot against escorting. Reject a change if more throws increase unrecovered cash or repeated back-and-forth transfers without more threatened banks or understandable saves. A 5 m threshold alone is a sensitivity check.

## E1 · Can a newcomer bank without coaching?

**Status** · Ready for local sessions after the trust fixes.

Recruit 12 first-time players, four for each input family. Within each family randomly assign two to current Quick Lick and two to the same start with one changed cue. Compare the current first-grab line with “You can bank that now.” Both groups use the same corrected live rule timing, House 1 easy BROKE, same starting side and matched stock. Separate direct link starts. Keep the venue quiet, with no explanation or voice coaching.

- Observe time from opening to control, control to grab, grab to bank, first damage, first death with value, accidental door action, first voluntary second trip, round-two continuation and early exits. Keep non-bankers in the denominator.
- After the round ask “What counted?” and “What did you expect to happen to the rest?” Record the exact misconception. After results, wait before asking anything about another match.
- Proceed to a larger pilot if at least 10/12 bank unaided in round one and explain the win condition after the match. Under 3/4 on either pad merits a separate input pass. Compare each arm and repeat with fresh players before declaring a winner.
- If players understand banking but only fight, test a change to the first sight of loot. If they cannot find home, fix the route cue. If the basic loop works, compare the BROKE and HUSTLE starting kits as a separate test.

## E2 · Does a friend change the decision?

**Status** · Requires a shared room. Current query links cannot run this test.

Start six existing pairs of friends. Alternate order between opposed 1v1 and two friends together against two regular bots. Set one kit, map and initial stock for the comparison. Use the same private link and observe the first match before offering the paired comparison. Keep a native, optional rematch action. Do not ask for a rematch or promise a reward. Compare the first condition across pairs separately from the second, which benefits from learning.

| Measure | Advance signal | What failure means |
| --- | --- | --- |
| One guest actually joins | 5/6 control a player within 30 seconds of opening the link | Separate load, connection, seat, controller and buy delays. |
| The loss has an answer | 4/6 pairs can independently name a different route, timing or team action | Watch their point of view. Was the carrier, transfer or score invisible? |
| Another match | 4/6 pairs voluntarily start the same map within 60 seconds of results | Also record completers / all starters. If people leave between rounds, test first to two separately. |
| Four real seats | Separately seed six hosts in existing groups of four. At least three hosts voluntarily bring the other three into one completed game within seven days. | Count invitations opened, seats occupied, completion and return separately. Never infer group demand from “would invite.” |
| Meaningful return | Track how many original groups re-form without reminders on a later day and during days 7–14. Include non-returners. | Do not extrapolate 100 matches from launch-night enthusiasm. Follow groups to matches 5, 10, 25 and 100. |

Track who is involved in saves, steals and banks. Count a save only with a real threat and a change in the outcome players can explain. Split results by player skill, device, map, voice availability and bot seats. In a later four-human session, test a voluntary partner swap against staying with the same team. Preserve the lobby either way.

For network trust, run two clean browser profiles, then four. Include 50/100 ms round trips and a relay path. Force one disconnect during a throw and a reconnect at the bank. Test a guest pausing, simultaneously grabbing and pressing rematch. Require zero duplicate items, divergent settled scores or extra awards. Review disputed hits side by side. Verify physical integrated graphics at 480 lines and the [performance budget](../PERF_BUDGET.md).

## E3 · Can a stranger read the clip?

Cut two 12–15 second vertical clips from real play with permission. Show A, a stolen bag that changes the lead, or B, a threatened teammate relay, to separate sets of five fresh viewers. Match the score deficit, duration, first frame clarity and finish as closely as possible. Use the same HUD and no voice or explanation. Start before the loss and leave the final total on screen.

Ask “What happened, who got the money, and who won?” Require at least four of five in each arm to get all three. Observe voluntary sharing separately. Repeat with a larger audience before choosing a campaign. If people miss the theft, repair the carrier and pickup cues. If they miss the result, hold the bank and totals longer. If the clip reads and nobody sends it, try a more personal rivalry before funding an exporter.

## E4 · Can you steal the last second?

Use a known House 1 safe and a mirrored fixture. Put the first crew seven seconds into an eight-second drill. Interrupt it. Show both crews a shared progress bar for the existing five-second grace. Limit simultaneous holds to one unit of progress per unit of time in both test arms. Vary only whether the rival inherits progress or starts from zero. Keep the initiating crew's grace, room, kit, health, remaining time, cash and spill identical. Swap initiators and approaches. Then run ordinary unforced rounds, including ones without safes.

Measure starts, interruptions, finishes, time spent covering, first and final bank shares of safe items, total round wins and whether each side can explain what happened. With six groups, keep testing the takeover if four groups understand the counter and start the drill willingly after losing one. Drop it if waiting reliably dominates, players avoid starting, or they believe they won the money on opening. Try clearer vulnerability and cover before any scoring bonus.

## E5 · A held exit

**Current run order** · Use the [portrait stair study at edc2f9d](https://github.com/masonbdaniels23-design/Licks/blob/edc2f9d7c057bfa3dad66577bb0dc8579674bd25/docs/forest-mansion/stair/README.md) and its rebuild commands first. Verify the new landing, both adjacent pickups and the defender's lines to each door with camera height relative to the new floor. Remeasure distances and identify valid stances before using the A/B protocol below. Replace the old 31.1 m mixed-line baseline with the reported 29.6 m after reproducing it. Treat any old grid coordinates as candidates until verified in this export. Run the separate Hall test only if the new export reproduces the earlier long opening shots.

**Motor / Fountain · Lounge safe J4**. The exact geometry screen is in [research](RESEARCH.md#the-mansion). A is the original. B adds only a door in the upper wall at zero-based column 8, row 10. Preserve both existing Bridge doors. Check the Bunks connection makes architectural sense. Show the map owner the doorway from both rooms before requesting a playable variant.

1. Use disposable imports with two cars, identical vehicle bodies, same camera, same actual loot manifest and the same single forced safe for the diagnostic. Check both adjacent pickup positions and the short route to Landing. Repair neither furniture nor lighting during this comparison.
2. Give a carrier $750 at the Lounge stand. Fix one defender near the bridge who can see both existing approach points. Repeat with a defender who can see all three. In 2v2 a receiver may wait near the return outside the van snap zone. Play 1v1 and 2v2, swap crews, alternate A/B order and measure both crouched and standing views.
3. Log first exposed sight, first sound, first damage, turn toward alternative, pass, actual recovery, bank or loss, time and the carrier's explanation. Test at least six fresh first approaches per variant before tuning familiarity.
4. Advance only if at least four of six B carriers find the alternative unaided and more escape the held exit than in A. Reject any blocked pickup, worse longest line, J4 gap of 10% or more for this pair, or no distinct choice. Discard the temporary opening on failure. Restore all four safes and validate all three pairs before any promotion.

**Separate Hall test on the earlier blockout** · [New entrance evidence](https://github.com/masonbdaniels23-design/Licks/blob/922e5487ec52bbbb4c0a5c66b4bed3bbd47a9b33/docs/forest-mansion/audit/ENTRANCE.md) supersedes the proposed vestibule pier. For Orchard / Gatehouse keep the doorway clear. In a disposable copy of the screen variant, compare the existing 2.65 m span with 1.90 m. Change only the south end from z=32.65 to 31.90 m, leave the north edge at 30 m, and keep height, depth, solid material, camera and all other geometry fixed. Include the original for context. Use the new stock replay, then repeat with natural stock. Check guns, sides, the first stair glimpse, the view back and the landing turn. Against the baseline 13/20 2v2 rounds with damage before the first grab, aim for at most 6/20 and a solo median first hit below 30 s. Report missing hits separately. Reject an obstructed return, lost blue window or a longer mixed line. The 31.1 m baseline already needs review.

## Minimum record

Use anonymous room, match, round, crew, player and item IDs. Keep revision, map, pair, spawn, input, kit, actual stock positions and values, safe room or none, remaining clock, bot count and order. Store first events and absent events separately. Record release, landing, positive pickup, drop, partial spill, depositor, score before and after, room exit and rematch. Preserve original item IDs through splits and pass chains. Never attribute a whole mixed bag to a stolen item. Count intentional invitations, accepted joins and separate-day returns independently.

A new rematch starts a fresh record with a parent match ID. Report by group as well as player. Treat two swapped rounds from the same seed as related. A seed alone cannot lock subsequent stock or the safe location because earlier drops consume random draws.

## Replay the passing comparison

This is a disposable Node diagnostic for main `a683e42`. Run from the game root. Repeat with `MAP=forest-mansion` for 02.2. The safe is turned off in memory for these fresh first rounds. Each group of four shares a seed and initial stock. The script checks loadouts and records whether any teammate recovery is followed by a bank before a loss or rethrow. It does not alter the game on disk.

<details>
<summary>Paired bot diagnostic</summary>

```sh
MAP=house1 node --input-type=module <<'JS'
import {lickGame, DT} from './test/sim/lickKit.js'
import {createBot, createBotRunner} from './src/bots/bot.js'
import {BOT, lickBrain} from './src/lick/bots.js'
import assert from 'node:assert/strict'
const crews = [['me','mate'],['bot1','bot2']]
const results = []
for (let k=0; k<10; k++) {
  const seed = 116037 + k*19021
  let fixture
  for (const flip of [false,true]) for (const gain of [8,5]) {
    BOT.passGain = gain
    const {L,sim,K} = lickGame(crews,seed,{},'heist')
    if (flip) for (const c of L.crews) c.van = 1-c.van
    const bots = crews.flat().map((id,i)=>{
      const b = createBot({id,level:'regular',seed:31*seed+i,
        nav:K.nav,posts:K.posts,graph:K.graph})
      lickBrain(b,L,K.nav,{strategy:'mixed',world:sim.world})
      return b
    })
    const runner = createBotRunner(sim,bots)
    L.start()
    L.safe = null
    L.safeRounds[0] = false
    const stock = JSON.stringify(L.loot)
    fixture ??= stock
    assert.equal(stock,fixture)
    const pending = new Map(), received = new Set(), scores = [0,0]
    let leader = null, changed = false, relay = false, throws = 0
    while (!L.rounds.length && sim.time<220) {
      runner.step(DT)
      for (const e of sim.events) {
        if (e.type==='lick-live') for (const p of sim.players)
          assert.equal(p.loadout.join('+'),'revolver+draco')
        if (e.type==='lick-throw') {
          throws++
          const bag = L.bags.find(b=>b.id===e.bagId)
          const pass = {sender:e.id, taken:false}
          for (const it of bag.items) pending.set(it,pass)
        }
        if (e.type==='lick-grab' && e.bag && e.value>0) {
          for (const it of L.bagOf(e.id).items) {
            const pass = pending.get(it)
            if (pass && !pass.taken) {
              pass.taken = true
              if (pass.sender!==e.id && L.crewOf(pass.sender)===L.crewOf(e.id))
                received.add(e.id)
            }
            pending.delete(it)
          }
        }
        if (e.type==='lick-bank') {
          relay ||= received.has(e.id)
          const c = e.crew
          if (scores[c]<=scores[1-c] && e.total>scores[1-c]) {
            changed ||= leader!==null && c!==leader
            leader = c
          }
          scores[c] = e.total
        }
        if (['lick-drop','lick-throw','lick-bank'].includes(e.type)) received.delete(e.id)
      }
      sim.events.length = 0
    }
    assert.equal(L.rounds.length,1)
    results.push({seed,flip,gain,throws,relay,changed})
  }
}
for (const gain of [8,5]) {
  const rows = results.filter(x=>x.gain===gain)
  console.log({gain, rounds:rows.length, throws:rows.reduce((n,x)=>n+x.throws,0),
    throwRounds:rows.filter(x=>x.throws).length, relayRounds:rows.filter(x=>x.relay).length,
    leadChanges:rows.filter(x=>x.changed).length})
}
JS
```

</details>
