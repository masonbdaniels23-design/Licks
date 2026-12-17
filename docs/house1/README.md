# House 1 in LICKS

The map: POLYGON Town's demo house `House_01` with its lot (x -15..15, z -40..0), composed in drill-city
(`claude/licks-direction`: `tools/licks/compose_house1.py`, `HOUSE1_LAYOUT.md`, `HANDOFF.md` here). LICKS takes the composer's
output only: `tools/house1/source/layout.json` (every piece and its matrix), `markers.json` (entrances, starts, bag spots, stairs),
`rooms.json`.

## The export (`npm run export:house1 [drill-city checkout]`)
`tools/house1/export.mjs` loads each FBX in headless Chromium (`export-page.js`, the same loading as drill-city's
`tools/unity/preview-page.js`) and writes `assets/house1/`:
- `house1.bin` + `house1.json`: the static house merged per material in 8 m chunks, indexed, with a fixed flat shade per face in the
  vertex colours (no lights at runtime); the four outside door leaves as pieces of their own; the colliders.
- `textures/`: the palette textures those materials use (drawn nearest-filtered).

## Colliders
Boxes turned about the vertical, fitted per piece in its own heading (`tools/house1/decompose.js`), each tagged with a cover
material from `docs/LICKS_COVER.md` by the piece's name (`tools/house1/classify.js`):
- walls, frames, fences and rails: rastered in their own plane, so doorways and windows stay open (inside frames are empty);
- everything else: columns over a grid, each cell keeping its separate height spans (stairs become steps, a table its top and
  legs, a doorway's sill and header stay apart);
- trees: a post at the trunk; clutter, foliage, roofs and things on walls: none.
One set serves walking now and bullets later (`src/world/colliders.js` has the ray test). Walking steps up 0.3 m (stairs yes,
a sofa no). The lot's edge is four solid walls (`src/world/house1Data.js`).

## Doors (`src/world/doors.js`)
Front, back (off the deck), garage side, roll-up; all shut at a round's start (`sim.resetRound()`). Hold use 0.5 s: a swing door
opens slowly (1.6 s) with a creak heard within 5 m; a kick (F; provisional, `src/core/keys.js`) opens it in 0.12 s with a bang heard 40 m away. Nobody
closes them. The roll-up rises over 4 s (heard 30 m) and can't be kicked (a thud). Sounds are synthesised placeholders.
