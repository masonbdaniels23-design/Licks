# How Synty dresses interiors: its pack demo images, read for THE FOREST MANSION (LICKS)

**How these notes were made.**
- The store's product list came from `https://syntystore.com/products.json` (230 products, pages 1-6), fetched with curl.
- Each pack's images are its Shopify product images on `cdn.shopify.com`. I downloaded 455 images from 20 product pages at 640 px wide.
- I looked at every image as a contact sheet, and at the interiors at full size.
- Every image cited below is one I looked at. `#n` is the image's place in the product's image list, counting from 0, in the store's order.
- Piece names in `SM_...` form are names from our own packs, matched by eye. Pieces in packs we don't own are described by what they look like and marked *(not owned)*.
- Prop counts and densities are my counts off the frames, rounded. They are not measured from the scenes.
- **Sizes of our own pieces are measured.** I read each FBX's vertex bounds with a small binary-FBX reader (Town, Shops and Gang Warfare pieces are in centimetres; Heist and City pieces in metres).
- Prices are the store's list prices on 2026-12-18, in USD. Nothing was bought.
- **POLYGON Generic is not sold on the store.** It ships inside the other packs (`PolygonGeneric` / `POLYGON_Generic_SourceFiles_v3` in Town, City, Heist, Battle Royale and Construction), so it has no demo images.
- **Battle Royale and Construction show no interiors worth studying.** Their images #1-8 are aerial maps, yards and a timber-frame house under construction.
- **No "POLYGON Mansion", "Hotel" or "Luxury House" pack exists** among the 230 products. Mansion content is spread across Horror Mansion (Victorian), Dark Fantasy Manor (a gothic manor that needs two other packs), Casino (modern luxury suites, a lounge and a bar) and Palm City (a villa exterior).

---

## 1. Staircases (the owner's priority)

### 1.1 Every staircase in Synty's store photos

| # | Pack / image | Shape | Width (estimated off the frame) | What surrounds it |
|---|---|---|---|---|
| S1 | **Horror Mansion #2** (not owned), the entrance hall - https://cdn.shopify.com/s/files/1/2231/6843/products/Screenshot_06_f0ba5a92-378d-451d-a66f-06d6ad803be5.png | **Straight grand flight to a half landing, then it returns** (the upper flight turns back along the hall's side wall to the floor above). About 14 risers to the landing. | About 2.5-3 m (a character's shoulders are about a fifth of it) | **Landing:** a large portrait in an ornate frame on the landing wall, on the flight's axis. **Railings:** a heavy carved newel post (about 1.5 m, with a cap finial) at the bottom, turned balusters, a moulded handrail, an open string with a panelled side. **Treads:** a carpet runner held by stair rods. **Walls:** damask wallpaper over a dark wainscot, which steps up with the stair. **Light:** a crystal chandelier hangs in the stairwell, in the top right foreground; cold light from the hall's door. **Ceiling:** the hall is double height, and the upper floor's edge is seen over the landing. **Camera:** low at the stair's foot, a little off the axis, looking up the flight. |
| S2 | **Horror Mansion #16 / #17** (not owned), the character line-up's backdrop - https://cdn.shopify.com/s/files/1/2231/6843/products/LayoutChr_02.png, https://cdn.shopify.com/s/files/1/2231/6843/products/LayoutChr_01.png | **Imperial / split stair**: one wide central flight up to a landing, then two flights back up either side. | The central flight is about 3-4 characters wide (about 3 m) | **Landing:** a stained or arched window centred on it. **Walls:** dark panelled walls with framed portraits on both sides. **Railings:** turned-baluster balustrades on both side flights. **Light:** dim, coming from the landing window and wall sconces. |
| S3 | **Dark Fantasy Manor Map #3** (not owned), the two-storey hall - https://cdn.shopify.com/s/files/1/2231/6843/files/ImageSequence_007_0004.png | **L / along-the-wall stair**: it rises along one wall of a double-height hall to a **gallery that runs round the void**. | About 1.8-2 m | **Landing:** the gallery itself, its balustrade of turned balusters wrapping the void on three sides. **Treads:** a Persian runner. **Walls:** framed paintings at both levels; a mounted head on the upper wall. **Light:** a crystal chandelier hung in the void at gallery height, a second chandelier further back, candle sconces, candelabras on a console at the foot. **Ceiling:** dark timber. **Furniture:** a grand piano in the lower right corner and a console with candles in the foreground. **Camera:** on the gallery's top step, looking down and across the void, so both floors are in one frame. |
| S4 | **Town #4** (owned), the living room - https://cdn.shopify.com/s/files/1/2231/6843/products/Screenshot_16.png | **Straight house stair against a side wall**, open to the living room. | About 1.5 m (our `SM_Bld_House_Interior_Stairs_01`, below) | **Railing:** a white stick-baluster rail on its open side (`SM_Bld_House_Interior_StairsRail_*`), a square newel at the bottom (`_StairsRail_Post_01`). **Walls:** a framed picture beside the flight. **Ceiling:** a soffit closes over the stair (`SM_Bld_House_Interior_Stairs_Ceiling_01`). **Floor:** the stair lands straight into the room by a doorway, with no hall in between. |
| S5 | **Heist #2** (owned), the bank lobby - https://cdn.shopify.com/s/files/1/2231/6843/products/Screenshot_03_63c664bd-5d76-40f9-a312-0219e040f3db.png | **No stair in frame.** A mezzanine runs across the back of a two-storey lobby behind a glass balustrade (`SM_Env_Railing_Glass_01`). | - | Shows how the upper floor reads from below: a continuous railing line at about 4 m, with windows above it. |
| S6 | **Office #10** (not owned), the floor-plan cutaway - https://cdn.shopify.com/s/files/1/2231/6843/products/Screenshot_10_4869d649-f2ed-46ab-a0f8-a23a0a3357f4.png | **U (switchback) stair in its own stairwell room** beside the lift lobby. | About 1.2 m a flight | **Walls:** walled in, with a door to it. In Office #4 a STAIRS sign hangs by that door. This is the service stair, not a show stair. |
| S7 | **Nightclubs #8** (not owned), the club cutaway - https://cdn.shopify.com/s/files/1/2231/6843/products/screenshot_008.png | **Curved / sweeping stair** from the floor to a mezzanine. | About 2 m | **Railing:** a glass balustrade lit from below with neon. It is the room's showpiece, placed in the open floor and not against a wall. |
| S8 | **Shops #3** (owned), the mall atrium - https://cdn.shopify.com/s/files/1/2231/6843/products/Screenshot_13_58b53e9e-b737-42c7-9ce9-e2a8e1988f7a.jpg | **Twin escalators** side by side from the ground to the upper balcony. | About 1.2 m each | **Railing:** the upper floor's balcony rail (`SM_Bld_Balcony_Railing_01`) runs the atrium's whole length. **Surroundings:** a fountain and planters in the void below, skylights over it. The same "upper floor wraps a void" idea as S3. |

**What the photos agree on, for a mansion stair:**
- The stair sits **in a double-height space** (S1, S2, S3), not in a corridor. The upper floor's edge (a gallery or landing balustrade) is visible from the bottom.
- It **turns at a landing**, and the landing faces the hall. On that landing sits **one framed focal object**, centred on the flight: a portrait (S1) or a window (S2).
- A **heavy newel post** stands at the bottom, with **turned or stick balusters** and a **runner** on the treads.
- A **chandelier** hangs in the void beside or over the stair (S1, S3).
- The walls along the stair carry **paintings at both levels** (S2, S3). The wainscot steps up with the flight (S1).
- **Furniture marks the stair's foot**: a console with candles (S3), a piano (S3), a newel lamp. Synty never leaves the foot of a grand stair bare.
- The house's other stairs are different: walled-in **service U stairs** (S6) or simple **straight flights against a wall** (S4).

### 1.2 The stair, railing and baluster pieces we own (measured)

Sizes are bounding boxes, width x run x rise, in metres. "Run" is the horizontal depth along the flight.

**Stairs**

