# THE VAN BUY (step 8)

Built 12-18. The budget tiers' buy between THE LICK's rounds, and the three guns and the vest it sells.

## The rules
- **15 s in the van before every round** (round 1 too) when the match has a tier (`createLick(..., { tier })`; the page passes the
  front end's pick, `?tier=broke|hustle|heist` on a direct link). Everyone stands frozen at their van: they look round, nothing
  else (`command()` zeroes the rest); the round clock waits.
- **The tier sets everyone's money each round**: BROKE $500, HUSTLE $1,000, HEIST $1,500 (`src/front/tiers.js`). Nothing carries
  over; banked cash only scores.
- **One pistol, one primary, the vest.** The C9 is free and always yours. Buying a pistol replaces the pistol; buying the primary
  you have, or the vest you wear, sells it back.
- **Untouched, you get a sensible buy:** last round's, if it still fits, else the tier's suggestion (`SUGGEST`).
- **Ready:** when everyone is ready, the doors close early; bots are ready once they've bought.
- At the doors: each player's buy becomes their loadout (`p.loadout`: the guns, the primary in hand; `p.armour`), for the round and its
  respawns, then `sim.resetRound()`.

## The shelf (PROPOSED)
| Item | Slot | Price | From | Note |
|---|---|---|---|---|
| HI-POINT C9 | pistol | free | BROKE | |
| .357 REVOLVER | pistol | $250 | BROKE | 6 shots, 52 / 98, slow |
| GLOCK + SWITCH | pistol | $450 | BROKE | full auto 1,100 rpm, 17 rounds, 27 / 54 |
| 870 PUMP | primary | $950 | HUSTLE | 8 pellets of 15 / 22, full to 4 m, 0.75 s a pump, shells one at a time |
| DRACO | primary | $1,200 | HEIST | |
| VEST | armour | $350 | HEIST | soaks half of each non-head hit until it has taken 100 |

The Draco and the vest don't fit together ($1,550): at $300 that buy won 63% of stand-offs against the next best.

## Bots
`botBuy(tier, strategy, rnd)` (`src/lick/buy.js`), seeded by the round and the bot's id:
- BROKE: the Glock (60%) or the .357.
- HUSTLE: campers the 870 with the C9; the mixed the same 60% of the time, else the Glock; looters the Glock (a hand on the bag).
- HEIST: campers the 870, the C9 and the vest; looters the Draco and the .357; the mixed half the Draco and the .357, a quarter the
  870 with the vest, a quarter the 870 with the Glock.

A bot's fight code (`src/bots/bot.js`) knows the 870: it fires once the man is inside the pellets' cone (not only on its exact
point), and doesn't look for a reload window the 870 hasn't got.

## Measured
- `test/sim/gunDuels.test.js`: regular bots holding still in House 1's hallway, each gun on each side. The 870 against the Draco:
  about 70% at 3 m, about 6% at 8 m. With `BOTS_LONG=1`, each tier's buys stood off at 2-12 m:
  BROKE: the .357 51%, the Glock 50%, the C9 49%; HUSTLE: the C9 and the 870 57%, the Glock 54%, the .357 39%; HEIST: the Draco and
  the .357 60%, the 870 with the vest 60%, the 870 with the Glock 29%. The best against the next best: 52%, 54%, 54% (the bar: 60%).
- `test/sim/buy.test.js`: the shelf, a buy's toggles, the frozen 15 s, the loadouts, ready, bots buying at every tier.
- The browser check: the round opens in the van, 2 buys the .357, E is ready, and the doors close.

## The panel
`src/ui/buyPanel.js`: the shelf (locked rows show their tier, rows you can't afford dim), money left, the clock, READY. It
takes no clicks (the pointer stays locked: the mouse looks).

## Open
- Prices and the vest's 100 are PROPOSED; tune by playing.
- A stand-off is two bots holding still: a moving fight, cover and the bag change it. `node tools/lick/balance.mjs` with a tier
  is the next measure.
