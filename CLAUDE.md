# LICKS

A browser first-person shooter: goofy ski-masked burglars settling it in 1v1 / 2v2 duels inside one furnished house (House 1),
best of 3, one budget across the match. three.js r128 (pinned 0.128.0), plain JS modules, Vite. The decisions live in
`docs/LICKS_BRIEF.md` (any can change); the full design in `docs/LICKS_GAMEPLAY.md`; the build steps in `docs/LICKS_BUILD_ORDER.md`;
how we work in `docs/LICKS_WORKFLOW.md`. SLIDE CITY '04 (`masonbdaniels23-design/drill-city`) is an archive to copy pieces from,
by need, never wholesale.

## Run and check
- `npm install`, then `npm run dev` and open the printed URL: **the title and menus** (`docs/LICKS_FRONTEND.md`: QUICK LICK, PLAY,
  THE LOCKER, SETTINGS; Esc / Menu pauses a match; progression in localStorage). `?sandbox` the sandbox (THE RANGE; the checks'
  `?test` too). Click to play: WASD, Shift sprint, C crouch, E held ~0.5 s opens an
  outside door quietly, F kicks it; left click fires, right click the sights, R reloads (R again in the window), 1 / 2 the C9 /
  the Draco; three dummies (tracksuit men) wait: crouched on the stairs, behind the kitchen counter, crouched behind the living room's coffee table (keys in `src/core/keys.js`). F3 shows fps, draw calls and triangles.
  **The duel:** `?duel` (or B in the sandbox): you against one bot in red, a round ends on a death, both respawn at opposite ends,
  the score at the top; V the bot's difficulty (easy / regular / hard); `&watch` a bot plays your seat (`docs/LICKS_BOTS.md`).
  **THE LICK** (step 6, `docs/LICKS_LICK.md`): `?lick` (or L from the sandbox) you against a bot, `?lick&mode=2v2` you and a bot
  against two: grab loot on the furniture (look, hold E), get it to your van (0.5 s there banks it), G throws your bag, the wheelman guards each van;
  about one round in two THE SAFE (hold E 8 s, someone covering you); first to 3 rounds. **THE VAN BUY** (`docs/LICKS_BUY.md`): `&tier=broke|hustle|heist`, 15 s in the van before each round (1-6 buy, E
  ready); the .357, the switch Glock, the 870 and the vest (`src/lick/buy.js`). **A pad works everywhere** (`docs/LICKS_INPUT.md`: Xbox / PS, USB or Bluetooth; RT fire, LT sights, Y interact,
  X reload, LB the other gun, RB throw, B crouch, Menu the pause menu, View the score; the look's curve and the pad-only aim assist
  in `src/player/tuning.js`); prompts show the device last used. `node tools/input/assist.mjs` measures the pad against the mouse. `node tools/lick/balance.mjs` the bots' balance runs, `node tools/lick/record.mjs` a round on video.
  `?body` is the body viewer (every walk, gun state, aim, hit kick and death, in blue and red: `docs/LICKS_BODY.md`).