| Piece (pack, path) | Shape | Size | Notes |
|---|---|---|---|
| `SM_Bld_House_Interior_Stairs_01` (Town, `Synty-town-pack/PolygonTown/Models/Buildings/`) | **Straight** | 1.50 wide x 4.00 run x 3.00 rise | 16 risers of 18.75 cm, 25 cm treads (about 37°). Town's storey is 3.0 m. |
| `SM_Bld_House_Interior_Stairs_03` (Town) | **U / switchback** | 2.51 x 2.51 footprint, 3.00 rise | Two flights about 1.18 m wide. A half landing across the full 2.5 m at 1.5 m up. The second flight returns alongside the first. |
| `SM_Bld_House_Interior_Stairs_02` (Town) | **U / switchback, two storeys** | 2.50 x 2.50 footprint, 5.90 high | The U carried up a second storey: one stairwell through two floors. |
| `SM_Bld_House_Interior_Stairs_Ceiling_01` (Town) | Stair soffit / ceiling | 2.50 x 5.00, from 2.90 to 5.90 high | Closes the ceiling over a stairwell. |
| `SM_Bld_House_Interior_Stairs_WallGap_01` / `_02` (Town) | Wall infill beside the flight | `_01`: 1.13 long x 0.92 high; `_02`: 2.50 long, from 0.90 to 2.90 high | Fills the triangle between the flight and the wall. |
| `SM_Bld_Base_Stairs_01` (Generic base kit: Town, City, Heist, Shops, Constr, BR) | **Straight** | 2.50 wide x 2.50 run x 1.50 rise | 8 risers, about 31°. Two in a row with a landing gives a 3 m storey. |
| `SM_Bld_Base_Stairs_02` (Generic) | **U / switchback** | 2.50 x 2.50 footprint, 3.00 rise | Like Town `_Stairs_03`: flights about 1.25 m wide, a half landing at 1.5 m. |
| `SM_Bld_Base_Stair_Half_01` / `_Stair_Quarter_01` (Generic) | Short straight runs | 2.50 wide; `_Half_01` 1.25 run x 0.75 rise; `_Quarter_01` 0.63 run x 0.38 rise | For steps up into a sunken room, a raised dais or a landing. |
| `SM_Bld_Base_Stairwell_Wall_01` (Generic) | Stairwell wall | 2.50 long x 1.50 high | |
| **`SM_Env_Stairway_01`** (Heist, `hiest/POLYGON_Heist_SourceFiles_v5/FBX/`) | **Wide straight flight** | **5.02 wide x 5.00 run x 3.27 rise** | **Our only wide stair**, sized like a grand flight (about 33°). It is the bank's main stair (Heist layout #12, https://cdn.shopify.com/s/files/1/2231/6843/products/layout04.png). |
| `SM_Env_Steps_01..04`, `SM_Env_Steps_Edge_01` (Heist) | Exterior entrance steps | 5.00 x 5.00 x 1.00; the edge piece 5.00 x 0.41 x 1.08 | The bank's front steps, for the mansion's porch. |
| `SM_Bld_Walkway_Stairs_01..03` (Gang Warfare) | Industrial steel stair | 1.5-3.1 wide, about 3.9 run x 3.0 rise | Warehouse catwalk stair, with rails built in. For the garages, not the house. |
| `SM_Bld_Apartment_Stairs_01..03`, `_Corner_01`, `_Planter_01/02` (City) | Exterior stoop | About 5 wide x up to 10 run, from -1.5 to +2.5 m | Brownstone stoops with planters. Could serve as a terrace or garden stair. |
| `SM_Bld_House_DeckSteps_01`, `SM_Bld_House_Concrete_Steps_01` (Town) | Exterior steps | - | Porch and deck steps. |

**Railings, balusters, newels and side panels**

