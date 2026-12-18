# LICKS: colliders and cover materials (PROPOSED, 2026-12-17; inside walls SOLID, the owner 12-18)

The owner's next step: colliders on House 1 and one rule for which cover bullets pass and how much damage gets through.
**No destruction** (decided): nothing breaks apart. Every number below is a starting point for the fun test.

## The rule: every collider has one material

Each collider in the house carries a material tag. The material alone decides what a round does; no per-object exceptions.
Built on SLIDE CITY '04's penetration (`TUNING.penetration`: a round passes up to `maxLayers` thin layers, keeping a share each).

| Material | What it is in House 1 | Rounds | Kept per layer (pistols / revolver / Draco) | Counts as a layer |
| --- | --- | --- | --- | --- |
| **SOLID** | Outside walls, inside walls (WALL, below), floors and ceilings, the fireplace, appliances (fridge, oven, washer, dryer), the bathtub, the safe, the workbench, cars | Stop | 0 / 0 / 0 | - |
| **WALL** | Inside walls and partitions (drywall) | **Stop, as SOLID** (the owner, 12-18; was pass at 0.4 / 0.5 / 0.7, a layer). Plaster puffs and holes still mark them | 0 / 0 / 0 | - |
| **WOOD** | Tables, desks, dressers, bookcases, cabinets, the bunk, the arcade cabinet, the outside doors, fences, the TV console | Pass at a cost | 0.5 / 0.6 / 0.8 | Yes |
| **SOFT** | Sofas, armchairs, beds and mattresses, cushions, cardboard, the laundry pile, curtains | Pass, small cost | 0.8 / 0.85 / 0.9 | Yes |
| **SEE-THROUGH** | Plants, lampshades, glass already broken | Pass whole | 1 / 1 / 1 | No |
| **HEDGE** | Hedges and planters (THE FOREST MANSION's grounds; a plan's `h` and `p`, docs/LICKS_MAPS.md). PROPOSED 12-18 | Pass at a cost; blocks sight | 0.6 / 0.6 / 0.6 | Yes |
| **GLASS** | Window panes | Pass whole; the pane breaks (the one break allowed) | 1 / 1 / 1 | No |
| **BODY** | A player | Passes on 0.8, as the old game | 0.8 | No |

- **At most two layers;** a third stops the round. Damage left under 10 stops it too.
- **A round through cover loses its head bonus** (a headshot through a door or a table is a body hit). Shooting through cover
  is for finishing and pressuring, never a lucky kill. **No wallbangs through walls** (12-18): every wall stops a round; doors,
  furniture, glass and thin clutter keep their classes.
- **The hitmarker says so:** a hit through cover shows a dimmer marker and a muffled hit sound, so you know you went through.

## Cover vs protection
- **Hides you** (bots and players can't see you): everything that blocks sight, SOFT and WOOD included.
- **Protects you:** only what cuts damage enough. Behind the sofa you're hidden but not safe from the Draco. That's the lesson
  that makes cover a choice: hide behind the couch, survive behind the fridge.

## Readable at a glance
A player must tell a material by looking at it and by what a shot into it does:
- impacts by material: plaster puffs and a hole (WALL), wood chips (WOOD), fluff (SOFT), sparks and a clang (SOLID);
- bullet holes that stay (decals, not destruction), so a wallbanged wall shows the line of fire for the round;
- consistent tagging: anything that looks soft or wooden is.

## Colliders
> **As built (12-17):** rounds are traced against the drawn triangles, each tagged with its piece's material; boxes are for walking only (`docs/house1/README.md`).

- Boxes, not meshes: each piece's collider from its measured box (the old game's `rayColliders.js` and the House 1 session's
  prefab boxes), a tipped table or a sofa as one to three boxes, the walls as thin slabs with the empty frames cut out.
- Two jobs from one collider set: **bullets** (with the material) and **movement** (walking, the bots' walk grid). Low pieces
  under 0.35 m are walk-only.
- Checked against what is drawn (the old game's collider audit: no invisible walls, no gaps you can see through but not
  shoot through).

## Open
- ~~Whether inside walls pass at all~~ Decided (the owner, 12-18): they don't. WALL stops rounds like SOLID (`src/world/cover.js`,
  one line); a bot behind a wall is safe, and what you see through is what you can shoot through.
- Whether window glass is a pane that breaks or an open frame.
