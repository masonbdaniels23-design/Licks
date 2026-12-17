# Performance budget

The target machine is a non-gaming laptop: integrated graphics, about 8 GB of RAM, a desktop browser.

| Measure | Budget | Checked by |
| --- | --- | --- |
| Frame rate | 60 fps on integrated graphics at 480 internal lines | by hand (F3 overlay); the checks only catch regressions (below) |
| Draw calls | under 150 in any view | `tools/checks/browser.mjs` (exact) |
| Triangles drawn | under 300k in any view | `tools/checks/browser.mjs` (exact) |
| Load | under 10 s to playable | `tools/checks/browser.mjs` (local server) |
| Headless frame | reported only | `tools/checks/browser.mjs` prints it: SwiftShader software rendering, it swings with the machine and its load (one run hit 96 ms), not a real-GPU number |

## Measured (House 1 sandbox, step 1, 2026-12-17)

Headless Chromium, SwiftShader, 1280 x 720 window rendered at 853 x 480. Static house merged per material and cut into 8 m chunks
so off-screen chunks are culled.

| View | Draw calls | Triangles | Headless frame |
| --- | --- | --- | --- |
| street (front start) | 62 | 188k | 55 ms |
| back yard | 58 | 182k | 57 ms |
| living room | 37 | 134k | 49 ms |
| kitchen | 35 | 123k | 46 ms |
| garage | 23 | 93k | 34 ms |
| upstairs gallery | 46 | 145k | 54 ms |
| game room | 18 | 76k | 33 ms |

Load to playable: about 0.7-1.1 s on the local server (house1.bin 12 MB, textures 5 MB). House 1 is 188k triangles in all. Looking at the sky alone still draws ~100k triangles in 7.6 ms headless, so the headless time is mostly
pixel fill. Not yet measured on a real integrated GPU: do that by hand with F3 before trusting the 60 fps line.

## With the gun (step 2, 2026-12-17)

Both passes counted (the world, then the arms and gun after a depth clear), the kitchen dummy, the round's marks. The view pass
adds about 7 draw calls (two arm meshes, the gun's body, slide, sight dot and magazine, the flash) and 4k triangles; the dummy,
holes, impact particles, brass and tracers are one draw call each, however many there are.

| View | Draw calls | Triangles |
| --- | --- | --- |
| street | 69 | 194k |
| back yard | 65 | 188k |
| living room | 41 | 126k |
| kitchen | 39 | 127k |
| garage | 30 | 98k |
| upstairs gallery | 51 | 142k |
| game room | 24 | 80k |

Load to playable: about 0.4-0.6 s locally, with the arms (0.6 MB + 0.4 MB sheet) and the two guns (0.6 MB) loaded alongside.

## Shots and colliders (Node, this container)
- A round: about 10 us for the nearest drawn surface, 20 us for every surface along it with materials (186k triangles, own BVH).
  A 1,200 rpm switch is 20 rounds a second: well under a millisecond a second.
- Building the BVH at load: about 230 ms. Walking boxes: 49,300 in a 1 m grid; a body's step tests a few dozen.

## Where the room is
- Triangles: the lot's props (trees, the pickup, plants) are a large share; a lower-poly pass on them is the first lever.
- The 3.2 MB Shops texture serves one arcade cabinet; shrink it if load time matters.
