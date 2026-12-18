# Round 3 for ChatGPT on Fountain Court 02.1 (paste as is)

Great work on 02.1. The grids, plan.json and the checks are exactly what we needed, and Ledger's three ways in, the matched
walks and the landscaping are right. We're importing it as a playable graybox now. A few changes, some from new game rules
decided since our last message:

1. **Four safe spots, not one.** New rule: the safe doesn't come every round (about 1 round in 2). When it does, ONE of four
   possible spots lights up and is announced. Cracking it is an 8 s hold that pauses if you move, shoot or are hit, and it's loud,
   so a crewmate has to cover you. It spills about $1,500, more than one bag holds. Please give **four safe spots**:
   - Keep Ledger (12,10) as one.
   - Add three more in different zones: one upstairs, one on each side of the house, for example a study, the master suite and the
     garage or wine area.
   - Each must be equally fair to Garden and Fountain by walk, to within about 10%.
   - Each needs 2 or more ways in, and a spot beside it where a teammate can cover the cracker.
   - Mark them `J1` to `J4` in plan.json, with walks from each van.
2. **Less loot, on furniture.** New rule: much less loot (about 2.5 bags' worth in 1v1, 3.5 in 2v2), mostly cash stacks and
   jewelry plus laptops, placed ON furniture (tables, counters, dressers, desks, nightstands, shelves, beds), not on the floor.
   Please:
   - Give **36-48 loot spots** (not 60), each tied to a piece of furniture: add a `surface` field naming the piece (for example
     "kitchen island", "study desk", "master dresser") and its height (counter 0.9 m, table 0.75 m, nightstand 0.6 m, shelf 1.2 m).
   - Every `L` should sit next to a `C` or `H` piece of furniture.
   - Weight them toward the centre of the house so the loot is contested, still fair between Garden and Fountain.
3. **Sightlines:** your three longest lines (32-33 m) run through open doors. Outside doors start shut in our game, but once
   opened they stay open. Add one piece of landscaping or furniture to break each below about 25 m. Show it in the grid.
4. **Wall thickness:** your walls take whole 2.5 m cells, so walls read as 2.5 m thick and rooms get small. Don't change the grid
   format, but tell us which `#` cells are real thick walls (a chimney or a structural core) and which are only there to separate
   two rooms. We may draw the separating ones as thin walls on the cell's edge.
5. **The Service van (west)** is for a third team later. Keep it. Confirm its walks to the four safes and the loot too.
6. Re-run measure.py and update the README's tables.

Push to the same branch (`astra/forest-mansion-02-1`) or a new `astra/forest-mansion-02-2`. Leave main untouched.
