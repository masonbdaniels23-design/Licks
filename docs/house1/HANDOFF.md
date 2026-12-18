> **Superseded 12-18:** House 1 is now Synty's demo house as built (`README.md`); this documents the composed house it replaced.

# Claude Code handoff for LICKS House 1

Start from `astra/house1-layout` in `masonbdaniels23-design/Drill-CIty`. The latest geometry pass is commit `5973f33e`. Read [the layout report](HOUSE1_LAYOUT.md) for routes, exceptions, owner questions and reproduction commands.

The owner wants a believable family home fortified in 20 minutes, intentional walkways and clean stair joints. Review [the front guard](renders/after-front-guard.png), [rear return](renders/after-rear-return.png), [front descent](renders/after-front-descent.png) and [rear descent](renders/after-rear-descent.png) before changing placements. Show review images inline when possible.

The front guard now spans the full opening. The rear stair meets the west wall and uses a paired post return. Keep the 3 m rise, at least 2 m headroom and 1 m clear walking routes. The TV room's walk past the coffee table measures 1.40 m. Static checks passed. Door swings, climbing and player collision remain untested.

For layout edits, change `tools/licks/compose_house1.py`, regenerate the JSON and renders, then run `tools/licks/measure_house1.py`. A fresh checkout needs the before render to populate the ignored vertex cache. Keep changes within `tools/licks/` and `docs/house1/`. Leave runtime, incoming assets, colliders and light baking alone pending owner approval. No PR.

## Claude review, 12-17

Reviewed the marked plans, the four stair renders, the rear flight, living, dining, office, garage and outside, and the
measurements. The composer reproduces this layout byte for byte from a fresh checkout (after the before render fills the vertex
cache; `pip install scipy` if missing).

- **Stair joints:** the front guard, the rear return and both descents read clean. No change.
- **The fallen floor lamp** by the rear flight lies 18 cm off its east stringer, along its lower 1.7 m, not across the foot
  (only the dining render's angle makes it look that way). Left as it is.
- **Changed: paired starts.** The route table showed each bag had a 7 s rush from the near start (yard to office and kitchen up
  the rear stair and through the deck door, street to garage through the roll-up) against 10-13 s from the far one. Each bag
  in `markers.json` now names its attackers' start (`attackers`): office and kitchen from the front, garage from the back.
  `measure_house1.py` prints the paired times. No geometry moved: `layout.json` is unchanged.
- Owner question 1 is answered by the pairing (to confirm in play). Question 2: the owner keeps the garage's diagonal open. Question 3 (the bath's two openings) waits for the fun test.
- **Changed (owner, 12-17): the double bedroom is the TV room.** The rear stair rose beside a bed. Now a couch backs onto the
  stair rail facing a TV on Town's smaller console (`SM_Prop_TVCabinet_02_Combined`, appended to the base by
  `extract_house1.py`: the demo's 2.9 m one closed both doorways to the study), with a coffee table and an armchair. The study
  loses its dresser, TV and loveseat; an arcade cabinet from POLYGON Shops stands where the loveseat was. The Shops pack needs a
  second link: `ln -s "../../assets/incoming/Humble Bundle/Synty Shops Pack/POLYGON_Shops_SourceFiles_v5/SourceFiles/Shops"
  .verify/unity/shops`. The arcade was tried in the TV room first; it closed the way in from the office, then the study's door.

## The upstairs rebuilt, rooms first (Claude, 12-17)

The owner found the first upstairs pass (the open TV room, the walls standing free, the TV console mid-floor, an outdoor chair)
unacceptable. The rebuild, in order:

1. **Rooms before furniture.** The demo's own partitions are restored (x -2.6 whole, x 1.6, z -17.5), the bath's partition keeps
   its two demo bays swapped end for end, and the bath gets a second door bay on x -2.6. No wall has a free end. The well of the
   rear stair runs to the bath's partition and its guard dies into it. Rooms: game room (west, with the rear stair: a bonus
   room's back stair), Jack-and-Jill bath, bedroom (the bag), kids' room, gallery. Interior door leaves removed.
2. **Furniture from the demo as shipped**, then a few pieces dragged for cover. Moved pieces are flush with their new wall at
   the demo's gap (`flush()` in the composer); `follow()` moves a part with its parent.
3. Review tools: `tools/licks/plan_slice.py` draws a true plan (a section at chest height through the walls; the old top-down
   render cannot show partitions, which have no top faces). `house-views.mjs` labels `shell` (upstairs with no props), `rooms`
   (the same eye views furnished) and `demo` (the demo's own rooms as shipped, at eye height). Research behind it:
   `research_notes/LICKS house upstairs/` (real house layout rules, how shooters lay out house upstairs, furniture, the GitHub
   skills survey).

## The lot (Claude, 12-17)

The custom 30 m plot and its spawn screens are replaced by the demo's own lot round House_01, curb to curb (x -15..15,
z -40..0, the owner's square), imported by `compose_house1.py` from the demo's placements (pieces outside the House_01 group whose
middle lies in the square, less the roads and the house pieces the demo keeps outside the group, and less anything inside the
house's walls). Outside it a flat grey plane; markers.json `lot` is the play edge. The audit now checks only our placements: a piece
still exactly where the demo ships it is marked `asShipped`, and two such pieces are not tested against each other. The front
garden's gate is swung open. Bushes are walk-through foliage in the route measurements.

## The back corner (Claude, 12-17)

The owner asked for a way from the back yard to the side path (from the back yard the front door was a 53 m walk round the
garage): first a gate, then "just put a gap in the fence so the walkway is clear, no gate", then "just open this part" (drawn on the
view from the deck). The board fence's bay from the side path to the back yard (z -25, x -10..-7.5) and the back yard's west fence's
first bay (x -10, z -27.5..-25) are left out. In the corner: the double raised bed cut to Town's single box at its south end, 20 cm
further south (its north half's plants dropped, the rest moved with it), and a copy of the deck's own concrete steps on the deck's
west side (up to the deck by the back door: a 36 cm step with no stairs would not read as real). The audit treats the lot's flat
lawn tiles as ground. Back yard to the front door 40 m, to the living window 17 m; front to the back door 40 m. Views:
`after-back-gap-path`, `after-back-gap-yard`, `after-back-gap-deck`.

## Defenders start by the bag (Claude, 12-17)

The owner's call: the defenders start by whichever bag is in play. Each bag spot in markers.json carries its own `defenders` start,
1.8-2.6 m of walk from the bag, chosen by rule: hidden from every entrance's sample at standing eye height where the room allows
(the kitchen's; the garage's is seen only from the roll-up; upstairs both the bedroom's doorways see the whole room standing), then
as far from the entrances as that leaves. `starts.defenders` is gone. The measure walks from each bag's own start (the Defenders row:
2.21 / 1.85 / 1.81 m) and reports which entrances see each ground-floor start. Fixed on the way: the marked plans framed themselves
on every item, the grey ground plane included, while the plan renders leave it out, so since the lot came in every marker sat off
its spot; they share the renders' framing now. The window climbs were also drawn twice (as 5 / 6 and as a stale "C").