- `npm run checks` (under a minute: two lanes side by side): lint, the headless simulation tests (`test/sim/`, Node's test runner;
  the bot duels' long runs, the room search and the hit-rate sweep behind `BOTS_LONG=1 npm test`), the build, and one headless-Chromium run (`tools/checks/browser.mjs`): it boots, you walk,
  the doors open, the duel runs, and the perf budget (`docs/PERF_BUDGET.md`).
  Chromium is `/opt/pw-browsers/chromium` (override with `CHROMIUM=`).
- **Maps** (`docs/LICKS_MAPS.md`): a map is a folder `assets/maps/<name>/` (`map.json` + an export's geometry or a text `plan.txt`);
  `?map=<name>` picks one (House 1 by default; `sample` and `chatgpt-format` are plan grayboxes). `node tools/maps/report.mjs <map>`
  van fairness, dead ends, sightlines, coverage and a plan per level; `node tools/maps/from-chatgpt.mjs <answer.md> <name>` turns
  ChatGPT's FOREST MANSION answer into a map (`tools/maps/from-package.mjs <dir> <name>` its 02.2 package: `?map=forest-mansion&lick`); `node tools/maps/shots.mjs <map>` photographs it; `MAP=<map> node tools/lick/balance.mjs`;
  `node tools/maps/surfaces.mjs <map> --write` finds THE LICK's loot spots on furniture tops and its 4 safe spots. `npm run export:props
  [../drill-city]` rebuilds `assets/lick/props.json` (the loot and safe props from the Heist, Shops and Town packs); `npm run export:kit
  [../drill-city]` `assets/maps/kit/landscape.json` (the grounds' Synty pieces: retainers, steps, lips, grass edges).
- `npm run audit:colliders` checks House 1's walking boxes against what is drawn (plans in `.verify/audit/`; `-- --map <name>` any
  map); rounds are traced against the drawn triangles themselves (`src/world/shots.js`), so for them what you see is what you hit.
  Gun code calls only `world.castRound(from, dir, maxDist)` (`src/world/map.js`).
- `npm run export:arms [../drill-city]` rebuilds `assets/arms/` and `assets/guns/` (the arms rig, the C9, the AK cut to a Draco).
- `npm run export:body [../drill-city]` rebuilds `assets/body/` (the tracksuit man, his clips, the looks) and
  `src/body/hitPoses.js` from the Mixamo upload (`assets/incoming/mixamo/`); `npm run shots:body` photographs the viewer.
- House 1 is POLYGON Town's demo house as Synty built it: `python3 -I tools/house1/take_synty.py <town-demo.json>` takes it (and its
  lot) out of the demo's placements into `tools/house1/source/layout.json`; `npm run export:house1 [../drill-city]` rebuilds
  `assets/maps/house1/` (its geometry; its rooms, vans and markers are hand-set in its `map.json`) from it and the Synty FBX in a drill-city checkout; `node tools/house1/compare.mjs [../drill-city]` shoots it
  beside Synty's own demo from the same cameras into `docs/house1/synty/`. Only when the layout changes (`docs/house1/README.md`).

## Where things live
- `src/core/` the fixed-step loop, the simulation step, input turned into commands
- `src/player/` movement, look, the on-foot numbers (`tuning.js`)
- `src/world/` the map in play (`active.js`, `map.js`: loading a map, `mapView.js`), shots (rays against the drawn triangles, each with a cover material), walking boxes, the doors, the view
- `src/weapons/` the gun's state and every gun number (`tuning.js`); `src/combat/` rounds (`castRound.js` the one hit test),
  damage, the dummy, impacts / holes / brass; `src/arms/` the first-person arms and guns, their own render pass, the look-only
  handling (`docs/LICKS_GUN.md`); `src/body/` the third-person tracksuit man: his clips, pose (legs, upper body, aim, the
  gun's place, hit kick, deaths), hit capsules from state, your blob shadow and sleeves (`docs/LICKS_BODY.md`); `src/bots/`
  the bot: senses, the walk map, rooms, the fight plan (`docs/LICKS_BOTS.md`); `src/lick/` THE LICK: its rules (a sim mod), map, bots, narrator, view and page; `src/front/` the menus, settings, THE LOCKER, progression (pure: `progress.js`), storage (`store.js`); `src/core/duel.js` the duel's rounds; `src/ui/` the HUD; `src/audio/` sounds (the guns' synths, placeholders)
- `src/maps/plan.js` the plan importer (a text grid becomes a graybox map); `tools/maps/` the map tools
- `test/sim/` headless tests; `tools/` the House 1, arms and body exporters, the colliders audit and the checks; `assets/` what the game loads (served at the site root)
- `docs/` brief, gameplay, build order, cover, workflow, research prompts and reports; `docs/LESSONS.md`

## Five principles
1. **Players are state + commands.** A command source (keyboard, bot brain, later the network) writes a player's command; one
   simulation step runs every player the same way. The simulation stays free of three.js and runs headless in Node.
2. **Bots never cheat.** They read only what a player could: what they see and hear, with reaction delays; no wallhacks, no perfect aim.
3. **One tuned gun mix.** The same buck, kick and flyback for everyone; no slider. Big for the eyes, fair for the aim.
4. **Stay inside the performance budget.** 60 fps on integrated graphics at 480 lines, under ~150 draw calls, loads in under 10 s
   (`docs/PERF_BUDGET.md`); the checks enforce it.
5. **Gameplay before looks.** Flat and readable until the fight is fun; the PS2 look (lighting, shadows, effects) comes later.

When something bites, add one line to `docs/LESSONS.md`.
