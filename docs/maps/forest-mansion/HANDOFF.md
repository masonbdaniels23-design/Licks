# THE FOREST MANSION: handoff (2026-12-18)

The planning session's whole mansion context for the session that now owns the mansion. Read this file first, then
the files it points to.

**Superseded for what happens next by `PLAN.md` (beside this file, 12-18):** roles, the architecture rules, the moonlit
night, the phases and the gates. This file stays as the history and the research index.

## 1. What it is
- LICKS is a browser PvP shooter (three.js r128, Vite). THE LICK is the only game mode: two crews loot a house and bank bags
  at their own van. Rules and numbers: `docs/LICKS_GAME_BRIEF.md` and `docs/LICKS_LICK.md`.
- THE FOREST MANSION is the first intentionally designed map. ChatGPT designs the layout in our grid format, and we import,
  build, balance and dress it.
- **Where it stands today:** ChatGPT's design 02.2 is imported as a playable graybox at `?map=forest-mansion&lick`
  (plain boxes, no art).
  - **Pipeline:** `tools/maps/from-package.mjs` / `from-chatgpt.mjs`, then `assets/maps/forest-mansion/map.json`.
  - **Measuring:** `tools/maps/report.mjs`, `tools/maps/shots.mjs`, `tools/lick/balance.mjs`.
  - **Docs:** `docs/LICKS_MAPS.md` has the format and ChatGPT's legend; `docs/maps/forest-mansion/report.md` has the
    measurements.
  - **ChatGPT's own files:** branches `astra/forest-mansion-02-1` and `astra/forest-mansion-02-2` (2cf30fe), under
    `docs/forest-mansion/` (README, ground.txt, upper.txt, plan.json, measure.py).
  - **Our prompts to ChatGPT:** `docs/maps/FOREST_MANSION_CHATGPT_PROMPT.md`, `docs/maps/forest-mansion/CHATGPT_FOLLOWUP.md`
    and `CHATGPT_ROUND3.md`.
- **02.2 in brief:**
  - 24 x 24 cells of 2.5 m, 3 m storeys (to change, see below);
  - two wings round a central Hall with a gallery;
  - a Service stair and an Oak stair;
  - vans: Garden (north), Fountain (south), and Service (west, for a third crew later);
  - four safe spots J1-J4 (Ledger study, Dining, Keys salon, Lounge);
  - 36-48 loot spots on furniture;
  - hedges and landscaping block sight outside.

## 2. What's built on main for maps
- **Elevation:** a `heights` grid under a level; `/` ramps, `=` steps, retaining walls; the house pad stays flat. Shots are in
  `docs/maps/elevation/`, and a trial for the mansion is in `docs/maps/forest-mansion/heights-trial.txt`.
- **Thick floors:** 0.35 m slabs, beam faces at every exposed floor edge, a kerb under every rail, at least 2.4 m headroom over
  stairs. House 1 gets fascia beams. Shots are in `docs/maps/floors/`.
- **Bots:** they play THE LICK on any map, and fire through hedges and thin cover at a man they just lost (never at one
  they never saw).
- **Checks:** `npm run checks` with `CHECKS_CHROMIUM=/opt/pw-browsers/chromium`; the target is under about 60 s.

## 3. The owner's rules for the mansion (LOCKED)
1. **It must read as a real mansion, architecture first:** stairways, corridors, ceiling heights and how rooms connect. The
   owner's fear is that our interior doesn't look like a real mansion. "Everything should look like an actual mansion."
2. **Best use of our Synty assets is the number one priority.** Dress it the way Synty's own demos and store photos dress
   rooms.
3. **No more packs.** The owner won't buy any more. Build from the packs in drill-city's `assets/incoming` (Town, Shops, Heist,
   City, Gang Warfare, Street Racer, Generic, Battle Royale, Construction, Shopping Plaza). For what we lack (carved balusters,
   chandeliers, gilt frames), use the best stand-in from our pieces, or a simple low-poly model of our own on the same atlas.
