# Forest Mansion 03 · The portrait stair

![Looking up from the entrance across the runner and under the upper flight](arrival.jpg)

The landing bust now faces the two flights. From the entrance, follow the red runner to the face and turn right to climb. To stay on the ground floor, pass beneath the upper flight beside the brass-banded pier.

## The same view from the top

| [Previous export](https://github.com/masonbdaniels23-design/Licks/tree/ec8c54b9292bfa6145408052bb347df50a3190bf/docs/forest-mansion/stair) | Revised export |
| --- | --- |
| ![Back of the sculpture and straight edge of the old landing rug](back.jpg) | ![Face and the runner turning across the landing](face.jpg) |

Both views use the exported triangle colors from the same camera at x 30.90, y 6.17, z 33.55. The [unlit entrance](after.jpg) and [close detail](bust.jpg) also show what the geometry supplies. The larger views use Blender lighting and a material and normal guided filter to reduce render noise. They omit players, loose loot and moving doors. Runtime lighting and motion still need an in-game review.

![Looking down across both handrails to the portrait alcove](head.jpg)

The original foyer mesh faced the wall. A 144° rotation points it toward the upper flight with a 36° turn toward the entrance. Its new 1.49 m height follows the proportions of the source mesh. The base sits on a stone cap above a brass plaque. The arched inset has a curved field, a projecting surround and a keystone. The plinth now leaves about 1.53 m to the next riser.

### Brass rings and gallery posts

| [Earlier build](https://github.com/masonbdaniels23-design/Licks/tree/57794bce99c799dccee5c9cfc020330f836bf5ea/docs/forest-mansion/stair) | Revised joinery |
| --- | --- |
| ![Handrail through the ring, gap below the cap](joint-before.jpg) | ![Brass ring seated between the cap and the post shoulder](joint.jpg) |
| ![Crowded spindles at the two posts](posts-before.jpg) | ![Both posts with matching bands and even spindle spacing](posts.jpg) |

The old handrail crossed the bottom 10 mm of the brass band and left 19 mm between the band and the cap. Each ring now sits flush under its cap. The level handrail ends against the wood 20 mm below the ring. The two posts beside the alcove have the same band height. Spacing comes from the clear span between post faces, with an equal gap at both ends.

The sloping runs use taller shoulders to keep the uphill ends out of the rings. The two lamp posts at the foot are 140 mm taller to clear the first rail. All 1,735 movement volumes per pairing match the preceding export. The new spindle layout affects individual shot paths.

### Gallery corners

| [Before](https://github.com/masonbdaniels23-design/Licks/tree/556f0ff0dcb2b1fe49f88741651197749a53028b/docs/forest-mansion/stair) | Mitered trim |
| --- | --- |
| ![Notch under the corner post beside the statue](corner-before.jpg) | ![Wood and brass meet below the corner post](corner.jpg) |
| ![Exposed ends viewed from the hall](underside-before.jpg) | ![Continuous molding from below](underside.jpg) |

Both pieces used to stop at the post center. That left a square notch on the outside and overlapping faces on the inside. The six layers of wood and brass now meet on a shared 45° cut at each of the ten gallery turns. At the [stair opening](exit.jpg), the top timber runs all the way under the end posts.

The mesh check compares the vertices on both sides of each joint, tests all four end supports and traces rays against both faces of the corner beside the statue. The flat views use the final export so the joints stay visible in shadow. The wide, lit views show the same miters and posts just before the underside of each end support was closed.

### Clearance at the right gallery rail

| [Previous bracket](https://github.com/masonbdaniels23-design/Licks/tree/eee1e47bf11350a4cd676437c85d3c4c28308aa9/docs/forest-mansion/stair) | Corrected bracket |
| --- | --- |
| ![Gallery edge cuts through the bracket and lamp](sconce-before.jpg) | ![Clear gap between the lamp and the gallery trim](sconce.jpg) |

The bracket originally extended 90 mm into the gallery slab. Both lights moved 270 mm toward the arch and are now 80% of their previous size. The arch is narrower and keeps the same crown height. The right bracket ends at x 32.280 m. The adjacent upper moulding starts at x 32.398 m, leaving 118 mm of clearance. The check measures both fixtures against the gallery and requires an unobstructed view of each lamp and bracket from the top step.

## At the foot

![Widened oak apron, straight carpet and the passage alongside](first-step.jpg)

The [Marble House and Manor references](../refboard/README.md#grand-stair) informed the flared foot, the pause on the landing and the open center. Only the wood widens. The 1.58 m carpet stays on the same axis up the 2.40 m flight. The edging follows the turn, and the brass rods sit in front of the risers. The first flight has 12 rises and the second has 14. Each rise is 175 mm. The runs per step are 270 and 264 mm.

## At the turn

![The upper flight from the half landing with the chandelier above eye level](landing.jpg)

The wheel's lowest point moved from 4.91 to 6.47 m above the hall floor. The lamp brackets face out from the pier, the newel lamps sit in sockets, and the gallery wall has framed panels. Both west ceiling corners now use the ceiling finish. The missing southwest section is closed. The room ceilings remain 4 m clear, the floor assembly measures 550 mm, and the open hall reaches 8.55 m.

![The sculpture seen beneath the raised brass wheel from across the gallery](gallery.jpg)

[kit.mjs](kit.mjs) reads the project's [assembled foyer](../../../assets/maps/ref-foyer/geometry.json). The two lamp posts use Town shafts. The sculpture, pedestal and lights retain the original kit profiles. The remaining posts and rail sections are built to fit each span. [hall.mjs](hall.mjs) builds the architectural details for this room. The paneled cabinets retain the original cover footprints and pickup heights. The 31 recessed window assemblies still use the existing shell openings.

## Checks on the gallery layout

- All three van pairings reached 25 rooms with eight doors, 45 loot positions and four safes. The revised gallery build has 45,171 triangles. The original gallery study had 39,221. Frame time has not been measured.
- [verify.mjs](verify.mjs) checks all 30 rings, 54 handrail ends, level spindle spacing and the orientation of the brows in the exported statue mesh. Rays from the entrance, top and gallery must hit the sculpture. The check also looks for both ceiling corners, centered carpet runs and each Hall and Bridge pickup surface.
- All 36 walk and sprint runs passed across the two flights and underpass in both directions. The grand stair took 286 ticks walking and 173 sprinting at 60 Hz. Of 100 test rays per rail, 74 passed through the lower rail and 72 through the upper. Previously 71 and 72 passed. On the revised flights 17 and 21 hit balusters.
- All 24 loaded returns deposited $750 once. Their times matched the [previous drill](../routes/carry.json). The longest sampled lines remained 24.4 m inside, 29.6 m mixed and 34.1 m overall.
- On the previous lighting layout, six regular BROKE 2v2 rounds with seed 116037 covered both crew assignments at all three starts. Each recorded a deposit and opposing damage. The [440-round study](../routes/README.md) predates the visual pass. Individual safe distances and the Orchard advantage remain open.

## Rebuild

Run from the Licks root with Node 24. The exporter creates local previews and refuses to overwrite an existing directory. Use a fresh name if needed. The live map and importer are unchanged.

```sh
set -e
S=docs/forest-mansion/stair
D=$(mktemp -d)
for pair in eastWest diagonal northSouth
do
  name="fm03-trim-$(echo "$pair" | tr '[:upper:]' '[:lower:]')"
  node "$S/build.mjs" "$pair" "$name" gallery
  node "$S/verify.mjs" "$name"
  node "$S/../routes/carry.mjs" "$name"
  node tools/maps/report.mjs "$name" "$D/$name" --check
  MODE=2v2 LEVEL=regular TIER=broke DETAIL=1 node "$S/../audit/direction-probe.mjs" "$name" 1
done
```

Append `?map=fm03-trim-eastwest&lick&mode=2v2&tier=broke&level=regular` to the local game URL. Substitute `fm03-trim-diagonal` or `fm03-trim-northsouth` for the other starts. Omitting the gallery argument during export keeps the original table on Landing.

For the camera checks, use Blender 4.3 with Cycles.

```sh
FLAT=1 blender -b -P "$S/render.py" -- fm03-trim-eastwest "$D/flat" 928 4 arrival head gallery landing bust
FLAT=1 blender -b -P "$S/render.py" -- fm03-trim-eastwest "$D/close" 900 4 sconce posts joint
FLAT=1 blender -b -P "$S/render.py" -- fm03-trim-eastwest "$D/corners" 840 4 corner underside exit
blender -b -P "$S/render.py" -- fm03-trim-eastwest "$D/lit" 1056 32 head arrival gallery first-step landing
```
