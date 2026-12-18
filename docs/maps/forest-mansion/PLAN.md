# THE FOREST MANSION: the execution plan

Version 1, 2026-12-18, written by the mansion session (`session_015EwkKLVpot6THoGUrLbRRb`), which owns the map. This file
assigns the work. `HANDOFF.md` (beside it) has the history and the research. When this file and an older doc disagree, this file
wins. Change it by commit, with a line in section 13.

---

## 1. The goal

A **mansion that reads as a real house** at first glance:
- every room copies a named real or game room whose image someone opened;
- the rooms are strung together the way real architects plan a house (section 4), from one real mansion floor plan;
- it is built and dressed only from the Synty pieces we own;
- it plays as a fair, learnable THE LICK map for 1v1 and 2v2;
- it is laid out from day one for a **surreal, cool, moonlit night**: moonlight floods the big windows on the east side, and warm
  light sits in a few chosen places. The lighting itself is built last (section 5).

**Done means:** the owner has passed all six gates (section 8). The bots split the rounds about evenly (the largest edge for
either crew under 55% over 200 rounds, 1v1 and 2v2). `npm run checks` passes, the perf budget included. Every room has a
screenshot beside its reference in `docs/maps/forest-mansion/reviews/`.

---

## 2. Locked decisions

From the owner, in order. Anything here changes only by the owner.

| # | Decision | Since |
|---|---|---|
| L1 | It must read as a real mansion, architecture first: stairways, corridors, ceiling heights, how rooms connect. | 12-18 |
| L2 | Best use of our Synty assets is the number one priority. Dress it the way Synty's own demos and store photos dress rooms. | 12-18 |
| L3 | No more packs. Use what we own (Town, Shops, Heist, City, Gang Warfare, Street Racer, Generic, Battle Royale, Construction, Shopping Plaza). For a gap, use the best stand-in or a simple low-poly model of our own on the same atlas. | 12-18 |
| L4 | **Every room needs a reference** whose image someone actually opened, then becomes the most Synty version of it. | 12-18 |
| L5 | **The rooms are strung together by real architectural principles** (section 4), so the whole reads as a real-world mansion, not a set of good rooms. | 12-18 (new) |
| L6 | **ChatGPT does the visual work:** references, the board, the parent plan, the drawn plan, and judging our screenshots. Claude sessions do the engineering. | 12-18 (new) |
| L7 | **03 is a re-plan from a real mansion floor plan**, not a tweak of 02.2. It keeps 02.2's game numbers (section 6), but rooms can move. | 12-18 (new) |
| L8 | The grand stair is **Synty's POLYGON Dark Fantasy Manor hall** (option C): a double-height hall, the stair rising along a wall to a gallery round the void, a chandelier in the void. Image: https://cdn.shopify.com/s/files/1/2231/6843/files/ImageSequence_007_0004.png | 12-18 |
| L9 | The stairs and the space round them matter most: the landing, the views from the bottom and the top, the wall and ceiling over the flight, the balusters. | 12-18 |
| L10 | Thin floors and ceilings must not read thin (done on main). Wall junctions look intentional: a return, a cap or a pilaster, never one thing passing through another. | 12-18 |
| L11 | Outside, landscaping blocks sight (hedges, trees, terraces), never stray walls. There are heights outside, dressed with Synty's landscape pieces. | 12-18 |
| L12 | Simple enough to learn in one match. A controller is first-class (Y interacts). | 12-18 |
| L13 | **The look: a surreal, cool, moonlit night, lit like an A24 film but cheap.** The moon floods the windows on **one** side; big windows sit there on purpose; warm light sits in a few chosen places for the cool/warm contrast. **Lighting is built last.** | 12-18 (new) |
| L14 | Work autonomously; ask the owner little; show screenshots beside their references; commit to main when checks pass; never force-push; no pull requests. | standing |
| L15 | **Warm light is mostly mansion-style accent lighting, designed into the interiors:** a lamp on a desk, under-cabinet glow in the kitchen, a picture light over each painting, sconces in pairs, lit display cases. The signature: **long hallways lined with art on one wall, picture lights above it, and moonlight coming in through windows on the other side.** | 12-18 (new) |

---

## 3. Roles

### 3.1 Who does what

