# Lessons

One line per thing that bit a session, so the next doesn't repeat it. Delete a line when it stops being true.

- A piece's box fitted as one column per grid cell closes doorways (the sill and the header join): cells keep their separate spans (`tools/house1/decompose.js` GAP).
- Door frames and walls with openings need fitting in their own plane (`decomposeSlab`), not from above.
- Vite strips the trailing slash from `new URL('dir/', import.meta.url)`; runtime files are served from `assets/` as the public dir instead.
- Headless Chromium renders in software (SwiftShader): its frame time is fill-bound and says little about a real GPU; draw calls and triangles are exact.
- The House 1 FBX loading must match drill-city's `tools/unity/preview-page.js` exactly: the composed layout's matrices were tuned against it.
- `git mv -k` on an untracked path does nothing and still succeeds; check the move.
