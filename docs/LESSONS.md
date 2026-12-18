# Lessons

One line per thing that bit a session, so the next doesn't repeat it. Delete a line when it stops being true.

- A piece's box fitted as one column per grid cell closes doorways (the sill and the header join): cells keep their separate spans (`tools/house1/decompose.js` GAP).
- Door frames and walls with openings need fitting in their own plane (`decomposeSlab`), not from above.
- Vite strips the trailing slash from `new URL('dir/', import.meta.url)`; runtime files are served from `assets/` as the public dir instead.
- Headless Chromium renders in software (SwiftShader): its frame time is fill-bound, swings 55-96 ms across machines and load, and says little about a real GPU; the checks print it and never fail on it. Draw calls, triangles and load are the hard checks.
- **Every map change ships with in-room screenshots reviewed for "does this read as a real house"** (`node tools/house1/compare.mjs`: every room on both floors, the stairs, the outside, beside Synty's demo), never collision numbers alone: the composed House 1 passed every collider check and still read as an AI's attempt (doubled walls, a ceiling over the stairs that made no sense). The owner, 12-18.
- three's FBXLoader puts an FBX node's own translation and pivots into a mesh's place; Unity doesn't (it bakes only the pivots): drill-city's preview loader drew Synty's window and door walls 2.5 m off their bays, roof caps 3 m up and the porch steps 1.7 cm across. Load through `tools/house1/unityMesh.js`, and check a demo by its own coherence (walls on the grid, leaves in their frames), not by matching a loader.
- An audit's walk grid must be finer than the narrowest real way: House 1's stair foot is 0.79 m between the front wall and the rail's end, and a 0.5 m grid called the whole upstairs unreachable.
- Browser checks wait and measure in simulation time (`sim.time`), never wall-clock: a slow machine draws fewer frames. And walk where nothing is in the way.
- House 1's markers' front attackers' start (6.75, -3.25; assets/maps/house1/map.json) stands in a rubbish bin; the sandbox spawns on the sidewalk instead.
- `git mv -k` on an untracked path does nothing and still succeeds; check the move.

- Bullets test the drawn triangles, never the walking boxes: boxes can't follow a curve, so they're for bodies only.
- A box fitter that coarsens its grid to stay under a box cap quietly makes 45 cm boxes on a pickup; cap high, cells fixed.
- Pad a fitting grid: a face exactly on a piece's outer edge was lost to rounding at the last cell (a counter's side had no box).
- Audit a box by the distance from its hit point to the drawn surface, not by the gap along the ray (a ray clipping a corner past a round pole reads as infinite).
- An audit walks only where a player can reach (doors open, every surface per cell so the stairs count), or it audits tree tops.
- Name rules bite: `Book` matched `Bookshelf` and made bookshelves see-through; check the cover list (assets/maps/house1/geometry.json items[].cover) after a rule change.
- three r128's BufferGeometry has no applyQuaternion (use applyMatrix4 with makeRotationFromQuaternion), and no CapsuleGeometry.
- r128's AnimationMixer writes a bone only when its value changed: anything multiplied onto a clip's pose each frame (the pistol's seat) accumulates on a still stretch unless every value is written again (`armsRig.js rewritePose`).
- A screenshot of a 0.05 s effect misses it: the page keeps stepping while the browser captures. Freeze with `window.__licks.paused = true` first.
- SLIDE CITY '04's pistol clip holds the C9 18 deg up and in at the hip; the gun is turned onto the aim there, or the settled gun never matches the dot.
- Mouse buttons count only once the pointer is locked; a headless ?test page never gets the lock before its first click, so `createInput(..., { unlocked: true })` takes them there (and a check presses the real mouse).
- three r128's FBXLoader runs in Node with a stub `document` (`tools/body/export.mjs`); a Mixamo skin's bones aren't in parent order: sort them before any forward kinematics.
- Mixamo packs downloaded not in place: strip each loop's hips travel in a straight line and keep the rest; the body's slide under the eye must follow the upper body's lean, not the hips' surge, or the planted foot slides.
- A foot-slide check needs a strict contact (the toe within 1 cm of the floor, the middle of the stance): Mixamo's walks skim the toe 1-5 cm over the floor mid-swing.
- A skinned mesh has `frustumCulled = false` (its bounds don't follow the bones): hide an off-screen man yourself, or every man costs his draw calls from anywhere.
- With the gun at the hip, the tracksuit man's forearms cover his chest from the front: that's why arms count as the body (1x, the owner 12-17).
- A single Mixamo download can face another way and stand off the origin than its pack (the rifle kick faced backward): turn and move one-offs onto the idle's stance at the bake.
- `.verify/` is ignored by git: contact sheets meant for others go in `docs/<lane>/`.
- Don't move files a background run reads: a balance run started before `git mv assets/house1` died halfway. Take baselines from a `git worktree` of the commit.
- A stair flight under about 4 m for a 3 m storey can't be walked: the body (0.6 m across) meets the step two ahead, over its 0.4 m step. Kit flights are two cells (5 m); the importer warns.
- Equal mean walks from two vans aren't equal rounds: on the sample 22 / 25 m gave 34 / 66% of the bots' rounds; look at the walks per floor (the report's `by floor`) and balance by win rate.
- `nav.nearest` with a point outside the lot can return a spot far away (its cell key `i * NZ + j` aliases out of range): clamp to the lot before asking (tools/maps/report.mjs).
- "U = the cell at its foot" was ambiguous (the first step or the landing?): say it in the prompt. It now says U is the first (bottom) step, and the importer reads it so.

## Open (not yet confirmed by the owner)
- The kick key: F kicks, hold E opens quietly, a tap of E does nothing (provisional, the planning session 12-17; `src/core/keys.js`). Tap-to-kick was dropped because letting go of E early to sneak would kick by accident.
- The roll-up can't be kicked (a thud); held open, it rises in 4 s.
- A rule change to a material is one line in `src/world/cover.js` (WALL -> stops, 12-18), but grep for `'SOLID'` checks too: castBoxes cut off at SOLID only (now `stopsRound`).
- A bot that strafes while it shoots pays the moving spread on every round (2.7 deg per m/s at the hip): side-step, then plant and shoot. And a short burst with a long gap halved the hard bot's damage: tune tiers by duels between them (`test/sim/duelKit.js`), not by hit rate alone.
- Bot-vs-bot wins need 100+ rounds a pair to read: 48 rounds swung 24-24 to 36-12 on one setting.
- The checks' browser run is mostly waiting on the game's clock: run it beside the CPU steps (tools/checks.mjs lanes), give the duel its own page and close it when done; two SwiftShader pages drawing at once slow each other (12-18: 87 s -> 47 s).
- Bot-vs-bot outcomes are deterministic per seed but any change reshuffles the random draws: a one-line tweak can swing 160 rounds by +-10 wins. Judge a change by ablation at 160+ rounds, and keep a frozen copy of the old brain to play against (`test/sim/baseline/`).
- In a bot model, pre-aiming only pays if the aim model rewards it (crosshair placement); otherwise slicing the pie just points the view cone away from danger and loses fights.
- The walk map's cell search walks down through every surface over a cell: the back door's threshold has seven over its floor (roof, eaves, frame), and a limit of six left the back door out of the map.
- A browser check can't time a key tap: under load the page runs several 8-step frames (0.13 s of game time each) before it sees the key go up, so a 'tap' became a 0.5 s hold (2 runs in 10, 12-18). Drive anything timed in steps through the sim with the page's loop frozen (`__licks.paused`); keep the real keyboard for presses and holds, which slowness only lengthens.
- A bot's side is its player's (`p.team` in the sim), never only its brain's: with the brain's default team two bots on one side shot each other (12-18, caught by the 2v2 test).
- A Dijkstra distance stored in a Float32Array can round up past the value just compared, so the same edge keeps relaxing forever: keep distances in Float64Array (`nav.field`).
- A van's "zone" by straight distance included the yard's west strip, a fence away: bots and spawns there walked round the front, past the other van's wheelman (33 of 50 deaths to him). Judge "at a place" by the walk (a field from its open side), not by metres.
- An InstancedMesh gets its per-instance colours only if `instanceColor` exists when its shader is first built: set every colour once before the first draw, even with `count` 0.
- A CSS rule that sets `display` beats the `[hidden]` attribute at equal or higher specificity: the LICK's rule card never went away. Pin `[hidden] { display: none !important }` in a HUD that sets `display`.
- A new mode reusing an id ('bot') runs the old mode's code for it: the duel's `botMan.hit` crashed the LICK page on the first hit. A browser check that only walks and grabs doesn't find it; shoot something.
- A thrown bag's range from the flat-ground formula overshoots by 30% from the hand's height: solve for the speed with the launch height in it.
- A rule that changes everyone's pace (the Draco's 90%) moved the vans' balance from 49/51 to 57/43 though both crews carry the same guns: equal walking metres aren't equal rounds once speeds change. Re-run the balance after any movement change and tune by win rate, not distance.
- A bot choosing its target by worth over straight-line distance traded two items back and forth as it walked round a wall (17 'stuck' in a round, never reaching either). Keep the current target unless another is clearly better (x1.5).
- A van's win rate measured as "rounds won by whoever drove it" inherits a crew's edge: crew 0 drives the street van in rounds 1, 3, 5, and short matches have more odd rounds. Split it (crew 0's rate on each van; tools/lick/balance.mjs prints both) before moving a van.
- One key event reaches every listener: the Esc that opened the pause also reached the menu's own Esc handler and closed it. Open it on the next tick.
- A script that splices a file (s[:j] + new) without the rest drops the tail silently, and lint and the sim tests stayed green (nothing they load needed it); only the page's boot caught the missing export. Re-diff a file against HEAD after a scripted edit.
- A browser check that waits on game time hangs once the game pauses: wait on the wall clock across a pause.
- Headless Chromium grants a pointer lock and still delivers Esc as a key while locked; a real Chrome drops the lock and fires `pointerlockchange` instead. Pause on both (`src/main.js`).
- A browser check's fixed wait after an action overshoots when another page loads the machine (0.3 s asked, 0.7 s ran): the sandbox's dummy stood back up before his death was looked at. Wait on the game's own timer for the thing measured (`dummy.down >= 1.7`), not a sum of waits.
- Spatial menu navigation by centre distance jumps from a tab to a small button far below instead of the wide row right under it: score by the gap edge to edge (`src/front/nav.js`).
- Two sessions building the same thing (a pause menu, a settings store under the same localStorage key, rumble) met at the merge: keep the one the rest of the game already uses (the front end's), move your parts onto its hooks, and delete your duplicate rather than keeping two.
- A sed address from an empty shell variable (`sed -i "${L}a ..."` with L unset) appends to every line. Check the variable, or do the edit in a script.
- A new gun config with a null field (the 870's reload.window) crashed the bots' reload code, which assumed every gun had one: grep the bots for every GUNS field a new gun leaves out.
- A check that reads the DOM once right after an action races the page's next frame; and a fake pad press held for a fixed 70 ms can fall between two frames on a loaded machine: wait for the state, hold presses for frames.
