# Forest Mansion 03 · The portrait stair

**Latest route test** · [Gallery pickup, loaded returns and 440 bot rounds](../routes/README.md)

![The entrance at standing eye height, looking up past the newel lamps and the landing bust](arrival.jpg)

**Keep the turn and the open rail.** The red runner starts before the first tread and disappears around the bust. From the door you can follow the climb, see the underside of the gallery and spot a second route beneath the stairs. The pier on the right masks the shot toward the east yard.

## Same camera, no study lighting

| Previous blockout | Current export |
| --- | --- |
| ![Previous straight flight](before.jpg) | ![New stair with the colored geometry alone](after.jpg) |

Both cameras stand at x 24.53, y 1.62, z 31.25 with the same aim and lens. The comparison shows triangle colors directly. The larger images use Blender lighting on exported geometry. The game uses its own lighting. All views omit moving door leaves and players. The close, top and gallery studies predate the final window inserts and the cover changes in Keys and Silver. The stair geometry is the same.

## From the bottom

![A close look up the runner at the turn, with the upper flight spanning the passage](first-step.jpg)

The [Marble House and Manor references](../refboard/README.md#grand-stair) shaped different parts of this view. Marble House suggested the flare at the foot, the carpet, and a pause at the landing. The Manor hall suggested keeping the flight against the wall and leaving a large open center. The bust and arch identify the turn from either floor. The plinth sits against the wall, leaving about 1.73 m of landing depth in front of it.

The first three treads widen toward the entrance. The carpet is 1.58 m wide on a nominal 2.40 m flight. The two runs use 270 and 264 mm goings. The 2.40 m square landing is 2.10 m above the hall. A plain enclosure around the straight service stair keeps it visually distinct.

## Looking down

![The landing sculpture from the head of the stairs](head.jpg)

A head-on view keeps the bust visible between the two sides of the gallery. A regression check fires 100 short rays halfway up each sloping rail. On the lower run 74 cross a gap and 20 hit a spindle. On the upper run 72 cross a gap and 21 hit a spindle. The remaining rays meet other parts of the rail. The guards still stop a player from walking off the side.

## From the gallery

![A suspended brass wheel above the open floor, with the landing across the void](gallery.jpg)

The gallery carries the same posts and balusters around the opening. The chandelier hangs over open space, clear of the walking surface. It overlaps the bust at this camera angle. Check the view in motion before deciding whether to lift it or reduce its diameter.

| Dimension | Built value |
| --- | ---: |
| Clear height in standard rooms, both floors | 4.00 m |
| Floor assembly above that clearance | 0.55 m |
| Upper walking surface above ground | 4.55 m |
| Open hall to ceiling plane | 8.55 m |
| Grand stair | 12 + 14 rises at 175 mm |
| Service stair | 26 rises at 175 mm |

This study replaces the previous height targets for 03. The 550 mm assembly was a design choice. A narrow fascia and projecting mouldings give its edge a shadow line. Standard room clearances are measured to the underside of the slab. The stairwell has beams and a hanging fixture below its ceiling plane.

### What comes from the kit

[kit.mjs](kit.mjs) reads the project's [assembled foyer](../../../assets/maps/ref-foyer/geometry.json) and checks the mesh names. Town rail sections follow the slope while the balusters stay vertical. Town newels, the Heist bust and pedestal, and the lamp meshes preserve their recognizable profiles. The stair, landing, carpet, framing and brass wheel are built for this span in [hall.mjs](hall.mjs). Material colors are approximate. The export does not need additional FBX files or a copy of the Manor scene.

All 31 glass openings keep their own glass and receive recessed wood frames. The 180 mm deep outer frames sit inside the 200 mm wall panels. Each center bar is 65 mm wide. They affect shot traces. The original generic window heights remain a shell task.

## Play checks

The final export has 39,221 triangles. The game's loader opened eight doors, reached 25 rooms, and built 45 loot spots and four safes for each pair. [verify.mjs](verify.mjs) ran the actual player controller at 60 Hz on both stairs and under the return, both directions, walking and sprinting. **36 of 36 completed.** On the marked grand stair route the walk took 4.77 seconds and the sprint 2.88 seconds. These are center paths with no opponents.

Reversing the service stair gives Orchard a shorter route upstairs. Closing the end of its enclosure cuts a 44.1 m line through Dining. A cabinet inside Keys breaks the remaining 39.1 m angle into the new passage. In all three final reports the longest sampled lines were 24.4 m inside, 29.6 m mixed and 34.1 m anywhere. The report treats glass as open. It samples headings and can classify a point between rooms as outside.

| Van pair, in order | Mean to all loot (m) | Mean to upstairs loot (m) | Mean to safes (m) |
| --- | ---: | ---: | ---: |
| Orchard / Gatehouse | 31.6 / 31.9 | 47.5 / 46.5 | 27.9 / 33.5 |
| Garden / Service | 33.2 / 33.6 | 48.0 / 50.1 | 36.3 / 30.0 |
| Motor / Fountain | 29.3 / 32.3 | 41.2 / 49.0 | 31.7 / 27.0 |

**Still open.** Motor has a 7.8 m upstairs advantage over Fountain, outside the 15% target. Individual safe walks miss the 10% target. In particular, Keys is 15.1 m from Orchard and 37.0 m from Gatehouse. Test changes to the approaches before moving the stair again. The En Suite is still a dead end. Two side-swapped 2v2 rounds with regular bots, broke loadouts and seed 116037 produced first hits at 15.1 and 29.5 seconds and first banks at 50.5 and 41.9 seconds. This only checks round flow. Human readability, performance and balance need playtesting.

## Rebuild

Run from the Licks root with Node 24. This creates local previews under assets/maps and leaves the live map and importer untouched. The exporter refuses to overwrite a folder. Supply a fresh fm03- name as the second argument for another iteration. Visitor cars use baked proxy shapes. The vans retain the perimeter positions and stock game bodies.

```sh
S=docs/forest-mansion/stair
D=$(mktemp -d)
for pair in eastWest diagonal northSouth
do
  name="fm03-stair-$(echo "$pair" | tr '[:upper:]' '[:lower:]')"
  node "$S/build.mjs" "$pair" &&
    node "$S/verify.mjs" "$name" &&
    node tools/maps/report.mjs "$name" "$D/$name" --check || exit 1
done
MODE=2v2 LEVEL=regular TIER=broke DETAIL=1 node "$S/../audit/direction-probe.mjs" fm03-stair-eastwest 1
```

Append `?map=fm03-stair-eastwest&lick&mode=2v2&tier=broke&level=regular` to the local game URL. For the other starts substitute `fm03-stair-diagonal` or `fm03-stair-northsouth`. The original plan converter alone produces the older blockout. Use the generator above for the new geometry.

Optional camera checks with Blender 4.3 and Cycles follow. Generate the previous blockout once if it is absent.

```sh
A=docs/forest-mansion/audit
test -d assets/maps/fm03-eastwest-original || node "$A/playtest.mjs" eastWest original
FLAT=1 blender -b -P "$S/render.py" -- fm03-eastwest-original "$D/before" 928 4 arrival
FLAT=1 blender -b -P "$S/render.py" -- fm03-stair-eastwest "$D/after" 928 4 arrival
blender -b -P "$S/render.py" -- fm03-stair-eastwest "$D/lit" 1024 88 arrival first-step gallery head reverse
```
