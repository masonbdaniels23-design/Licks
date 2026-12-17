# Lessons

One line per thing that bit a session, so the next doesn't repeat it. Delete a line when it stops being true.

- A piece's box fitted as one column per grid cell closes doorways (the sill and the header join): cells keep their separate spans (`tools/house1/decompose.js` GAP).
- Door frames and walls with openings need fitting in their own plane (`decomposeSlab`), not from above.
- Vite strips the trailing slash from `new URL('dir/', import.meta.url)`; runtime files are served from `assets/` as the public dir instead.
- Headless Chromium renders in software (SwiftShader): its frame time is fill-bound, swings 55-96 ms across machines and load, and says little about a real GPU; the checks print it and never fail on it. Draw calls, triangles and load are the hard checks.
- The House 1 FBX loading must match drill-city's `tools/unity/preview-page.js` exactly: the composed layout's matrices were tuned against it.
- Browser checks wait and measure in simulation time (`sim.time`), never wall-clock: a slow machine draws fewer frames. And walk where nothing is in the way.
- markers.json's front attackers' start (6.75, -3.25) stands in a rubbish bin; the sandbox spawns on the sidewalk instead.
- `git mv -k` on an untracked path does nothing and still succeeds; check the move.

## Open (not yet confirmed by the owner)
- The kick key: F kicks, hold E opens quietly, a tap of E does nothing (provisional, the planning session 12-17; `src/core/keys.js`). Tap-to-kick was dropped because letting go of E early to sneak would kick by accident.
- The roll-up can't be kicked (a thud); held open, it rises in 4 s.