4. **EVERY ROOM NEEDS A REFERENCE.** In the owner's words: "you should probably have a reference for every single space you
   create and then try to make the most syntyfied variation of that. otherwise it's going to look like slop". Nothing is
   designed from scratch. Each of the 22 rooms and both stairs copies a named real or game room **whose image someone has
   actually opened and looked at**, then becomes its most Synty version. The research so far named references, but nobody
   looked at the images. The owner is (rightly) frustrated that the build started without that.
5. **The stairs matter most,** together with the space round them: the landing, the views from the bottom and the top, the
   wall and ceiling over the flight, the balusters. The owner **picked the grand stair: Synty's POLYGON Dark Fantasy Manor
   hall** (option C), a double-height hall with a gallery round its upper floor, the stair rising along a wall, a chandelier
   in the void, furniture groups on rugs. The image is
   https://cdn.shopify.com/s/files/1/2231/6843/files/ImageSequence_007_0004.png. Also shown: A, Horror Mansion's return
   stair, and B, Horror Mansion's imperial stair. C was picked as the easiest to copy with our pieces and the best for play.
6. **Thin floors and ceilings must not read thin** (done on main). **Wall junctions must look intentional:** where a wall
   meets a floor's fascia beam it must not look like it's jutting through. A return, a cap or a pilaster, never one passing
   through the other. This is open; the map session was told.
7. **Visibility outside is blocked by landscaping** (hedges, trees, terraces), not stray walls.
8. **Elevation is wanted outside,** dressed with Synty's landscape pieces: Town's `SM_Gen_Env_Ground_Slope_Grass_01/02`,
   `Ground_Edge_01-05`, `SM_Env_Grass_Edge_01-03`, `SM_Bld_Retainer_Wall_Stone_01` with its ends, `SM_Env_Steps_01-04` and
   others (the list is in section 6).
9. **Simple enough to learn in one match;** a controller is first-class (Y interacts).

## 4. The research (all in this repo)
- `docs/maps/MANSION_INTERIOR_GUIDE.md`, about 1,530 lines:
  - **Part 0, the architecture:** real dimensions, and in 0.12 the changes to our build, all PROPOSED:
    - a 3.5 m ground storey and 3.25 m upper, with 0.35 m slabs;
    - steps of 0.175 m rise on 0.278 m treads, so each half flight is one cell;
    - an imperial or grand stair, with the Hall deepened to rows 12-14;
    - the Service stair as an enclosed servants' stair;
    - corridors about 2.3 m clear in the native `lines` format;
    - doors and windows by rank;
    - the enfilade.
  - **0.13, a reference per space:** links only; the images were NOT viewed.
  - **Part 2:** the Synty catalogue with sizes.
  - **Part 3.2:** all 22 rooms with cells, doors, dressing, cover, loot hosts and lights.
  - **3.3-3.4:** the thick-floor rules and a checklist.
- `docs/maps/research/synty_demos.md` (from the planning branch):
  - Synty's store photos studied, 455 images, with every image URL listed;
  - the stair pieces we own, measured (Heist `SM_Env_Stairway_01` 5 m wide x 5 m run x 3.27 m rise; Town
    `SM_Bld_House_Interior_Stairs_01` 1.5 m wide x 4 m run x 3 m rise; the U stairs 2.5 x 2.5 m; newels and rails);
  - Synty's dressing rules: one anchor per room, groups of 3-6 on a rug, about 0.8-1.5 props per m², walls in two bands with
    art at 1.4-1.7 m, clusters of 3-5 on surfaces, every light visible;
  - **section 4.1, a Synty photo to copy per room,** and 4.2-4.4, the pieces we own room by room.
- `docs/maps/research/floor_plans.md`: real and game mansion floor plans: Payday 2 Big Oil Day 2, Hitman Paris's imperial
  stair, Villa Caruso's split stair, Thornbridge's gallery. The patterns:
  - a showpiece stair in a double-height hall turning at a landing;
  - a hidden staff stair;
  - the upper floor wraps the void as a gallery;
  - door type and ceiling height show a room's rank.
- `docs/maps/research/payday.md`, `stealth_mansions.md`, `pvp_house_maps.md`: how Payday, Hitman, GTA, Siege and others do
  mansions and house maps, including balance:
  - about 55% for one side is normal;
  - break sightlines over 30-35 m.