| Piece | Size | Use |
|---|---|---|
| `SM_Bld_House_Interior_StairsRail_Left_01` / `_Right_01` / `_Right_01_Alt` (Town) | 4.00 long along the flight, top of rail about 4.2-4.5 m at the high end (rail about 1.2 m over the nosing) | Raking stick-baluster rail for `_Stairs_01`. |
| `SM_Bld_House_Interior_StairsRail_02` / `_03` (Town) | 2.50 x 2.50, up to 3.6 / 3.9 high | Wrap-around rails for the U stairs (`_Stairs_02` / `_03`), landing included. |
| **`SM_Bld_House_Interior_StairsRail_Post_01`** (Town) | 0.15 x 0.15 x 1.18 high | **The newel post.** Use two at a grand stair's foot. |
| `SM_Bld_House_Interior_Rail_01` / `_04` (Town) | `_01` 2.50 long, `_04` 0.97 long, 1.24 high | Level landing / gallery balustrade with sticks. |
| `SM_Bld_House_Interior_Rail_02` / `_03` (Town) | 0.17 x 0.25 x 1.24 high | Rail posts and ends. |
| `SM_Bld_House_Interior_StairsSide_02` / `_Left_01` / `_Right_01` (Town) | 2.5-4.3 long x 2.3-3.5 high x 0.11 thick | Closed string / panelled side of a flight. |
| `SM_Bld_House_Interior_StairsWall_02` / `_Left_01` / `_Right_01` (Town) | 2.5-4.0 long x 4.1-4.9 high | Full wall along a flight. |
| `SM_Env_Railing_01` (Heist) | 5.00 long x 1.05 high | Bank's solid / metal balustrade for a mezzanine. |
| `SM_Env_Railing_Glass_01` (Heist) | 4.86 long x 0.85 high, glass | Modern glass gallery rail (Heist #2). |
| `SM_Bld_Balcony_Railing_01` (Shops) | 2.50 long, 1.13 high over the floor (it hangs 0.57 m below it as a fascia) | The mall's upper-floor rail (Shops #3). The fascia covers the floor slab's edge over a void. |
| `SM_Bld_Balcony_Railing_Corner_01` / `_02` (Shops) | about 0.2 x 0.2 x 1.13 | Its corners. |
| `SM_Bld_Railing_01` / `_Half_01` / `_Beam_01` (Shopping Plaza, `Humble Bundle/.../ShoppingPlaza/FBX/`) | `_01` 2.50 long, `_Half_01` 1.16 long, 1.03 high; `_Beam_01` is a 0.26 m post, 1.22 high | Simple modern rail. |
| `SM_Bld_House_Interior_Stairs_Ceiling_01` (Town) | listed above | |
| `SM_Bld_Walkway_Rail_01..03` (Gang Warfare) | 3.07 / 1.20 long, 1.20 high | Steel. Garage only. |
| `SM_Bld_House_Deck_Rail_01`, `_Rail_End_01`, `SM_Bld_House_DeckRail_01` (Town) | - | Exterior deck rails, for the loggia. |

**What we lack for a grand stair** (Horror Mansion has all of these, #2 and #21):
- turned balusters (Town's are square sticks);
- a carved newel with a finial;
- a curved or wide-return flight;
- a stair runner (we could lay a Town or Heist rug texture on the treads as a decal).

**The most Synty version we can build today:** Heist's 5 m `SM_Env_Stairway_01` as the main flight to a half landing. Then two Town `SM_Bld_House_Interior_Stairs_01` flights (1.5 m) returning either side up to the gallery, which makes an imperial stair like S2. Town `_StairsRail_Post_01` newels at the foot. Town `_Interior_Rail_01` balustrades along the landing and gallery, or Heist `SM_Env_Railing_Glass_01` for a modern lodge look.

---

## 2. What each pack's demo images teach

### 2.1 POLYGON Town Pack (owned) - https://syntystore.com/products/polygon-town-pack ($49.99)

The pack we will lean on most for a house interior. Two interior shots, both of the demo's `SM_Bld_House_Preset` house.

**#4, the living room** - https://cdn.shopify.com/s/files/1/2231/6843/products/Screenshot_16.png
- **Room and anchor:** a family living room anchored on the TV wall. A long, low `SM_Prop_TVCabinet` carries a `SM_Prop_Television_Flat`, with a `SM_Prop_CoffeeTable` in front. Two `SM_Prop_Couch` face the TV in an L.
- **Density:** about 25 props in roughly 5 x 6 m, about 0.8 a square metre. About 8 big pieces and 17 small ones.
- **Walls:** flat slate blue-grey paint with a white skirting and a white crown. `SM_Prop_Art` canvases hang at eye height. Curtains (`SM_Bld_House_Window_Curtains`) on every window. An air-con unit sits high on the wall.
- **Floor:** a warm terracotta carpet tone, with no rug.
- **Lighting:** a warm `SM_Prop_LampStanding` in the back corner, against cool walls.
- **Clutter:** the coffee table carries a fruit bowl (`SM_Prop_FruitBowl`), remotes and a phone. The cabinet carries a console, a DVD stack and a speaker. Each surface has a cluster of 3-5 things.
- **Framing:** at seated head height (about 1.1 m), over a seated man's shoulder. The dark near couch frames the bottom corners.
- **Stairs, ceiling:** S4 above. The ceiling is in frame, with a soffit and the air-con unit.

**#5, the kitchen and dining room** - https://cdn.shopify.com/s/files/1/2231/6843/products/Screenshot_17.png
- **Anchors on two depths:** in front, the `SM_Prop_DiningTable` with six `SM_Prop_DiningChair`. Along the back wall, the kitchen run: `SM_Prop_Kitchen_Counter`, `_CounterSink`, `SM_Prop_Oven`, `SM_Prop_Kitchen_Extractor`, `SM_Prop_Kitchen_Fridge`, and `SM_Prop_KitchenCabinet` upper units.
- **Density:** about 40 props in roughly 6 x 7 m, about 1 a square metre.
- **Walls:** pale green-grey paint with white upper cabinets and a picture between them.
- **Floor:** a black-and-white checker tile in the kitchen zone. Warm flooring with an oval `SM_Prop_Rug` in the dining zone. **The floor change divides the zones; there is no wall between them.**
- **Lighting:** two three-arm pendants (`SM_Prop_CeilingLight`) hang low over the table, and a standing lamp stands by the window.
- **Clutter:** the table is set with a cake, plates, glasses, bottles and a fruit bowl. The counters carry a toaster, a coffee machine, a microwave, jars and a `SM_Prop_PotPlant`. A fruit bowl sits big and close in the foreground.
- **Framing:** standing eye height (about 1.6 m), from a corner, on a wide lens. A grid ceiling is in frame.

**Layout sheets #13-19** (e.g. https://cdn.shopify.com/s/files/1/2231/6843/products/Layout_05_d8b9f882-ae09-4381-941b-ef0e0c83797d.png, https://cdn.shopify.com/s/files/1/2231/6843/products/Layout_07_73c47df1-2314-41f3-bf87-c6000238ce62.png, https://cdn.shopify.com/s/files/1/2231/6843/products/Layout_08_dd5bbb6b-3192-448e-b337-49e86d638ebb.png):
- Shown: art frames, a ceiling fan, clocks, an upright `SM_Prop_Piano`, a `SM_Prop_Fireplace`, beds (double, single, bunk), dressers, wardrobes, a claw-foot bath, rugs, checker and terracotta floor tiles.
- **Lesson:** a whole suburban house, but suburban. There is no chandelier, grand stair, column or carved trim.

### 2.2 POLYGON Shops Pack (owned) - https://syntystore.com/products/polygon-shops-pack ($199.99; bundled with the Shopping Plaza map at https://syntystore.com/products/polygon-shops-and-shopping-plaza-map-bundle, $219.99)

- **#10, the hunting store** - https://cdn.shopify.com/s/files/1/2231/6843/products/Screenshot_06_f68cf6d1-740f-4196-9b82-863357fd752b.jpg
  - A wood-panelled hall seen from a high corner.
  - **A centrepiece on a round plinth in the middle of the floor**: a bear on rocks (`SM_Prop_Bear_Statue_01`, `SM_Prop_Shop_Plinth_*`).
  - Deer heads hang high on every wall in an even rhythm, kayaks above them.
  - **Lesson for the hall and library:** one centrepiece in the middle, plus a rhythm of wall-mounted things above head height, makes a room read as designed.
- **#12, the salon** - https://cdn.shopify.com/s/files/1/2231/6843/products/Screenshot_11_e7560dac-8cc3-41ec-b6b3-20125f7df76e.jpg. A checker floor with **a runner rug down the middle**, shelving cubes, mirrors and shaded pendants (`SM_Prop_Lighting_Ceiling_Shaded`).
- **#17, the music store** - https://cdn.shopify.com/s/files/1/2231/6843/products/Screenshot_16_23a48abd-0a41-49b3-9678-c1b4c838627a.jpg.
  - Guitars hung in a grid, a drum kit on a low stage, amps and a wood floor.
  - Pieces: `SM_Prop_Music_Drums_Kit_01`, `SM_Prop_Music_Electric_Guitar_*`, `SM_Prop_Music_Framed_Record_01`, `SM_Prop_Music_KeyBoard_01`.
- **#18, a cutaway of five shops** - https://cdn.shopify.com/s/files/1/2231/6843/products/Iso_03.jpg. Its top right is **a small bar**, all owned:
  - a counter on one wall (`SM_Prop_Bar_Bench_01`, `_Corner_01`);
  - a bottle shelf behind it (`SM_Prop_Bar_Shelf_01`, `SM_Prop_Bar_Bottle_*`);
  - stools (`SM_Prop_Bar_Stool_*`);
  - a dark floor.
- **#31, the bar layout sheet** - https://cdn.shopify.com/s/files/1/2231/6843/products/Layout_02.jpg. **#39, the furniture layout sheet** - https://cdn.shopify.com/s/files/1/2231/6843/products/Layout_16.jpg.
- **#3, the atrium** - S8 above.
- **Lesson:** Shops has our best **wall trims** and **light fittings**:
  - wall trims: `SM_Bld_Trim_Wall_Low_*`, `_High_*`, `_Block_*`, `SM_Bld_Trim_Ceiling_*`;
  - light fittings: 14 ceiling bars, 6 shaded pendants, recessed lights, caged and cable bulbs.

### 2.3 POLYGON Heist Pack (owned) - https://syntystore.com/products/polygon-heist-pack ($29.99)

- **#2, the bank lobby** - https://cdn.shopify.com/s/files/1/2231/6843/products/Screenshot_03_63c664bd-5d76-40f9-a312-0219e040f3db.png. Our nearest owned double-height hall:
  - a mezzanine behind `SM_Env_Railing_Glass_01`;
  - square `SM_Env_Pillar_Interior_*` columns on a grid, framing the shot;
  - **a black-and-white checker floor with a red runner on the axis** (`SM_Prop_Rug_*`);
  - brass `SM_Prop_RopeBarrier` posts;
  - **busts on plinths between the pillars** (`SM_Prop_Statue_01`, `SM_Gen_Prop_Plinth`);
  - wall flags (`SM_Env_Flag_Wall`) and a band of tall windows.
  - **Framing:** the camera is about 1 m up, on the axis.
  - **Lesson:** symmetry, an axis runner and pillars and busts in rhythm read as grand with few pieces.
- **#4, the jewellery store** - https://cdn.shopify.com/s/files/1/2231/6843/products/Screenshot_04_e42aba4c-9f61-47b2-91d8-5f45bd4e6fab.png. `SM_Prop_DisplayCase` in a run, busts, `SM_Prop_Plant_*` in the corners. The model for the **keys salon**.
- **#13, the office** - https://cdn.shopify.com/s/files/1/2231/6843/products/layout08.png. `SM_Prop_Desk_*` with green banker's lamps (`SM_Prop_DeskLight_01`), a sofa with `SM_Prop_CoffeTable_Glass_01`, plants in every corner, a bookcase and a red carpet.
- **#11, #12, the layout sheets** - https://cdn.shopify.com/s/files/1/2231/6843/products/layout05.png, https://cdn.shopify.com/s/files/1/2231/6843/products/layout04.png. Pillars, the vault, teller desks, couches, moulded panels, a red carpet and a checker tile, and the wide `SM_Env_Stairway_01`.

### 2.4 POLYGON City Pack (owned) - https://syntystore.com/products/polygon-city-pack ($19.99)

- No interiors. **#2, the night street** - https://cdn.shopify.com/s/files/1/2231/6843/products/POLYGONCityPack_screenshot_01.png - shows **lit windows scattered, not every one, warm against a blue night**. That is how to show the mansion from its grounds.

### 2.5 POLYGON Gang Warfare Pack (owned) - https://syntystore.com/products/polygon-gang-warfare-pack ($49.99)

- **#1, the lab** - https://cdn.shopify.com/s/files/1/2231/6843/products/ScreenShot_06_24cda0de-d0d2-4366-8638-c1ccd9f8d597.png. Rows of tables, **each top loaded end to end**, with the floor between them clear. Shelving is packed to the ceiling.
- **#2, the boss's office** - https://cdn.shopify.com/s/files/1/2231/6843/products/ScreenShot_09_5d985846-df91-464f-8930-f8811fbad27d.png. A big desk (`SM_Prop_Office_Desk_01`) covered in cash and chains, a bank of CRTs behind it, a dim red light. **The desk carries the room's story.**
- **#11, the props sheet** - https://cdn.shopify.com/s/files/1/2231/6843/products/Layout_08_a20d21aa-c5b5-4abc-ab0e-aa8da8ee28ed.png. Armchairs, a red sofa, `SM_Prop_BearRug_01`, `SM_Prop_Vase_01/02`, `SM_Prop_Plant_Palm_01/02`, `SM_Prop_Safe_01`.

### 2.6 POLYGON Street Racer (owned) - https://syntystore.com/products/polygon-street-racer ($199.99)

- **#4, the repair shop** - https://cdn.shopify.com/s/files/1/2231/6843/products/Screenshot_06_69454971-fdde-433a-ae4a-be60dc5723f7.png. The model for the **Motor garage**.
  - A car on a `SM_Prop_MechanicLift_01`, a bike on a stand, `SM_Prop_CarJack_Lift_01`.
  - `SM_Prop_ToolCabinet_01/02` with tops, work tables with vices.
  - **Wheels hung in a row on the back wall**, `SM_Prop_TyreRack_01`, posters high on the brick, strip lights in the trusses.
  - **Lesson:** a row of hung items over a row of standing furniture, with the hero (cars) in the middle and parts scattered round it.
- **#30, #32, the prop sheets** - https://cdn.shopify.com/s/files/1/2231/6843/products/Layout_07_9688164b-b6b6-4ec5-9e79-01ad00a06899.png, https://cdn.shopify.com/s/files/1/2231/6843/products/Layout_09_9a43cff1-5365-4a54-8710-4ec420f44871.png. These include the car turntable `SM_Prop_Car_Display_Platform_01`, for the **Showroom**.

### 2.7 POLYGON Horror Mansion (not owned) - https://syntystore.com/products/polygon-horror-mansion ($99.99)

The nearest pack to THE FOREST MANSION. It has 650+ prefabs and a modular building system that the store says works with the Shops pack's.
- **#2, the entrance hall and grand stair:** S1 above.
- **#3, the library** - https://cdn.shopify.com/s/files/1/2231/6843/products/Screenshot_05_7437c951-cc21-4f6a-89ba-216d162afab1.png.
  - **Bookcases run floor to ceiling, end to end, with a rolling ladder.**
  - A fireplace with a carved mantel and candelabras.
  - A desk with a phone and a lamp; **a grand piano**; masks and a mounted head high on the wall; book stacks on the floor; a rug.
  - About 60 props in about 7 x 7 m.
- **#5, the dining room** - https://cdn.shopify.com/s/files/1/2231/6843/products/Screenshot_11_de11f3e7-3225-408c-904a-ff803a01edd5.png.
  - **A long table with a runner cloth, every place set** (chargers, goblets, cutlery), with a candelabra in the middle.
  - An oval rug under the table, a sideboard with a mirror, a chandelier over the table, sconces in pairs and a fireplace.
- **#8, the bedroom** - https://cdn.shopify.com/s/files/1/2231/6843/products/Screenshot_12_52c73f35-40e6-4448-8134-ce61526b4972.png.
  - **A coffered ceiling with a dark border** and a small chandelier.
  - Wallpaper over a dado and an arched window.
  - The bed has a nightstand and a green-shaded lamp. **The lamp is the brightest thing in the frame.**
  - A dressing table with an oval mirror, a padded bench at the bed's foot, a round rug, a radiator and a wall shelf.
- **#9, the bathroom** - https://cdn.shopify.com/s/files/1/2231/6843/products/Screenshot_13_42032da0-ab00-4076-b810-db1b18c7d7bf.png. **Tile to dado height on every wall**, a claw-foot bath behind a curtain, a pedestal sink under an ornate mirror, a towel rail and a rug.
- **#11, the conservatory** - https://cdn.shopify.com/s/files/1/2231/6843/products/Screenshot_03_7a6fd21b-a3fd-45c9-8a38-e9974e413fc3.png. A glass-roofed iron greenhouse with a fountain in the middle and plants on every surface.
- **#13, the attic** - https://cdn.shopify.com/s/files/1/2231/6843/products/Screenshot_02_02c8a7bd-8cd8-43eb-b613-45da645e3b1a.png.
- **The layout sheets:**
  - #19, furniture - https://cdn.shopify.com/s/files/1/2231/6843/products/Layout_06_ad09c734-8f58-43a8-99cd-458d9f560503.png: four-posters, chesterfields, wingbacks, dining sets, a china cabinet, a grand piano.
  - #20, lights and art - https://cdn.shopify.com/s/files/1/2231/6843/products/Layout_04_32d03b78-6c49-4ad8-9d94-f6bc88e12aca.png: **chandeliers, candelabras, sconces, gilt frames, mirrors, portraits**.
  - #21, the building kit - https://cdn.shopify.com/s/files/1/2231/6843/products/Layout_01_c4c02685-3bdf-438a-90e6-69d0ef418177.png: **wallpaper over wainscot walls, carved door frames, the grand stair with turned balusters, fireplaces, parquet and carpet tiles**.
  - #23, soft furnishings - https://cdn.shopify.com/s/files/1/2231/6843/products/Layout_02_a6a4bedc-a59f-4ec5-9aeb-0551c8ce2f9e.png: **swag curtains, Persian rugs**.
  - #24, clutter - https://cdn.shopify.com/s/files/1/2231/6843/products/Layout_03_5e4848bf-d4a3-40d0-ae2f-42ef6d98a730.png: a grandfather clock, books, china.
- The horror dressing (blood, cracks, cobwebs) is separate decals and props, and can be left out.

### 2.8 POLYGON Dark Fantasy Manor Map (not owned) - https://syntystore.com/products/polygon-dark-fantasy-manor-map ($29.99)

- **It requires POLYGON Dark Fantasy ($199.99) and Horror Mansion.** The bundle is https://syntystore.com/products/dark-fantasy-manor-bundle at $320.97.
- The store describes it as an 18-room, three-storey manor "designed to help inspire you with level design". Its images are the best grand-interior reference Synty sells.
- **#2, the dining room** - https://cdn.shopify.com/s/files/1/2231/6843/files/ImageSequence_005_0004.png.
  - A long table on the axis under two chandeliers.
  - **Wall lamps in pairs about 2 m apart, with gilt paintings between them.**
  - A fireplace at the far end, a herringbone floor with a rug, plants in urns in the corners.
- **#3, the two-storey hall:** S3 above.
- **#4, the long gallery** - https://cdn.shopify.com/s/files/1/2231/6843/files/ImageSequence_012_0004.png.
  - A corridor 4-5 m wide with **a long runner on a patterned tile floor**.
  - **Busts on pedestals in two lines**, with lamps between the paintings.
  - **A fireplace closes the far end** as the vanishing point, with a chandelier overhead.
  - **Framing:** symmetric, the camera at chest height on the axis.
- **#8, the props sheet** - https://cdn.shopify.com/s/files/1/2231/6843/files/ImageSequence_014_0004.png. Bookcase, armour, busts, pedestals, urns, a bear rug, a long bench.

### 2.9 POLYGON Casino (not owned) - https://syntystore.com/products/polygon-casino ($149.99)

- **#22, the back-of-house cutaway** - https://cdn.shopify.com/s/files/1/2231/6843/products/casino_Finals_033_0005.png. A security office, a cash cage, a vault, a lounge with two pool tables, an indoor garden and a reception. **Each room has one floor material, different from its neighbour's.**
- **#23, the hotel suites** - https://cdn.shopify.com/s/files/1/2231/6843/products/casino_Finals_035_0005.png.
  - A sunken round hot tub, and king beds on headboard feature walls.
  - Lounge sofas on rugs, a bar counter and a glass-walled bath, with planters in the corners.
  - **Small warm wall lights every 1.5-2 m along every wall.**
- **#7, the pool table** - https://cdn.shopify.com/s/files/1/2231/6843/products/casino_Finals_050_0003.png.
- **#10, the VIP office** - https://cdn.shopify.com/s/files/1/2231/6843/products/casino_Finals_047_0003.png.
- **The layout sheets:**
  - #30, lights and art - https://cdn.shopify.com/s/files/1/2231/6843/products/casino_Finals_026_0002.png: chandeliers and gilt art.
  - #33, the hotel - https://cdn.shopify.com/s/files/1/2231/6843/products/casino_Finals_028_0002.png: hotel beds, bathrooms, a minibar.
  - #34, the lounge - https://cdn.shopify.com/s/files/1/2231/6843/products/casino_Finals_029_0002.png: leather sofas, a bar and back-bar, a wine cabinet, a big TV, a fish tank, a safe.
- **Lesson:** the modern-luxury vocabulary, as Horror Mansion is the Victorian one.

### 2.10 POLYGON Office Pack (not owned) - https://syntystore.com/products/polygon-office-pack ($49.99)

- **#9, the boss's office** - https://cdn.shopify.com/s/files/1/2231/6843/products/Screenshot_09_f7e6616e-af06-4195-b3f6-dcd1cd5ee82e.png.
  - **The desk top carries 8-10 small items:** a Newton's cradle, a cup, pens, tape.
  - Framed certificates and a child's drawing hang on the wall, trophies sit on a shelf, a plant tops the bookcase.
- **#4, the reception** - https://cdn.shopify.com/s/files/1/2231/6843/products/Screenshot_03_d8f167a3-3351-4926-b49a-0a61af429a5b.png. A clock, frames, a fish tank, a sofa, shelves with plants, and the STAIRS door (S6).
- **#3, #11, workstations** - https://cdn.shopify.com/s/files/1/2231/6843/products/Screenshot_02_644f5f31-027c-4bf9-84a0-f08a4e25b996.png, https://cdn.shopify.com/s/files/1/2231/6843/products/Screenshot_11_1d9f6839-44ab-4184-8426-3695b4e60ba5.png. Corner desks dressed as one person's space.
- **#10, the floor-plan cutaway:** S6 above.

### 2.11 POLYGON Nightclubs (not owned) - https://syntystore.com/products/polygon-nightclubs ($99.99)

- **#20, the back office / games room** - https://cdn.shopify.com/s/files/1/2231/6843/products/screenshot_021.png.
  - **Green wallpaper over a dark dado**, gold frames hung salon-style, a dartboard.
  - **A trophy shelf above the desk**, sconces in pairs, a Persian rug under the desk, palms in the corners, a drinks fridge.
- **#2, the lit back-bar** - https://cdn.shopify.com/s/files/1/2231/6843/products/screenshot_006.png.
- **#24, the rooftop lounge** - https://cdn.shopify.com/s/files/1/2231/6843/products/screenshot_024.png. Curved sofas round a low table on a rug, string lights and planters.
- **#8, the cutaway:** S7 above.

### 2.12 POLYGON Palm City (not owned) - https://syntystore.com/products/polygon-palm-city ($299.99)

- **#9, the villa** - https://cdn.shopify.com/s/files/1/2231/6843/files/Polygon_Palm_City_Screenshot_03.png - and **#15, its gate** - https://cdn.shopify.com/s/files/1/2231/6843/files/Polygon_Palm_City_Screenshot_12.png.
- Exterior only. The arrival shot to copy: iron gates either side of the frame, the house on the axis at the end of a paved drive with a fountain.

### 2.13 Other packs checked
- **SIMPLE House Interiors** (https://syntystore.com/products/simple-house-interiors-cartoon-assets, $9.99; #1 https://cdn.shopify.com/s/files/1/2231/6843/products/8e42cad1-547b-4ce0-9475-50176b59cb7d_scaled.jpg, #3 https://cdn.shopify.com/s/files/1/2231/6843/products/074b1671-829f-4b37-94bd-38b355876120_scaled.jpg). A flatter art style, but even here **every furniture group sits on a rug** and a clock hangs on the wall.
- Packs with no mansion content: Police Station (https://syntystore.com/products/polygon-police-station, $69.99), Kids, Spy Kit (https://syntystore.com/products/polygon-spy-kit, $9.99) and Coffee Shop.

---

## 3. Synty's dressing rules

These techniques recur across every interior above.

### 3.1 One anchor, furniture in groups
- **Each room has one anchor**, on the room's axis or on the wall the camera faces:
  - the TV wall (Town #4);
  - the table (Town #5, Horror #5, Manor #2);
  - the desk (Gang Warfare #2, Office #9);
  - the bed (Horror #8);
  - a centrepiece on a plinth (Shops #10);
  - the grand stair (S1-S3).
- **Furniture forms groups of 3-6 pieces round the anchor:**
  - 2 sofas + a coffee table + a lamp;
  - a table + 6-8 chairs + a sideboard;
  - a bed + 2 nightstands + 2 lamps + a bench at its foot;
  - a desk + a chair + a lamp + a bookcase behind it.
- **A rug sits under every group** and covers about 60-80% of the group's footprint, under the seats' front legs.
- **A 1-1.5 m clear lane** runs between groups and from every door to the anchor (Gang Warfare #1).

### 3.2 Density
- **Living rooms and bedrooms: about 0.8-1 prop per square metre**, counting small props (Town #4: 25 in about 30 m²). About 1 big piece to every 2-3 small ones.
- **Libraries, kitchens, studies and garages: 1-1.5 props per square metre** (Horror #3: about 60 in 49 m²).
- **Halls and galleries are sparse on the floor but dense on the walls.** The floor holds a runner and a few plinths. Along the walls, a painting, sconce or bust stands every 1.5-2 m (Heist #2, Manor #4).
- **Every flat surface carries a cluster of 3-5 small items.** None stands alone, and no surface is left empty.
- **Clutter is layered:** wall-hung items, then surface items, then floor items (book stacks, a box, a bin, papers). Horror #3 and Street Racer #4 show all three layers at once.

### 3.3 Walls are never one plane
- **Two bands:**
  - a lower band of wainscot, dado or tile, up to 0.9-1.1 m;
  - paint or wallpaper above it.
- **A skirting and a crown on every wall**, even in Town's plain house.
- **Art at eye height**, its centre 1.4-1.7 m up:
  - one big piece centred on the anchor's wall (over the fireplace, the sideboard, the bed, the stair landing);
  - smaller frames in pairs or salon-style groups (Nightclubs #20).
- **Wall lights in pairs**, about 1.8-2 m up, flanking a painting, mirror, fireplace or bed (Manor #2 / #4, Horror #5, Casino #23).
- **Full-length bookcases** on one wall of libraries and studies; elsewhere, one high shelf with a row of objects.
- **High walls carry high things** (heads, masks, hung wheels, flags) in tall rooms (Shops #10, Horror #3, Street Racer #4).

### 3.4 Floors change with the zone
- **The floor material changes where the room's use changes:**
  - tile in a kitchen against wood at the table (Town #5);
  - tile in a hall against parquet or carpet in the rooms off it.
- **A runner on every axis:** halls and galleries (Heist #2, Shops #12, Manor #4) and stairs (S1, S3).
- In the plan cutaways (Casino #22, Shops #18) **no two neighbouring rooms share a floor**.

### 3.5 Lighting: every light from a fixture you can see
- **Warm light inside** (amber lamps, sconces, chandeliers) against **cool blue outside**.
- **The source is in frame and is the brightest thing in it:** a chandelier at the top of the frame, a bedside lamp, pendants low over a table.
- **A chandelier over each anchor:** the dining table, the hall's void, and down a gallery about every 6-8 m.
- **Table lamps at sitting height** make warm pools; the corners fall off to dark. This suits LICKS's night robbery.

### 3.6 Framing
- **Cameras sit low:** 1.0-1.4 m, seated to chest height.
- **A dark shape fills the near frame:** a couch back, a pillar, a shoulder, a fruit bowl.
- **One-point perspective down an axis** for halls and galleries, with a focal object closing the end (a fireplace, a portrait or a window).
- **Two-point from a corner** for rooms, on a wide lens.
- **The ceiling is in frame:** beams, coffers, pendant roses, grid tiles.
- **Two-storey spaces are framed from the upper floor**, looking down and across the void (S3), or from the stair's foot looking up (S1).

### 3.7 Doorways
- **Doorways are framed** with architraves. Double doors sit on the main axis.
- **Doors line up on axes**, so a view runs through two or three rooms (Manor #4, Horror #2).

---

## 4. What we own, room by room, and the Synty photo to copy

Pack paths:
- **Town:** `assets/incoming/Synty-town-pack`
- **Shops:** `assets/incoming/Humble Bundle/Synty Shops Pack` (and the Shopping Plaza pack beside it)
- **Heist:** `assets/incoming/hiest`
- **City:** `assets/incoming/Synty City Pack`
- **GW:** `assets/incoming/gangwarfare`
- **SR:** `assets/incoming/street-racer`
- **Constr:** `assets/incoming/Construction-pack-synty`
- **BR:** `assets/incoming/synty-battle-royale`
- **Gen:** the `SM_Gen_*` pieces, shared across packs

There are 3,000 prefabs (14,329 files in all) under `assets/incoming`. `_01` and other variant suffixes are collapsed where a piece has several.

### 4.1 The photo to copy for each room

| Room | Copy this Synty photo | Then make it ours with |
|---|---|---|
| **Double-height hall + grand stair** | **Dark Fantasy Manor #3** (S3: the gallery round the void, the stair along the wall, a chandelier in the void). For the stair alone, **Horror Mansion #2** (S1). For the floor, columns and busts, **Heist #2** (owned). | Heist `SM_Env_Stairway_01`, pillars, runner, busts, glass rail; Town newels and rails |
| Study (safe) | **Office #9** (the desk dressing) + **Gang Warfare #2** (the desk carries the money) + **Heist #13** (banker's lamps) | Heist desks / lamps, Town bookshelf, a safe |
| Loggia | **Nightclubs #24** (curved sofas round a table on a rug, string lights, planters) + **Palm City #9** (arches) | Town outdoor set, Heist exterior pillars |
| Wine pantry | **Shops #18**, its bar corner (owned) + **Nightclubs #2** (a lit back-bar) | Shops bar set, Gen barrels |
| Dining room | **Horror Mansion #5** (a long set table, a rug under it, a chandelier, a sideboard with a mirror) + **Dark Fantasy Manor #2** (paired wall lamps) | Town dining set x2, candles, plates |
| Kitchen | **Town #5** (owned, the demo kitchen as it is) | Town kitchen run, checker tile |
| Motor garage | **Street Racer #4** (owned, the demo shop) | SR lift, cabinets, tyre racks |
| Showroom garage | **Shops #10's centrepiece-on-a-plinth layout** + **Heist #2's rope posts** | SR `SM_Prop_Car_Display_Platform_01`, Heist rope barriers |
| Keys salon | **Heist #4** (owned, display cases in a run, busts, plants) | Heist display cases and jewellery |
| Library | **Horror Mansion #3** (bookcases floor to ceiling, a fireplace, a desk, a piano, a ladder) | Town bookshelves x6+, book groups, fireplace, piano |
| Sunroom | **Horror Mansion #11** (a glass roof, a fountain, plants everywhere) | Shops skylights and fountain, plants |
| Lounge (over the hall) | **Nightclubs #20** (wallpaper over dado, salon frames, a trophy shelf, a rug under the desk) + **Casino #7** (a pool table, if bought) | Town sofas and TV, Shops music set |
| Gallery and bridge | **Dark Fantasy Manor #4** (a runner, busts in two lines, lamps between paintings, a focal end) | Heist busts and plinths, Town art, Heist glass rail on the bridge |
| Landing | **S1's landing** (a portrait centred on the flight) + **S3** (a console at the foot) | Town art, dresser as a console, rails |
| Primary bedroom | **Horror Mansion #8** (a coffered ceiling, the bed flanked by lamps, a bench at its foot, a round rug, a dressing table) | Town double bed, bedside tables, lamps |
| Suite | **Casino #23** (a headboard wall, a sofa group on a rug, wall lights every 1.5-2 m) | Town beds and couches, Town spa as the hot tub |
| Dressing room | **Shops #19**, the clothing-store cutaway (https://cdn.shopify.com/s/files/1/2231/6843/products/Iso_02.jpg: rails in rows, wall shelving, mirrors, a bench, mannequins), and our hub's THE CLOSET | Shops clothing rails and shelves, mirrors |
| En suite and bath | **Horror Mansion #9** (tile to dado height, a claw-foot bath, a pedestal sink under a mirror, a towel rail, a rug) | Town bath, sink, toilet, towel racks |
| Bunks | **Town layout #18** (bunk bed, toys) - https://cdn.shopify.com/s/files/1/2231/6843/products/Layout_09_64c76772-8957-4ad5-a4f1-6396784c4376.png | Town / BR bunk beds, toys, console |
| Guest room | **Town #4's density** with **Horror Mansion #8's layout** | Town bed set |

(Every image link in this file is the exact URL of an image I opened.)

### 4.2 The shell, used everywhere
- **Modular base kit** (in every pack):
  - walls: `SM_Bld_Base_Wall_01`, `_Wall_Half`, `_Wall_Thin`, `_Wall_Round`;
  - doors and windows: `_Wall_Door_Double_Large_01`, `_Wall_Window_Double_01`;
  - floors and ceilings: `SM_Bld_Base_Floor_01`, `_Floor_Hole`, `SM_Bld_Base_Ceiling_01`;
  - pillars: `SM_Bld_Base_Pillar_01..05`.
- **House kit** (Town):
  - walls: `SM_Bld_House_InteriorWall_01..03`, `_Door_01`, `_Corner_01`;
  - floor and ceiling: `SM_Bld_House_Interior_Floor_01`, `_Ceiling_01`;
  - doors: `SM_Bld_House_Door_01..03`;
  - windows: `SM_Bld_House_Window_01..05`, with `_Curtains_01`, `_Curtains_Closed_01`, `_Blinds_01` and `_Shutters_Open_01`.
- **Wall trim, our only wainscot and cornice** (Shops):
  - `SM_Bld_Trim_Wall_Low_01..03` (skirting or dado);
  - `SM_Bld_Trim_Wall_High_01..04`;
  - `SM_Bld_Trim_Wall_Block_*` and `_Block_Top_*`;
  - `SM_Bld_Trim_Ceiling_*` (crown);
  - `SM_Bld_Ground_Trim_*`;
  - and the base kit's `SM_Bld_Base_Wall_Trim_01`.
- **Stairs and rails:** section 1.2.
- **Columns:**
  - Heist: `SM_Env_Pillar_Interior_01..04`, `SM_Env_Pillar_01/02`, `SM_Env_Pillar_Exterior_01..04` (with `_Floor_`), `SM_Prop_Pillar_01/02`;
  - Shops: `SM_Bld_Pillar_01`.
- **Light fittings:**
  - Town: `SM_Prop_CeilingLight_01..06`, `SM_Prop_Lamp_01..03`, `SM_Prop_LampStanding_01/02`, `SM_Prop_WallLight_01`, `SM_Prop_CeilingFan_01`;
  - Shops: `SM_Prop_Lighting_Ceiling_Shaded_01..06`, `_Recessed_01/02`, `_Bulb_01/02`, `_Cage_01`, `_Bar_01..14`, `_Industrial_01..03`, `SM_Prop_Lighting_Cable_Bulb_01`, `SM_Prop_Bathroom_Light_*`;
  - Heist: `SM_Env_Ceiling_Light_01..03`, `SM_Prop_DeskLight_01`;
  - Gen: `SM_Gen_Prop_Light_Wall_01`;
  - GW: `SM_Prop_Light_Wall_01`.
  - **We have no chandelier and no candelabra.** Stand-in for a chandelier: a ring of 4-6 Shops `_Shaded_` pendants, or Town's three-arm `SM_Prop_CeilingLight` (the one over Town #5's table), scaled up.
- **Art and wall pieces:**
  - Town: `SM_Prop_Art_01..09`, `SM_Prop_Art_Standing_01..03`, `SM_Prop_Clock_01/02`, `SM_Prop_Mirror_01/02`, `SM_Prop_Flag_Wall_01`, `SM_Prop_Shelf_01`;
  - Shops: `SM_Prop_Art_Frame_01/02`, `SM_Prop_Mirror_Tall_01/02`, `SM_Prop_Music_Framed_Record_01`;
  - Heist: `SM_Env_Flag_Wall_01/02`;
  - Gen: `SM_Gen_Prop_Clock_01`.
- **Plants:**
  - Town: `SM_Prop_PotPlant_01..05`, `_Hanging_01/02`, `SM_Prop_Plant_01/02`;
  - Shops: `SM_Env_Plant_01..06`, `SM_Prop_Planter_Vase_01/02`, `SM_Prop_Planter_Box_*`;
  - Heist: `SM_Prop_Plant_01..03`;
  - GW: `SM_Prop_Plant_Palm_01/02`, `SM_Prop_Vase_01/02`.
- **Rugs:**
  - Town: `SM_Prop_Rug_01..03`, `SM_Prop_FloorMat_01`, `SM_Prop_BathroomRug_01/02`;
  - Heist: `SM_Prop_Rug_01/02` (the red runner);
  - GW: `SM_Prop_BearRug_01`.
- **Statues and plinths:**
  - Heist: `SM_Prop_Statue_01` (a bust);
  - Gen: `SM_Gen_Prop_Statue_01..05`, `SM_Gen_Prop_Plinth_01/02`;
  - Shops: `SM_Prop_Shop_Plinth_01..03_Large/_Med/_Small`, `SM_Prop_Bear_Statue_01`.

### 4.3 Ground floor
- **THE HALL**:
  - Heist: `SM_Env_Pillar_Interior_*` in a grid; `SM_Env_Railing_Glass_01` (or Shops `SM_Bld_Balcony_Railing_01`) round the gallery; a checker floor tile; `SM_Prop_Rug_*` as the axis runner; `SM_Prop_RopeBarrier`; `SM_Prop_Statue_01` on `SM_Gen_Prop_Plinth_*`; `SM_Env_Flag_Wall_*`; the stair from section 1.2.
  - Town: a large `SM_Prop_Art_*` on the landing; `SM_Prop_Clock_*`; `SM_Prop_PotPlant_*`.
  - Shops: pendants as a chandelier stand-in; `SM_Prop_Bench_*`.
- **THE STUDY:**
  - Heist: `SM_Prop_Desk_01..03` (or GW `SM_Prop_Office_Desk_01`); `SM_Prop_DeskLight_01`; `SM_Prop_Couch_01/02` with `SM_Prop_CoffeTable_Glass_01`; `SM_Prop_Money_Stack_*`, `SM_Prop_GoldBar_01/02`, `SM_Prop_Folder_*`.
  - GW: `SM_Prop_OfficeChair_01/02`; `SM_Prop_Safe_01` + `SM_Prop_Safe_Door_01`; `SM_Prop_BearRug_01`.
  - Town: `SM_Prop_Bookshelf_01/02` with `SM_Prop_Book_Group_01..09`; `SM_Prop_Globe_01`; `SM_Prop_Safe_01`; `SM_Prop_Fireplace_01/02`; `SM_Prop_Phone_01`; `SM_Prop_Computer_Screen_01`.
- **THE LOGGIA:**
  - Town: `SM_Prop_Outdoor_Table_01/02`, `SM_Prop_Deckchair_01..04`, `SM_Prop_Outdoor_Heater_01`, `SM_Prop_Barbeque_01`, `SM_Prop_OutdoorOven_01`, `SM_Prop_Outdoor_Light_01/02`, `SM_Prop_Fountain_01`, `SM_Bld_House_Deck_*` (with rails and roof).
  - Shops: `SM_Prop_Cafe_Parasol_*`, `SM_Prop_Lighting_Cable_Bulb_01`.
  - Heist: `SM_Env_Pillar_Exterior_*` as the arcade.
- **THE WINE PANTRY:**
  - Shops: `SM_Prop_Bar_Shelf_01` with `SM_Prop_Bar_Bottle_01..08`; `SM_Prop_Bar_Bench_01/02`, `_Corner_01`; `SM_Prop_Bar_Stool_01..03`.
  - Gen: `SM_Gen_Prop_Barrel_Wood_01..03` as casks.
  - Town: `SM_Prop_Keg_01`, `SM_Prop_Shelf_01`, `SM_Item_Alcohol_*`, `SM_Item_Drink_Glass_*`, `SM_Prop_Cooler_01`.
  - GW: `SM_Prop_Alcohol_Bottle_*`.
- **THE DINING ROOM:**
  - Town: two `SM_Prop_DiningTable_01/02` end to end; `SM_Prop_DiningChair_01..03`; `SM_Prop_Dresser_01..03` as a sideboard; `SM_Prop_Plate_01/02`, `SM_Item_Cutlery_*`, `SM_Item_GlassCup_*`; `SM_Prop_Candles_01..03`; `SM_Prop_FruitBowl_01`; `SM_Prop_CeilingLight_*`; `SM_Prop_Rug_*`; `SM_Prop_Mirror_*`.
  - Shops: `SM_Prop_Cafe_Table_Cloth_01/02`.
- **THE KITCHEN:**
  - Town: `SM_Prop_Kitchen_Counter_01/02`, `_CounterCorner_01`, `_CounterEnd_01`, `_CounterSink_01`, `_CounterWashing_01`; `SM_Prop_KitchenCabinet_01`; `SM_Prop_Kitchen_Extractor_01`; `SM_Prop_Kitchen_Fridge_01/02`; `SM_Prop_Oven_01`; `SM_Prop_Microwave_01`; `SM_Prop_Toaster_01`; `SM_Prop_CoffeeMachine_01`; `SM_Prop_BreadBin_01`; `SM_Prop_Jar_*`; `SM_Prop_CuttingBoard_01`; `SM_Prop_CookingPot_01`; `SM_Prop_Pan_01`; `SM_Prop_Stool_01`.
  - Shops: the steel restaurant kitchen units, for a chef's kitchen.
- **THE MOTOR GARAGE:**
  - SR: `SM_Prop_MechanicLift_01` (+ `_Platform`); `SM_Prop_CarJack_Lift_01`; `SM_Prop_ToolCabinet_01/02` and `_Top_01/02` (`_Preset`); `SM_Prop_WorkBench_01/02_Preset`; `SM_Prop_WorkTable_01` with `_Vice_01`; `SM_Prop_TyreRack_01` with `_Tyres_01/02`; `SM_Prop_Speaker_Workshop_01`.
  - Town: `SM_Prop_ToolBoard_01/02`; `SM_Prop_WorkShelf_01/02`; `SM_Bld_House_Garage_Floor_01`; `SM_Bld_House_ExteriorWall_GarageDoor_01/02`.
  - Constr: `SM_Prop_TireStack_01..03`.
- **THE SHOWROOM:**
  - SR: `SM_Prop_Car_Display_Platform_01` under each car.
  - Heist: `SM_Prop_RopeBarrier` round the cars; `SM_Prop_Plant_*`.
  - Shops: `SM_Prop_Lighting_Ceiling_Recessed_*` and `_Bar_*`; `SM_Prop_Shop_Plinth_*`.
- **THE KEYS SALON:**
  - Heist: `SM_Prop_DisplayCase_01/02` with `_Glass_01/02`; `SM_Prop_Jewellery_*`; `SM_Prop_Shelf_01`.
  - Town: `SM_Prop_Couch_*`, `SM_Prop_CoffeeTable_*`, `SM_Prop_Rug_*`, `SM_Prop_Lamp_*`, `SM_Prop_Art_*`.
  - Shops: `SM_Prop_Clothes_Bench_01`.
- **THE LIBRARY:**
  - Town: `SM_Prop_Bookshelf_01/02` end to end on the walls; `SM_Prop_Book_Group_01..09`, `SM_Prop_Book_01..03`, `SM_Prop_BookOpen_01`; `SM_Prop_Globe_01`; `SM_Prop_Fireplace_01/02`; the darker `SM_Prop_Couch_*`; `SM_Prop_LampStanding_*`; `SM_Prop_Piano_01` (upright); `SM_Prop_Ladder_01`; `SM_Prop_Rug_*`.
  - Heist: `SM_Prop_Statue_01` on a plinth.
- **THE SUNROOM:**
  - Heist: `SM_Env_Skylight_01` with `_Glass_01`; `SM_Env_Wall_Glass_*`.
  - Shops: `SM_Bld_Skylight_Flat_*`, `_Side_*`, `_Corner_*`; `SM_Bld_Fountain_*`; `SM_Env_Plant_01..06`; `SM_Prop_Planter_Box_*` and `_Vase_*`.
  - Town: `SM_Prop_PotPlant_*`, `_Hanging_*`; `SM_Prop_Fountain_01`; `SM_Prop_Deckchair_*`.
  - GW: `SM_Prop_Plant_Palm_01/02`.

### 4.4 Upstairs
- **THE LOUNGE:**
  - Town: `SM_Prop_Couch_01..07`; `SM_Prop_CoffeeTable_01/02`; `SM_Prop_TVCabinet_*` with `SM_Prop_Television_Flat_Wall_01`; `SM_Prop_Stereo_*`; `SM_Prop_Game_Console_*`; `SM_Prop_Keg_01`; `SM_Prop_FridgeDrinks_01`.
  - Shops: `SM_Prop_Music_Drums_Kit_01`; `SM_Prop_Music_Electric_Guitar_*` on `SM_Prop_Music_Guitar_Stand_01`; `SM_Prop_Music_Amplifier_01`; `SM_Prop_Music_Framed_Record_01`; `SM_Prop_Arcade_Air_Hockey_Table_01/02`; the arcade cabinets; the bar set.
- **THE GALLERY and THE BRIDGE:**
  - Heist: `SM_Prop_Rug_*` as the runner; `SM_Prop_Statue_01`; `SM_Prop_DisplayCase_*`; `SM_Env_Railing_Glass_01` on the bridge.
  - Gen: `SM_Gen_Prop_Statue_01..05` on `SM_Gen_Prop_Plinth_*`; `SM_Gen_Prop_Light_Wall_01` in pairs.
  - Shops: `SM_Prop_Shop_Plinth_*` (the busts in two lines); `SM_Prop_Art_Frame_*`.
  - Town: `SM_Prop_Art_01..09` and `_Standing_*`.
- **THE LANDING:**
  - Town: `SM_Bld_House_Interior_Rail_*`; `SM_Prop_Dresser_*` as a console; `SM_Prop_Art_*`; `SM_Prop_Clock_*`; `SM_Prop_PotPlant_*`.
  - Shops: `SM_Prop_Clothes_Bench_Small_01/02`.
- **THE PRIMARY BEDROOM and THE SUITE:**
  - Town: `SM_Prop_Bed_Double_01..03`; `SM_Prop_BedsideTable_01` x2; `SM_Prop_Lamp_01..03` x2; `SM_Prop_Dresser_01..03`; `SM_Prop_Wardrobe_01/02`; `SM_Prop_Mirror_*`; `SM_Prop_Rug_*`; `SM_Prop_Couch_*`; `SM_Prop_Television_Flat_Wall_01`; `SM_Prop_Pillow_01`, `SM_Prop_Cushion_*`; `SM_Prop_Art_*`; `SM_Bld_House_Window_Curtains_*`; `SM_Prop_Pool_Spa_01` as the suite's hot tub.
  - Shops: `SM_Prop_Clothes_Bench_01` at the bed's foot.
- **THE DRESSING ROOM:**
  - Shops: `SM_Prop_Clothes_Clothes_Shelf_Open_*`, `_Display_Shelf_*`, `_Folded_*`, the clothing rails and hung jackets and blouses, `SM_Prop_Clothes_Boot_*`, `_Eyewear_Stand_*`, `_Mirror_01/02`, `SM_Prop_Mirror_Tall_01/02`, `SM_Prop_Clothes_Bench_*`, `_Briefcase_*`.
  - Town: `SM_Prop_Wardrobe_*`, `SM_Prop_Dresser_*`.
  - The hub's THE CLOSET (`src/house/closet.js`) already dresses a walk-in closet from these pieces.
- **THE EN SUITE and THE BATH:**
  - Town: `SM_Prop_Bath_01/02`, `SM_Prop_Shower_01/02`, `SM_Prop_BathroomSink_01/02`, `SM_Prop_Toilet_01/02`, `SM_Prop_ToiletBrush_01`, `SM_Prop_TowelRack_01/02`, `SM_Prop_BathroomRug_01/02`, `SM_Prop_Mirror_*`, `SM_Item_Soap_*`, `SM_Item_Toothbrush_Cup_01`, `SM_Item_ToiletRoll_Mounted_01`.
  - Shops: `SM_Prop_TowelRail_01`, `SM_Prop_Bathroom_Light_*`.
- **THE BUNKS:**
  - Town: `SM_Prop_Bed_Bunk_01`, `SM_Prop_Bed_Single_01..03`, `SM_Prop_ToyBlock_*`, `SM_Prop_ToyTrain_01`, `SM_Prop_Game_Console_*`, `SM_Prop_Desk_*`, `SM_Prop_LaundryBin_*`, `SM_Prop_Laundry_Pile_01`, `SM_Item_Ball_*`.
  - BR: `SM_Prop_BunkBed_01`.
  - Shops: the sport props.
- **THE GUEST ROOM:**
  - Town: `SM_Prop_Bed_Double_*` or `_Single_*`, `SM_Prop_BedsideTable_01`, `SM_Prop_Lamp_*`, `SM_Prop_Dresser_*`, `SM_Prop_Wardrobe_*`, `SM_Prop_Chair_*`, `SM_Prop_Rug_*`, `SM_Prop_Art_*`, `SM_Prop_CardboardBox_*`.

---

## 5. Gaps, and the packs that fill them

| We lack | Seen in | Pack | Price |
|---|---|---|---|
| **Grand stair: turned balusters, carved newel, return / split flights, runner** | Horror Mansion #2, #16, #21; Dark Fantasy Manor #3 | POLYGON Horror Mansion - https://syntystore.com/products/polygon-horror-mansion | $99.99 |
| Chandeliers, candelabras, sconces | Horror Mansion #20; Casino #30; Dark Fantasy Manor #2-4 | Horror Mansion; POLYGON Casino - https://syntystore.com/products/polygon-casino | $99.99; $149.99 |
| Wallpaper over wainscot, carved door frames, coffered ceilings, parquet | Horror Mansion #21, #2, #8 | Horror Mansion | $99.99 |
| Gilt frames, portraits, ornate mirrors | Horror Mansion #20; Casino #30 | Horror Mansion; Casino | as above |
| Persian rugs, swag curtains | Horror Mansion #23 | Horror Mansion | $99.99 |
| Grand piano (Town has only an upright, `SM_Prop_Piano_01`) | Horror Mansion #3, #18-19 | Horror Mansion | $99.99 |
| Chesterfields, wingbacks, four-poster, china cabinet | Horror Mansion #19 | Horror Mansion | $99.99 |
| Pool table | Casino #7, #29; Office #6 | Casino; POLYGON Office - https://syntystore.com/products/polygon-office-pack | $149.99; $49.99 |
| Wine cabinet, back-bar, leather sofas, a big TV, a fish tank | Casino #34 | Casino | $149.99 |
| Luxury hotel beds, vanities, minibar, sunken hot tub | Casino #23, #33 | Casino | $149.99 |
| Busts on pedestals, urns, armour, a long carved bench | Dark Fantasy Manor #8 | Dark Fantasy Manor Map (needs Dark Fantasy + Horror Mansion) - https://syntystore.com/products/polygon-dark-fantasy-manor-map; bundle https://syntystore.com/products/dark-fantasy-manor-bundle | $29.99 (+ $199.99 + $99.99); bundle $320.97 |
| A pre-dressed 18-room, three-storey manor to copy layouts from | Dark Fantasy Manor #1-7 | Dark Fantasy Manor bundle | $320.97 |
| Salon-hung frames, trophy shelf, dartboard | Nightclubs #20 | POLYGON Nightclubs - https://syntystore.com/products/polygon-nightclubs | $99.99 |
| Boss's office dressing (626 office props) | Office #9, #16-17 | POLYGON Office | $49.99 |
| A Mediterranean villa exterior, gates, topiary, arches | Palm City #9, #15 | POLYGON Palm City - https://syntystore.com/products/polygon-palm-city | $299.99 |

**If the owner buys one pack, it is POLYGON Horror Mansion ($99.99).**
- It fills the most gaps at once, the grand stair first.
- The store says its building system works with the Shops pack's.
- Its horror dressing is separate decals and props.
- Before buying, check whether its walls' colour sheet reads clean for a lived-in house. The layout sheets #19-21 show the pieces clean.

**POLYGON Casino ($149.99) is second**, for the modern-luxury rooms: the suite, the lounge bar, a pool table and a wine cabinet.

**Dark Fantasy Manor is the best layout reference Synty sells**, but it costs $320.97 with its two required packs, and it is gothic.

**Without buying anything** (sections 1.2 and 4), the best we can do is:
- Heist's 5 m stair, columns, checker floor, runner, busts and glass rails for the hall and gallery;
- Town's stairs, newels and rails;
- Shops' wall trims as wainscot and cornice;
- Shops' pendants clustered as chandeliers;
- Town's house furniture for the bedrooms, kitchen, baths and library;
- Shops' bar for the wine pantry;
- Street Racer's shop for the Motor garage and its display platform for the Showroom.

The rules in section 3 need no new pieces. In short: one anchor, grouped furniture on rugs, two-band walls, paired lights, art at eye height, clutter in clusters, visible light sources, a new floor per zone, a runner on every axis and a dark near frame.
