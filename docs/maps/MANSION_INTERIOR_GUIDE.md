# THE FOREST MANSION: making it read as a real mansion

Written 2026-12-18 for LICKS. Status: **PROPOSED**. The owner decides; nothing here is built yet.

The map is THE FOREST MANSION, ChatGPT package 02.2.
- Its source is branch `astra/forest-mansion-02-2`, folder `docs/forest-mansion/`.
- Its import is `assets/maps/forest-mansion/plan.txt`, in the `chatgpt` format with `storey: 3`.
- It has two 24 x 24 grids of 2.5 m cells and 23 rooms.
- Today `src/maps/plan.js` builds it as a flat-shaded graybox (docs/LICKS_MAPS.md):
  - 3 m storeys and 0.2 m slabs;
  - 1.1 x 2.2 m doorways;
  - 1.5 m windows, from a 0.9 m sill to a 2.1 m head;
  - straight two-cell flights of 12 risers at 0.25 m;
  - the furniture as `C` and `H` boxes.

The owner's worry, in order:
1. **The interior doesn't look like a real mansion.** The architecture matters most: how it's laid out and built (the stairs,
   the halls, the ceilings, the doors). So **Part 0 comes first and matters most.**
2. House 1 (Synty's House_01) "reads as a generated attempt".
3. Its ceilings and upstairs floors read as super thin. This is measured. In `assets/maps/house1/geometry.json` the ground
   floor's ceiling is a zero-thickness plane at y 3.40 and the upstairs floor another at 3.50
   (`SM_Bld_House_Interior_Ceiling_01`, `SM_Bld_House_Interior_Floor_01`). At the gallery rail and the stairwell the "slab" is 10 cm
   of nothing between two sheets of paper.

The document has four parts:
- **Part 0: the architecture.** Real mansion dimensions and plan logic (cited), how games lay out mansions (Payday first), what
  to change in our build, and **0.13, the reference sheet:** every space copies a named reference, with 3 candidates each for
  the grand stair and the back stair.
- **Part 1: the furniture case study.** How rooms are composed and dressed (cited).
- **Part 2: the Synty catalogue.** What we own, by room type, with the gaps.
- **Part 3: the room-by-room guide** for our 23 rooms, the thick-floor rules and a checklist.

---

## Part 0: The architecture of a real mansion, and ours

### 0.1 What reads as a mansion before any furniture

A first-person player reads a house's class from five things, in this order:
1. **Height:** the ceilings, and one double-height space.
2. **The stair:** wide, shallow, with a landing and a handsome rail, seen from the front door.
3. **Circulation width:** halls and galleries wide enough to walk two abreast, on an axis.
4. **Openings:** tall doors, pairs of doors and cased openings, aligned on axes.
5. **Built thickness:** deep slabs, trim, wainscot, coffers.

Our graybox misses on all five:
- Its storeys are 3 m with 0.2 m slabs.
- Its stairs are straight, steep 5 m flights.
- Its walls are drawn through cells, not on grid lines.
- Its doors are one size.
- It has no trim.

### 0.2 Ceiling heights

| Space | Real | Source |
|---|---|---|
| Standard new home | 2.7-3.0 m (9-10 ft) are "the norm in new homes" | [JLC](https://www.jlconline.com/products-tools/interior/higher-ceilings-are-the-norm-in-new-homes/), [Bob Vila](https://www.bobvila.com/articles/standard-ceiling-height/) |
| Luxury ground floor / upper floor | **3.05 m (10 ft) / 2.74 m (9 ft)**. A builder's rule: the two floors differ by no more than a foot. Plans list exactly 10 ft and 9 ft | [GardenWeb / Houzz](https://www.gardenweb.com/ideabooks/147315871/list/2021-remodel), [The Plan Collection](https://theplancollection.com/houses-with-high-ceilings-house-plans) |
| Two-storey foyer | **6.7-7.0 m (22-23 ft)** in luxury plans | [Architectural Designs](https://www.architecturaldesigns.com/house-plans/two-story-ceilings-23359jd), [Architectural Designs 36353TX](https://www.architecturaldesigns.com/house-plans/2-story-ceilings-abound-36353tx) |
| The Breakers' Great Hall (the extreme) | about 15 m high (50 ft), roughly a 15 m cube | [Newport Mansions](https://newportmansions.org/mansions-and-gardens/the-breakers/history), [Wikiwand](https://www.wikiwand.com/en/The_Breakers) |

**How a double-height foyer reads.**
- The gallery runs round it on the upper floor behind a balustrade.
- The stair rises into it, and the chandelier hangs in it.
- From the front door you see the stair, the gallery's rail and its fascia band at the floor line, and the ceiling high above.
  The band is what tells you two storeys stand there.

**Ours today:**
- 3 m floor to floor with a 0.2 m slab: 2.8 m clear, about 9 ft 2 in.
- The Hall's 5 x 5 m void is about 5.8 m to its ceiling.

That reads as a nice suburban house, not a mansion.

### 0.3 Staircases

**Types.**
- **Straight with a mid landing.**
- **L (quarter turn).**
- **U or dog-leg (half turn at a landing).**
- **Imperial or split:** one wide flight to a landing, then two flights back up either side. Wikipedia's *imperial staircase*;
  [MasterClass](https://www.masterclass.com/articles/types-of-stairs-explained) calls the split "the most stately"; and
  [Dimensions](https://www.dimensions.com/element/split-straight-stairs).
- **Double:** two flights to one destination.
- **Curved or sweeping:** these usually have no landing ([Apartment Therapy](https://www.apartmenttherapy.com/staircase-types-37070648)).

([Wikipedia: imperial staircase](https://en.wikipedia.org/wiki/Imperial_staircase),
[Toll Brothers](https://www.tollbrothers.com/blog/7-popular-types-of-staircases-in-home-design/))

**Dimensions.**

| | Real | Source |
|---|---|---|
| Riser | code maximum 0.197 m (7¾ in); **comfortable 0.178-0.19 m (7-7½ in)**; grand stairs lower, about 0.15-0.165 m | [IRC R311.7 summary (Viewrail)](https://resources.viewrail.com/code-compliance/stair-code/tread-depth-and-risers), [JLC stairs field guide](https://www.jlconline.com/how-to/interiors/stairs/stairs-field-guide/) |
| Tread | code minimum 0.254 m (10 in); 0.28 m (11 in) needs no nosing; a comfortable pair is 2R + T ≈ 0.61-0.64 m | [Viewrail](https://resources.viewrail.com/code-compliance/stair-code/tread-depth-and-risers), [Fine Homebuilding](https://www.finehomebuilding.com/project-guides/framing/calculating-stairs) |
| Width | code minimum 0.91 m (36 in); a main stair 1.07-1.12 m (42-44 in) is "comfortable, not overly grand"; a 1.2 m (4 ft) ell suits a large entry; **1.5 m (60 in) and up is a grand-foyer feature** | [JLC: fitting the main stair](https://www.jlconline.com/projects/fitting-the-main-stair-to-the-entry_o/), [Viewrail](https://resources.viewrail.com/code-compliance/stair-code/tread-depth-and-risers) |
| Landing | at least as deep as the stair is wide | [Viewrail](https://resources.viewrail.com/code-compliance/stair-code/tread-depth-and-risers) |
| Rail | 0.86-0.97 m on the stair; guards 0.91 m (IRC), 1.07 m (commercial); balusters under 0.10-0.11 m apart; **newel posts** at the foot, at every turn and at the top | [JLC: guardrails](https://www.jlconline.com/deck-builder/code-compliant-guardrails_o), [InspectAPedia](https://inspectapedia.com/Stairs/Stair-Baluster-Code-FAQs.php) |

**Where the stair goes.**
- **The grand stair rises in the foyer, seen from the front door,** and arrives at the gallery that overlooks it. In a
  centre-hall house "the front door and main staircase [are] in the middle of the house", the stair "rising along one side" of
  an 8-12 ft hall ([dgfloors](https://dgfloors.com/colonial-house-plans/)). At The Breakers "the marble grand staircase leads to
  the second floor gallery of the hall"
  ([SAH Archipedia](https://sah-archipedia.org/buildings/RI-01-NE139)).
- **A secondary (servants') stair** sits by the kitchen, "narrow and dimly lit", so staff move unseen. It runs from the kitchen
  and service rooms up to the bedrooms
  ([Country House Servants, MMU](https://countryhouseservants.mmu.ac.uk/?p=739),
  [Rundlet-May](https://rundletmay.house/?p=231),
  [Macculloch Hall](https://maccullochhall.org/byod/back-hall/)).

**Ours today.**
- Two straight flights, each two cells (5 m) long and one cell wide:
  - **Service:** col 8, rows 9-10, rising south from the Loggia to the Landing;
  - **Oak:** col 15, rows 13-12, rising north from the Hall's east end to the Gallery.
- Each has 12 risers of **0.25 m** (`PLAN.steps` 12 over a 3 m storey) on treads of 0.42 m.
  - A real stair's riser is 0.18 m. A 0.25 m riser on a 0.42 m tread is the giveaway proportion of a game stair: steep and
    oddly deep.
  - 2R + T = 0.92 m, against a real 0.61-0.64 m.
- Upstairs the Service flight runs between walls on both sides (upper row 9, `#u#`), so it reads as a tunnel.
- The Oak flight, the house's main stair, rises at the Hall's east end in col 15, round the corner from the front door. It isn't
  the first thing you see.

### 0.4 Halls, corridors, galleries and how rooms connect

| | Real | Source |
|---|---|---|
| Hallway (code) | 0.91 m (36 in) minimum | [Planner 5D](https://planner5d.com/blog/how-wide-is-a-hallway/) |
| Comfortable hallway | 1.07-1.22 m (42-48 in) | [Planner 5D](https://planner5d.com/blog/how-wide-is-a-hallway/), [Ask the Builder](https://www.askthebuilder.com/hallway-ideas/) |
| Luxury hallway | **1.22-1.52 m (48-60 in)**; one guide's ideal is 1.4-1.5 m | [Planner 5D](https://planner5d.com/blog/how-wide-is-a-hallway/), [Plan7Architect](https://plan7architect.com/?p=74547) |
| Centre hall (foyer running front to back) | **2.4-3.7 m (8-12 ft)** wide | [dgfloors](https://dgfloors.com/colonial-house-plans/) |
| Grand foyer | **6-9 m (20-30 ft)** each way | [Houzz key entryway dimensions](https://www.houzz.in/magazine/key-entryway-dimensions-for-homes-large-and-small-stsetivw-vs~25890082) |

**Two ways rooms connect.**
- **Corridor plan.** Every room opens off a shared passage.
- **Enfilade.** The rooms' doorways line up on one axis, so the rooms are the route, a long view through every door. It's the
  state rooms at Chatsworth and the first-floor front of Burghley House. Grand houses used enfilades for reception rooms and kept
  parallel private corridors for the family.
  ([Wikipedia: enfilade](https://en.wikipedia.org/wiki/Enfilade_(architecture)),
  [The History of Art](https://www.thehistoryofart.org/architecture/elements/enfilade/),
  [Laurel Bern](https://laurelberninteriors.com/2018/01/02/enfilade-say-what/))

**Symmetry and axes.**
- Almost every Palladian building is axially symmetrical. The five-part house has a **central block**, **hyphens** (linking
  passages) and **terminating wings** (Hammond-Harwood House; Mount Vernon's colonnades to its service pavilions).
  ([SAH Archipedia: the five-part Palladian house](https://sah-archipedia.org/node/86014),
  [Wikipedia: Palladian architecture](https://en.wikipedia.org/wiki/Palladian_architecture),
  [Mount Vernon](https://www.mountvernon.org/digital-encyclopedia/article/exterior-architectural-details/))
- The front door, the hall's centre and the garden door sit on one line, and the rooms either side mirror each other.

**Ours today.**
- **Already a central block with two wings:**
  - the west wing is service (Kitchen, Dining, Wine, Motor) with the Service stair;
  - the east wing is formal (Sunroom, Library, Keys, Showroom) with the Oak stair;
  - the Hall, the Ledger core and the Loggia are in the middle.
- That is a real mansion plan. It doesn't *read* as one because:
  - The axis is broken on purpose. The front leaf moved to (11,15) and the coat cabinet to (12,14), to cut the 32.9 m
    Loggia-to-Fountain sightline (the package README). Keep the break, but **mark the axis** (0.8).
- In the `chatgpt` format, walls are drawn through the middle of wall cells, so a room keeps 1.15 m of each wall cell beside
  it (docs/LICKS_MAPS.md). Two consequences:
  - A one-cell "corridor" between wall cells is about **4.8 m** wide: a room, not a hall. The Loggia (row 8) and the Wine pantry
    (col 9) read as wide, empty rooms.
  - A room's widths come out uneven, depending on which neighbours are wall cells.

### 0.5 Doors and openings

| | Real | Source |
|---|---|---|
| Interior door, standard | 0.76-0.91 m x 2.03 m (6 ft 8 in) | [Bob Vila](https://www.bobvila.com/articles/standard-size-for-doors), [Wayfair](https://www.wayfair.com/sca/ideas-and-advice/guides/standard-interior-door-size-a-comprehensive-guide-T22938) |
| Interior door, luxury | **2.44 m (8 ft) tall** in homes with 10 ft or higher ceilings, about 0.2-0.25 m of wall left over the casing; 8 ft doors need at least a 9 ft ceiling | [Bob Vila](https://www.bobvila.com/articles/standard-size-for-doors), [DG Floors](https://dgfloors.com/8-foot-interior-doors/), [Marvin](https://www.marvin.com/blog/best-interior-door-size-for-home) |
| Double doors (French or pair) | **1.52-1.83 m (60-72 in)** wide | [Wayfair](https://www.wayfair.com/sca/ideas-and-advice/guides/standard-interior-door-size-a-comprehensive-guide-T22938) |
| Front entry | larger, often a pair with sidelights and a transom | [Andersen](https://www.andersenwindows.com/ideas-and-inspiration/blog/tips/front-door-size-guide) |
| Door from foyer to main rooms | in the centre-hall plan, **double doors** or a wide cased opening into the study, living and dining | [Architectural Designs 15718GE](https://www.architecturaldesigns.com/house-plans/classic-center-hall-home-plan-15718ge), [44045TD](https://www.architecturaldesigns.com/house-plans/center-hall-colonial-house-plan-44045td) |

Plus three opening types without a door leaf:
- **cased openings:** a doorless opening framed with casing;
- **archways:** the same, round-headed;
- **pocket doors:** leaves that slide into the wall between paired reception rooms.

**Ours today:**
- Every doorway is 1.1 x 2.2 m, a single leaf or an open frame (`D`).
- There are no pairs and no arches.
- Every opening is the same width, so nothing says "this is the main room".

### 0.6 Windows

- **Heads line up with the door heads.** Sills vary by room: about 0.76 m (30 in) or less in public rooms, 0.76-0.91 m in
  bedrooms. A 9 ft room wants 7 ft or taller doors and windows to match. In tall classical rooms the windows often run higher
  than the doors.
  ([Fine Homebuilding: windows from the inside out](https://www.finehomebuilding.com/2010/09/09/windows-from-the-inside-out),
  [Fine Homebuilding: character-defining windows](https://www.finehomebuilding.com/project-guides/windows-doors/character-defining-windows))
- **Proportion:** classical and 19th-century windows are distinctly vertical (sources above), roughly 1:1.6 to 1:2.
- **Bays** push out from dining rooms and studies.
- **French doors** (a glazed pair, floor to head) open onto a terrace from the living room, the loggia and the sunroom.

**Ours today:**
- Every window is 1.5 m wide from 0.9 to 2.1 m: 1.2 m tall, a squat 1.25:1.
- The heads (2.1 m) sit under the door heads (2.2 m).
- That is a suburban proportion.

### 0.7 Room proportions and sizes

Real plan figures, then a mansion-grade range. Ours is cells x 2.5 m, plus up to 1.15 m a side where a wall cell borders it
(`chatgpt` format).

| Room | Real (plans) | Mansion range | Ours (cells) | Read |
|---|---|---|---|---|
| Foyer / grand hall | centre hall 2.4-3.7 m wide; grand foyer 6-9 m each way ([Houzz](https://www.houzz.in/magazine/key-entryway-dimensions-for-homes-large-and-small-stsetivw-vs~25890082)) | 6 x 8 m to 9 x 12 m, double height | Hall 7 x 2 cells: about 17.5 x 5-7 m | long and shallow: **a corridor, not a foyer**. It needs depth (0.9) |
| Great or living room | 5.8 x 7.3 m (19 x 24 ft), 5.8 x 6.4 m ([Architectural Designs](https://www.architecturaldesigns.com/house-plans/luxury-european-home-plan-with-expansive-great-room-rear-porch-680140vr), [Houseplans SP295420](https://www.houseplans.com/plan/4177-square-feet-4-bedroom-5-50-bathroom-3-garage-craftsman-traditional-sp295420)) | 6 x 8 to 8 x 10 m | Lounge 4 x 4 cells (about 10 x 10 m+) upstairs; Keys 3 x 3 (about 7.5-9.8 m) | right |
| Formal dining | 3.4 x 4.6 m (11 x 15 ft) in a 4,177 sq ft plan | 4.5 x 6 m to 5.5 x 8 m | Dining 3 x 5 cells (about 7.5-9.8 x 12.5-14.8 m) | **ballroom-sized**: dress it as a banquet hall, or zone it (Part 3) |
| Kitchen with island | island aisles 1.07-1.22 m ([NKBA](https://kb.nkba.org/uploads/2022/05/Kitchen-Planning-Guidelines.pdf)) | 5 x 6 to 6 x 8 m | 3 x 2 cells (about 7.5-9.8 x 5-7.3 m) | right |
| Study / library | 4.1 x 2.7 m, 3.4 x 3.5 m ([The Plan Collection, 8,100 sq ft](https://www.theplancollection.com/house-plans/plan-8100-square-feet-4-bedroom-4-5-bathroom-luxury-style-17692)) | study 4 x 5 m; library 5 x 7 m | Ledger 2 x 2 (about 5-7.3 m); Library 7 cells (about 7.5 x 7.5 m) | right |
| Primary bedroom | 4.4 x 4.6 m (14.5 x 15 ft) ([ePlans 5,772 sq ft](https://www.eplans.com/plan/print/5772-square-feet-5-bedroom-5-50-bathroom-3-garage-sp180370)) | 5 x 6 m, plus dressing and bath | 3 x 2 less one (5 cells) | right |
| Bedrooms | 3.4 x 4 m | 4 x 4.5 m | Guest 5 cells, Bunks 6 | right |
| Baths | 2.5 x 3 m; primary 3.5 x 5 m | | Bath, En suite 1 x 3 cells | narrow strips; fine as long baths |
| Garages | 3 m+ a bay | 3.5 x 6.5 m a car | Motor, Showroom 3 x 3 cells (7.5+ m square) | two cars each |

The rooms are mostly mansion-sized. What makes the house read small is the height, the stairs, the openings and the thin
build. The one plan-level fault is **the Hall's shape**: 2 rows deep.

### 0.8 Trim that makes walls read as built

- **Skirting** about 7% of the wall's height ([Houzz](https://www.houzz.co.uk/magazine/how-to-size-interior-trim-for-a-finished-look-stsetivw-vs~2934773)):
  0.22 m at a 3.15 m ceiling.
- **Crown:**
  - about 1 in a foot of height at 10 ft and up ([Angi](https://angi.com/articles/crown-molding-sizes.htm)): 0.25 m at 3.15 m;
  - in the double-height Hall, a two-step cornice of 0.35-0.45 m;
  - an oversized crown in a low room reads cheap
    ([Fine Homebuilding](https://www.finehomebuilding.com/project-guides/finish-trim-carpentry/classical-proportions-make-attractive-trim)).
- **Door casing:** about half the skirting, 0.1 m wide.
- **Wainscot** about a third of the wall's height, with a chair rail at 0.8-0.9 m (32-36 in). Lower reads taller.
  ([JLC](https://www.jlconline.com/how-to/interiors/correct-height-for-chair-rail-and-wainscot_o),
  [Fine Homebuilding](https://www.finehomebuilding.com/project-guides/finish-trim-carpentry/laying-out-wainscot-paneling))
- **Coffered ceilings:**
  - they need 9 ft (2.75 m) or more;
  - the panels are close to square, about equal across the room;
  - a long room is split into three by cross beams;
  - beams about 0.2-0.3 m deep.

  ([Bob Vila](https://www.bobvila.com/articles/coffered-ceilings/),
  [This Is Carpentry](https://www.thisiscarpentry.com/2012/08/03/coffered-ceiling-layout/),
  [Fine Homebuilding](https://www.finehomebuilding.com/project-guides/finish-trim-carpentry/how-to-build-a-coffered-ceiling-with-box-beams))
- **The gallery edge:** the slab shows its full depth as a fascia (about 0.3-0.4 m), with a cornice under it and a solid curb or
  plinth under the balustrade. See 1.6 and 3.3.

### 0.9 Floor-plan patterns, and where ours stands

- **The centre-hall colonial.**
  - The front door and the main stair are in the middle.
  - A hall 8-12 ft wide runs front to back, the stair rising along one side, a powder room or closet under it.
  - The formal living and dining rooms flank the foyer, often through double doors; a family room is at the back.

  Real plans: [Architectural Designs 44045TD](https://www.architecturaldesigns.com/house-plans/center-hall-colonial-house-plan-44045td),
  [15718GE](https://www.architecturaldesigns.com/house-plans/classic-center-hall-home-plan-15718ge) (double doors to the study on
  one side, living and dining on the other),
  [32562WP](https://www.architecturaldesigns.com/house-plans/colonial-home-plan-with-2-story-family-room-3471-sq-ft-32562wp)
  (traffic splits left to the living room, right to the dining room, back to the two-storey family room),
  and [dgfloors](https://dgfloors.com/colonial-house-plans/).
- **The five-part Palladian.** A central block, hyphens and two wings, symmetrical on one axis. Service is in one wing,
  family or formal rooms in the other (sources in 0.4).
- **The circulation spine.** A gallery or loggia joins the wings behind the central block, with the secondary stair at its
  service end. That is our Loggia and the Service stair.

**Ours, read as a plan:**
- a five-part house: the west wing, the central Hall, Ledger and Loggia, and the east wing;
- a spine (the Loggia);
- a service stair by the kitchen (Service);
- a formal stair to a gallery (Oak);
- a lounge over the centre with a bridge across.

The bones are right. What's missing is what you *see*:
1. A grand stair in view of the front door.
2. A foyer with depth and height.
3. Paired and wide openings off the foyer.
4. Real ceiling heights and slab thickness.
5. The axis marked (a focal object at its end).

### 0.10 How games lay out mansions

**Payday 2** (the owner's pick: study it hardest).
- **Buluc's Mansion** (the "Scarface Mansion" heist).
  - Players describe "narrow hallways and small-ish rooms" round a single courtyard.
  - The layout is fixed, but **three rooms can trade places** between runs.
  - A red lobby is patrolled on every difficulty, there is a side stair, and the boss's office holds the safe.

  ([Steam discussion](https://steamcommunity.com/app/218620/discussions/8/135510194251514823),
  [PD2 mechanics group](https://steamcommunity.com/groups/pd2mech/discussions/0/133256240740800696))
- **Big Oil Day 1** (the biker clubhouse mansion).
  - The safe has **six candidate spots across three levels**: the garage, the ground-floor living room, the back door, an upstairs
    room, the upstairs security room, the balcony.
  - An ATM room sits in the basement next to the garage.
  - The fence round the house may be electrified.

  ([wikiwiki.jp Big Oil Day 1](https://wikiwiki.jp/payday2ch/BIG%20OIL%20DAY1),
  [GamesRadar walkthrough](https://gamesradar.com/payday-2-essentials-guide-walkthrough/9),
  [Payday Wiki: safes](https://payday.fandom.com/wiki/Safe_(Payday_2)))

  That is our four-safe-spot design. Their spots are rooms with an identity (the garage, the security room), never a random
  corner.
- **A player's read of Overkill's real-world maps:** they "exaggerate dimensions a little bit and add lots of line-of-sight
  blocking cover" ([Steam](https://steamcommunity.com/app/218620/discussions/8/3805030452330230585)).
- A former Starbreeze level designer on building replayable stealth maps round patrols and objectives
  ([80.lv](https://80.lv/articles/designing-highly-replayable-stealth-levels-for-payday-2/)).

**Rainbow Six Siege: Chalet** (a mansion as a competitive map).
- **Three floors with a room list like ours:**
  - basement: Wine Cellar, Snowmobile Garage;
  - ground: Bar, Gaming, Kitchen, Dining, Trophy, Fireplace;
  - top: Master Bedroom, Office, Library, Solarium.
- **More than one stair.** "Library Stairs" is a named flank and rotation route, and the 2025 rework moved a stair to come up
  into Trophy.

([bo3.gg Chalet callouts](https://bo3.gg/r6siege/articles/rainbow-six-siege-chalet-map-callouts),
[Rainbow Six Wiki](https://rainbowsix.fandom.com/wiki/Chalet_(Siege)),
[Gfinity on the rework](https://www.gfinityesports.com/article/rainbow-six-siege-chalet-map-rework-guide-all-changes-ps4-xbox-pc))

**GTA San Andreas: Madd Dogg's Crib.** A "terraced" two-storey house with "wide spaces and a lot of rooms", an indoor pool and a
gym with a basketball court ([GTA Wiki](https://gta.fandom.com/wiki/Madd_Dogg%27s_Crib)).

**Hitman: Sapienza.** The villa's segmented private rooms against the open town; spaces sorted public and private
([PC Gamer](https://www.pcgamer.com/the-making-of-sapienza-hitmans-best-level),
[80.lv](https://80.lv/articles/hitman-sapienza-level-analysis)).

**What to take from them:**
1. **Real room names and real room logic,** exaggerated about 10-20% in size.
2. **Two or more stairs:** a grand one in the hall and a secondary one by the service rooms, each a named route.
3. **Every objective room has an identity and two or three entrances.**
4. **Sightline breakers are furniture and walls that belong there,** not boxes.

**Caveat on this research.** It came from search results only. This session couldn't open the wiki pages or their top-down maps
(several hosts were outside its network). The next step the owner asked for, **"REALLY study how other games do mansions"**, is a
visual one:
- Collect the top-down maps and in-game screenshots of Payday 2's Buluc's Mansion, Big Oil Day 1, Hoxton Revenge and Golden
  Grin, of Siege's Chalet, Villa and Coastline, and of GTA V's Michael's house.
- Put them on one reference board with our two grids drawn at the same scale.
- Note for each: where its grand stair stands relative to the front door, its hall widths in our cells, and where its safe rooms
  sit.

### 0.11 Showing the design: stairways, corridors and how things are laid out

These are the drawings that let the owner judge "does it look like a mansion" before anything is dressed.

1. **Two sections through the house** (`tools/maps/report.mjs` can draw them from the plan):
   - **north-south** through the front door, the Hall, the Ledger and the Loggia;
   - **east-west** through the Hall and the Oak stair.

   Each shows the storey heights, the slab thickness, the double-height void, the stair's risers and the door and window heads.
   A section is how architects show "real".
2. **A stair sheet for each stair:**
   - a plan, a side elevation with every riser and tread, the landing, the newels and the rail;
   - a first-person shot from its foot, from its landing and from the front door.
3. **Corridor shots:** each hall or gallery from both ends at eye height, with its clear width written on the image.
4. **The axis shots:** from the front door, from the gallery across the void, and down the Loggia. These are the ones a real
   mansion is judged by.
5. **Side by side:** each shot next to a real reference photo of the same room type (the Houzz and 1stDibs links in Part 1),
   and next to the matching Payday or Siege screenshot.

`node tools/maps/shots.mjs forest-mansion` already photographs every room. Add these named views to it.

### 0.12 What to change in our build

The concrete changes, in priority order:

**1. Storey heights: 3.5 m ground, 3.25 m upper (today 3 / 3).**
- **Slab 0.35 m** (today 0.2).
- Clear heights:
  - ground **3.15 m** (about 10 ft 4 in): the luxury ground floor;
  - upper **2.9 m** (about 9 ft 6 in): within a foot of it, as builders do;
  - the Hall's void about **6.4 m** (21 ft): the real two-storey foyer, 22-23 ft.
- Needs:
  - `storey` per level in the plan (`src/maps/plan.js` reads one `storey` for all; make it a list, or a level line's `y`);
  - `PLAN.slab` 0.35.
- Gameplay check:
  - the stairs (below);
  - the gallery's angle down into the Hall gets steeper and longer, so re-check its sightlines with `report.mjs`;
  - jumping and roofs don't change.

**2. Real stair proportions.**
- At 3.5 m, a straight two-cell (5.0 m) flight holds **20 risers of 0.175 m on 19 treads of 0.263 m**. 2R + T = 0.61 m: a real
  stair.
- `PLAN.steps` should come from the rise: `round(rise / 0.175)`. It isn't fixed at 12.
- The body still steps 0.4 m, so it walks easily. The importer's steepness check (run of at least 4/3 of the rise) passes:
  5.0 m against 4.67 m.

**3. One grand stair, in the Hall, in view of the front door.**
- **The Oak stair becomes the grand stair.** Today it's a 1 x 2-cell flight at col 15, round the Hall's east end.
- Three options, best first:
  - **A. Imperial or split** in a deepened Hall. A central flight 1 cell wide (2.2 m clear) rises north from the Hall floor to a
    landing **3 cells wide x 1 deep** at half height (1.75 m). Two return flights 1 cell wide each rise south, left and right,
    to the gallery. Each flight is **10 risers of 0.175 m on 9 treads of 0.278 m = exactly 2.5 m: one cell.**
    - The 3.5 m storey and the 2.5 m grid fit exactly here.
    - Footprint: 3 cells wide x 2 deep plus the gallery's return.
    - It needs the Hall to grow a row (below).
  - **B. Dog-leg (U) with a landing.** Two one-cell flights side by side (2 x 1 cells) and a landing cell across their top
    (2 cells wide x 1 deep). Footprint 2 x 2 cells. It fits the Hall's east end in place of today's Oak flight. Use it if the
    Hall can't grow.
  - **C. Keep a straight two-cell flight, widened to 2 cells (5 m).** It looks grand, but a 5 m-wide straight stair is a stage
    set, not a house. Not recommended.
- **Width:** one cell of 2.5 m, less the rails and stringers (0.15 m a side), leaves **about 2.2 m clear: a true grand stair**
  (real grand: 1.5 m+). The cramped read today comes from the walls round it, not from the cell.
  - Open at least one side to the Hall, with a balustrade, newel posts at the foot, at the landing and at the top, and a curtail
    step (the bottom tread widened past the newel).
  - At the foot, a 1-cell clear approach.
- **The landing** is a full cell (2.5 x 2.5 m), deeper than real minimums: good.

**4. A servants' stair that reads as one.**
- **Service** (col 8) stays straight. Make it 20 risers, enclosed on both sides (walls, not rails), plainer (no newels, a wall
  handrail).
- Its door is at the Kitchen and Loggia end, so it reads as the back stair.
- Narrow it visually: dress a 1.0-1.2 m flight in its 2.5 m cell, with a closet or panelled wall filling the rest (an importer
  option `stairWidth`), or accept the 2.2 m.

**5. Deepen the Hall by one row: rows 12-14, 7.5 m deep instead of 5.**
- The Hall becomes about 17.5 x 7.5-9.8 m: a grand foyer (6-9 m each way, and wider for a gallery hall).
- This is a package change for ChatGPT's next round: re-run the van fairness and the bots (`report.mjs`, `tools/lick/balance.mjs`).
- If it's refused: option B above, and the void stays 5 x 5 m.

**6. Corridors and walls on grid lines.**
- Move the mansion to the native **`lines`** wall format (walls 0.2 m thick on grid lines; docs/LICKS_MAPS.md).
- Then a one-cell corridor is **2.3 m clear**: a centre hall or gallery (real 2.4-3.7 m), generous against a luxury hallway's
  1.2-1.5 m, right for a mansion and for 2v2 fights.
- A two-cell space is 4.8 m: a room.
- Today, in the `chatgpt` format, one cell between wall cells is about 4.8 m, which no real corridor is.
- Corridors in cells after the move:
  - the Loggia spine: 1 (2.3 m);
  - the Landing: 2-3 (it's a stair hall);
  - the Bridge: 2 (an upper gallery over the centre);
  - the Wine pantry: 1;
  - the Oak alcove: 1.

**7. Doors by rank.**

| Rank | Size | Where |
|---|---|---|
| **Front entry** | a double leaf **2.0 x 2.7 m**, with a transom, on the axis | the front leaf |
| **Hall to principal rooms** (Dining, Keys, Ledger, the stair's foot) | **double doors 1.8 x 2.6 m**, or cased openings or arches 2.0-2.4 m wide x 2.7 m | |
| **Ordinary rooms** | a single leaf **1.0 x 2.4 m** (an 8 ft door under a 10 ft ceiling, 0.75 m of wall over it for the casing and crown) | bedrooms, baths, closets |
| **Service doors** | **0.9 x 2.2 m**, plain | |

- A cell is 2.5 m, so a 1.8 m pair or a 2.4 m opening still fits one wall cell.
- Gameplay: wider openings are wider lanes and longer sightlines. Keep the chokes where the package put them by using **double
  doors with one leaf fixed shut** (THE LICK's doors already open one way), or cased openings only between rooms that already
  share sight. Re-run `report.mjs`'s longest lines after every opening change.

**8. Windows by rank.**
- Ground floor: **1.2 m wide, sill 0.6, head 2.6** (heads at the door heads; 2.0 m tall: 1:1.7).
- Upper floor: **1.1 m wide, sill 0.75, head 2.45.**
- **French doors** (a glazed pair 1.6 x 2.6, `E` cells, floor to head) from the Loggia, the Sunroom and the Dining room to the
  terraces.
- **One bay** (three windows on a canted 0.6 m projection) at the Dining room's west wall or the Keys salon's east.
- Gameplay: lower sills are more shoot-in lines from the yard. GLASS breaks (docs/LICKS_COVER.md), so check each new window
  against the vans' approaches.

**9. Mark the axis without opening the sightline.**
- The front leaf (11,15), the Hall's centre and the Loggia's garden door (12,7) stay offset (the README's sightline fix).
- Mark the axis at both ends:
  - the chandelier and the centre table on the Hall's middle;
  - the owner's portrait on the Ledger core's south face (13,10-11), framed by the two double doors either side;
  - a statue on a plinth at the Loggia's north door.
- The eye reads the axis, and the bullet line stays broken.

**10. An enfilade, offset.**
- The east wing (Sunroom, Library, Keys, Showroom: cols 15-17, rows 6-17) is a natural enfilade.
- Align its doors **but stand a hero piece on the axis in each room** (a round table, a statue, the car on its turntable), so the
  view runs through the doors to an object, not to the far wall. That reads as a real house and caps the sightline at 8-10 m.
- Check `report.mjs`: the longest current line is 23.58 m; nothing new should beat it.

**Where the grid forces compromises.**
- **Everything snaps to 2.5 m.** Rooms are whole cells (a 4.5 m dining room is impossible: it's 5 or 7.5). Doors and windows sit
  on cell centres, which helps symmetry. Stairs are whole cells long and wide.
- **One storey height for the whole level.** A real great room is taller than a bedroom. Fake it with trays and coffers in the
  big rooms (Part 3.3), never by moving the slab.
- **Flight length.** A half-storey flight is 1 cell only at 3.5 m. At 3.0 m it would be 9 risers of 0.167 m over 2.5 m (treads
  0.31), which also works. At 3.25 m (the upper storey, if a stair ever climbs from it) it's 9-10 risers of about 0.17 m.
- **Stair width is the cell's** (2.2 m clear) unless the importer gets a narrower option.
- **Corridor width** is 1 cell (2.3 m in `lines`) or 2 (4.8 m). There is no 1.5 m hallway, which is fine: a mansion's halls are
  wide.
- **Wall thickness** is 0.2 m everywhere. Real exterior walls are 0.3-0.45 m, which shows at window reveals. Add reveal and sill
  boxes (3.3), or thicken the shell in the importer (`wallOuter` 0.35).

### 0.13 Reference sheet: every space copies a named reference

**The owner's rule (12-18).** Every space we build copies a named real-world or game reference, and is then made the most Synty
version of it: the same plan, proportions, sightlines and finish, in POLYGON pieces and flat palette colours. Stairs matter most,
together with the space round them.

**Caveats.**
- The links are pages with photos, plans or descriptions of the reference. The images couldn't be viewed from this session, so
  the "what to copy" notes come from the pages' text and captions.
- Look at each image before building, and pin the chosen ones on the reference board (0.10).
- Measurements are the sources' own where a source gives one. Anything else is marked *ours*: our proposed fit, not a
  measurement of the reference.

#### The grand stair (Oak): three candidates

| | **A. The Breakers, Newport: the Great Hall stair** | **B. Highclere Castle: the Great Oak Staircase and the Saloon** | **C. Marble House, Newport: the Stair Hall** |
|---|---|---|---|
| Find it | [SAH Archipedia](https://sah-archipedia.org/buildings/RI-01-NE139), [Building of New England: Great Hall](https://buildingsofnewengland.com/tag/gilded-age-newport/page/3/), [Newport Mansions](https://newportmansions.org/mansions-and-gardens/the-breakers/history), [Berkeley PDF](https://casn.berkeley.edu/wp-content/uploads/resource_files/three_newport_mansions_the_breakers.pdf) | [Country Life: inside Highclere](https://www.countrylife.co.uk/architecture/inside-highclere-real-life-downton-abbey-203523), [Highclere floor plan (Jane Austen's World)](https://janeaustensworld.com/2012/01/29/highclere-castle-floor-plan-the-real-downton-abbey), [Wikipedia](https://en.wikipedia.org/wiki/Highclere_Castle) | [Wikipedia: Marble House](https://en.wikipedia.org/wiki/Marble_House), [LoveMoney: Marble House](https://www.lovemoney.com/gallerylist/405045/inside-marble-house-the-lavish-vanderbilt-mansion-built-on-spite-and-ambition) |
| Measured | the hall is about 45-50 ft (14-15 m) high and reported as a 50 ft cube; a curving marble stair rises to the **second-floor gallery round the hall** | no figures found. The stair fills a tall tower (Barry and Allom, carved by Cox and Son in 1861-62) and rises from the **arcade** round the Saloon to the **first-floor gallery** round it. The Saloon is lit from a glass roof | the Stair Hall is a **two-storey room**; the walls and stair are yellow Siena marble with a wrought-iron and gilt-bronze railing |
| The space round it | the stair stands in the hall itself: the hall is the stair hall. The gallery wraps the hall at the upper floor, with four bronze chandeliers from a gilded ceiling | the stair is in its own tower beside the double-height Saloon. You come off it onto a gallery that rings the Saloon, looking down into it | the stair has a room of its own off the entry, tall and narrow, its walls the same stone as the treads |
| From the bottom | the whole flight, the gallery's balustrade above, a tapestry over the stair, the chandeliers | the flight climbing the tower's walls, light from above | a wall of gold stone and the rail climbing it |
| From the top | the gallery ring and the hall floor 14 m below | the Saloon from its gallery: the room below, the glass roof above | down the flight to the entry |
| Wall and ceiling over the flight | a tapestry on the wall over it; the hall's gilded ceiling far above (no low soffit) | the tower's walls run up past the flight to its roof | the stair hall's two-storey walls; a ceiling over the whole room |
| Balusters | bronze and wrought iron | carved oak | wrought iron and gilt bronze |
| What to copy | the **stair rising inside the hall** to a **gallery that wraps the hall**, so the void, the stair and the gallery are one space; the chandeliers in the void | the **plan logic: a light-well room with a gallery ring, the stair beside it**, which is exactly our Hall void plus the Gallery | the **finish:** gold-yellow stone and a gilt rail, the nouveau-riche signal |

**Pick: A's shape, B's plan, C's finish.**
- The stair rises *in* the Hall (A).
- Its void and gallery ring the Hall the way Highclere's gallery rings the Saloon (B).
- It's dressed in yellow-gold stone with a gilt rail (C, and the owner's gold).

**Fit to the grid (*ours*):** the imperial stair from 0.12, change 3A, in the deepened Hall (rows 12-14).
- **The central flight** is col 12, rising north through row 13 (1 cell = 2.5 m: 10 risers of 0.175 m on 9 treads of 0.278 m).
- **The landing** is 3 cells wide by 1 deep: cols 11-13, row 12, at 1.75 m.
- **The two return flights** are cols 11 and 13, each 1 cell, rising south through row 13 back over the Hall to the upper
  floor's row 14 edge.
- **The gallery** rings the void on the upper floor, as Highclere's rings the Saloon.
- Each flight is about 2.2 m clear (real grand stairs are 1.5 m and up).
- The tapestry or the owner's portrait goes on the wall over the landing (A), and the chandelier hangs over the central flight in
  the void.
- **Bottom view:** from the front leaf you see the central flight, the landing's portrait and the gallery rail above.
- **Top view:** from the gallery you look down the void to the Hall's centre table.
- **The Synty version:**
  - the treads are importer boxes in a gold-stone swatch;
  - newels are T `SM_Bld_House_Interior_StairsRail_Post_01`;
  - the rail is H `SM_Env_Railing_*`, gilt-recoloured, on a stone knee wall;
  - the gallery is P `SM_Bld_Railing_01` with `SM_Bld_Railing_Beam_01` as the fascia;
  - the tapestry is a T `SM_Prop_Flag_Wall_01` scaled up, or a custom art texture.
- This is a sketch, so check it with the importer:
  - the return flights land on an upper floor strip over row 14, which becomes the gallery's south side;
  - the void is then cols 11-13 over row 13 (the flights) and row 12 (the landing at half height);
  - the headroom over the central flight under the return flights' tops must stay 2.0 m or more, so if it doesn't, push the
    landing a row north.
- **If the Hall can't grow:** B's arrangement, a dog-leg in its own one-cell "tower" at cols 14-15, rows 12-13 beside the void,
  arriving on the gallery.

#### The back stair (Service): three candidates

| | **A. Rundlet-May House, Portsmouth NH: the staff staircase** | **B. Biltmore: the service stairs** | **C. Game: Hitman 2, Whittleton Creek (Janus's house)** |
|---|---|---|---|
| Find it | [Rundlet-May: staff staircase](https://rundletmay.house/?p=231), [hidden spaces in the kitchen](https://rundletmay.house/?p=393) | [National Geographic: servants in Gilded Age mansions](https://www.nationalgeographic.com/travel/article/servants-gilded-age-mansions-tours-biltmore), [Biltmore: servant life](https://www.biltmore.com/blog/meet-the-staff-a-look-at-servant-life-at-biltmore/), [LJWorld: backstairs at Biltmore](https://www2.ljworld.com/news/2005/jul/24/backstairs_biltmore_house/) | [GamePressure: Whittleton Creek map](https://www.gamepressure.com/hitman-2/whittleton-creek-map-and-mission-info/zebc45), [TrueAchievements walkthrough](https://www.trueachievements.com/game/HITMAN-2/walkthrough/8) |
| Measured | no figures. It **rises directly from the kitchen** to the staff bedrooms | no figures: "steep service staircases" to the servants' quarters | in game: interior stairs come **up from the basement into the kitchen** |
| The space round it | the kitchen at its foot, a closed stairwell, the bedrooms at its head | the service corridors | the kitchen at its head; a guard leaves the kitchen before you come up |
| What to copy | **the foot in the kitchen**, the flight walled in, plain | **steep and enclosed:** an unseen route | **the stair as a flank** that pops out in the kitchen, a fight beat |

Back stairs historically are "narrow and dimly lit" ([MMU](https://countryhouseservants.mmu.ac.uk/?p=739)). The code minimum
today is 0.91 m.

**Fit (*ours*):**
- **Service** stays a straight two-cell flight (col 8, rows 9-10), at 20 risers of 0.175 m if the storey is 3.5 m.
- It is **walled on both sides for its whole length,** with a wall handrail, no balusters and a flat painted soffit under the
  floor above, so it reads closed and plain.
- Its foot opens toward the **Kitchen and Loggia** (A, C), with a single plain 0.9 x 2.2 m door at the top on the Landing.
- One bulb (T `SM_Prop_CeilingLight_05`) hangs over the flight, and there's a mop and bucket (S `SM_Prop_Mop_01`,
  `SM_Prop_Mop_Bucket_01`) at its foot.
- **Bottom view:** the walls close round the flight to a single door of light at the top.
- **Top view:** a steep, plain drop to the kitchen's glow.
- The cell is wider than a real back stair, so a 1.2 m flight with a cupboard wall in the rest needs an importer `stairWidth`
  option (0.12, change 4).

#### Every other space

| Space | Reference (with where to find it) | What to copy | Fit to the 2.5 m grid (*ours*) |
|---|---|---|---|
| **Foyer / Hall** | **The Breakers' Great Hall** ([SAH Archipedia](https://sah-archipedia.org/buildings/RI-01-NE139), [Building of New England](https://buildingsofnewengland.com/tag/gilded-age-newport/page/3/)): about 14-15 m, a cube, chandeliers, a gallery round it. Plan logic from **Highclere's Saloon** ([floor plan](https://janeaustensworld.com/2012/01/29/highclere-castle-floor-plan-the-real-downton-abbey)) | the hall as the house's centre and stair hall, the gallery on its sides, chandeliers in the void, the main rooms off it through big openings | Hall rows 12-14 (7.5 m deep) x cols 9-15; the void cols 11-12 (or 11-13); about 6.4 m clear; double doors or cased openings to the Dining, Keys and Ledger (0.12, change 7) |
| **Upper gallery / landing** | **Biltmore's Second Floor Living Hall**, restored 2013 as "a picture gallery and formal hallway" ([Biltmore blog](https://www.biltmore.com/blog/behind-the-scenes-second-floor-living-hall/)); **The Elms' stair and gallery hall** ([Building of New England](https://buildingsofnewengland.com/2022/12/23/the-elms-stair-and-gallery-hall-1899/)) | the upper hall *is* the gallery: wide, art-hung, a sitting group in it, the stair arriving into it | the Gallery (cols 15-17, rows 10-11) and the ring round the void: 1-2 cells wide, art on the solid walls, benches facing the void |
| **Upstairs corridor** (the Bridge, the Landing) | **Biltmore's Second Floor Living Hall** again (a formal hall with rooms off it). Avoid **Payday 2's Buluc's Mansion** "narrow hallways and small-ish rooms" ([Steam](https://steamcommunity.com/app/218620/discussions/8/135510194251514823)): that's a warning, not a model | wide formal hall, doors either side on a rhythm, picture lights | 1 cell (2.3 m clear in `lines`) for passages, 2 cells for the Bridge as an upper gallery; doors centred on cells, one per cell along a side at most |
| **Study** (the Ledger) | **Payday 3, Touch the Sky: Mason Laurent's office**, a keycard-locked office in a penthouse ([SegmentNext](https://segmentnext.com/payday-3-touch-the-sky-mason-laurents-office)); the real-world desk-and-books study of 1.3 | the boss's office as a locked objective room: one main door from the hall, a desk facing it, the valuables behind him | 2 x 2 cells; a double door from the Hall on the axis; the desk 1.5 m in front of the core wall; a 2 x 2 coffered ceiling |
| **Library** | **The Breakers' library:** Circassian walnut cabinetry, a coffered ceiling, an ornate fireplace with seating round it ([Building of New England](https://buildingsofnewengland.com/tag/vanderbilt-houses/), [Newport archive photo](https://www.newportalri.org/items/show/20819), [Business Insider via Yahoo](https://uk.news.yahoo.com/look-inside-breakers-70-room-162359772.html)). For height: **Biltmore's double-height library** ([SAH Archipedia](https://sah-archipedia.org/buildings/NC-01-021-0016)) | dark wood bookcases floor to ceiling, a coffered ceiling, a fireplace group | cols 15-17, rows 8-10; bookcases on the walls and one free-standing double run; 3 x 3 coffers (2.5 m panels) |
| **Dining** | **Biltmore's Banquet Hall:** 72 x 42 ft (22 x 13 m) and about 70 ft high, the house's largest room ([Bob Vila tour](https://bobvila.com/articles/the-biltmore-estate-a-brief-architectural-tour), [Wikipedia](https://en.wikipedia.org/wiki/Biltmore_Estate)). The gold: **El Fureidis** (the "Scarface" mansion), "a dining room with a barrel ceiling painted in 24k gold leaf" ([LoveMoney](https://www.lovemoney.com/gallerylist/571218/inside-the-scarface-mansion-an-extravagant-home-full-of-history), [Wikipedia](https://en.wikipedia.org/wiki/El_Fureidis)) | our Dining is ballroom-sized (0.7), so copy the **banquet hall**: one long table down the room's axis, a fireplace or portrait at its end; El Fureidis's **gold barrel ceiling** for the joke | cols 6-8, rows 9-13; the table north-south on col 7; a tray or barrel vault in gold over it (importer boxes); the bay on the west wall |
| **Lounge** | **El Fureidis** ("Scarface"): an 18 ft central dome with gold accents ([LoveMoney](https://www.lovemoney.com/gallerylist/143593/take-a-tour-of-the-40-million-scarface-mansion-el-fureidis)); **Siege's Villa Games Room** and **Chalet's Bar and Gaming rooms** as play-tested party rooms ([Siege.gg: Villa](https://siege.gg/news/2917-rainbow-six-siege-map-guide-villa), [bo3.gg: Chalet](https://bo3.gg/r6siege/articles/rainbow-six-siege-chalet-map-callouts)) | the party room as an objective (Siege pairs Games with Aviator); a dome or tray over the sectional (El Fureidis); the bar in a corner | cols 10-13, rows 10-13; a 2 x 2-cell tray or dome over the sectional; the bar on the Bridge side; 1.5 m lanes |
| **Kitchen** | **Biltmore's Main Kitchen**, where "most of the cooking" happened, with a dumbwaiter ([Garden & Gun slideshow](https://gardenandgun.com/slideshow/behind-scenes-biltmore/list/), [Clemson HGIC](https://hgic.clemson.edu/?p=30232)); **Whittleton Creek's kitchen**, where the back stair arrives ([GamePressure](https://www.gamepressure.com/hitman-2/whittleton-creek-map-and-mission-info/zebc45)) | the working kitchen with the back stair at its door; a modern island on NKBA aisles (1.1) | cols 6-8, rows 6-7; the island in the middle; the Service stair's foot beside its Loggia door |
| **Master suite** | **Payday 3, Touch the Sky: the Master Bedroom**, behind a hacked door off the penthouse ([Prima](https://primagames.com/tips/payday-3-touch-the-sky-stealth-guide), [Dexerto](https://dexerto.com/gaming/payday-3-touch-the-sky-stealth-2305269)); **Chalet's Master Bedroom** ([bo3.gg](https://bo3.gg/r6siege/articles/rainbow-six-siege-chalet-map-callouts)) | the suite as a sequence: gallery, then dressing room, then bedroom, then bath, each a step more private; a dead-end pocket at the end | Gallery, then Dressing (rows 12-13), then Primary (rows 15-16), then En suite (col 14): already the right sequence; a tray ceiling over the bed |
| **Bedrooms** (guest, suite) | **Biltmore's guest rooms:** "The Grandest Guest Rooms: Restoring the Louis XV Suite" ([Biltmore blog](https://biltmore.com/blog/author/adangelico/page/2)) | a bed wall facing the door, matching nightstands, a sitting chair by the window, period wallcovering | 5-7 cells each; the bed on the wall opposite the door; a 2.4 m single door |
| **Bunk room** | the lake-house bunk rooms of 1.3 ([Sunset](https://sunset.com/home-garden/design/bunk-room-ideas)) | built-in bunks on two walls, a sconce each, a play nook | cols 6-8, rows 7-8 |
| **Motor garage** | **Jay Leno's Big Dog Garage**, a working space: "This is not a museum, but a parking garage" ([Speedhunters tour](https://www.speedhunters.com/?p=236623), [Auto Express gallery](https://www.autoexpress.co.uk/features/355004/jay-leno-and-his-cars-inside-famous-petrolheads-garage-pictures)) | rows of cars in working bays, lifts, tool walls, a project car | cols 6-8, rows 15-17; three bays to the outside; the lift in the middle bay |
| **Showroom** | the home car gallery of 1.3 ([Simple Lighting](https://www.simplelighting.co.uk/blogs/guides/how-to-create-a-supercar-showroom-look-at-home), [Concrete Network](https://concretenetwork.com/concrete/interiorfloors/design-ideas/metallic-car-showroom.html)) | a glossy floor, a light grid, a turntable, display cases | cols 15-17, rows 15-17; the turntable centred; a 3 x 3 light-bar grid on the cells |
| **Terrace / loggia** | **The Breakers' loggias:** the lower loggia with wicker furniture and a telescope for the ocean; the upper loggia on the second floor with a balcony over the Atlantic ([Newport archive](https://newportalri.newportalri.org/items/show/20836), [Holy Cross: The Breakers](https://college.holycross.edu/faculty/vraguin/projects/Newport/breakers.htm)); **Mount Vernon's** colonnades for the arcade rhythm ([Mount Vernon](https://www.mountvernon.org/digital-encyclopedia/article/exterior-architectural-details/)) | an arcaded loggia between the house and the garden: columns on a rhythm, French doors behind, wicker groups, a view out | the Loggia (row 8) as the indoor arcade, columns every 2 cells (5 m), French doors (`E`) at (12,7) to the north terrace; a stone terrace outside one cell deep; the Sunroom as the glazed end |

**Game references to study visually** (the owner's Payday-first study, 0.10): Payday 2's Buluc's Mansion and Big Oil Day 1, Payday 3's
Touch the Sky, Siege's Villa ("wide staircases, narrow tunnels and secret hatches", with Main Stairs and Red Stairs:
[Ubisoft](https://www.ubisoft.com/en-us/game/rainbow-six/siege/game-info/maps/villa)) and Chalet, Hitman's Whittleton Creek, and
GTA V's De Santa Residence (Spanish Revival, modelled on 812 N Bedford Drive, Beverly Hills:
[GTA Wiki](https://gta.wiki/w/De_Santa_Residence)). For each one, note where the grand stair stands relative to the front door,
where the secondary stair comes out, the hall widths in our cells, and where the objective rooms sit.

---

## Part 1: The furniture case study

### 1.1 How a room is composed

Interior designers lay out a room in a fixed order: the focal point, then the anchor, then the groupings, then the paths, then
the layers.

- **Focal point first.** Name one focal point (a fireplace, a window with a view, a TV or a big artwork) and arrange the seating
  round it, or keep its area clear.
  ([Homes & Gardens](https://www.homesandgardens.com/interior-design/the-library-how-to-design-the-perfect-living-room-layout),
  [Crate & Barrel](https://www.crateandbarrel.com/ideas-and-advice/how-to-arrange-furniture))
- **One anchor piece.** The biggest piece fixes the room: the sofa, the bed, the dining table or the island. A rug under the group
  anchors it, at least 15 cm past the sofa's legs.
  ([Houzz key measurements](https://www.houzz.in/ideabooks/74454687/thumbs/key-measurements-for-the-perfect-living-room))
- **Conversation groups.** Seats face each other no more than about 2.4 m apart. A big room gets two or three groups. Gaps
  between pieces are 45-60 cm; the coffee table sits 45-50 cm off the sofa.
  ([Lowe's](https://www.lowes.com/n/how-to/arrange-furniture), [Planner 5D](https://planner5d.com/blog/living-room-furniture-layout/))
- **Paths.** The main walkway is 0.75-0.9 m, up to 1.2 m on major routes. The path goes round a seating group, never through it.
  ([Ballard Designs](https://www.ballarddesigns.com/howtodecorate/?p=67054))
- **Kitchens.** Work aisles are at least 1.07 m for one cook and 1.22 m for two; a walkway is 0.91 m
  ([NKBA](https://kb.nkba.org/uploads/2022/05/Kitchen-Planning-Guidelines.pdf),
  [JLC](https://www.jlconline.com/remodeling/guidlines-for-kitchen-island-functionality)). A seated diner needs 45-60 cm behind the
  table ([ProRemodeler](https://www.proremodeler.com:443/kitchen-function-silent-equal-partner-form)).
- **Bedrooms.** 0.6-0.75 m round the bed; large suites about 1 m a side. Nightstands 5-15 cm off the bed. A dresser needs about
  0.9 m in front of it.
  ([Homes & Gardens](https://www.homesandgardens.com/interior-design/bedrooms/an-expert-guide-to-bedroom-clearances-measurements-and-spacing),
  [Designing Idea](https://designingidea.com/bedroom-layouts-with-a-king-bed))
- **Layers.** Rug, then lamps, then art. Lighting is ambient, task and accent; lamps at eye level or lower, 2700-3000 K at night.
  ([Houzz](https://www.houzz.com/magazine/a-beginners-guide-to-lighting-in-layers-stsetivw-vs~60963736),
  [Redfin](https://www.redfin.com/blog/how-to-use-layered-lighting/), [Lutron](https://luxury.lutron.com/stories/layered-lighting-tips))
- **Scale in big rooms.** Zones, each with its own rug, light and group. Floating furniture with a console behind the sofa. Tall
  pieces fill the vertical.

### 1.2 Lived-in versus staged

Stagers depersonalize: they remove photos, collections and personal items, because "if a home looks already occupied, potential
buyers may not be able to imagine themselves living there". Stripped bare, though, it feels uninviting.
([Redfin](https://www.redfin.com/blog/how-to-depersonalize-your-home/), [HomeLight](https://www.homelight.com/blog/depersonalize-the-house/))
A level runs the list backwards:
- **personal objects;**
- **use in progress:** the open book, the pulled-out chair, the laundry, the half-eaten meal;
- **asymmetry;**
- **clutter with a cause.** Dirt and wear are "the result of events", not textures
  ([LinkedIn](https://es.linkedin.com/in/specktrox)).

Process:
- Large shapes first, small things last.
- A few motifs a room, each visible from a main path.
- Don't over-clutter.

([Unity forum](https://discussions.unity.com/t/how-to-fill-the-interior-so-it-doesnt-feel-empty/838617),
[Synty](https://syntystore.com/blogs/blog/level-design-tips-for-game-dev-beginners),
[PulseGeek](https://pulsegeek.com/articles/use-props-and-set-dressing-to-convey-lore/))

Props come in tiers: **hero, mid, filler.** Too many high-contrast props round a hero wash it out.
([80.lv](https://80.lv/articles/the-stages-of-environment-art-in-gamedev),
[RMCAD](https://www.rmcad.edu/blog/environment-artist-playbook-from-blockout-to-final-pass/),
[Gamine AI](https://gamineai.com/courses/build-stylized-3d-environment-art-blender/lessons/lesson-8-foliage-and-set-dressing-blender),
[Game Developer](https://www.gamedeveloper.com/design/my-guiding-art-principles-retrospective-on-work-from-far-cry-4-splinter-cell-blacklist))

**What made House 1 read as generated** (measured from its export):
- The density swings from 1.36 props/m² in the kitchen to 0.05 in the hall and 0.16 in the kids' room. The average is 0.46
  (164 props in 356 m²).
- Each room is one demo grouping with no second layer.
- There is almost nothing personal.
- The floors and ceilings are paper.

### 1.3 Room by room, as real ones are done

- **Foyer.**
  - A round centre table (about 1.2 m) with big flowers under a large chandelier.
  - The stair as the architectural anchor.
  - Mirrors.
  - Marble, travertine or inlaid floors.
  - Furniture at the edges.

  ([Houzz](https://www.houzz.ru/foto/foyer-with-curved-suspended-stairway-traditional-chandelier-and-inlaid-tile-fl-phvw-vp~1978844),
  [1stDibs](https://www.1stdibs.com/blogs/the-study/foyers),
  [Houzz project](https://www.houzz.com/hznb/projects/refined-welcome-foyer-project-pj-vj~1979935))
- **Study or library.**
  - The desk faces the door, its back to the books.
  - A reading pair of chairs with a lamp.
  - Bookcases floor to ceiling. The Breakers' library is gilded to look like leather bindings
    ([Business Insider](https://businessinsider.in/thelife/news/iaposve-toured-8-historic-gilded-age-mansions-here-are-the-most-extravagant-displays-of-wealth-iaposve-seen-/slidelist/113133039.cms)).
- **Formal dining.** A long table under a chandelier, a sideboard or china cabinet, 0.9 m clear round it, art at the ends.
- **Kitchen.** The island as the anchor, stools on one side, a 1.07-1.22 m aisle, the fridge, the range and its hood, the sink.
- **Wine room.**
  - Bottle racks with cases below.
  - A tasting table.
  - LED strips so the labels read.
  - Often a glass wall between the cellar and the tasting area.

  ([Houzz](https://www.houzz.com/photos/query/wine-tasting-room),
  [Houzz UK](https://www.houzz.co.uk/photos/wine-cellar-with-storage-racks-and-feature-lighting-ideas-and-designs-phbr2-bp~t_10442~a_59-474--3433-21122))
- **Primary suite.**
  - The bed on the wall facing the door, flanked by nightstands and lamps.
  - A bench at its foot and a sitting group.
  - A dressing room with an island.
  - An en suite with a freestanding tub and a double vanity.

  ([Domino](https://www.domino.com/content/master-bedroom-layout/))
- **Guest room.** Simpler: a bed, nightstands, a bench, a chair.
- **Bunk room.** Built-in bunks, a reading sconce each, nameplates, cubbies, a play nook
  ([Sunset](https://sunset.com/home-garden/design/bunk-room-ideas),
  [Houzz](https://www.houzz.com/magazine/15-clever-and-cool-bunkrooms-stsetivw-vs~121040995)).
- **Sunroom.** Light seating facing the glass, plants. The view is the focal point.
- **Lounge, gallery and landing.**
  - A gallery is a walk past lit art, with benches and a console.
  - A lounge is a sectional facing a big TV, with a bar.
- **Garages.**
  - **The showroom garage:** a glossy, often metallic epoxy floor, layered lighting with ceiling grids and spots, a rotating
    platform, display cases
    ([Simple Lighting](https://www.simplelighting.co.uk/blogs/guides/how-to-create-a-supercar-showroom-look-at-home),
    [Concrete Network](https://concretenetwork.com/concrete/interiorfloors/design-ideas/metallic-car-showroom.html),
    [Resident](https://resident.com/home-and-living-resources/2026/12/08/designing-a-luxury-home-gallery-for-a-rare-car-collection)).
  - **The working garage:** tool walls, a lift, a bench, tyres, stains.

### 1.4 The "nouveau-riche" look

- **The Gilded Age** is the template:
  - Marble House's gold-leaf "Gold Room";
  - The Breakers' 500,000 cubic feet of marble;
  - gilded gods "of beauty, wealth and power"

  ([LoveMoney](https://www.lovemoney.com/gallerylist/405045/inside-marble-house-the-lavish-vanderbilt-mansion-built-on-spite-and-ambition),
  [LoveMoney](https://www.lovemoney.com/gallerylist/586204/inside-the-vanderbilts-extravagant-gilded-age-summer-palace)).
- **Today's old money** goes quiet ([NZ Herald](https://nzherald.co.nz/lifestyle/interior-design-secrets-of-the-super-rich/H7OAL22FMNFX5KGM5KNOBGBVKU)),
  so new money buying every signal at once is the joke.
- **The signals:**
  - gold everything, the gold toilet;
  - the owner's own face;
  - animal rugs and heads;
  - statues;
  - goods in lit cases;
  - neon;
  - an oversized chandelier;
  - the bar, the arcade, the gym.
- **MTV Cribs** is the reference. GTA San Andreas's Madd Dogg's Crib parodies it (said to be modelled on MC Hammer's house, with
  an indoor pool and a gym) ([GTA Wiki](https://gta.fandom.com/wiki/Madd_Dogg%27s_Crib)).

### 1.5 How games dress interiors at low poly

- **San Andreas:** a few loud set pieces beat prop count.
- **Hitman:** decide who the owner is, and let each room say one thing about him.
- **Payday:** rooms a little bigger than real, furniture as sight blockers, and loot that rewards searching
  ([Payday wiki](https://payday.fandom.com/wiki/Firestarter)).
- **Siege:** compact maps with choke points into each objective; windows proved more powerful than expected
  ([PC Gamer](https://pcgamer.com/rainbow-six-siege-interview-how-destruction-works-moddability-hostage-design),
  [GamesRadar](https://www.gamesradar.com/rainbow-six-siege-interview),
  [Ubisoft Kafe](https://www.ubisoft.com/en-us/game/rainbow-six/siege/news-updates/6nDqxITrS6tFdhjFkmVnrZ/dev-blog-level-design-kafe)).
- **Cover:** it shapes flow; its height, width and spacing must read; sightlines set engagement length
  ([cover placement](https://www.cnblogs.com/matt1985/p/13121154.html),
  [Gears multiplayer map theory](https://docs.unrealengine.com/udk/Three/GearsMultiplayerMapTheory.html),
  [Game Developer](https://gamedeveloper.com/design/level-design-for-combat)).
- **Greybox first** ([Synty](https://syntystore.com/blogs/blog/level-design-tips-for-game-dev-beginners)). The package's C and H
  boxes are exactly that.

### 1.6 Thin floors and ceilings: how real buildings and kits avoid them

- **Real floor depth.** A joist floor (235 mm 2x10, subfloor, finish, drywall) is about **0.27-0.29 m** deep
  ([Hunker](https://www.hunker.com/12612953/how-thick-is-the-floor-between-two-levels/),
  [EngineerFix](https://engineerfix.com/how-thick-are-floors-standard-thicknesses-explained/)).
- **Kits give walls and floors real thickness.** Bethesda's footprint kits inset walls and floors 0.125 m: "an infinitesimally
  thin wall would look like a glitchy mistake; seeing edges of planes in 3D ruins the illusion of form and space."
  ([after Burgess](https://ianlondon.github.io/posts/modular-level-kit-geometry),
  [Burgess GDC 2013](https://www.slideshare.net/JoelBurgess/gdc2013-kit-buildingfinal),
  [Game Developer](https://gamedeveloper.com/design/skyrim-s-modular-approach-to-level-design))
- **Trim covers the seams** (skirting, cornice, coving)
  ([StraySpark](https://www.strayspark.studio/blog/modular-kit-workflow-greybox-to-final-ue5)). Proportions in 0.8.
- **Rails:** guards 0.91-1.07 m, balusters under 10 cm apart
  ([JLC](https://www.jlconline.com/deck-builder/code-compliant-guardrails_o),
  [InspectAPedia](https://inspectapedia.com/Stairs/Stair-Baluster-Code-FAQs.php)).
- **The rule:** anywhere a floor can be seen on edge (a void, a stairwell, a gallery, an opening into a double-height room, the
  outside band), it shows its full depth as a solid, capped, trimmed band. Inside a room only its two faces show, and trim sells
  them.

### 1.7 Takeaways

1. **Pick the owner.** One idea per room.
2. **One hero a room,** seen from its door.
3. **Groups, not perimeters.** The gaps are the lanes.
4. **Lanes at least 1.2 m,** 1.5 m on the main loops and at doors.
5. **Furniture is the cover vocabulary:**
   - a counter or an island (0.95 m) is crouch cover;
   - a fridge, a bookcase or a wardrobe (2.0-2.2 m) is full cover;
   - a sofa hides but doesn't protect (SOFT; docs/LICKS_COVER.md).
6. **Lived-in comes from the personal objects and from use in progress,** at about 0.5-0.8 props/m².
7. **Thick slabs, fascias at every void, rails on plinths, trim in every room.**

---

## Part 2: The Synty catalogue (what we own)

**Where it is (in drill-city, `/home/user/drill-city/assets/incoming/`):**

| Key | Pack | Path | What we can read |
|---|---|---|---|
| T | POLYGON Town | `Synty-town-pack/` | 1,197 prefabs (House_01's pack) |
| S | POLYGON Shops | `Humble Bundle/Synty Shops Pack/POLYGON_Shops_SourceFiles_v5/` | source FBX. The Shops demo (`demo-files/shops/*.7z`) is a split 7z not unpacked here; its pieces have the same names |
| P | POLYGON Shopping Plaza | `Humble Bundle/Synty Shopping Plaza Pack/` | FBX |
| H | POLYGON Heist | `hiest/POLYGON_Heist_SourceFiles_v5/` | FBX |
| G | POLYGON Generic | `Synty City Pack/POLYGON_Generic_SourceFiles_v3 (1)/` | FBX; also inside T and S as `SM_Gen_*` |
| C | POLYGON City | `Synty City Pack/POLYGON_City_SourceFiles_v6/` | FBX |
| GW | POLYGON Gang Warfare | `gangwarfare/` | FBX |
| SR | POLYGON Street Racer | `street-racer/` | FBX |
| BR | POLYGON Battle Royale | `synty-battle-royale/` | prefabs |
| K | POLYGON Construction | `Construction-pack-synty/` | FBX |

Each pack draws from its own atlas, which matters for batching (Part 3.0).

**The measurements.** Sizes (length x depth x height, m, measured as placed, so a rotated piece's box is a little large) are from
`assets/maps/house1/geometry.json` and drill-city's `tools/den/prefab-boxes.json`.
- Town props are 200-1,600 triangles each. The biggest are the tool board (1,611), the bunk (1,166), the work shelf (1,040) and
  the double bed (774).
- A Street Racer car is about 12k triangles, its small cabin parts and undercarriage left out (drill-city's 14 meet cars total 165k).

**Cover classes** (docs/LICKS_COVER.md): SOLID stops a round, WOOD passes it at a cost, SOFT at a small cost, SEE-THROUGH whole.

### 2.1 Seating
| Piece | Pack | Size / class | Suits |
|---|---|---|---|
| `SM_Prop_Couch_01`..`_07` | T | 01: 1.83 x 1.13 x 1.06; 04: 2.04 x 0.86 x 1.16; 05: 2.8 x 0.95 x 1.19; 06: 1.4 x 1.4 x 1.24 (armchair or corner). SOFT | lounge, sunroom, keys, suite |
| `SM_Prop_Chair_01`..`_05` | T | 0.62-0.76 square, about 1 m. WOOD | library, sunroom |
| `SM_Prop_DiningChair_01`..`_03` | T | about 0.7 x 0.6 x 1.1 | dining, kitchen |
| `SM_Prop_DeskChair_01`, `SM_Prop_Stool_01` | T | 0.73 x 0.72 x 1.35; 0.39 x 0.36 x 0.7 | study, island |
| `SM_Prop_Bar_Stool_01`..`_03`, `SM_Prop_Bar_Bench_01/_02`, `_Corner_01`, `SM_Prop_Cafe_Booth_*`, `SM_Prop_Clothes_Bench_*`, `SM_Prop_Barber_Chair_01`, `SM_Prop_Barber_Pedicure_Chair_01` | S | | bar, booth, dressing room, glam station |
| `SM_Prop_Deckchair_01`..`_04`, `SM_Prop_Church_Pew_01` | T | | sunroom, hall bench |
| `SM_Prop_Couch_01`, `SM_Prop_Seat_*` | H | | gallery benches |
| `SM_Prop_Chair_*`, `SM_Prop_OfficeChair_*` | GW | | garage, study |

### 2.2 Tables and surfaces (loot hosts)
| Piece | Pack | Size / class | Suits |
|---|---|---|---|
| `SM_Prop_DiningTable_01/_02` | T | 2.1 x 1.3 x 0.85; 1.89 x 1.14 x 0.92. WOOD | dining (two end to end), kitchen |
| `SM_Prop_CoffeeTable_01/_02`; `SM_Prop_CoffeTable_01`, `_Glass_01` | T; H | | lounge, keys, gallery |
| `SM_Prop_Desk_01/_02` | T | 2.23 x 0.88 x 0.9 | landing, library |
| `SM_Prop_Desk_01`..`_03`, `SM_Prop_Desk_Glass_01`, `SM_Prop_DeskLight_01`, `SM_Prop_Table_01/_02` | H | | ledger boss desk, consoles |
| `SM_Prop_Office_Desk_01`, `_Preset_01`; `SM_Prop_Table_Metal_*` (2.25 x 0.88 x 0.92) | GW | | study; garage |
| `SM_Prop_Shop_Table_*`, `SM_Prop_Shop_Plinth_*`, `SM_Prop_Shop_Desk_*`, `SM_Prop_Shop_Case_01`, `SM_Prop_Cafe_Table_*`, `SM_Prop_Clothes_Table_01` | S | | plinths, consoles, dressing island, bistro sets |
| `SM_Prop_Workbench_01` (2.74 x 0.95 x 1.21, SOLID); `SM_Prop_WorkBench_*`, `SM_Prop_WorkTable_*` | T; SR | | motor garage |
| `SM_Prop_Outdoor_Table_01/_02`; `SM_Gen_Prop_Table_01`, `SM_Gen_Prop_Plinth_*` | T; G | | loggia, sunroom; statue plinths |

### 2.3 Beds
| Piece | Pack | Size / class | Suits |
|---|---|---|---|
| `SM_Prop_Bed_Double_01`..`_03` | T | 2.61 x 2.09 x 1.25. SOFT | primary, suite, guest |
| `SM_Prop_Bed_Single_01`..`_03` | T | 2.61 x 1.51 x 1.25 | guest twins |
| `SM_Prop_Bed_Bunk_01`; `SM_Prop_BunkBed_01` | T; BR | 2.37 x 1.4 x 2.35. SOFT | bunks |
| `SM_Prop_BabyCot_01`, `SM_Prop_Pillow_01`, `SM_Prop_Cushion_01`..`_03` | T | | |

### 2.4 Storage (full cover and shelf hosts)
| Piece | Pack | Size / class | Suits |
|---|---|---|---|
| `SM_Prop_Bookshelf_01/_02` | T | 1.15 x 0.38 x 2.19. WOOD | library, bridge, study |
| `SM_Prop_Shelf_01`, `_Combined` | T | 1.15 x 0.41 x 1.85 | hutch, secretary |
| `SM_Prop_Cabinet_01` | T | 0.92 x 0.44 x 2.11 | coat cabinet, china cabinet |
| `SM_Prop_Dresser_01`..`_03`, `_Combined` | T | 0.87 x 0.56 x 0.7; 1.87 x 0.73 x 0.99 | dressers |
| `SM_Prop_Drawers_01`, `SM_Prop_BedsideTable_01` | T | | nightstands (0.6 m loot) |
| `SM_Prop_Wardrobe_01/_02` | T | 1.2 x 0.69 x 2.05 | bedrooms |
| `SM_Prop_TVCabinet_01/_02`, `SM_Prop_KitchenCabinet_01` | T | 2.89 x 0.6 x 0.6 | lounge, kitchen |
| `SM_Prop_Clothes_Shelf_*`, `_Rack_*`, `_Wall_Hanger_01`, `_Hat_Hanger_*`, `SM_Prop_Shop_Shelf_*`, `SM_Prop_Shop_Wall_Shelf_*`, `SM_Prop_Bar_Shelf_01`, `SM_Prop_Hunting_Cabinet_*`, `_Shelf_*` | S | | dressing room, trophy and display shelves, wine wall |
| `SM_Prop_Office_Shelf_*`, `SM_Prop_Shelf_Wall_01`, `SM_Prop_Cabinets_01`; `SM_Prop_Shelf_01`, `SM_Prop_Drawers_01` | GW; H | | study |
| `SM_Prop_WorkShelf_01/_02` (1.81 x 0.81 x 2.28), `SM_Prop_ToolCabinet_01`; `SM_Prop_ToolCabinet_*`, `_Top_*`, `SM_Prop_Shelves_*`, `SM_Prop_ScrewShelf_*`, `SM_Prop_TyreRack_*` | T; SR | | motor garage |

### 2.5 Kitchen
| Piece | Pack | Size / class | Suits |
|---|---|---|---|
| `SM_Prop_Kitchen_Counter_01/_02`, `_CounterCorner_01`, `_CounterEnd_01`, `_CounterSink_01`, `_CounterWashing_01` | T | 1.0 x 1.0 x 0.95 modules. WOOD (sink SOLID) | the wall run and **the island** |
| `SM_Prop_Kitchen_Fridge_01/_02` | T | 1.0 x 0.8 x 2.09. SOLID | full cover |
| `SM_Prop_Oven_01`, `SM_Prop_Kitchen_Extractor_01`, `SM_Prop_Microwave_01`, `SM_Prop_Toaster_01`, `SM_Prop_CoffeeMachine_01`, `SM_Prop_BreadBin_01`, `SM_Prop_FruitBowl_01`, `SM_Prop_CuttingBoard_01`, `SM_Prop_CookingPot_01`, `SM_Prop_Pan_01`, `SM_Prop_Jar_*`, `SM_Prop_Plate_*`, `SM_Prop_Cake_*`, `SM_Prop_FridgeDrinks_01` | T | | counters, the bar |
| `SM_Prop_Kitchen_Stove_Oven_01`, `_Sink_01`, `_Prep_Table_*`, `_Pizza_Oven_*`, `SM_Prop_Blender_01`, `SM_Prop_Cafe_Machine_01`, `SM_Prop_Food_*` (hundreds) | S | | chef's kitchen, feasts |
| `SM_Item_Cutlery_*`, `SM_Item_GlassCup_*`, `SM_Item_Drink_*`, `SM_Item_Mug_01` | T | | table settings |

### 2.6 Bathroom
| Piece | Pack | Size / class | Suits |
|---|---|---|---|
| `SM_Prop_Bath_01/_02` | T | 2.5 x 1.3 x 1.2. SOLID | en suite |
| `SM_Prop_Shower_01/_02` | T | 1.2 square x 2.37. SOLID and GLASS | baths |
| `SM_Prop_Toilet_01/_02` | T | 0.86 x 0.5 x 1.03 | **the gold toilet** (recolour) |
| `SM_Prop_BathroomSink_01/_02`, `SM_Prop_Mirror_01/_02`, `SM_Prop_TowelRack_*`, `SM_Prop_BathroomRug_*`, `SM_Prop_ToiletBrush_01`, `SM_Item_Toothbrush*`, `SM_Item_Soap_*`, `SM_Item_ToiletRoll_*` | T | | vanity |
| `SM_Prop_Toilet_Sink_*`, `SM_Prop_TowelRail_01`, `SM_Prop_Towel_01`, `SM_Prop_Bathroom_Light_01`, `SM_Prop_Mirror_Tall_01/_02` | S | | double vanity |
| `SM_Prop_Pool_Spa_01` | T | | an indoor hot tub, if it fits |

### 2.7 Decor, art and the rich signals
| Piece | Pack | Suits |
|---|---|---|
| `SM_Prop_Art_01`..`_09`, `SM_Prop_Art_Standing_01`..`_03`, `SM_Prop_Globe_01`, `SM_Prop_Clock_01/_02`, `SM_Prop_Candles_*`, `SM_Prop_Flowers_*`, `SM_Prop_Fireplace_01/_02` (1.71 x 0.67 x 1.3; SOLID by LICKS_COVER), `SM_Prop_Fountain_01`, `SM_Prop_Piano_01` (an upright), `SM_Prop_Flamingo_01` | T | art, mantels, the hall |
| `SM_Prop_Art_*`, `SM_Prop_Art_Frame_*`, `SM_Prop_Poster_*`, `SM_Prop_Music_Framed_Record_01`, `SM_Prop_Flower_Bouquet_*`, `SM_Prop_Planter_Vase_*`, `SM_Prop_Bear_Statue_01`, `SM_Prop_Hunting_Animal_Head_01`..`_04`, `SM_Prop_Mannequin_*`, **`SM_Prop_Xmas_Throne_01`** | S | gold records, mounted heads, **the throne** |
| `SM_Gen_Prop_Statue_01`..`_05`, `SM_Gen_Prop_Plinth_*`, `SM_Gen_Prop_Chest_*`, `SM_Gen_Prop_Coin_*` | G | statues, a treasure chest |
| `SM_Prop_Statue_01`, `SM_Prop_Pillar_*`, `SM_Prop_RopeBarrier_*`, `_Pole_*`, `SM_Item_Mask_Tiger_01` | H | velvet ropes |
| `SM_Prop_BearRug_01`, `SM_Prop_Sword_Display_01`, `SM_Prop_Toy_Samurai_*` | GW | bear (tiger) rug, katana |

### 2.8 Lighting
| Piece | Pack | Suits |
|---|---|---|
| `SM_Prop_CeilingLight_01`..`_06`, `SM_Prop_CeilingFan_01`, `SM_Prop_Lamp_01`..`_03`, `SM_Prop_LampStanding_01/_02`, `SM_Prop_WallLight_01` | T | pendants, lamps, sconces |
| `SM_Prop_Lighting_Ceiling_Shaded_*`, `_Recessed_*`, `_Bulb_*`, `_Spotlight_*`, `_Wall_*`, `_Ceiling_Bar_*`, `_Cable_Bulb_01`, `SM_Sign_Neon_Open_*`, `SM_Sign_3dText_Bar_01` | S | spots, light bars, Edison bulbs, neon |
| `SM_Env_Ceiling_Light_*` | H | lobby fittings |
| `SM_Prop_NeonLight_*`, `_Large_*`, `SM_Prop_Light_Hanging_01`, `SM_Prop_LightsFlat_*` | SR | garages, the bar |
| **Gap: no chandelier** | | build one: pendants and `SM_Gen_Prop_Chain_*`, gold, emissive; or one simple tiered model |

### 2.9 Electronics
| Piece | Pack | Suits |
|---|---|---|
| `SM_Prop_Television_*`, `SM_Prop_Game_Console_*`, `SM_Prop_Game_Controller_01`, `SM_Prop_Stereo_*`, `SM_Prop_Computer_*`, `SM_Prop_Phone_01` | T | lounge, bunks |
| `SM_Prop_Computer_Laptop_*` (the GAMING LAPTOP), `_Monitor_*`, `_TV_*`, `_TV_Wall_01`, `SM_Prop_Music_*`, `SM_Prop_Arcade_*` (air hockey, claw, hoops, machines) | S | lounge; the air hockey stands in for a billiard table |
| `SM_Prop_Security_Monitors_01`, `SM_Prop_Security_Camera_*`; `SM_Prop_Camera_*`, `SM_Prop_AlarmButton_01` | GW; H | CCTV |

### 2.10 Safes, valuables and loot models
| Piece | Pack | Suits |
|---|---|---|
| `SM_Prop_Safe_01` (0.55 x 0.51 x 0.61, SOLID) | T | the safe spots |
| `SM_Prop_Safe_01`, `SM_Prop_Safe_Door_01`; `SM_Env_VaultDoor_*`, `SM_Env_VaultGate_*`, `SM_Prop_SafeDepositBoxes_*` | GW; H | a fake vault door in the Ledger |
| `SM_Prop_DisplayCase_*`, `_Glass_*`; `SM_Prop_Display_Case_*`, `SM_Prop_Ring_Display_*`, `SM_Prop_Necklace_Display_*`, `SM_Prop_Watch_Display_01` | H; P | jewelry and watch cases |
| `SM_Prop_Money_*`, `SM_Prop_GoldBar_01/_02`, `SM_Prop_Jewellery_*`, `SM_Item_Briefcase_Money_01`, `SM_Item_DuffleBag_*` | H | the loot models |
| `SM_Prop_Money_Strapped_*`, `_Spread_01`, `SM_Prop_JewelryPile_01`, `SM_Prop_Cigar_*` | GW | desk dressing |

### 2.11 Rugs, plants, soft furnishings
| Piece | Pack | Suits |
|---|---|---|
| `SM_Prop_Rug_01`..`_03` (2.1-3.0 x 1.5-1.9), `SM_Prop_FloorMat_01`, `SM_Prop_PotPlant_*`, `_Hanging_*`, `SM_Prop_Plant_*`, `SM_Bld_House_Window_Curtains_*`, `_Blinds_*`, `_Shutters_*` | T | every room |
| `SM_Prop_Rug_01/_02`, `SM_Prop_Plant_*` | H | hall rugs, lobby palms |
| `SM_Prop_Plant_Palm_*`, `SM_Prop_Vase_*` | GW | palms |
| `SM_Env_Plant_*`, `_Plant_Bed_*`, `SM_Prop_Planter_Box_*` | S | sunroom, loggia |

### 2.12 Garage
| Piece | Pack | Suits |
|---|---|---|
| `SM_Veh_Exotic_01`, `SM_Veh_Sports_01`, `SM_Veh_Muscle_01`, `SM_Veh_Sedan_01`, `SM_Veh_Hatch_01`, `SM_Veh_Motorbike_01` (about 12k triangles each), `SM_Prop_Car_Display_Platform_01` (**turntable**), `SM_Prop_MechanicLift_01`, `SM_Prop_CarJack_*`, `SM_Prop_EngineStand_*`, `SM_Prop_EngineCrane_*`, `SM_Prop_Garage_Creeper_01`, `SM_Prop_TyreStack_*`, `SM_Prop_ToolWall_01`, `SM_Prop_OilSpill_*`, `SM_Prop_GasCan_*`, `SM_Prop_Calendar_01` | SR | showroom and motor garage |
| `SM_Veh_Convertable_01`, `SM_Veh_Pickup_01`, `SM_Prop_ToolBoard_01/_02`, `SM_Prop_Ladder_01`, `SM_Item_Drill_01` | T | cheaper cars, tool wall |
| `SM_Prop_Sport_*` (golf bag, surfboards, snowboards, skateboards) | S | the showroom's toys |

### 2.13 Structure: floors, ceilings, trims, beams, rails
| Piece | Pack | Use |
|---|---|---|
| `SM_Bld_Trim_Ceiling_01`, `_Corner_01`, `_Half_01` | S | coving or crown |
| `SM_Bld_Trim_Wall_Low_*` (18) | S | skirting |
| `SM_Bld_Trim_Wall_High_*` (21), `SM_Bld_Trim_Wall_Block_*`, `_Top_*` | S | chair rail, wainscot cap |
| `SM_Bld_Base_Wall_Trim_01` | T, S | band trim. Drill-city found the base kit's `PolygonShops_Walls_Texture_01` missing, so check first |
| `SM_Bld_Ground_Trim_01`, `_Corner_01`, `SM_Prop_Ground_Trim_Thin_*` | S | the exterior plinth |
| `SM_Bld_Railing_01`, `_Half_01`, **`SM_Bld_Railing_Beam_01`**, `SM_Bld_Pillar_01` | P | the gallery rail **and its edge beam** |
| `SM_Env_Railing_01`, `SM_Env_Railing_Glass_01`, `SM_Env_Pillar_Interior_01`..`_04`, `SM_Env_Ceiling_01`..`_08`, `SM_Env_Steps_Edge_01`, `SM_Env_Stairway_01` | H | glass balustrade, columns, ceiling panels, nosing |
| `SM_Bld_House_Interior_Rail_01/_02`, `_StairsRail_*`, `_StairsRail_Post_01` (newel), `_StairsSide_*` (stringers), `_Stairs_Ceiling_01` (soffit), **`_InteriorWall_UpperFloorFiller_01`**, `_Interior_GarageCeiling_01` (0.12 m) | T | rails, newels, stringers, soffit, the band between storeys |
| `SM_Bld_Balcony_Floor_01`, `SM_Bld_Balcony_Railing_*` | S | the Bridge |
| `SM_Bld_Floor_Ceiling_Wood_01`, `SM_Bld_Roof_Beam_*`, `SM_Bld_Wall_Beam_*` | GW | a floor-ceiling sandwich piece, beams |
| `SM_Gen_Bld_Beam_*`; `SM_Prop_Beam_*`, `SM_Prop_I_Beam_*` | G; K | coffers; steel for the garages |

### 2.14 Gaps
| Want | Workaround |
|---|---|
| a chandelier | build one (2.8) |
| a grand piano | `SM_Prop_Piano_01` (upright), or skip |
| a billiard table | `SM_Prop_Arcade_Air_Hockey_Table_*` (S) |
| a four-poster bed | `SM_Prop_Bed_Double_*` with thin H pillars or G beams as posts |
| a tiger rug | `SM_Prop_BearRug_01` recoloured, or wearing `SM_Item_Mask_Tiger_01` |
| gold fixtures | an atlas recolour to a gold swatch |
| the owner's portrait | one custom texture on `SM_Prop_Art_05` |
| wine racks | `SM_Prop_Bar_Shelf_01` with `SM_Prop_Bar_Bottle_*`; `SM_Prop_Market_Wall_Fridge_*`; wooden barrels |
| a classical balustrade | `SM_Bld_House_Interior_Rail_01` or `SM_Env_Railing_Glass_01`, on a plinth we add |
| a grand stair with newels and a curtail step | importer geometry (0.12), with T newels `SM_Bld_House_Interior_StairsRail_Post_01` |
| coffers | `SM_Gen_Bld_Beam_*` or importer boxes |
| a 0.25-0.45 m hall cornice | `SM_Bld_Trim_Ceiling_01` scaled, or importer boxes |
| a bar counter | `SM_Prop_Bar_Bench_*`, or kitchen counters with `SM_Prop_Bar_Shelf_01` behind |
| a vanity mirror | `SM_Prop_BathroomSink_02` x2 under `SM_Prop_Barber_Mirror_*` |

---

## Part 3: The guide for LICKS

### 3.0 Rules for every room

**Sizes.**
- Dress to the measured interior from `node tools/maps/report.mjs forest-mansion`, not the cell count.
- With Part 0's changes: ground clear height 3.15 m, upper 2.9 m, the Hall about 6.4 m.

**Lanes.**
- **1.2 m clear** between doors at body height.
- **1.5 m** on the main loops (the Loggia spine, the Hall, the Landing to the Lounge) and in every doorway's first metre.
- A 1.2 x 1.2 m pocket clear in front of every door.
- Floor clutter under 0.35 m is walk-only.

**Cover.**
- **Crouch cover is 0.9-1.1 m:** counters, islands, tables, dressers, tubs, sofa backs, knee walls, bonnets.
- **Full cover is 1.8 m or taller:** fridges, bookcases, wardrobes, cabinets, car cabins.
- The package's C (1.0 m) and H (1.9 m) cells are the plan: each becomes a real piece about that size.
- Along a lane, the next cover is no more than about **4-6 m** away. No crossing on a route is open for more than about 8 m.
- No slot narrower than 1.2 m between full-cover pieces.
- One SOLID piece among WOOD and SOFT in each fight room.

**Loot surfaces.**
- The 40 candidates are on named hosts (plan.json `loot`, map.json `lootSpots`). Keep a **0.6 x 0.4 m bare patch** where each
  item lands.
- 2-4 decoys round it, never on it.
- A "display shelf at 1.2 m" must read as a shelf at chest height: a case or an open shelf, not a tall bookcase.

**Light.**
- A visible warm source of 2700-2800 K in every room (plan.json gives each room one), plus lamps at eye level or lower.
- Lit glass (3000 K) shines out.
- The game is unlit until the PS2 look: place the lamps and keep them in the data.

**Personality: three tiers a room.**
- **one hero,** seen from the main door;
- **mid** furniture;
- **5-15 filler props,** of which **2-3 personal** and **1-2 in use.**

**Batching and budgets** (docs/PERF_BUDGET.md: under 150 draw calls and 300k triangles in view).
- **Atlases.** Merge static props per atlas material per zone chunk (about a wing a storey; the Hall its own). At most **6
  opaque atlases** in the house (T, S, H, GW, SR, G), plus glass, plus one emissive and one transparent material. At most 3 a
  room, most rooms Town plus one.
- That is about 30 draw calls for the furniture in view.
- **Triangles.** Town props average about 400. A Street Racer car is about 12k.
  - **15k triangles a room,** **25k** for the Hall and the Showroom.
  - The worst view (the Hall up at the gallery) is 60-80k for furniture, plus the shell.
- **Count.**
  - House 1 averaged 0.46 props/m². Aim for 0.5-0.8 in lived rooms and 0.3 in garages and circulation.
  - That is about 600-750 instances over about 1,170 m², which is fine when merged.
  - Group small things on surfaces; no lone specks.

**Colour.**
- The Town palette is the base.
- **Gold, crimson and white marble** are the accents.
- No big flat crew-red or crew-blue at body height.

### 3.1 The owner, in one line
A tycoon who got rich fast, owns everything twice and has his own face everywhere. The house is half museum, half frat. Every
room's joke is him.

### 3.2 The rooms

Each room lists:
- its cells (col, row; ground or upper) and its exits;
- **Composition:** the anchor, the groupings, the focal point;
- **Dressing:** pack, piece, count;
- **Cover;**
- **Loot:** the plan's hosts;
- **Light;**
- **Joke;**
- **Budget.**

#### GROUND FLOOR

**Hall** (double height under the gallery). 13 cells, cols 9-15, rows 13-14 (rows 12-14 with Part 0.12 change 5). To Keys,
Showroom, Gallery (the grand stair), Ledger, Outside (front leaf, 11,15), Wine, Dining.
- **Composition:**
  - **Hero:** the grand stair (Part 0.12, change 3) and the chandelier through the 5 x 5 m void, over a round centre table with
    flowers.
  - The secretary (10,14), the coat cabinet (12,14) and the trophy shelf (14,13) are the README's sightline breakers. They stay,
    dressed as hall furniture.
  - The portrait sits on the Ledger core's face, framed by the double doors (Part 0.12, change 9).
- **Dressing:**
  - round table (T `SM_Prop_Outdoor_Table_02` or S `SM_Prop_Cafe_Table_Large_*`, gold) with S `SM_Prop_Flower_Bouquet_*` x3 in
    `SM_Prop_Planter_Vase_01`, 1;
  - the chandelier, 1;
  - T `SM_Prop_Cabinet_01`, 1;
  - T `SM_Prop_Shelf_01`, 1;
  - S `SM_Prop_Shop_Shelf_*` (trophies: GW `SM_Prop_Toy_Samurai_Full_Painted_01`, S `SM_Prop_Music_Framed_Record_01`), 1;
  - G `SM_Gen_Prop_Statue_*` on `SM_Gen_Prop_Plinth_*` x2 by the front leaf;
  - H `SM_Prop_RopeBarrier_*` x1 set;
  - H `SM_Prop_Rug_*` x1;
  - H `SM_Prop_Plant_*` x2;
  - T `SM_Prop_Art_05` (the portrait) with T `SM_Prop_WallLight_01` x2;
  - T `SM_Prop_Church_Pew_01` x1;
  - H `SM_Prop_Camera_*` x2.
- **Cover:** the table (0.75 m, low, WOOD); the three tall pieces (full); the statues (SOLID, about 1.8 m); the stair's
  balustrade on its knee wall (crouch). A 1.5 m ring round the table.
- **Loot:** the hall secretary, coat cabinet and trophy shelves (1.2 m), as glass-fronted or open shelves.
- **Light:** the chandelier (the strongest light in the house), the portrait's sconces, a lamp on the secretary.
- **Joke:** the owner as a Roman emperor; the statues are him; a velvet rope round a plastic flamingo (T `SM_Prop_Flamingo_01`).
- **Budget:** about 30 props, about 22k triangles.

**Ledger study** (SAFE J1). Cols 11-12, rows 10-11. Doors north to Loggia (11,9), west to Wine (10,11), south to Hall (12,12),
the last a **double door** on the axis.
- **Composition:** the boss desk faces the Hall door, backed by the core (13,10-11) with a fake vault door and the safe. Club
  chairs and a drinks cart by the Wine door. Coffered ceiling (2 x 2 panels).
- **Dressing:**
  - H `SM_Prop_Desk_02` or GW `SM_Prop_Office_Desk_Preset_01`, 1;
  - T `SM_Prop_DeskChair_01`, 1;
  - H `SM_Prop_DeskLight_01`, 1;
  - GW `SM_Prop_Money_Spread_01`, `_Strapped_*` x3, `SM_Prop_Cigar_*` x2 and `SM_Prop_Cigarette_Tray_01`;
  - H `SM_Prop_GoldBar_*` x4;
  - GW `SM_Prop_Security_Monitors_01`, 1;
  - T `SM_Prop_Bookshelf_01` x2;
  - T `SM_Prop_Chair_05` x2;
  - T `SM_Prop_Globe_01`, 1;
  - H `SM_Env_VaultDoor_Frame_01` with `_Lid_01`, 1;
  - T `SM_Prop_Rug_02`, 1;
  - T `SM_Prop_Art_*` x1.
- **Cover:** the desk (0.9 m, WOOD crouch); the bookcases (full); the safe and the vault (SOLID). The teammate at (11,11) keeps a
  clear line to the Wine door.
- **Loot:** none listed (the safe is the prize).
- **Light:** the desk lamp, a pendant, the monitors' cold glow.
- **Joke:** the CCTV shows the owner's face; a framed "first dollar".
- **Budget:** about 25 props, about 9k triangles.

**Loggia** (the spine). Cols 8-13, row 8. To Ledger, Outside (12,7) through French doors, Library, Wine, Kitchen, Dining, the
Service stair.
- **Composition:** a colonnaded gallery 2.3 m clear (in `lines`); the rhythm is the identity, with plinths or palms between the
  openings and art opposite. A statue at its garden door closes the axis.
- **Dressing:**
  - G statues on plinths x2;
  - H or GW palms x3;
  - S `SM_Prop_Bench_*` x1;
  - T `SM_Prop_Art_*` x3;
  - H `SM_Env_Pillar_Interior_*` x2-3 (never narrowing it under 1.5 m).
- **Cover:** plinth statues every 5 m, staggered against the openings (SOLID full); a planter at the Kitchen end.
- **Loot:** none.
- **Light:** a wall lantern a bay.
- **Joke:** an empty plinth with a velvet rope round nothing.
- **Budget:** about 12 props, about 6k triangles.

**Wine pantry.** Col 9, rows 9-12. To Loggia, Dining, Ledger, Hall.
- **Composition:** a cellar corridor. Racks on one wall, a tasting barrel at the wide end, Edison bulbs. A clean 1.2 m lane
  (it's the J1 and J2 flank).
- **Dressing:**
  - S `SM_Prop_Bar_Shelf_01` x3 with S `SM_Prop_Bar_Bottle_*` about 30;
  - T `SM_Prop_FridgeDrinks_01`, 1;
  - G `SM_Gen_Prop_Barrel_Wood_*` x2 (one a tasting table with glasses and a bottle);
  - S `SM_Prop_Bar_Stool_*`, 1;
  - S `SM_Prop_Lighting_Cable_Bulb_01` x3.
- **Cover:** the barrels (1.0-1.2 m) at the mouths; the drinks fridge (SOLID).
- **Loot:** none.
- **Light:** the bulbs and the shelf LEDs.
- **Joke:** every bottle the same cheap brand; one rack of energy drinks.
- **Budget:** about 40 small props (batched), about 7k triangles.

**Dining room** (SAFE J2). Cols 6-8, rows 9-13. To Kitchen, Loggia, Outside (5,11) through French doors, Wine, Motor, and Hall
by a **double door**. A bay window on the west wall.
- **Composition:**
  - Ballroom-sized (0.7), so dress it as a banquet hall: a 4-5 m table (two T `SM_Prop_DiningTable_01`) north-south under two
    chandeliers, a coffered or tray ceiling.
  - The china cabinet (7,10) and the hutch (6,12).
  - The safe J2 at (8,12).
  - The portrait of the owner and his dog at the table's end.
  - A second zone in the bay: two armchairs and a side table.
- **Dressing:**
  - table x2 with T `SM_Prop_DiningChair_02` x10 (pulled out at odd angles);
  - T `SM_Prop_Cabinet_01`, 1;
  - T `SM_Prop_Shelf_01`, 1;
  - S `SM_Prop_Food_*` x8-12 with T `SM_Prop_Plate_*` x8, `SM_Item_GlassCup_*` x6 and `SM_Prop_Candles_*` x3;
  - T `SM_Prop_Rug_03`, 1;
  - T `SM_Prop_Art_*` x3;
  - T `SM_Prop_PotPlant_*` x2;
  - T `SM_Prop_Couch_06` x2 (the bay);
  - two chandeliers.
- **Cover:** the table (0.85 m, WOOD) along the room; the china cabinet and hutch (full), "stand by the china cabinet to watch
  the west leaf"; 1.2 m+ lanes either side of the table.
- **Loot:** the china cabinet and dining hutch shelves (1.2 m).
- **Light:** the chandeliers and the candles.
- **Joke:** a gold throne (S `SM_Prop_Xmas_Throne_01`) at the head; a fork standing in a roast chicken.
- **Budget:** about 45 props, about 16k triangles.

**Kitchen.** Cols 6-8, rows 6-7. To Outside (9,6), Loggia, Dining. The servants' stair's door is beside it (Part 0.12, change 4).
- **Composition:** the island (7,6) with stools on its south face; an L of counters, a double fridge, the range under its hood,
  a pizza oven.
- **Dressing:**
  - island: T `SM_Prop_Kitchen_Counter_01` x4 with `_CounterEnd_01` x2;
  - the run: `SM_Prop_Kitchen_Counter_*` x5, `_CounterSink_01`, `_CounterCorner_01`;
  - T `SM_Prop_Kitchen_Fridge_01` x2;
  - T `SM_Prop_Oven_01` with `SM_Prop_Kitchen_Extractor_01`;
  - S `SM_Prop_Kitchen_Pizza_Oven_01`;
  - T `SM_Prop_KitchenCabinet_01` x3;
  - T `SM_Prop_Stool_01` x3;
  - counter clutter (T coffee machine, toaster, microwave, fruit bowl, board, jars; S blender);
  - S takeout x4.
- **Cover:** the island (0.95 m, WOOD); the fridges (2.1 m, SOLID); aisles **1.2-1.5 m** (NKBA 1.07-1.22, rounded up).
- **Loot:** the kitchen island (0.9 m; two faces).
- **Light:** three pendants over the island (S `SM_Prop_Lighting_Ceiling_Shaded_*`), under-cabinet strips.
- **Joke:** a pizza oven, and instant noodles on the hob.
- **Budget:** about 35 props, about 13k triangles.

**Motor garage.** Cols 6-8, rows 15-17. To Outside x3, Dining.
- **Composition:** the working garage. A lift with a muscle car on it, the tool rack (7,16) and the workbench (7,17). Exposed
  steel beams overhead (K `SM_Prop_I_Beam_*`).
- **Dressing:**
  - SR `SM_Prop_MechanicLift_01` with `_Platform_01` and `SM_Veh_Muscle_01`;
  - T `SM_Prop_Workbench_01`;
  - T `SM_Prop_WorkShelf_01`;
  - T `SM_Prop_ToolBoard_01`;
  - SR `SM_Prop_ToolCabinet_*` x2;
  - SR `SM_Prop_TyreStack_*` x2;
  - SR `SM_Prop_EngineStand_01`;
  - SR `SM_Prop_OilSpill_*` x3;
  - SR `SM_Prop_GasCan_*` x2;
  - SR `SM_Prop_Garage_Creeper_01`;
  - SR `SM_Prop_AirCompressorTank_01`;
  - SR `SM_Prop_NeonLight_*` x1.
- **Cover:** the car (SOLID; full at the cabin, crouch at the bonnet); the bench (1.2 m, SOLID); cabinets and tyres between the
  bays. A 2.5 m lane from each bay to the Dining door.
- **Loot:** the tool rack (1.2 m), the workbench (0.9 m).
- **Light:** SR hanging lights (cool white), the neon.
- **Joke:** a "for sale" sign (T `SM_Prop_ForSaleSign_01`) on the project car; a calendar of the owner flexing.
- **Budget:** about 25 props plus a car, about 22k triangles (the Town pickup if a view sees both garages).

**Showroom.** Cols 15-17, rows 15-17. To Outside x2, Hall, Keys.
- **Composition:** cars as art. A supercar on a turntable under a light-bar grid; a motorbike on a plinth by the Hall; the
  display shelf (15,15); the parts cabinet (16,16), kept tall: it's the README's sightline breaker.
- **Dressing:**
  - SR `SM_Prop_Car_Display_Platform_01` with `SM_Veh_Exotic_01`;
  - SR `SM_Veh_Motorbike_01` on S `SM_Prop_Shop_Plinth_*`;
  - S `SM_Prop_Lighting_Ceiling_Bar_*` x8;
  - H rope barrier x1 set;
  - S `SM_Prop_Shop_Wall_Shelf_*` with S sport toys;
  - SR tall tool cabinet;
  - SR `SM_Prop_NeonLight_Large_*` (his name);
  - T `SM_Prop_Couch_04` facing the car.
- **Cover:** the car (SOLID), the plinth (1.0 m), the cabinet (full), the sofa (SOFT). 1.5 m round the turntable.
- **Loot:** the showroom display shelf and the parts cabinet shelf (1.2 m).
- **Light:** the bar grid, the neon; a darker glossy floor.
- **Joke:** a parking ticket on the supercar, its turntable on an extension lead.
- **Budget:** about 20 props plus a car and a bike, about 25k triangles.

**Keys salon** (SAFE J3). Cols 15-17, rows 11-13. To Outside (the east drive), Hall (a **double door**), Showroom, Library, Oak.
- **Composition:** the formal sitting room. A sofa group on a rug facing the fireplace, with mounted heads over it. The safe J3
  at (16,12), cracked from (17,12) facing west; the south approach bends round it through (17,13). The throne to one side.
- **Dressing:**
  - T `SM_Prop_Couch_05` with `SM_Prop_Couch_06` x2;
  - T `SM_Prop_CoffeeTable_02`;
  - T `SM_Prop_Fireplace_02` with S `SM_Prop_Hunting_Animal_Head_*` x2;
  - GW `SM_Prop_BearRug_01` (tiger);
  - S `SM_Prop_Xmas_Throne_01`;
  - T `SM_Prop_LampStanding_01` x2;
  - T art x2;
  - T plants x2;
  - T `SM_Prop_Piano_01` if it fits.
- **Cover:** the sofas (SOFT); the fireplace (SOLID); a SOLID piece 2-3 m inside the side door for the guard (README: "guard the
  side door").
- **Loot:** none listed; the mantel and the coffee table are spare.
- **Light:** the fire, two floor lamps, a pendant.
- **Joke:** the tiger rug and the throne facing the fire like a TV.
- **Budget:** about 22 props, about 10k triangles.

**Library.** Cols 15-17, rows 8-10. To Sunroom x2, Loggia, Keys x2, Oak.
- **Composition:** a floor-to-ceiling bookcase wall (17,10), a reading pair with a lamp and a globe, a library table, a beamed
  ceiling.
- **Dressing:**
  - T `SM_Prop_Bookshelf_01/_02` x6 with T `SM_Prop_Book_Group_*` x6 loose;
  - T `SM_Prop_Chair_05` x2;
  - T `SM_Prop_Desk_02`;
  - T `SM_Prop_Globe_01`;
  - T `SM_Prop_LampStanding_02`;
  - T `SM_Prop_Lamp_01`;
  - GW `SM_Prop_Sword_Display_01`;
  - T `SM_Prop_BookOpen_01`;
  - T `SM_Prop_Rug_01`.
- **Cover:** bookcases (full); a double run in the middle splits two lanes; the table (0.9 m).
- **Loot:** the library bookcase shelf (1.2 m).
- **Light:** a green desk lamp, a floor lamp, a pendant.
- **Joke:** every book is *Get Rich*, by the owner.
- **Budget:** about 30 props, about 14k triangles.

**Sunroom.** Cols 15-17, rows 6-7. To Outside (14,6) through French doors, Library x2.
- **Composition:** glass on two or three sides; the view is the focal point. Light seating faces the glass, plants, the display
  shelf (16,6).
- **Dressing:**
  - T `SM_Prop_Deckchair_*` x2;
  - T `SM_Prop_Couch_04`;
  - T `SM_Prop_Outdoor_Table_02`;
  - S `SM_Prop_Shop_Shelf_*`;
  - T `SM_Prop_PotPlant_*` x6;
  - T `_Hanging_*` x3;
  - S `SM_Env_Plant_Bed_*`;
  - T `SM_Prop_Pool_Float_Ring_*`;
  - T `SM_Prop_Flamingo_01`.
- **Cover:** planters (0.8-1.0 m); the plants pass rounds. A lane, not a fort.
- **Loot:** the sunroom display shelf (1.2 m).
- **Light:** string bulbs, a floor lamp.
- **Joke:** a pool ring and a flamingo indoors.
- **Budget:** about 25 props, about 10k triangles.

**Oak alcove.** Col 14, rows 10-12. To Keys, Library.
- **Composition:** an oak-panelled nook (wainscot to 1.0 m with S `SM_Bld_Trim_Wall_High_*`), a console with treasures, a bust.
- **Dressing:** S `SM_Prop_Shop_Table_*`; G chest with coin piles x2; G bust; T clock.
- **Cover:** the console (0.75 m) only: it's a 1-cell passage.
- **Loot:** the oak console (0.75 m).
- **Light:** two sconces.
- **Joke:** a pirate's treasure chest.
- **Budget:** about 8 props, about 3k triangles.

#### UPPER FLOOR

The upper floor's top is at 3.5 m with Part 0's storey (3.0 today). The slab shows at the stair cuts and at the Hall's void: see
3.3.

**Landing** (the stair hall of the servants' stair). Cols 6-8, rows 9-13. To Service stair, Bath x2, Lounge, Guest, Bunks.
- **Composition:** a wide upper hall: a writing nook (6,11) by the window, the linen dresser (7,12), a photo wall along the stair.
- **Dressing:**
  - T `SM_Prop_Desk_02` with `SM_Prop_DeskChair_01`;
  - T `SM_Prop_Dresser_03`;
  - T `SM_Prop_Art_*` x5;
  - T plants x2;
  - S bench;
  - T `SM_Prop_LaundryBin_01`;
  - T `SM_Prop_Rug_02` (a runner);
  - T `SM_Prop_Cabinet_01` halfway.
- **Cover:** the dresser and the desk (crouch, staggered); the cabinet (full) halfway, so it isn't a 12 m shot from the stair head.
- **Loot:** the landing desk (0.75 m), the linen dresser (0.9 m).
- **Light:** two pendants, a desk lamp.
- **Joke:** photos of the owner with "celebrities"; one frame reading "your face here".
- **Budget:** about 22 props, about 8k triangles.

**Lounge** (SAFE J4). Cols 10-13, rows 10-13. To Bridge x3, Gallery, Ensuite, Bath x2, Landing.
- **Composition:** the party room. An L sectional faces a TV wall on a big rug, the coffee table (10,11) in front; the bar corner.
  The safe J4 at (12,11), cracked from (13,11); the teammate covers the Gallery frame (14,10).
- **Dressing:**
  - T `SM_Prop_Couch_05` x2 with `SM_Prop_Couch_06`;
  - T `SM_Prop_CoffeeTable_01` with controllers, a pizza box and drinks;
  - S `SM_Prop_Computer_TV_Wall_01` x3 over T `SM_Prop_TVCabinet_02`;
  - T `SM_Prop_Stereo_Speaker_Tall_01` x2;
  - consoles x2;
  - S bar bench with corner and stools x3, `SM_Prop_Bar_Shelf_01`;
  - S `SM_Sign_3dText_Bar_01` or SR neon;
  - S air hockey or arcade machines x2 by the Bridge;
  - S `SM_Prop_Music_Framed_Record_01` x4;
  - T `SM_Prop_Rug_03`.
- **Cover:** the sectional (SOFT); the bar (WOOD crouch); the arcade machines (full) by the Bridge. 1.5 m lanes Bridge to Gallery
  and Landing to Bath.
- **Loot:** the lounge coffee table. The plan says 0.55 m, which the importer lifts to 1.0 m; agree a real height with the
  importer.
- **Light:** the TV glow, the neon, pendants.
- **Joke:** gold records for his one single, playing on every TV; a mic stand.
- **Budget:** about 35 props, about 18k triangles.

**Bridge.** Cols 10-13, rows 8-9. To Lounge x3, Bunks, Suite; the bag-only opening (11,7).
- **Composition:** an upper trophy gallery across the centre: a reading end (bookshelf 10,9) and a display end (case 12,8).
- **Dressing:**
  - T bookshelves x2;
  - H `SM_Prop_DisplayCase_*` with `_Glass_*` x2;
  - S bench;
  - T art x3;
  - T plants x2;
  - GW samurai in a case.
- **Cover:** the bookcase (full) alternating with the cases (crouch base, glass top).
- **Loot:** the bridge bookcase and display shelves (1.2 m).
- **Light:** picture lights, pendants.
- **Joke:** a single sneaker in each case, lit like jewels.
- **Budget:** about 18 props, about 8k triangles.

**Gallery** (the grand stair's arrival). Cols 15-17, rows 10-11. To Dressing, the Hall by the stair, Suite x2, Lounge.
- **Composition:** the art gallery overlooking the Hall. The balustrade on its knee wall and fascia (3.3), art on the solid walls,
  the console (17,11), a bench facing the void. The chandelier at eye level beside the rail is where it reads best.
- **Dressing:**
  - T and S art x5;
  - S `SM_Prop_Shop_Table_*` with a vase and T `SM_Prop_Lamp_02`;
  - S bench;
  - G statue on a plinth;
  - H rope barrier x1.
- **Cover:** the statue (SOLID full) and the console (low). The knee wall is crouch cover over the Hall, a strong over-watch, so
  give it only one SOLID piece.
- **Loot:** the gallery console (0.75 m).
- **Light:** picture lights, the chandelier.
- **Joke:** paint-by-numbers and kids' drawings in gold frames, roped off.
- **Budget:** about 14 props, about 6k triangles (the Hall below is heavy and seen with it).

**Suite.** Cols 15-17, rows 7-9. To Gallery x2, Bridge.
- **Composition:** a second master bedroom. A double bed on the north wall with nightstands, a dresser (16,7) facing it, a chair
  by the window.
- **Dressing:**
  - T `SM_Prop_Bed_Double_02`;
  - `SM_Prop_BedsideTable_01` x2 with lamps;
  - `SM_Prop_Dresser_03` with `SM_Prop_Mirror_02`;
  - `SM_Prop_Wardrobe_02`;
  - `SM_Prop_Couch_06`;
  - rug;
  - pillows and cushions x5;
  - S shoes x3;
  - folded clothes x2.
- **Cover:** the bed (low, SOFT), the dresser (crouch), the wardrobe (full).
- **Loot:** the suite dresser (0.9 m).
- **Light:** bedside lamps, a pendant.
- **Joke:** a mirrored panel over the bed; a pink heart pillow.
- **Budget:** about 20 props, about 7k triangles.

**Primary bedroom.** Cols 15-17, rows 15-16. To Dressing, Ensuite.
- **Composition:** a four-post king facing the Dressing door under a giant portrait, the master dresser (16,16), a bench at the
  bed's foot, a tray ceiling over the bed.
- **Dressing:**
  - T `SM_Prop_Bed_Double_01` with four posts;
  - nightstands with lamps x2;
  - T `SM_Prop_Dresser_03`;
  - S `SM_Prop_Clothes_Bench_01`;
  - T `SM_Prop_Art_05`;
  - T `SM_Prop_Television_Flat_Wall_01`;
  - GW bear rug;
  - T `SM_Prop_Laundry_Pile_01`.
- **Cover:** the footboard and bench (crouch), the dresser (crouch). It's a dead-end pocket, so keep it light.
- **Loot:** the master dresser (0.9 m).
- **Light:** bedside lamps, the TV, a pendant.
- **Joke:** the portrait is the owner shirtless on a horse.
- **Budget:** about 18 props, about 7k triangles.

**Dressing room.** Cols 15-17, rows 12-13. To Primary, Gallery.
- **Composition:** a boutique. Rails and shoe walls round a jewelry and watch island under a pendant; a tall mirror and a
  mannequin.
- **Dressing:**
  - S clothes racks x4;
  - S large shelves x2 with shoes x10 and shirt piles x3;
  - island: P `SM_Prop_Display_Case_01` with watch, ring x2 and necklace displays;
  - S `SM_Prop_Mirror_Tall_01`;
  - S mannequin;
  - S small bench;
  - S hat hanger.
- **Cover:** the island (crouch); the racks hide but don't stop rounds. 1.2 m round the island.
- **Loot:** none listed. Propose moving one upstairs candidate to the island at the next package revision.
- **Light:** the pendant, shelf LEDs, bulbs round the mirror.
- **Joke:** fifty pairs of one sneaker; the mannequin wears his face.
- **Budget:** about 35 props (batched), about 12k triangles.

**En suite.** Col 14, rows 13-15. To Primary, Lounge.
- **Composition:** the gold toilet on a step facing the door; a freestanding tub; a double vanity under a big mirror.
- **Dressing:**
  - T `SM_Prop_Toilet_01` (gold);
  - T `SM_Prop_Bath_02`;
  - T `SM_Prop_BathroomSink_02` x2 under S `SM_Prop_Barber_Mirror_*`;
  - S towel rail;
  - T bath rug;
  - toilet rolls x2;
  - a plant;
  - a framed magazine cover.
- **Cover:** the tub (1.2 m, SOLID) along the wall, leaving 1.2 m.
- **Loot:** none.
- **Light:** vanity sconces.
- **Joke:** the gold toilet with a phone beside it (T `SM_Prop_Phone_01`).
- **Budget:** about 12 props, about 5k triangles.

**Bath.** Col 9, rows 13-15. To Guest, Landing x2, Lounge x2.
- **Composition:** the family bath, dressed along one wall: it's a through-route.
- **Dressing:** T shower, toilet, sink with mirror, towel rack, laundry box, toothbrush cup and soap.
- **Cover:** the shower (SOLID and GLASS) at its end; nothing else in the lane.
- **Loot:** none.
- **Light:** one ceiling light.
- **Joke:** "rules of the bathroom" in gold letters.
- **Budget:** about 10 props, about 4k triangles.

**Guest room.** Cols 6-8, rows 15-16. To Landing, Bath.
- **Composition:** staged on purpose, a hotel room: the bed, two nightstands (7,16), a wardrobe, a chair.
- **Dressing:**
  - T `SM_Prop_Bed_Double_03`;
  - nightstands x2 with lamps;
  - T `SM_Prop_Wardrobe_01`;
  - a chair;
  - a rug;
  - H `SM_Item_DuffleBag_*`;
  - flowers.
- **Cover:** the bed (low), the wardrobe (full).
- **Loot:** the guest nightstand (0.6 m).
- **Light:** bedside lamps.
- **Joke:** a mint on the pillow and a framed WiFi password.
- **Budget:** about 14 props, about 5k triangles.

**Bunks.** Cols 6-8, rows 7-8. To Bridge, Landing.
- **Composition:** two bunks on the north wall and two on the west, a play nook with a TV, the nightstand (7,7).
- **Dressing:**
  - T `SM_Prop_Bed_Bunk_01` x2 and BR `SM_Prop_BunkBed_01` x2;
  - T nightstand;
  - T `SM_Prop_Television_Old_01` on `SM_Prop_TVCabinet_01`;
  - consoles x2 and controllers x3;
  - toy blocks x4;
  - a toy train;
  - a ball;
  - S skateboards x2;
  - S posters x4;
  - T `SM_Prop_WallLight_01` x4;
  - T `SM_Prop_Dresser_03` as the crouch piece.
- **Cover:** the bunks (2.35 m, SOFT: they hide, they don't protect); the dresser (crouch).
- **Loot:** the bunk nightstand (0.6 m).
- **Light:** the sconces, the TV.
- **Joke:** the owner's rapper poster on the kids' wall; a champagne bottle in the cot.
- **Budget:** about 30 props, about 11k triangles.

### 3.3 Thick floors and ceilings: the rules for our build

**The numbers** (with Part 0's storeys; today's 3 m storey in brackets).

| What | Value |
|---|---|
| Storey | ground 3.5 m, upper 3.25 m (3.0 / 3.0) |
| **Slab** | **0.35 m.** Ground ceiling at 3.15 (2.65), upper floor top at 3.5 (3.0). A real floor is about 0.27-0.30 m deep; the extra lets the coving bite |
| Hall void | about 6.4 m clear (5.65) |
| Skirting | 0.22 m (0.19), 2 cm proud |
| Crown | 0.25 m in ground rooms, 0.2 m upstairs; **a 0.35-0.45 m two-step cornice in the Hall** |
| Door casings | 0.1 m wide, 2 cm proud |
| Wainscot | 1.0 m with a chair rail at 0.85 m in the Hall, Dining, Library, Oak alcove and Gallery |
| Rails | top at 1.0 m, on a **solid plinth or knee wall 0.15-0.2 m tall, 0.25 m wide**; newels at every end, turn and 2.5 m; balusters about 0.1 m apart, or glass |
| Edge fascia | the slab's full 0.35 m, **0.05 m proud** of the edge, capped top and bottom |

**At every place a slab shows on edge, generate the geometry in the importer, never by hand.**

1. **The Hall's void** (cols 11-12, upper rows 12-13):
   - a **fascia** on all four sides, darker than the walls;
   - the **cornice** on its lower inside corner;
   - a 3 cm **nosing** on its top outer edge;
   - the **balustrade** on its plinth, flush with the fascia's face;
   - the fascia **returns into the walls**;
   - optionally, columns (H `SM_Env_Pillar_Interior_*`) under the free corners, never in a 1.5 m lane.
2. **Each stair cut:**
   - the fascia on its free edges;
   - a **header beam** (the slab's depth plus 0.1 m) across the cut where the flight passes under, with **2.0 m headroom** over
     every tread;
   - a **closed stringer** 0.3 m deep on each open side of a flight;
   - a **sloped soffit** under a flight that's open below;
   - **newel posts** at the foot, the landing and the top; the grand stair's foot gets a curtail step.
3. **Openings into a double-height room** and the Bridge's bag-only opening (11,7): a **lintel** the slab's full depth, cased.
4. **The outside shell:**
   - a **band course** at the floor line (the slab's depth, 0.05 m proud);
   - a **plinth** at the foot (S `SM_Bld_Ground_Trim_*`);
   - **window reveals** at least the wall's depth, with a 3 cm sill. Better, a thicker shell (0.35 m).
5. **Rails never float.** Every rail stands on a plinth or a knee wall. A knee wall is crouch cover; balusters and glass are not.

**In every room:**
- Skirting and coving on every wall, returned at corners and stopped at the casings (importer boxes merged per material, or S
  `SM_Bld_Trim_Wall_Low_*` / `SM_Bld_Trim_Ceiling_*`).
- **The ceiling is never the wall's colour:** lighter or warmer, vertex AO on its last 0.3 m by the walls, a rose under each
  pendant.
- **Feature ceilings** (beams 0.2-0.3 m deep, near-square panels on the 2.5 m grid):
  - coffers in the Hall's surround, the Ledger and the Library;
  - trays over the Dining table and the primary bed;
  - beams in the garages.

  They give the ceiling depth and explain why the slab is thick.

**Checks to add** (the importer warns on stairs already):
- every void edge, stair cut and upper opening has a fascia as deep as the slab;
- every rail has a plinth;
- no ceiling edge is visible from a standing or crouched eye without coving or a fascia within 0.3 m;
- 2.0 m headroom over every walkable cell;
- risers 0.15-0.19 m, treads 0.25-0.30 m;
- `tools/maps/shots.mjs` adds the slab views: the Hall up at the gallery, the gallery across the void, each stair from its head
  and foot. Add Part 0.11's sections and stair sheets.

### 3.4 Does it read as a real mansion? (checklist)

Per room, from its main door, standing and crouched; and for the house, from the front door.

**Architecture first:**
- [ ] From the front door you see the **grand stair**, the **gallery's balustrade and fascia**, and a ceiling over 6 m.
- [ ] Ceilings feel tall (3.15 m ground, 2.9 m upper); the Hall double height.
- [ ] Stairs have **real risers (about 0.175 m) and treads (0.26-0.28 m)**, a landing where they turn, newels and a rail on a
  plinth; the servants' stair is plainer and enclosed.
- [ ] Halls and galleries are 2.3 m or wider, with doors on axes; one axis is marked end to end.
- [ ] Doors by rank: a double front door, double doors or cased openings off the Hall, singles elsewhere, heads at 2.4-2.6 m.
- [ ] Windows vertical, heads aligned with the doors, French doors to the terraces, one bay.
- [ ] Skirting, crown, casings everywhere; wainscot in the formal rooms; coffers or trays in the big ones; no paper edges.

**Then the room:**
- [ ] One **hero** you can name from the door.
- [ ] An **anchor and its group** on a rug, not furniture round the walls; two or three zones in big rooms.
- [ ] A **focal point.**
- [ ] **Three layers:** a rug, a lamp at or below eye level, art.
- [ ] **Two or three personal objects** and **one or two in use.**
- [ ] Clutter with a cause, clustered on surfaces.
- [ ] Scale: no piece floating in an empty floor; no wall bare for more than about 3 m.
- [ ] Lanes 1.2 m (1.5 m on the main loops and at doors).
- [ ] Cover (0.9-1.1 m crouch, 1.8 m+ full) within about 5 m on any route; a SOLID piece in fight rooms; no slot under 1.2 m.
- [ ] Loot hosts read as what the plan says; each pickup patch bare and lit.
- [ ] A warm visible light and lamps; the room glows out of its windows.
- [ ] No big crew-red or crew-blue at body height.
- [ ] Within budget (3.0); the worst view under 150 draws and 300k triangles (`tools/checks/browser.mjs`).
- [ ] The joke lands in one look.

---

## Sources

**Architecture (Part 0):**
- Ceilings:
  - [JLC: higher ceilings](https://www.jlconline.com/products-tools/interior/higher-ceilings-are-the-norm-in-new-homes/)
  - [Bob Vila: ceiling height](https://www.bobvila.com/articles/standard-ceiling-height/)
  - [GardenWeb: ceiling rule](https://www.gardenweb.com/ideabooks/147315871/list/2021-remodel)
  - [The Plan Collection: high ceilings](https://theplancollection.com/houses-with-high-ceilings-house-plans)
  - [Architectural Designs 23359JD](https://www.architecturaldesigns.com/house-plans/two-story-ceilings-23359jd)
  - [Architectural Designs 36353TX](https://www.architecturaldesigns.com/house-plans/2-story-ceilings-abound-36353tx)
  - [Newport Mansions: The Breakers](https://newportmansions.org/mansions-and-gardens/the-breakers/history)
  - [Wikiwand: The Breakers](https://www.wikiwand.com/en/The_Breakers)
  - [SAH Archipedia: The Breakers](https://sah-archipedia.org/buildings/RI-01-NE139)
- Stairs:
  - [Wikipedia: imperial staircase](https://en.wikipedia.org/wiki/Imperial_staircase)
  - [MasterClass: types of stairs](https://www.masterclass.com/articles/types-of-stairs-explained)
  - [Apartment Therapy: staircase types](https://www.apartmenttherapy.com/staircase-types-37070648)
  - [Dimensions: split stairs](https://www.dimensions.com/element/split-straight-stairs)
  - [Toll Brothers](https://www.tollbrothers.com/blog/7-popular-types-of-staircases-in-home-design/)
  - [Viewrail: IRC treads and risers](https://resources.viewrail.com/code-compliance/stair-code/tread-depth-and-risers)
  - [JLC: stairs field guide](https://www.jlconline.com/how-to/interiors/stairs/stairs-field-guide/)
  - [Fine Homebuilding: calculating stairs](https://www.finehomebuilding.com/project-guides/framing/calculating-stairs)
  - [JLC: fitting the main stair to the entry](https://www.jlconline.com/projects/fitting-the-main-stair-to-the-entry_o/)
  - [MMU: back stairs](https://countryhouseservants.mmu.ac.uk/?p=739)
  - [Rundlet-May: staff staircase](https://rundletmay.house/?p=231)
  - [Macculloch Hall: back hall](https://maccullochhall.org/byod/back-hall/)
- Halls and plans:
  - [Planner 5D: hallway width](https://planner5d.com/blog/how-wide-is-a-hallway/)
  - [Plan7Architect](https://plan7architect.com/?p=74547)
  - [Ask the Builder](https://www.askthebuilder.com/hallway-ideas/)
  - [Houzz: entryway dimensions](https://www.houzz.in/magazine/key-entryway-dimensions-for-homes-large-and-small-stsetivw-vs~25890082)
  - [Wikipedia: enfilade](https://en.wikipedia.org/wiki/Enfilade_(architecture))
  - [The History of Art: enfilade](https://www.thehistoryofart.org/architecture/elements/enfilade/)
  - [Laurel Bern: enfilade](https://laurelberninteriors.com/2018/01/02/enfilade-say-what/)
  - [SAH Archipedia: five-part Palladian house](https://sah-archipedia.org/node/86014)
  - [Wikipedia: Palladian architecture](https://en.wikipedia.org/wiki/Palladian_architecture)
  - [Mount Vernon](https://www.mountvernon.org/digital-encyclopedia/article/exterior-architectural-details/)
  - [dgfloors: colonial plans](https://dgfloors.com/colonial-house-plans/)
  - [Architectural Designs 44045TD](https://www.architecturaldesigns.com/house-plans/center-hall-colonial-house-plan-44045td)
  - [15718GE](https://www.architecturaldesigns.com/house-plans/classic-center-hall-home-plan-15718ge)
  - [32562WP](https://www.architecturaldesigns.com/house-plans/colonial-home-plan-with-2-story-family-room-3471-sq-ft-32562wp)
  - [680140VR](https://www.architecturaldesigns.com/house-plans/luxury-european-home-plan-with-expansive-great-room-rear-porch-680140vr)
  - [Houseplans SP295420](https://www.houseplans.com/plan/4177-square-feet-4-bedroom-5-50-bathroom-3-garage-craftsman-traditional-sp295420)
  - [ePlans SP180370](https://www.eplans.com/plan/print/5772-square-feet-5-bedroom-5-50-bathroom-3-garage-sp180370)
  - [The Plan Collection 17692](https://www.theplancollection.com/house-plans/plan-8100-square-feet-4-bedroom-4-5-bathroom-luxury-style-17692)
- Doors and windows:
  - [Bob Vila: door sizes](https://www.bobvila.com/articles/standard-size-for-doors)
  - [Wayfair: interior doors](https://www.wayfair.com/sca/ideas-and-advice/guides/standard-interior-door-size-a-comprehensive-guide-T22938)
  - [DG Floors: 8 ft doors](https://dgfloors.com/8-foot-interior-doors/)
  - [Marvin](https://www.marvin.com/blog/best-interior-door-size-for-home)
  - [Andersen: front doors](https://www.andersenwindows.com/ideas-and-inspiration/blog/tips/front-door-size-guide)
  - [Fine Homebuilding: windows from the inside out](https://www.finehomebuilding.com/2010/09/09/windows-from-the-inside-out)
  - [Fine Homebuilding: character-defining windows](https://www.finehomebuilding.com/project-guides/windows-doors/character-defining-windows)
- Trim:
  - [Houzz: trim sizing](https://www.houzz.co.uk/magazine/how-to-size-interior-trim-for-a-finished-look-stsetivw-vs~2934773)
  - [Angi: crown](https://angi.com/articles/crown-molding-sizes.htm)
  - [Fine Homebuilding: classical proportions](https://www.finehomebuilding.com/project-guides/finish-trim-carpentry/classical-proportions-make-attractive-trim)
  - [JLC: chair rail and wainscot](https://www.jlconline.com/how-to/interiors/correct-height-for-chair-rail-and-wainscot_o)
  - [Fine Homebuilding: wainscot layout](https://www.finehomebuilding.com/project-guides/finish-trim-carpentry/laying-out-wainscot-paneling)
  - [Bob Vila: coffered ceilings](https://www.bobvila.com/articles/coffered-ceilings/)
  - [This Is Carpentry: coffer layout](https://www.thisiscarpentry.com/2012/08/03/coffered-ceiling-layout/)
  - [Fine Homebuilding: box beams](https://www.finehomebuilding.com/project-guides/finish-trim-carpentry/how-to-build-a-coffered-ceiling-with-box-beams)
- Games:
  - [Steam: Buluc's Mansion](https://steamcommunity.com/app/218620/discussions/8/135510194251514823)
  - [PD2 mechanics: guards](https://steamcommunity.com/groups/pd2mech/discussions/0/133256240740800696)
  - [wikiwiki.jp: Big Oil Day 1](https://wikiwiki.jp/payday2ch/BIG%20OIL%20DAY1)
  - [GamesRadar: Payday 2 guide](https://gamesradar.com/payday-2-essentials-guide-walkthrough/9)
  - [Payday Wiki: safes](https://payday.fandom.com/wiki/Safe_(Payday_2))
  - [Steam: Payday's real-world maps](https://steamcommunity.com/app/218620/discussions/8/3805030452330230585)
  - [80.lv: Payday 2 stealth levels](https://80.lv/articles/designing-highly-replayable-stealth-levels-for-payday-2/)
  - [bo3.gg: Chalet callouts](https://bo3.gg/r6siege/articles/rainbow-six-siege-chalet-map-callouts)
  - [Rainbow Six Wiki: Chalet](https://rainbowsix.fandom.com/wiki/Chalet_(Siege))
  - [Gfinity: Chalet rework](https://www.gfinityesports.com/article/rainbow-six-siege-chalet-map-rework-guide-all-changes-ps4-xbox-pc)
  - [GTA Wiki: Madd Dogg's Crib](https://gta.fandom.com/wiki/Madd_Dogg%27s_Crib)
  - [PC Gamer: Sapienza](https://www.pcgamer.com/the-making-of-sapienza-hitmans-best-level)
  - [80.lv: Sapienza](https://80.lv/articles/hitman-sapienza-level-analysis)

**Furniture and interiors (Parts 1-3):** the links inline in Part 1 (Homes & Gardens, Crate & Barrel, Houzz, Lowe's, Planner 5D,
Ballard, NKBA, JLC, ProRemodeler, Designing Idea, Domino, Redfin, Lutron, HomeLight, 1stDibs, Sunset, Simple Lighting, Concrete
Network, Resident, LoveMoney, Business Insider, NZ Herald, Synty, Unity forum, PulseGeek, 80.lv, RMCAD, Gamine AI, Game
Developer, the cover-placement and Gears guides, Hunker, EngineerFix, the Burgess kit sources, StraySpark, InspectAPedia).

**Caveats.**
- Everything came from search results. This session couldn't open the pages or the games' top-down maps (some hosts, among them
  worldofleveldesign.com and ianlondon.github.io, were outside its network).
- The Burgess numbers come from a summary of his talk.
- Payday's "exaggerated dimensions" and the Buluc's Mansion description are players' readings, not the studio's.
- The room sizes are from a handful of plan listings, not a standard.
- The proposals in 0.12 change the package and the importer. Each needs `report.mjs` and the bot balance runs before it is
  accepted.
