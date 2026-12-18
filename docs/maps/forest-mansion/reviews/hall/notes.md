# The hall and grand stair: review notes

Reference: Synty POLYGON Dark Fantasy Manor, the two-storey hall (PLAN L8).
The built version is THE REFERENCE FOYER (`?map=ref-foyer`, `docs/maps/ref-foyer/README.md`).

## Status (12-18)
The foyer stops at **v2** as the **proportions proof**: greybox first, then the shell, then dressing (the owner, 12-18).
- **Proved:** 3.5 / 3.25 m storeys, 0.35 m slabs, the 6.4 m void, galleries on three sides, a 0.175 m stair turning at a
  landing in front of the two-storey window, and an exporter that takes any layout (8.7k triangles, 8 draw calls).
- **Held for phase 4** (the shell and dressing), not to be done before gate 2.
- **A v3 look pass exists in history, not on main:** commit f346a6e (built before the stop reached the pipeline session, then
  reverted) does notes 1-7: finishes by atlas swatch (the exporter's `swatch`, kept), wainscot and crown, a beamed dark ceiling,
  a runner, art at 2.2-2.6x with picture lights, a gold-hoop chandelier at 5.1 m, a console with urns. Its shots are the
  `-v3.png` pairs in that commit. A start for phase 4.

## Look notes for phase 4 (the mansion lead, against L8, v1 and v2)
In order of impact:
1. **Ceiling:** the white grid tile reads as an office. Use dark timber, or a plain dark ceiling with beams.
2. **Walls:** Town's slate blue with white trim reads suburban. Use two bands: a dark wood wainscot to about 1.1 m
   (Shops `SM_Bld_Trim_Wall_*`), a deep warm colour above (walnut, oxblood or bottle green, from atlas swatches), and a crown.
3. **Balusters:** dark wood like the rail, not white sticks (the same piece on another atlas swatch).
4. **Floor:** dark wood planks, not terracotta; a big patterned rug under the group; a runner up the stair.
5. **Art:** the frames are too small for the walls. Use fewer frames at 2.5-3x as gilt frames, centred at 1.4-1.7 m, with one
   big focal piece the stair climbs toward. Put the moon gallery's art wall, with picture lights, on the gallery wall facing
   the window (A13).
6. **Chandelier:** L8's focal point. Give it more arms and hang it lower, at the gallery's eye height.
7. **Furniture:** the black Town sofa and armchairs read as holes. Use warmer pieces; put a console with candles and plants in
   urns at the stair's foot. The galleries carry furniture too: a bench facing the void, a console with a lamp, a runner.
8. **Heist's pillars** read as black boxes (v2 swapped them for Town newel posts drawn up to the ceiling).

ChatGPT's critique goes below this line when the shell reaches this room.