## 5. What the planning session had started (now yours)
- **A visual reference board (NOT built; it was stopped half way).** For all 22 rooms and both stairs: 2-3 images actually
  opened, (a) the Synty photo to copy, (b) a real or game room of that kind. Write what to copy (from what you SAW), the
  Synty pieces we own, and what doesn't translate. One image per room in `docs/maps/forest-mansion/refboard/`, a README, and
  `board.png` as a contact sheet for the owner to approve or swap.
  - **Network:** the environment allows cdn.shopify.com, syntystore.com, upload.wikimedia.org, commons.wikimedia.org,
    payday.fandom.com, hitman.fandom.com, static.wikia.nocookie.net, steamcommunity.com and www.gamedeveloper.com.
  - **Fetching:** WebFetch can't reach them, but `curl -sL` can (for Commons, use the api.php search and imageinfo with
    `iiurlwidth`). Open each image with the Read tool. Don't spoof user agents.
  - **The rooms (from the guide's 3.2):**
    - Ground floor: Hall, Ledger study, Loggia, Wine pantry, Dining, Kitchen, Motor garage, Showroom, Keys salon, Library,
      Sunroom, Oak alcove.
    - Upstairs: Landing (the servants' stair hall), Lounge, Bridge (the corridor), Gallery, Suite, Primary bedroom, Dressing
      room, En suite, Bath, Guest room, Bunks.
    - Plus the grand stair and the back stair.
- **A reference wing** (`?map=ref-foyer`), handed to the map session (below): the hall and grand stair from the Dark Fantasy
  Manor photo at the proposed proportions, then a corridor, a dressed study, a room in line, and the back stair. Its purpose
  is to prove the proportions and the look to the owner before ChatGPT redraws the house. It was told: every space from its
  board row, shot beside its images, and no other room invented before its row exists.
- **The plan after that:**
  1. The owner approves the board and the wing.
  2. ChatGPT revises the mansion to 02.3 (a revision, not a redo), with the board, the proportions, the stairs, the heights
     outside and four safes kept.
  3. Import it and run the bot balance.
  4. The owner plays it.
  5. Dress it with Synty pieces, room by room, from the board.
- **Open items from the bot runs on 02.2** (not worth tuning on 02.2; check them again on 02.3):
  - Fountain wins 55% in 1v1 and 59% in 2v2;
  - the looter beats the camper 97%;
  - there's a 510 ms think spike: the camper's exit scan, which the map session is precomputing at load;
  - a walk map stands on wall tops beside the stair openings (a climbing bug, open);
  - in the elevation trial, a 38.8 m sightline runs from the north-east terrace through the Kitchen glass.

## 6. Other sessions
- **The map pipeline session, `session_015EwkKLvaqnXZpkLYXyEwCK`** (branch claude/map-pipeline; it fast-forwards main). It
  built the importer, elevation and thick floors. What it was last told, in order:
  1. Land the checks-speed work.
  2. Precompute the camper scan.
  3. Stop the Fountain-lean tuning.
  4. Build the reference wing, starting with the hall and stair, first shots ASAP.
  5. Fix the wall/beam junctions.
  6. Then dress the elevation with Synty landscape pieces (Town: Ground_Slope_Grass/Dirt, Ground_Edge, Grass_Edge, Hill;
     Retainer_Wall_Stone with ends; Construction Retainer_Wall_01/02 with Angled and Corner variants; Concrete_Steps,
     Env_Steps_01-04, Garden edging).

  It has been told you now own the mansion; message it with `send_message`.
- **The bot session, `session_015EwkKGg6qhwqTSjA5yHWKr`,** is standing by.
- **The planning session,** `session_015EwkKLzJ5gggJ7YQos5VsN`, keeps the overall brief: drill-city branch
  `claude/licks-planning`, `docs/licks/LICKS_BRIEF.md`. Mansion decisions should also be noted there, or messaged to it.

## 7. How the owner works
- Works autonomously, and dislikes many questions ("you ask too many questions"). Make reasonable calls and report them.
- **Show, don't tell:** screenshots beside references.
- Sessions may fast-forward licks main when checks pass. Never force-push. No pull requests.