| Role | Who | Owns | Does not do |
|---|---|---|---|
| **Owner** | the owner | the six gates; swaps rooms on the board; pings ChatGPT and the lead when a round is up (one line each way: both read the repos) | detail work |
| **Architect and art director** | **ChatGPT** (it pushes to `astra/...` branches) | the parent floor plan; a reference per room; the reference board; plan 03 in our format; the moonlight plan (which windows, which warm pools); visual critique of every screenshot round | code; measuring walks; final say on fairness numbers |
| **Mansion lead** (integrator) | **mansion session** (`session_015EwkKLVpot6THoGUrLbRRb`, this one) | this plan; ChatGPT's briefs; importing; the architecture checker; reports; the review loop; the room order; commits to main; telling the planning session about decisions | picking references by eye (L6) |
| **Map pipeline** | **map session** (`session_015EwkKLvaqnXZpkLYXyEwCK`) | the importer (`src/maps/plan.js`) and its new features (W3); the shell (storeys, slabs, wall junctions, doors and windows by rank, stairs); the dresser that turns modules into Synty pieces (W7); elevation and landscape pieces; the reference wing (hall and grand stair only) | room dressing choices |
| **Bots** | **bot session** (`session_015EwkKGg6qhwqTSjA5yHWKr`) | the walk map on 03; balance runs; bot bugs (the camper's exit-scan spike, the wall-top walk spots); safe and loot tactics on the new layout | map layout |
| **Graphics** | **graphics direction session** (`session_015EwkKLkz8FPxgj9tKajX49`) | the moonlight and window spec now (W4); the mansion's bake and post presets, and every lighting effect, **last** (phase 7) | layout |
| **Kit sheet** | **new session K** (proposed), or the mansion lead if none is started | pictures of every owned Synty piece we might use, with sizes and names (W2); the custom low-poly pieces (W16) | |
| **Dressers** | **new sessions D1-D4** (proposed, from phase 5) | one zone each (section 7, W14-W15): place the pieces, fit the loot hosts, shoot beside the references | architecture changes (they ask the lead) |
| **Planning** | **planning session** (`session_015EwkKLzJ5gggJ7YQos5VsN`) | records the decisions in the overall brief (drill-city `claude/licks-planning`, `docs/licks/LICKS_BRIEF.md`) | |

### 3.2 How the work flows: through the repos

ChatGPT reads and pushes to both repos, licks and drill-city (the owner, 12-18). So everything passes through commits, and the
owner's relay is a one-line ping.

```
mansion lead ──commits the brief, or a review round──▶ licks main
owner ──one line: "round N is up, read <file>"──▶ ChatGPT
ChatGPT ──reads licks (this plan, the brief, reports, screenshots) and drill-city (the packs)──▶ designs or critiques
ChatGPT ──pushes astra/forest-mansion-03 (the plan, the board, images, notes)──▶ owner pings the lead ──▶ import, measure, report
owner ──the six checkpoints (section 8)
mansion lead ──send_message──▶ map / bots / graphics / K / D1-D4 sessions;  ──one or two lines per decision──▶ planning session
```

- **What ChatGPT reads:** this plan; the brief (`brief/CHATGPT_03.md`); the research (`docs/maps/MANSION_INTERIOR_GUIDE.md`,
  `docs/maps/research/`); the kit sheets and `kit.json`; the reports and plan images; each review round's side-by-side sheets in
  `reviews/`. In drill-city, the packs themselves (`assets/incoming`): about 7,500 Synty FBX by name, but **no pictures of
  them** (the packs ship none). That's why the kit sheet (W2) exists.
- **What ChatGPT pushes,** all to `astra/forest-mansion-03` in licks, never to main: the plan, the board's images (committed, not
  linked: this container can't reach Wikimedia, whose robot policy refuses our requests), and its critiques as
  `reviews/<room>/notes.md`.
- **Piece names:** ChatGPT checks every piece it names against `kit.json`, or the packs' file names in drill-city.
- The lead brings ChatGPT's files into main after the checks pass.
- One round per ping. At most three rounds per phase before the owner is asked.

---

## 4. The architecture: how the rooms are strung together

These rules are what makes it read as a real mansion and not a set of good rooms. ChatGPT designs to them and writes a
self-check table for them in its README. The mansion lead checks the measurable ones with a tool (W6:
`tools/maps/arch.mjs`). Where a rule and the game disagree, section 6.2 settles it.

| # | Rule | What it means in our grid | Checked by |
|---|---|---|---|
| A1 | **One parent plan.** | Pick one real mansion floor plan, named, with its plan image opened and committed. Copy its skeleton: where the entrance, the stair hall, the reception rooms, the service wing and the bedrooms sit, and how they connect. List every departure from it, with the reason. | ChatGPT; the owner at gate 1 |
| A2 | **Three zones that don't mix.** | **Reception** (hall, salon, dining, library, study, sunroom, gallery); **private** (bedrooms, dressing, baths: upstairs); **service** (kitchen, pantry, wine, garages, the back stair). Each zone is one connected group of rooms. Service has its own outside door and its own stair. Guests never cross service to reach reception, and service reaches the bedrooms only by the back stair. | arch.mjs (zones contiguous, the service door, the back stair's ends) |
| A3 | **An arrival sequence.** | Drive and forecourt, then porch or portico, then a vestibule (low, 2.7-3 m), then the stair hall (double height), then the gallery, then the private rooms. Low, then high: compression, then release. | ChatGPT; arch.mjs (the vestibule exists and sits between the front door and the hall) |
| A4 | **Axes.** | The front door, the hall's centre and the garden door (or the stair's landing window) sit on one straight line. The reception rooms sit in a row along the garden front with their doors aligned (an enfilade), within half a cell of one line. | arch.mjs (door alignment) |
| A5 | **Rank shows.** | Size, height, doors and windows by rank. Reception rooms 30-60 m², bedrooms 20-30, baths 6-12, closets 4-8. Ground storey 3.5 m, upper 3.25 m, hall double height, service plain. Double doors off the hall, single 0.9 m doors in service. Tall windows on reception rooms, small ones in service. | arch.mjs (areas against the ranges; door kinds) |
| A6 | **Real neighbours.** | Kitchen, then a servery (pantry or wine), then dining. Kitchen near the service door and the garages. Study beside the library. Sunroom off the library or salon, on the garden side. Primary bedroom, then dressing, then bath, in a quiet corner. Guest rooms and the family bath off a corridor. The back stair rises near the kitchen and lands near the bunks and guest rooms. | arch.mjs (an adjacency matrix against Appendix B) |
| A7 | **Windows where people live.** | Every habitable room has an outside wall with a window. Only baths, closets, pantries, the wine room, corridors and stairs may be interior. The stair hall gets a great window or a lantern. | arch.mjs (each room's outside wall and window count) |
| A8 | **The structure stacks.** | Upper walls stand over lower walls (or over a beam the shell draws). The stairs land in the same place on both floors. Wet rooms stack or sit over service. Chimneys stack, with fireplaces back to back. Every slab edge at a void gets a beam (the thick-floor rule, done). | arch.mjs (the share of upper wall length over a lower wall; aim for 85% or more) |
| A9 | **Circulation.** | Corridors 1 cell (2.3 m clear in `lines`), the bridge or gallery up to 2. Bedrooms open off a corridor or the gallery, never through each other (the primary suite's own sequence excepted). Reception rooms may open through each other (the enfilade). Dead ends only in the private suite. | arch.mjs (through-room counts) |
| A10 | **Massing and facades.** | The plan makes a believable outside: a main block and wings, a symmetric entrance front, roofs over sensible spans, the service wing lower or set back, windows in regular bays that line up between floors. | ChatGPT draws an elevation of each front; the owner at gate 1 |
| A11 | **The moon front.** | The **east** front (section 5) carries the reception enfilade's big windows, the stair hall's two-storey window and the primary bedroom. Its windows are the biggest in the house, but only about half its rooms are windowed: contrast beats coverage. | ChatGPT; arch.mjs (glazing share per front) |
| A12 | **The grounds are architecture too.** | A forecourt at the entrance, a terrace on the garden front, a service court by the garages. Hedges and terraces block sight. Nothing taller than a sill (0.5-0.7 m) stands within about 10 m of the moon front, unless dappled tree light is wanted there on purpose. | report.mjs (sightlines); arch.mjs (the clear zone) |
| A13 | **The moon gallery.** | At least one long, single-loaded gallery runs along the east front, best upstairs: tall windows on its east side, an art wall on the other with a picture light over every painting, the rooms opening off the art side. Real long galleries are built exactly this way (references to weigh: Hardwick Hall's and Montacute House's long galleries, Biltmore's Tapestry Gallery). On the ground floor, a second one only where it doesn't take a reception room's east windows (A11). Its length is broken for the game (G8) by busts on plinths, benches, a bay or a column screen, never by a wall. | ChatGPT; arch.mjs (a corridor on the east front, its length, its breaks) |

**Reading the rules against 02.2** (for the brief, not a verdict: the lead runs arch.mjs on 02.2 first, W6): 02.2's
Ledger study and Lounge sit in the middle of the plan, and the Wine pantry and Oak alcove are passages. Under A7 the study
and the lounge need outside walls in 03, or a reason.

---

## 5. The moonlit night: what the architecture must do now

### 5.1 The look (from the graphics direction, `docs/LICKS_GRAPHICS.md` on `claude/graphics-direction`)
- A **low, strong, blue moon raking through the windows**, the way golden-hour sun does, with crisp moon shadows, a dark blue
  sky and wet ground outside.
- **Inside about as bright as golden hour,** colours readable, not pitch black (an indoor fill).
- **A few warm lamps on inside, their light shining out** of the windows as rays.
- Built as a **bake** (lightmaps), per map, with its own preset. Per-frame cost is small: **light shafts** (moonlight in through
  every pane the moon reaches, warm light out of every pane a lamp reaches) are one draw call for all of them; glows and dust are
  one more each.
- Lighting is **last** (L13; CLAUDE.md principle 5). The architecture is not: windows can't be added once rooms are dressed.

### 5.2 The numbers (the graphics session's answers, 12-18; also in `docs/LICKS_GRAPHICS.md`, "Designing a map for the light", on `claude/graphics-direction`)

**The moon.** Due **east**, so the north and south crews get the same light. Elevation **20-25 deg** (House 1's night is 23.5
deg, colour (0.42, 0.62, 1.15), a low dark-blue sky). The moonlit patch on the floor starts about sill / tan(e) from the wall and
reaches head / tan(e). At 24 deg:

| Window | Patch starts | Patch reaches |
|---|---|---|
| sill 0.6 m, head 2.8 m (a tall ground-floor window) | 1.3 m | 6.3 m |
| the stair hall's two-storey window, head 6.5 m | | 14.6 m |
| at 18 deg instead | 1.4x deeper | |

**The moon front's windows:**
- Tall windows: sill 0.5-0.7 m, head 2.8-3.0 m on the ground floor (2.6-2.8 m upstairs).
- Floor-length French doors on one or two rooms.
- **One two-storey window in the stair hall:** the hero shaft, across the void.
- **Glazing bars, 5-8 cm.** The shafts are built per pane and the light per texel, so bars split the shafts into slats and print
  the window's cross on the floor. Glass stays its own material, named as glass: the bake finds panes by material name.
- Two or three big windows per moon room, in only **about half** the moon-front rooms.
- **Room depth 5-7.5 m (2-3 cells)**, so the patch crosses the floor and climbs the back wall.
- **Avoid:** reveals deeper than about 0.3 m; porches, loggias, balconies or deep eaves over moon windows; trees or hedges over
  sill height within about 10 m of that front (unless dappled light is the point); curtains or blinds drawn on those panes.

**Warm light: mostly accents (the owner, 12-18, L15).** Small, deliberate, mansion-style lights, each one a fixture you can see:
- a lamp on a desk (the green banker's lamp), a table lamp on a console or nightstand;
- under-cabinet glow in the kitchen, lit shelves in a bookcase or a china cabinet, lit display cases;
- **a picture light over each painting** on an art wall, washing down the frame;
- sconces in pairs beside a mirror, a fireplace or a door; the fire itself; candles on the dining table.

Accents sit **in the moon rooms too**: warm accents against the cool moon is the look. What moon rooms don't get is a room-filling
light (a ceiling light or chandelier on). **The signature space is the moon gallery (A13):** art down one wall under its picture
lights, moonlight through the windows on the other.

**Room-sized warm pools** (the graphics session's rule of thumb, kept for the few big lights): **one or two a floor**, on the
**non-moon (west) half** or at chokepoints and corridors. A pool is about 5-6 m across: a standing lamp about 5 m, a ceiling
light about 6 m, a table lamp about 4 m.
- **One hero warm room** whose lit window throws its light out (House 1 uses the bathroom).
- **From outside, each van's approach (north and south) sees one or two warm windows, matched between the two.** Lit panes throw
  warm out-shafts about 4 m.
- Rooms with no window and no lamp are lit by the indoor fill alone (about 0.08, neutral): a deliberately dark chokepoint.

**What it means for 03's plan** (one way to do it, for ChatGPT to weigh): the entrance front faces **west** (the Service van's
side, which becomes the forecourt). The main axis runs west to east through the vestibule, the stair hall and the garden door.
The **garden front faces east, into the moon**, with the reception enfilade and the stair hall's window on it. The north and south
fronts are the two crews' approaches, matched like mirror images. The service wing and the warm pools sit on the west half.

### 5.3 What the shell and the bake need (for W3, W12a and phase 7)
- **No light leaks:** both faces of every wall are closed geometry; slabs overlap into walls by a few centimetres; no
  single-sided planes where light could pass.
- **Lightmap budget:** about 10 cm texels inside, 5 cm on moon-room floors and walls, 30 cm outside. For a house 2-3x House 1's
  floor area, two to four 2,048 px atlases: 16-64 MB of GPU memory, **6-15 MB to download**. That is the main cost to load time:
  measure it against the 10 s budget.
- **Fairness:** both crews' main routes cross moonlight equally; no van entry or spawn faces straight into bright glass; the
  burglars take light probes from the bake plus a little rim, so never pure black; **neighbouring rooms within about 4:1 in
  brightness**, so a doorway never blinds you (auto-exposure eases over about 1 s, capped at night).
- The graphics session makes a mansion night preset and runs its look test as soon as 03 has geometry (the lead pings it).
- **Accent lights (the graphics session, 12-18):** no practical limit; 30-60 are fine. They are baked, so they cost nothing a
  frame beyond one draw call for all the bulb glows; bake time grows by minutes, not hours. Each type is its own entry in the
  map's light list:

  | Accent | Modelled as | Range |
  |---|---|---|
  | Picture light | a line light the width of its bar, 3-5 points, each with a downward lobe toward the wall (about cos⁴) | 1.2-1.5 m |
  | Under-cabinet strip | a line light along the cabinet, pointing straight down (about cos²) | 0.8-1 m |
  | Sconce | a point light with an up and a down lobe | |
  | Desk lamp | a point light with a shade-shaped down lobe | |
  | Candle | a small point light; any flicker on its glow only | 1-1.2 m |

  Every one also gets a small emissive bulb or strip mesh, so its source is visible and glows. Accents stay out of the
  wet-reflection list (outdoor lights only, at most 32).
- **In moon rooms the moon stays the key light:** accent ranges 1.5 m or less, each accent's peak at about half the moon patch's
  floor brightness or less. The paintings read as small warm islands down the dark wall of the moon gallery, opposite the blue
  patches. Each light type has its own gain in the map's preset, balanced in the look test.

---

## 6. The game: the numbers 03 must meet

### 6.1 Constraints (from 02.2, THE LICK and the build)

| # | Constraint | Value | Source |
|---|---|---|---|
| G1 | The plot | 24 x 24 cells of 2.5 m (60 x 60 m); two levels; the format in `docs/LICKS_MAPS.md` (ChatGPT's legend, `cells` walls or the native `lines`) | 02.2 |
| G2 | Storeys | Ground 3.5 m, upper 3.25 m, slabs 0.35 m (needs importer work, W3) | guide 0.12 |
| G3 | Stairs | Real proportions: rises of about 0.175 m, treads 0.26-0.28 m; a flight is whole cells. The grand stair as L8; the back stair enclosed and plain | guide 0.12 |
| G4 | Vans | Garden (north), Fountain (south), Service (west, a third crew later). Crews swap vans every round | 02.2; LICKS_LICK.md |
| G5 | Walks | Mean walk from each LICK van to the loot 25-35 m, the two within 10% of each other, ground and upper floors each within 15% | report.mjs |
| G6 | Safes | Four (`J1`-`J4`) in different zones (one upstairs, one on each side), each within 10% between the vans by walk, 2+ ways in, a cover spot for the teammate beside it | Round 3 |
| G7 | Loot | 36-48 spots, each on furniture, with `surface` and height (counter 0.9, table 0.75, nightstand 0.6, shelf 1.2), leaning to the middle of the house | Round 3 |
| G8 | Sightlines | Inside under about 25 m; inside to outside broken under about 30 m (glass counts as open); no line over 35 m anywhere a player stands | Round 3; research |
| G9 | Ways out | Every room 2+ ways out except the private suite's pocket and closets | report.mjs |
| G10 | Learnable | Each room has a callout name, its own floor material and one landmark you can name; the two stairs are unmistakable | L12; Synty rule 3.4 |
| G11 | Perf | Under 150 draw calls and 300k triangles in any view; loads in under 10 s | PERF_BUDGET.md |
| G12 | Balance | The bots' rounds: the largest edge for either crew under 55%, 1v1 and 2v2 (02.2: Fountain 55% and 59%) | balance.mjs |

### 6.2 When architecture and gameplay disagree
- The game wins, **but it must win in an architectural way:** a closed door, a hedge, a terrace step, a piece of furniture, a
  screen, a column. Never a wall that a real house wouldn't have.
- ChatGPT lists every such compromise in 03's README, with the rule it bends.
- If a fix would break the parent plan's skeleton (A1), the lead asks the owner.

---

## 7. The work, phase by phase

Status keys: **ready** (can start now), **blocked** (waits on another item), **later**.

### Phase 0: the plan (now)
| ID | Item | Owner | Output | Status |
|---|---|---|---|---|
| W0 | This plan | mansion lead | `PLAN.md` (this file) | done; gate 0 |

### Phase 1: everything ChatGPT needs (parallel)

**W1. The Synty photo pack** (mansion lead, ready)
- For each room type, the store photos that show how Synty dresses it (from `docs/maps/research/synty_demos.md` 4.1), fetched
  from cdn.shopify.com into `docs/maps/forest-mansion/brief/synty/`, one folder per room, at 1,000 px.
- Includes the owned packs' layout sheets (Town, Shops, Heist, Street Racer, Gang Warfare), which show our own pieces.
- Done when: every row of Appendix A has at least one Synty photo in the pack, and the lead has looked at each one.

**W2. The kit sheet** (session K, or the mansion lead; ready: drill-city is attached to the mansion session)
- Render every owned piece that could appear in a mansion (furniture, fixtures, lights, art, plants, rugs, the house kit's walls,
  doors, windows, stairs, rails, trims, columns, landscape pieces; **every light fixture** we own, since the accent lighting is
  dressed from them) from the packs in `masonbdaniels23-design/Drill-CIty`
  (`assets/incoming`), with the FBX readers our exporters already use (`tools/lick/props.mjs`, `tools/house1/`).
- One thumbnail per piece, a three-quarter view on a neutral grey, labelled with its name, pack and size in metres. Grouped by
  category into sheets of about 48: `docs/maps/forest-mansion/kit/sheet-<category>-<n>.png`.
- An index, `kit/kit.json`: name, pack, path, size, category, and a cover class guess (SOLID / WOOD / SOFT / SEE-THROUGH,
  `docs/LICKS_COVER.md`).
- Done when: ChatGPT can name any piece in its plan or critique, and the lead can check that it exists.

**W3. Importer readiness for 03** (map session; partly ready)
1. A storey per level (3.5 / 3.25), `PLAN.slab` 0.35, steps from the rise (guide 0.12, changes 1-2).
2. Window kinds: tall window, French door (sill at the floor), a two-storey window over a void, and small service windows.
   Each kind has its sill, head and width in the legend, glazing bars of 5-8 cm, reveals of 0.3 m or less, and its glass as a
   separate material named as glass (5.2). ChatGPT's legend grows by these characters; the lead agrees them
   with the map session before W5 goes out.
3. Door kinds by rank: double door, single door, service door, opening (cased, no leaf).
4. A stair width under one cell (`stairWidth`, the enclosed back stair) and stairs that turn at a landing (the grand stair).
5. The wall junctions (L10): returns, caps or pilasters where walls meet floor beams.
6. No light leaks (5.3): closed walls, slabs overlapping into walls by a few centimetres.
- Done when: `sample` and `chatgpt-format` show each new kind, and the checks pass.

**W4. The moonlight spec** (graphics session; **done 12-18**)
- Its answers are section 5.2-5.3. Next: a mansion night preset and a look test once 03 has geometry.

**W5. The brief for 03** (mansion lead; blocked on W1, W2, W4 and W3's legend)
- `docs/maps/forest-mansion/brief/CHATGPT_03.md`, committed to main; the owner's ping to ChatGPT names it. It holds:
  - the locked decisions (section 2), the architecture rules (section 4), the moonlight numbers (section 5.2) and the game numbers (section 6);
  - the room program (Appendix A) as a starting list: ChatGPT may rename, merge or add rooms (a vestibule, a powder room, a
    butler's pantry, a back corridor) where the parent plan needs them, but every room in 03 gets a board row;
  - the adjacency matrix (Appendix B);
  - the deliverables (W10) and how to deliver them (images committed, not linked);
  - the kit sheet's and the Synty photo pack's paths;
  - 02.2's report numbers and plan images, as the baseline to beat.

**W6. The architecture checker** (mansion lead, ready)
- `tools/maps/arch.mjs <map>`: the measurable rules of section 4 (A2, A3, A4, A5, A6, A7, A8, A9, A11, A12, A13), from the plan's rooms
  (`importPlan(...).data`) and their zone, rank and adjacency tags, written into `report.md` beside the walks.
- Run on 02.2 first, so the brief can quote where 02.2 falls short.
- A test in `test/sim/` on the `sample` map.

**W7. The dresser** (map session, later in phase 1, needed by phase 4)
- From `docs/LICKS_MAPS.md` "Dressing later": map each graybox module (wall, door, window, floor, stair, rail) to a Synty piece,
  placed on the 2.5 m lines; then a **prop placement file** per room (`assets/maps/forest-mansion/dress/<room>.json`: piece,
  position, turn, scale), exported through `tools/house1/export.mjs`'s path (merged per material, boxes fitted per piece) into
  the map's geometry.
- Loot spots re-found on the dressed furniture tops (`tools/maps/surfaces.mjs`), and the colliders audited
  (`npm run audit:colliders -- --map forest-mansion`).

**Reference wing (map session, ready, only the hall and grand stair)**
- `?map=ref-foyer`: the Dark Fantasy Manor hall at the proposed proportions, shot beside L8's image. It proves the storeys, the
  stair's geometry, the gallery's rail and the void's height before 03 is built.
- Nothing else in the wing is built until its board row exists.
- **Proportions only, no look work (the owner, 12-18: "are we not grey boxing it first?").** v2 (83d631a) is where it stops: it
  proved the storeys, the void, the gallery and the stair, and that the exporter takes any layout. Palette, art and dressing wait for
  phase 4, after the graybox passes gate 2. The look notes so far are in `reviews/hall/notes.md`.

### Phase 2: ChatGPT designs 03 (ChatGPT; blocked on W5)

**W10. Its deliverables**, on branch `astra/forest-mansion-03`, under `docs/forest-mansion/`:
1. **The parent plan:** two or three real mansion floor plans, opened, committed as images, with a paragraph each on why they
   fit 60 x 60 m and two crews. Then the pick, and the departures from it (A1).
2. **The reference board,** one image per room and per stair, in `refboard/`:
   - (a) the real or game room copied, (b) the Synty store photo whose dressing we copy, (c) the kit-sheet pieces that build it;
   - under them: 3-5 lines on what to copy (from what it saw), the pieces we own, what doesn't translate to our grid, and its
     light (moonlit or warm, and the lamp);
   - plus `board.png`, a contact sheet of every room, and `refboard/README.md` with the sources.
3. **Plan 03** in our format: `ground.txt`, `upper.txt`, `heights.txt` (outside), `plan.json` (rooms with zone, rank and
   adjacency tags; vans; `J1`-`J4`; loot with `surface` and height; window and door kinds; lamps), `measure.py`, and a README
   with:
   - the architecture self-check (A1-A13, one line each);
   - the moonlight plan (5.2): the moon front's rooms and windows (sizes, bars, room depths), the moon gallery (A13) with its art
     wall, the accent lights room by room, the one or two room-sized pools a floor, the hero warm room, and the one or two lit
     windows seen from each van, matched;
   - the game numbers (section 6) from `measure.py`;
   - the compromises (6.2).
4. **An elevation of each front and a plan drawing of each level,** as images: what the house looks like from the vans, and
   where the moon hits.
5. **Optional: a concept image** of the two or three hero views (the hall from the gallery, the moon front from the garden, the
   enfilade), in Synty's low-poly style, using only pieces on the kit sheet.

**Gate 1** (owner): the parent plan, the board and 03's drawings. The owner approves, or swaps rooms on the board.

### Phase 3: import, measure, balance (blocked on gate 1)

**W11. The loop** (mansion lead with the bot session; the map session for importer bugs)
1. Import 03 as `forest-mansion-03` (`tools/maps/from-package.mjs`); 02.2 stays playable as `forest-mansion` until 03 passes gate 2.
2. Run `report.mjs` (walks, sightlines, ways out), `arch.mjs` (section 4), `shots.mjs` (a view from every room).
3. The bot session runs `MAP=forest-mansion-03 node tools/lick/balance.mjs` (200 rounds, 1v1 and 2v2, three difficulties),
   checks the think time (the camper scan), and fixes walk-map bugs.
4. The lead commits the plan images, the failing rules and the numbers as `brief/ROUND_03.<n>.md`; the owner pings ChatGPT,
   which revises (03.1, 03.2) on its branch.
   Three rounds at most, then the owner is asked.
- Done when: G5-G12 pass, arch.mjs passes or each failure has a written reason, and the bots' edge is under 55%.

**Gate 2** (owner): plays the 03 graybox at real proportions, with the bots.

### Phase 4: the shell (blocked on gate 2 and W7)

The house without furniture: walls, floors, ceilings, trims, doors, windows, stairs and rails, in Synty pieces.

**W12a. The shell** (map session)
- Every module through the dresser (W7): the house kit's walls and windows by rank, skirting and crown on every wall
  (Shops `SM_Bld_Trim_*`), a wainscot band in reception rooms, door frames, the stairs (L8 for the grand stair, the back stair
  enclosed), balusters and rails, ceilings by rank (coffers or trays as low boxes where the board asks).
- The reference wing's hall and stair are folded in.

**W12b. Shots and critique** (mansion lead and ChatGPT)
- For every room, a camera set to match its reference's framing (`reviews/<room>/camera.json`), a screenshot of the shell, and a
  side-by-side sheet (reference | ours) in `reviews/<room>/shell.png`, with a tool to make them (`tools/maps/compare.mjs`).
- ChatGPT reads the sheets in `reviews/` and answers in `reviews/<room>/notes.md`, one batch a round; the map session fixes.

**Gate 3** (owner): the shell's hall, stair, gallery and one wing, beside their references.

### Phase 5: dressing, room by room (blocked on gate 3)

**W13. The order** (it follows how players see the house first):
1. The hall and the grand stair, the gallery (the house's face; the lead dresses these).
2. The reception rooms on the moon front (the enfilade).
3. The four safe rooms, whichever zone they're in.
4. The service wing: kitchen, pantry or wine, the back stair, the garages.
5. The private floor: bedrooms, dressing, baths, bunks.
6. Corridors, closets, the vestibule.

**W14. The dressing sessions** (proposed; each owns only its rooms' `dress/<room>.json` files, so nobody collides)
| Session | Zone | Rooms (02.2's names; 03's may change) |
|---|---|---|
| mansion lead | the hall, the stairs, the gallery | Hall, grand stair, Gallery, Landing, Bridge |
| D1 | reception | Ledger study, Keys salon, Library, Sunroom, Dining, Loggia, Oak alcove |
| D2 | service | Kitchen, Wine pantry, back stair, Motor garage, Showroom |
| D3 | private | Lounge, Suite, Primary bedroom, Dressing room, En suite, Bath, Guest room, Bunks |
| D4 | grounds (with the map session's landscape kit) | forecourt, terrace, service court, hedges, heights |

**W15. Each room, the same nine steps**
1. Read the room's board row.
2. Place the anchor, then the groups on rugs (Synty's rules, `docs/maps/research/synty_demos.md` section 3: one anchor, groups of
   3-6 on a rug, 0.8-1.5 props per m², two-band walls, art at 1.4-1.7 m, lights in pairs, clusters of 3-5 on every surface).
3. Make the plan's loot hosts real furniture at the plan's heights; re-find the loot spots (`surfaces.mjs`).
4. Check the cover classes against the plan's cover cells; keep the lanes (1.2-1.5 m) and the ways out.
5. Dress its accent lights as part of the interior design (L15): a picture light over each painting, the desk or table lamp,
   under-cabinet strips, sconce pairs, lit shelves and cases. Each is a named fixture in `dress/<room>.json`, marked on or off
   for the graphics pass with its type (5.3); on the moon front, place the art on the wall facing the windows.
6. Audit the colliders.
7. Shoot it from its reference camera; the sheet goes to `reviews/<room>/dressed.png`.
8. Perf: draw calls and triangles from that view, under the budget.
9. The sheet goes to ChatGPT in the zone's batch; fix what it says; the lead commits.

**W16. Custom pieces** (session K or the lead; L3)
- Simple low-poly models on the Synty atlas for what we lack, only where the board asks: turned balusters and a carved newel cap
  (the grand stair), a chandelier (or a ring of Shops pendants), a gilt frame, a stair runner, **a brass picture light** (a bar with a hood, to sit
  over any frame), **an under-cabinet light strip**. Each one shot beside the Synty
  piece it sits next to.

After phase 5, the bots' balance is run again (W11 step 3): furniture changes cover and sightlines.

**Gate 4** (owner): plays the dressed house.

### Phase 6: the grounds (D4 and the map session; can overlap phase 5)
- Heights dressed with Town's `SM_Gen_Env_Ground_Slope_Grass_01/02`, `Ground_Edge_01-05`, `SM_Env_Grass_Edge_01-03`,
  `SM_Bld_Retainer_Wall_Stone_01` with its ends, `SM_Env_Steps_01-04`; Construction's retainer walls; hedges and trees that
  block sight (L11) but keep the moon front's clear zone (A12).
- The vans' approaches each show the house at its best: the moon front from one side, warm windows from the other.

### Phase 7: lighting, last (graphics session)
- The graphics build order (`docs/LICKS_GRAPHICS.md`): measure on a real laptop first, then the lightmap baker, then the
  mansion's bake preset (the moon from 5.3, the lamps from the dress files, the indoor fill), the 480-line picture (bands,
  dither, tone map), shafts in and out, glows, wet ground, the tube.
- Each step behind a switch, the plain path kept, and the perf budget extended to the new passes.

**Gate 5** (owner): the lit house, played at night.

### Phase 8: the last balance and the ship
- 200 rounds per mode again; the owner's playtest; fixes; this plan's status set to done; the planning session told.

---

## 8. The gates

| Gate | What the owner sees | Prepared by | Passes when |
|---|---|---|---|
| 0 | This plan | mansion lead | the owner says go |
| 1 | The parent plan, the board, 03's plan and elevations | ChatGPT, packed by the lead | approved, rooms swapped as needed |
| 2 | The 03 graybox, played with bots; the report | lead, bots | it plays well; the numbers pass |
| 3 | The shell: hall, stair, gallery and one wing beside their references | map session, lead | it reads as a mansion before any furniture |
| 4 | The dressed house, played | dressers, lead | every room beside its reference; the numbers still pass |
| 5 | The lit house, played at night | graphics | the look; the perf budget |

Between gates, the owner hears from the lead only with a result, a blocker, or a choice only the owner can make.

---

## 9. Where things live

| Path | What |
|---|---|
| `docs/maps/forest-mansion/PLAN.md` | this plan |
| `docs/maps/forest-mansion/HANDOFF.md` | the history and research index |
| `docs/maps/forest-mansion/brief/` | what goes to ChatGPT: `CHATGPT_03.md`, `synty/` (W1), the 02.2 baseline images |
| `docs/maps/forest-mansion/kit/` | the kit sheets and `kit.json` (W2) |
| `docs/maps/forest-mansion/refboard/` | the board as merged from ChatGPT's branch: one image per room, `board.png`, `README.md` |
| `docs/maps/forest-mansion/reviews/<room>/` | `camera.json`, `shell.png`, `dressed.png`, `lit.png`, ChatGPT's notes |
| `docs/maps/forest-mansion/report.md` | `report.mjs` and `arch.mjs` output |
| `assets/maps/forest-mansion-03/` | the 03 import (then renamed to `forest-mansion`) |
| `assets/maps/forest-mansion/dress/<room>.json` | the prop placements |
| `tools/maps/arch.mjs`, `tools/maps/compare.mjs` | the architecture checker; the side-by-side sheets |
| branch `astra/forest-mansion-03` | ChatGPT's deliveries |
| branch `claude/forest-mansion` | the mansion lead's work, fast-forwarded to main when the checks pass |

---

## 10. Risks

| Risk | What we do |
|---|---|
| ChatGPT draws pieces we don't own | It names pieces only from `kit.json`; the lead checks every name in 03 and the board against it. |
| Architecture and the game fight | Section 6.2; the compromises are listed; the owner only sees the ones that break the parent plan. |
| A real plan doesn't fit 60 x 60 m and two crews | ChatGPT offers 2-3 parents and says how each fits; scaled or trimmed is fine, the skeleton stays. |
| A big house blows the draw-call budget | Merge per material and cut into chunks, as House 1 does; each room is measured at W15 step 8. |
| Lightmap memory or leaks | 5.3: 6-15 MB to download, measured against the 10 s load; closed walls, slabs overlapping walls. |
| References nobody here can open | ChatGPT commits the images (section 3.2). |
| The owner's time | Six gates, one batched message per round, three rounds at most. |
| Sessions edit the same files | Each dresser owns its rooms' files; the importer is the map session's; `map.json` and main are the lead's. |
| 02.2's open bugs return (wall-top walk spots, the camper-scan spike) | The bot and map sessions check them on 03 in W11. |

---

## 11. Open questions (with the lead's default if nobody answers)

1. ~~The moon's side~~: **settled 12-18, due east at 20-25 deg** (5.2).
2. **Session K and D1-D4:** start new sessions, or keep the work in the lead and the map session? Default: start K now (W2 is
   needed before W5), and D1-D4 at gate 3.
3. **Room names:** keep 02.2's callouts (Ledger, Keys, Oak, Bridge) where the room survives, so the bots' tests and the docs still read.

---

## 12. Next actions (as of this version)

| # | Action | Who |
|---|---|---|
| 1 | Approve this plan and assign the roles (section 3) | owner |
| 2 | ~~Answer the moonlight questions~~ (done: 5.2) | graphics session |
| 3 | Start the kit sheet (W2); drill-city is attached | session K / lead |
| 4 | The Synty photo pack (W1) and the architecture checker (W6) | lead |
| 5 | W3's legend for windows, doors and stairs; the storeys | map session |
| 6 | The reference wing's hall and stair only | map session |
| 7 | Then the brief (W5) goes to ChatGPT through the owner | lead, owner |

---

## 13. Changes
- v1, 2026-12-18: first version (the mansion lead).
- v2, 2026-12-18: the graphics session's answers: the moon due east at 20-25 deg, the windows, the warm pools, the bake's
  limits (5.2-5.3); A11, A12, W3, W4, W5, W10 and Appendix A's light column follow them.
- v3, 2026-12-18: the owner: warm light is mostly mansion-style accent lighting designed into the interiors (L15), and the
  signature space is the moon gallery, art and picture lights on one wall, moonlight on the other (A13); 5.2, W2, W10, W15,
  W16 and Appendix A follow.
- v3.1, 2026-12-18: how accent lights are modelled and kept under the moon (the graphics session; 5.3).
- v3.2, 2026-12-18: ChatGPT reads and pushes to both repos (the owner): the flow runs through commits, and the owner's relay
  is a one-line ping (3.2, W5, W11, W12b).
- v3.3, 2026-12-18: greybox first (the owner): the reference foyer stops at v2 as the proportions proof; no look work before phase 4.

---

## Appendix A: the room program (02.2's rooms; the starting list for 03)

The **Synty photo** column is the store photo whose dressing we copy (`docs/maps/research/synty_demos.md` 4.1; "owned" means a
demo of a pack we own). The **reference candidates** are leads for ChatGPT, **not yet opened by anyone here**: it picks, opens
and commits the one it uses. **Light** follows 5.2: *moon* (a cool room on the east front, no room-filling light), *accents* (the small warm fixtures,
named), *pool* (one of the one or two room-sized warm lights a floor) or *fill* (the indoor fill only). 03's layout decides
the final list.

| # | Space | Zone, rank | 02.2 cells | Game role | Synty photo | Reference candidates (real / game) | Light (proposal) |
|---|---|---|---|---|---|---|---|
| 1 | Grand stair | reception, first | in the Hall | the arrival; over-watch from the gallery | **Dark Fantasy Manor #3 (L8)**; Horror Mansion #2 for the flight; Heist #2 (owned) for the floor, columns, busts | The Breakers' Great Hall stair; Hitman Paris, the Palais de Walewska stair; Hitman Dartmoor, Thornbridge Manor's hall | moon (the two-storey window's hero shaft) + accents: a picture light on the landing's portrait, lamps on the newels; the chandelier unlit |
| 2 | Back stair | service, plain | col 8, rows 9-10 | the flank from the service side | Office #10 (a U stair in its own stairwell); Town's U stair (owned) | The Breakers' servant stairway; Rundlet-May's staff stair; Hitman Whittleton Creek's kitchen stairs | fill: a dark chokepoint, one dim bulb |
| 3 | Hall | reception, first | cols 9-15, rows 12-14 | the hub; 10 ways out | Dark Fantasy Manor #3; Heist #2 (owned) | The Breakers' Great Hall; Highclere's Saloon (the plan logic) | moon + accents: the portrait's picture light, a lamp on the console |
| 4 | Ledger study (J1) | reception, high | cols 11-12, rows 10-11 | safe J1 | Office #9; Gang Warfare #2 (owned); Heist #13 (owned) | Payday 3 Touch the Sky's office; Thornbridge Manor's study | accents: the green banker's lamp, lit bookcase shelves |
| 5 | Loggia | reception, outdoor | cols 8-13, row 8 | the spine | Palm City #9; Nightclubs #24 | The Breakers' lower loggia; Mount Vernon's colonnade | fill; never in front of moon windows (its roof would shade them) |
| 6 | Wine pantry | service | col 9, rows 9-12 | the J1 / J2 flank | Shops #18's bar corner (owned); Nightclubs #2 | a real wine cellar; Hitman Mendoza's winery cellar | accents: lit racks, Edison bulbs |
| 7 | Dining (J2) | reception, first | cols 6-8, rows 9-13 | safe J2 | Horror Mansion #5; Dark Fantasy Manor #2 | The Breakers' dining room; Biltmore's Banquet Hall; Hitman Villa Caruso's dining room | moon + accents: candles on the table, picture lights over the paintings, the lit china cabinet |
| 8 | Kitchen | service | cols 6-8, rows 6-7 | an island loot host | Town #5 (owned) | The Breakers' kitchen; Hitman Villa Caruso's kitchen | pool + accents: under-cabinet glow, pendants low over the island (a hero candidate) |
| 9 | Motor garage | service | cols 6-8, rows 15-17 | three bays to the outside | Street Racer #4 (owned) | Jay Leno's Big Dog Garage; Hitman Villa Caruso's garage | fill: one cool tube |
| 10 | Showroom | reception, display | cols 15-17, rows 15-17 | a sightline breaker | Shops #10's centrepiece on a plinth (owned); Street Racer's display platform (owned) | a home car gallery; Payday 2's car showroom | accents: one spot on the car (the light bars off) |
| 11 | Keys salon (J3) | reception, high | cols 15-17, rows 11-13 | safe J3 | Heist #4 (owned); Town #4's group (owned) | The Breakers' morning room or music room; Hitman Villa Caruso's salon | moon + accents: the fire, a table lamp |
| 12 | Library | reception, high | cols 15-17, rows 8-10 | shelf loot | Horror Mansion #3 | The Breakers' library; Biltmore's library; Thornbridge Manor's library | moon + accents: the green desk lamp, picture lights over the bookcases |
| 13 | Sunroom | reception | cols 15-17, rows 6-7 | a glass lane | Horror Mansion #11 (the conservatory) | a real conservatory; Thornbridge Manor's garden rooms | moon |
| 14 | Oak alcove | circulation | col 14, rows 10-12 | a one-cell passage | Dark Fantasy Manor #4 (busts in line); Heist #2 (owned) | an oak-panelled passage in a country house | accents: a sconce pair over the console |
| 15 | Landing | circulation, upper | cols 6-8, rows 9-13 | the back stair's arrival | Horror Mansion #2's landing; Town #4 (owned) | an upper hall; Biltmore's Second Floor Living Hall | accents: a desk lamp, picture lights on the photo wall |
| 16 | Lounge (J4) | private, party | cols 10-13, rows 10-13 | safe J4 | Nightclubs #20; Casino #34 (the lounge sheet) | Payday 2's Scarface mansion (to check); Siege's Villa games room | pool, warm and coloured: the TV, the neon, the bar's back-light |
| 17 | Bridge | circulation, upper | cols 10-13, rows 8-9 | the upper cross route | Dark Fantasy Manor #4 | Biltmore's Second Floor Living Hall | accents: picture lights on its art wall (moon too if it reaches the east front) |
| 18 | Gallery | circulation, first | cols 15-17, rows 10-11 | over-watch of the hall | Dark Fantasy Manor #3 (from above) and #4 | The Breakers' upper gallery; The Elms' stair and gallery hall; for the moon gallery, Hardwick Hall's and Montacute House's long galleries, Biltmore's Tapestry Gallery | **the moon gallery (A13):** moonlight through the east windows on one side, art under picture lights on the other |
| 19 | Suite | private | cols 15-17, rows 7-9 | a dresser loot host | Casino #23 | The Breakers' bedrooms; a hotel suite | moon + accents: a bedside lamp |
| 20 | Primary bedroom | private, first | cols 15-17, rows 15-16 | the pocket | Horror Mansion #8 | The Breakers' Cornelius bedroom; Payday 3 Touch the Sky's master bedroom | moon + accents: a bedside lamp, the portrait's picture light |
| 21 | Dressing room | private | cols 15-17, rows 12-13 | a jewellery island | Shops Iso_02, the clothing cutaway (owned) | The Breakers' closets; a real walk-in closet | accents: lit shelves, the jewellery island's case lights |
| 22 | En suite | private, wet | col 14, rows 13-15 | a through-room | Horror Mansion #9 | The Breakers' bathrooms | accents: the vanity lights |
| 23 | Bath | private, wet | col 9, rows 13-15 | a through-room | Horror Mansion #9; Town's bathroom sheet (owned) | a family bathroom | pool: **the hero room**, its window throwing light out (as House 1's bathroom) |
| 24 | Guest room | private | cols 6-8, rows 15-16 | a nightstand loot host | Town #4's density (owned) with Horror Mansion #8's layout | The Breakers' guest room; Biltmore's guest rooms | fill + accents: one bedside lamp |
| 25 | Bunks | private | cols 6-8, rows 7-8 | a nightstand loot host | Town layout #18, the bunk bed (owned) | a lake-house bunk room | fill + a night light |

## Appendix B: the adjacencies a real mansion would have (for A6 and arch.mjs)

**Must touch** (a door, or one room between):

| Room | Must touch |
|---|---|
| Vestibule | the front door; the stair hall |
| Stair hall | the vestibule; the reception rooms (double doors); the grand stair; the cloakroom or powder room |
| Dining | the servery (pantry or wine), then the kitchen; the hall or a reception room |
| Kitchen | the servery; the service door; the back stair; the garages or the service court |
| Study | the hall (its main door on an axis); the library |
| Library | the study; the salon or the sunroom |
| Sunroom | the library or the salon; the garden terrace |
| Garages | the service court; the kitchen side (never the reception rooms) |
| Gallery (upper) | the grand stair's arrival; the primary suite's door; the upper corridor |
| Primary bedroom | its dressing room, then its bath; nothing else |
| Guest rooms, bunks | the upper corridor; a bath; the back stair within one room |

**Must not touch:** garages with reception rooms; the kitchen with the hall (except through a servery or a service door
nobody dresses as a front); bedrooms with each other (the primary suite's own rooms excepted).
