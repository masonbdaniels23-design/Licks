# Game mansions as floor plans: staircases, foyers, corridors, room sequences (for LICKS)

**What this pass could do that the last could not.** The wikis' own API answered this time (`payday.fandom.com/api.php`,
`hitman.fandom.com/api.php`), so the page text was read whole, and the plan images were downloaded from
static.wikia.nocookie.net and looked at. Big Oil Day 2's "Bain's Guide" blueprint is a real architect-style plan of both
floors, and it is the best single source here. steamcommunity.com and www.gamedeveloper.com also answered.

**How to read the tags.**
- **[text]**: stated in words on the cited page.
- **[image]**: what I saw in the cited image. My reading, not the page's words.
- **[inferred]**: my conclusion from text or images. Says so.
- Every image URL below is the file the wiki serves; the wiki page that shows it is cited beside it.
- Metric sizes are estimates from plan grids or photos and are marked as such. No source states a stair width, corridor
  width or ceiling height in metres.

**Correction to `payday.md`.** That file (written without the images) lists "three offices" on Big Oil's upper floor. The
blueprint shows one office (OFFICE 01) and two server rooms (SERVER ROOM 01, 02); the third server room is on the ground floor.

---

## 1. PAYDAY 2: Big Oil, Day 2 ("Villa Vivaldi", Professor Rossy's house)

**Sources**
- Page: https://payday.fandom.com/wiki/Big_Oil (wikitext read through the API).
- Blueprint (Bain's Guide, "Day 2 Blueprint"):
  https://static.wikia.nocookie.net/payday/images/c/c7/Bigoil-day2-blueprint.png/revision/latest?cb=20130826153840 (2480 x 3508 px)
- Terrain map ("Day 2 Map"):
  https://static.wikia.nocookie.net/payday/images/9/9a/Bigoil-day2-map.png/revision/latest?cb=20130826153819
- Aerial render ("Day 2 Overview"):
  https://static.wikia.nocookie.net/payday/images/9/96/Bigoil-day2-overview.png/revision/latest?cb=20130826153758

**What the blueprint is** [image]. A sheet titled "CODE NAME: BIG OIL" with a title block reading "PROJECT: VILLA VIVALDI /
CLIENT: ROSSY INSTITUTE / TIMEFRAME: 2008 (18M / 22M) / CONTRACTORS: PETRUSIC CARET & CARET LLC". It holds a TOP FLOOR plan, a
GROUND FLOOR plan, a SURROUNDING TERRAIN LAYOUT (roof plan) and an ORTHOGRAPHIC RENDERING (the floors stacked in 3D). Thick
black bars across the outer walls mark the entrances. A taped note reads: "It's crazy - it has animal heads on the wall, a tree
inside the living room and a pretty nice view".

**Its type** [image + inferred]. This is a modern hillside villa, not a classical mansion. The plan is a near-square block with
an L-shaped deck wrapped round it. There is **no grand foyer staircase**. The mansion feel comes from three things:
- a double-height **MAIN HALL** spine running front to back;
- a **GREEN HOUSE**, an indoor tree under a roof light, in the middle of the living floor;
- a top floor that wraps round open voids like a U.

### Ground floor [image unless tagged]
- **Footprint and proportions.** A block about 4 wide by 5 deep (plan pixels about 755 x 925 at full size). The CARPORT
  (a hatched, roofed rectangle about 0.55 of the house's width) is on the east side. The OBSERVATION DECK runs the full length
  of the west side as a strip about 0.2 of the house's width. The deck widens at the south-west into the POOL AREA, a free-form
  pool. On the terrain map the pool juts out over the slope.
- **Entrances** (the black bars):
  - a **pair on the north wall** at the head of the main hall, double-door width;
  - a **pair on the south wall**, opening out of the dining area;
  - one on the **west wall** from the pool room to the observation deck;
  - one on the **east wall** from the cinema side toward the carport.
- **The spine.** A corridor labelled MAIN HALL runs north to south from the north doors, with walls on both sides for about
  the first 45% of the depth. Then it opens into an open-plan living zone in the house's middle. That zone holds the GREEN HOUSE,
  a glazed box about 1/6 of the house wide and 1/5 deep, standing free in the middle of the floor. The DINING AREA fills the
  south edge between the two south doors. [inferred] So you enter at one end of a long axis, look straight through the house to
  the far doors, and the indoor tree sits on that axis.
- **Off the hall, west (left as you enter):**
  - LOUNGE in the north-west corner, with a row of three columns (dots) along its east side, open to the hall;
  - KITCHEN below it, with an island;
  - an L-shaped service passage running round the kitchen and down to a curved-ended wall.
- **Off the hall, east:** a band of private and leisure rooms, each reached by its own short door off the hall:
  - GYMNASIUM in the north-east;
  - HOCKEY COURT, a walled room inside the gym zone;
  - a cloakroom (coat-hanger symbols on a rail) at the hall's south end;
  - SERVER ROOM 03, a small locked box with no window [text: "the third is on the main floor and has no windows"];
  - CINEMA, a room with a curved entry lobby.
- **The south-west:** the POOL ROOM, opening to the observation deck, with the second stair inside it.
- **Stairs.** Two straight single flights, plus a lift:
  1. **Main stair:** a straight flight on the hall's west wall, about 45% of the way in. Its arrow on the ground-floor plan
     points down, and a LIFT symbol sits at its head. On the top floor the same position shows a flight rising out of the
     hall's void. [text] The lab "is in the middle of the first floor"; its clues sit on "the table closest to the stairs
     entrance/exit" and on "the whiteboard at the bottom of the stairs in the lab". [inferred] The hall stair carries on below
     to the lab level, so this one stack links lab, ground floor and top floor, with the lift beside it.
  2. **Secondary stair:** a straight flight in the POOL ROOM (arrow up). It lands beside OFFICE 01 on the top floor: the private
     back way up.
- **Stair and corridor size** [inferred, from the plan grid]. If one small grid square is 0.5 m (an assumption: the sheet has
  no scale), then:
  - the house is about 28 x 34 m;
  - the MAIN HALL is about 4.6 m wide between its walls;
  - each stair is about 1.8 m wide and about 4.5 m (hall) or 5.8 m (pool room) long.

  On that reading a stair is roughly 2.5 player shoulder-widths wide, and the hall about 6. Ratio-wise, each stair is about
  1/15 of the house's width and the hall about 1/6.

### Top floor [image]
- **Shape.** A U open to the south. The north bar spans the full width. The west arm runs down as OFFICE 01. The east arm runs
  down as LIBRARY / STUDY beside the GUEST BEDROOM. The middle-south of the plan is empty: roof over the open living zone below.
  The roof plan labels "LIGHTWELL MAIN HALL" and "LIGHTWELL GYM" over the north bar and "GREENHOUSE" over the middle.
- **The gallery.** In the middle of the north bar, a long rectangle is drawn as an open well: the main hall's void and the
  stair rising through it. A walkway with three columns (dots) runs down its east edge. [inferred] This is the house's gallery:
  you walk past the drop into the hall below.
- **West side, top to bottom:**
  - ENSUITE BATHROOM;
  - a walk-in robe rail (coat-hanger symbols);
  - MASTER BEDROOM, a long room;
  - SERVER ROOM 01, a small room;
  - OFFICE 01, at the foot of the west arm. The pool-room stair lands beside it, and it has its own entrance bar on the west
    wall. [text] Mr. Rossy can be "in his office on the second floor next to the server room".
- **East side, top to bottom:**
  - BEDROOM 02, with SERVER ROOM 02 squeezed beside it;
  - GUEST LOUNGE, a large room with a fireplace symbol;
  - GUEST TOILET;
  - then the east arm: the LIBRARY / STUDY as a long thin room, with the GUEST BEDROOM parallel to it.
  - [text] One intel spot is "on a table at the far end of the library balcony". [inferred] The library is a gallery-like room
    with its own balcony.
- **Exits.** Two bars on the north wall of the top floor (balcony doors over the front), one on the west (office), one on the
  east (guest bedroom side).
- **Shutters.** [text] "the upstairs shutters which covers most of the windows". Closing them "would block off the entire back
  part of the building".

### Site [image + text]
- The terrain map: the villa sits on a ledge cut into a contour slope. A road loops in from the east past the carport. A
  "PRIVATE AIRFIELD" strip lies to the north beyond a band of wooded mounds crossed by footpaths. [text] The crew "starts
  outside on a hilltop".
- The 50 m scale bar on the terrain map and the plan grid don't agree, so the terrain map isn't to scale with the plan
  [inferred].
- [text] The lab holds 12 reactors; extraction is by helicopter on the airfield or "next to the pool".

---

## 2. PAYDAY 2: Scarface Mansion

**Sources**
- https://payday.fandom.com/wiki/Scarface_Mansion (API wikitext). No plan image on the page: its image list holds only
  achievements, assets and screenshots.
- Steam group "Payday 2 Mechanics", "Scarface Mansion info" (2017):
  https://steamcommunity.com/groups/pd2mech/discussions/0/133256240740800696

**What the text gives**
- [text, wiki] The heist starts "at the entrance of the outside mansion property". The laptop is "in the tool shed near where
  players started off or in a garage close to the docks". Paintings are burned "in the middle courtyard, in front of the mansion
  entrance, or on the 2nd floor"; elsewhere the page says "the courtyard or the roof". Escapes: the van, a boat at the docks, or
  a far driveway.
- [text, wiki trivia] Overkill's mansion "is extremely simplified": "the iconic front exterior is mostly maintained (but also
  greatly reduced)". The film's back garden (hedge maze, zoo) "is reduced to only a dock". The interior is "a lot less grand and
  more crammed than the actual". The film's "interior entrance to the office ... has a recreation room and a spiral staircase
  leading to the upper level" that the game lacks.
- [text, Steam] Paintings are most often missed "on the stairs in the main entrance room, and in the small hall leading to the
  red lobby". Burn sites: "the courtyard, on the upper level terrace, or outside next to the reflecting pool". In loud, "the
  second wave will come from the stairway next to the office".
- [text, Steam] Guard groups by area: "Side Stair", "Upper floor of mansion", "Lower floor of mansion", the "red lobby", and
  exterior posts at "Water", "Entrance", "Fountain" and "Point (spawn area)". When the red lobby opens, "a guard will spawn at
  the upper level entrance, walk outside, and go stationary to cover the door".
- [text, Steam reply] Rooms by floor:
  - 1st floor: "the red room with the fire place", "the green room with the bookshelves", the "dining room table";
  - 2nd floor: the bedroom;
  - "1 guard that can roam between the first floor and second floor and even to the red hall area";
  - "a guard ... just inside the red hall on the second floor ... walks into the doorway between the roof and the red hall";
  - "2 guards in the right side stair case area".

**Plan, as far as it can be pieced together** [inferred from the text above]
- **Ground floor:** a main entrance room with a stair whose walls hang paintings, the house's display stair. Off it, colour-coded
  reception rooms: a red fireplace room, a green library, a dining room. A small hall leads on to the **red lobby / red hall**.
  The red hall is the boss's ceremonial approach, and it has an upper level.
- **Stairs:** at least three vertical links:
  - the entrance-room stair;
  - a **right-side service stair** ("Side Stair"), patrolled on its own;
  - a **stair next to Sosa's office**, which the boss's reinforcements use.
- **Upper floor:** the bedroom, and the red hall's upper level. A door from the red hall leads straight onto the **roof terrace**,
  and a courtyard lies inside the plan.
- **What players criticised** (from `payday.md`, Steam threads cited there): rooms "linked together by bare hallways", and the
  office and grand staircase in a separate structure.

**Gap.** No stair type, width or count of flights was found in any allowed source.

---

## 3. PAYDAY 2: Hoxton Revenge (the FBI safe house) and Buluc's Mansion

**Hoxton Revenge.** https://payday.fandom.com/wiki/Hoxton_Revenge
- [text] A "multi-level FBI safehouse": a **main house** and an **extension**, each with several floors and a basement. "The
  extension's floors are a few metres higher than the main house, and as a result, it is only possible to pass between the two
  through the basement or from outside." The extension "only has attic windows and low balconies".
- [text] The panic room "will always be in an alcove at the end of a hallway or in the corner of a room", most of them
  walk-in closets. [inferred] The corridors are dead-ended by closets, so "end of the hall" is where the important door sits.
- [text] There is a basement hallway "leading to the exterior stairs", a garage alcove, and up to three camera-room spots (one
  in the garage, two in the basement).
- [text] The roof is reached from the upper-floor windows; a ladder sits by the shack, the lake balcony, or above the balcony's
  roof.
- [image] "The main stairs": https://static.wikia.nocookie.net/payday/images/a/a2/Paydayspring.jpg/revision/latest?cb=20150809222749
  - Seen from the upper landing: a timber **return (U) stair** with turned balusters.
  - Its upper flight runs along the back of a **double-height entrance hall**.
  - A balustraded **gallery landing** wraps two sides of the well, so you look down on the front door from upstairs.
- [image] A hallway shot:
  https://static.wikia.nocookie.net/payday/images/d/de/2015-03-22_00001.jpg/revision/latest?cb=20150327101541
  - Painted walls over white wainscot, a dark wood floor, framed pictures.
  - A wide cased opening gives onto a corridor, with a single panel door at its end.

**Buluc's Mansion** (not on the list, but a PAYDAY 2 mansion with a clear room sequence). https://payday.fandom.com/wiki/Buluc%27s_Mansion
- [text] Entry is by the front gate or through the **wine cellar** from a boat.
- [text] **Buluc's office is on the second floor**, with a **balcony over the ocean**.
- [text] The inner sanctum has **two entrances**: one in the ground-floor living room, one "at the end of hallway on the opposite
  side of the mansion".
- [text] Rooms: a lobby, a living room, a dining room, a cafeteria, two bedrooms ("the upstairs bedroom"), side rooms "with
  wooden doors", a garage, a patio, and a further hidden **meeting room** behind the sanctum.
- [text] A safe sits "underneath the staircase" in the sanctum.

---

## 4. PAYDAY 2 / PAYDAY: The Heist: Panic Room

https://payday.fandom.com/wiki/Panic_Room

- [text] This is not a mansion: it is a "dilapidated apartment-building-turned-gang-hideout".
- [text] Its stages run up and down a stack of floors:
  - entry by the back alley;
  - the drug deal in the lobby;
  - the panic room "bolted to the floor of the building's third story";
  - saws cut floor 3 and the ceiling of floor 2;
  - C4 opens "the area on each floor directly above and around the panic room";
  - the magnet is attached on floor 4, the helicopter is defended on the roof;
  - the escape is through "the sewers from the basement".
- [inferred] Its lesson for a mansion is vertical: one shaft cut through every floor becomes the level's spine.

---

## 5. PAYDAY 3: Touch the Sky (Mason Laurent's penthouse)

**Sources**
- https://payday.fandom.com/wiki/Touch_The_Sky (API wikitext; a stub).
- Concept art, living room (Samat Khovtioonkij):
  https://static.wikia.nocookie.net/payday/images/3/36/Samat-khovtioonkij-penthouse-livingroom-as.jpg/revision/latest?cb=20241013060325
- Loud screenshot: https://static.wikia.nocookie.net/payday/images/7/7b/Touch_the_sky_loud_1.jpeg/revision/latest?cb=20241123121034

**What the text gives**
- **Approach** [text]. "Players start by the elevators, and a guard stands next to the entrance to Mason Laurent's penthouse."
  "The nearby stairs leading upwards contains a ventilation shaft", which "splits off into several paths that drops the player
  onto the second floor". Stealth can also start "on the penthouse's rooftop", going down "a descending staircase".
- **Lower floor** [text]: "a large living room, where a meeting between Mason and his peers are taking place", a kitchen, a
  possible camera room, "a laundry room with a chute", a possible small office, a storage room near the kitchen.
- **Upper floor** [text]: "Mason's personal office accompanied by a safe room ... and a large balcony, with his bedroom just
  across the penthouse". The Master Bedroom has an en suite bathroom, a vault, and a hidden panel behind the bed. Four
  bathrooms in all.
- **The filing / cigar room** "may be upstairs or downstairs" [text].
- **Exits** [text]: "impossible to leave the penthouse except through the front door (or via the window cleaning platform)".

**What the images add** [image]
- The living room is **double height**. Along the back runs an **upper-floor gallery** with a frameless glass balustrade,
  planters behind it, looking down into the room.
- A **raised dais** two or three steps up carries a grand piano in front of a screen of vertical stone fins.
- Ceiling-height curtains hang on the window wall. Ring chandeliers drop through the full height.
- The room opens through wide cased openings to a lower side room. The floor is stone, with a dark inset rug.
- The loud screenshot shows the outside terrace: broad stone steps, planters, a checkerboard paving, full-height windows two
  storeys tall.

**Plan** [inferred]
- Lift lobby → one guarded front door → the double-height living room as the hub.
- Service rooms (kitchen, laundry, storage) off one side of the lower floor.
- Upstairs, the private rooms sit at opposite ends of a gallery over the living room: the office with its balcony at one end,
  the bedroom "just across".
- No source shows the internal stair's form.

---

## 6. HITMAN: Sapienza, Villa Caruso

**Sources**
- https://hitman.fandom.com/wiki/Villa_Caruso (API wikitext)
- https://hitman.fandom.com/wiki/World_of_Tomorrow/Walkthrough (API wikitext)
- Entrance hall (screenshot):
  https://static.wikia.nocookie.net/hitman/images/6/61/VillaCarusoEntranceHall-InteriorH3.jpg/revision/latest?cb=20250806111237
- Location map: https://static.wikia.nocookie.net/hitman/images/1/16/Locmapvillacaruso.png/revision/latest?cb=20181127200007

**What the text gives**
- **Levels** [text]: "two upper floors, an attic, and a basement". The roof is partly walkable.
- **Separate service buildings** [text]: "the kitchen is a separate building to avoid overheating the main house; it is connected
  to the mansion through a tunnel". There is "a large, functional observatory building towards the rear".
- **Approach** [text]. Two guards stand "by the gate to the villa grounds" and "two by entrance of mansion itself"; guests are
  frisked at the gate. Named posts include the "Front Door" and the "Dining Hall Door". [inferred] The dining hall is a guarded
  set-piece room.
- **The foyer** [text]: "the chair lift in the foyer" (a stairlift: Caruso's mother).
- **Upper floor** [text]: Isabella Caruso's old bedroom, with a "bathroom adjacent".
- **Basement** [text]: "a door in the basement of the mansion near the garage and wine cellars", leading on to the lab.
- **Observatory** [text]: a ground-floor bathroom, a bedroom, a "stairwell", a "second floor ... walkway underneath the dome".

**The entrance hall** [image]
- **Height.** **Double height**, with a dark coffered timber ceiling and an iron chandelier hanging from it.
- **Floor and doors.** Terracotta tile with an inlaid rug pattern. Glazed double doors stand in the left wall.
- **The stair: a split (T-shaped / "imperial-like") stair, asymmetrical.**
  - A short central first flight in red runner rises from the hall floor to a half-landing against the back wall.
  - From the landing, one arm rises left to the back gallery.
  - A long arm rises along the right-hand wall up to the first floor. The stairlift runs on this arm.
  - Width: about two to two-and-a-half people [inferred from the figures and the chair lift].
  - Carved timber balustrades.
- **The gallery.** An **arcaded loggia gallery** (round arches on columns, with an iron rail) runs along the upper level over the
  hall, so people upstairs are seen from the foyer.
- **Under the right-hand flight**, a gilded sofa sits in the space below.

**Site** [image, the location map]
- The villa grounds (ringed in red) take up the middle of the map:
  - the big house block;
  - a large lawn to the west running to the cliff and sea;
  - smaller buildings (the kitchen, the observatory) round a courtyard on the east;
  - a walled drive to the gate facing the town square.
- Stair icons cluster at the house's edges and service buildings, marking many separate vertical links.

---

## 7. HITMAN III: Dartmoor, Thornbridge Manor

**Sources**
- https://hitman.fandom.com/wiki/Thornbridge_Manor, https://hitman.fandom.com/wiki/Death_in_the_Family,
  https://hitman.fandom.com/wiki/The_Percival_Passage, https://hitman.fandom.com/wiki/Discover_Dartmoor,
  https://hitman.fandom.com/wiki/Amelia_Bark (all API wikitext)
- Interiors (wiki gallery):
  - corridor: https://static.wikia.nocookie.net/hitman/images/6/61/Dartmoor_Thornbridge_Interior1.png/revision/latest?cb=20200928215317
  - dining room: https://static.wikia.nocookie.net/hitman/images/8/8d/Dartmoor_Thornbridge_Interior2.png/revision/latest?cb=20200928215339
  - hall: https://static.wikia.nocookie.net/hitman/images/f/f7/Dartmoor_Thornbridge_Interior3.png/revision/latest?cb=20200928215405

**What the text gives**
- **Named areas** [text, Discover Dartmoor]: Foyer, Library, Sitting Room, Dining Room, Trophy Room, Staff Room, Alexa's
  Bedroom, Emma and Gregory's Room, Rebecca's Room, Zachary's Room, a Private Room, and three Secret Rooms. Also
  [text, Death in the Family]:
  - "staff quarters on the ground floor" with a storage room;
  - a "downstairs staff changing room";
  - an "upstairs laundry room";
  - an "upper floor hallway";
  - a ground-floor bathroom;
  - Alexa's office with "a safe hidden behind a painting";
  - a Small Office;
  - the butler's office.
- **A gallery round the Sitting Room** [text, The Percival Passage]: from a first-floor bathroom, "leave the room ... to end up
  overlooking the Sitting Room. Continue around the room to the opposite side". [inferred] The Sitting Room is double height,
  with a first-floor gallery running round it.
- **Bedrooms off a corridor** [text]. Zachary's bedroom has a balcony. A corridor runs "between the bedroom and the Small
  Office", and from it "a small balcony" drops to the delivery area.
- **The office stair** [text]. Alexa's office is on the second floor and opens onto a balcony with two bodyguards. It has "the
  stairs behind him", and an item sits "at the top of the stairs above her office". [inferred] A private stair rises from the
  study to the top floor or roof.
- **Outside stairs** [text, Amelia Bark's jogging loop]: "Down the stairs outside the trophy room", "Up the stairs outside the
  dining room", a patio outside the common bathroom, the "exterior foyer". [inferred] The ground floor sits a half-level up on a
  terrace, with flights down to the garden.
- **Secret passages** [text]. "A floor plan of Thornbridge Manor detailing several hidden rooms and passages", one connecting a
  corridor to Zachary's bedroom.
- **No cellar** [text]. "Despite its size, the manor initially contained no cellar or other underground rooms."
- **Three main staircases**: per a GamePur summary returned by search (the featured contract "Free the Stairs!" targets
  "three guards near the three main staircases"). I could not open that site (it is not on the allowed list), so treat this as
  unverified.

**What the images add** [image]
- **A long gallery corridor.**
  - Dark green-panelled walls over dark wainscot, hung floor to ceiling with portraits, with paired wall sconces.
  - Furniture stands along the walls (settees, side tables with lamps), so the corridor reads as a room.
  - The floor is polished dark wood.
  - It ends on **glazed double doors**.
  - Width: about two people walking abreast plus furniture [inferred].
- **The dining room.**
  - A long room, its table on the long axis under a crystal chandelier.
  - A deep **coffered timber ceiling**, tall Gothic-arched windows with heavy curtains, and a grand piano and a sitting group
    at one end.
  - A **pointed-arched paired door** in the panelled side wall. Ceiling about 1.6-2 storey-heights of a normal room [inferred].
- **A panelled hall.** Dark carved wainscot, a gilt-framed painting, and a single tall window at the end as the light source.

**Plan** [inferred]
- The ground floor is a ring of reception rooms (foyer, library, sitting room, dining room, trophy room), each opening onto
  terraces with outside stairs.
- The staff wing is on the same floor behind them.
- Upstairs: bedrooms and offices off long picture-gallery corridors, a gallery looking down into the sitting room, and
  balconies off the bedrooms.
- The top floor and roof are reached by private stairs (the office stair, a maintenance ladder).

---

## 8. HITMAN: Paris, Palais de Walewska

**Sources**
- https://hitman.fandom.com/wiki/Palais_de_Walewska, https://hitman.fandom.com/wiki/The_Showstopper/Walkthrough (API wikitext)
- Entrance hall: https://static.wikia.nocookie.net/hitman/images/a/ab/ParisPalaceInteriorLobbyEntrance-H3.jpg/revision/latest?cb=20250816172438
- Catwalk from above: https://static.wikia.nocookie.net/hitman/images/a/a7/Catwalkfromabove.jpg/revision/latest?cb=20170822194914

**What the text gives**
- **Floors** [text]. "There are four floors in total, including one underground."
  - **Ground floor:** "the entrance, a cafe, a souvenir shop and a museum", set up for the show as a stylist area, "a catwalk in
    the atrium and a bar lounge in the ball room".
  - **Second floor:** "space for the technicians and catering", art rooms, "the museum owner's office, and the suite of Sheik
    Al-Ghazali".
  - **Third floor:** "the auction room, a patio, some private rooms and the attic".
  - **Basement:** "another security room ... a kitchen, changing rooms and wine storage rooms".
  - **Outside:** gardens, parking, and "the main entrance, the VIP entrance or the delivery entrance".
- **The service stair is hidden beside the grand one** [text, walkthrough]. "Proceed through the front entrance and then go to
  the left of the main staircase ... There will be a door there which leads down to the basement."
- **Kitchen stairs** [text, walkthrough]. A second staff stair rises from the basement kitchen: "through the door marked 'Exit'
  in the kitchen. Follow the stairs up one floor, and exit out the doors into the backstage hallway".
- **A guarded stair to the top floor** [text, walkthrough]. "the CICADA bodyguards at the staircase in the next room ... if
  you'd rather go up the guarded staircase to the top floor, you must drop your weapons beforehand and get frisked". Doors on
  the top floor: "through the double doors out to the balcony".

**The entrance hall** [image]
- **Stair type: imperial.**
  - A wide single central flight in red carpet rises straight away from the entrance to a landing at the back wall, under a
    statue in a round-arched niche.
  - From the landing, **two arms turn back and rise toward the viewer** along the side walls to the first-floor galleries.
  - Stone balustrades with vases on the newels.
- **Width.** The central flight is about four to five people wide [inferred from the crowd at its foot]. Each return arm is
  about half that.
- **Height.** At least three storeys tall: a painted barrel-vaulted ceiling with two crystal chandeliers on long drops.
- **Galleries.** Arcaded galleries on red-marble columns run along both side walls at first-floor level.
- **Doors.** Round-arched doorways with gilded fanlights stand at ground level either side of the stair's foot, leading to the
  side rooms.
- **The atrium** (catwalk from above) [image]. An upper-floor stone balustrade looks down past square piers onto the crowd and
  catwalk. A colonnade stands on the far side, open to the night. [inferred] The atrium is overlooked from a first-floor
  walkway.

---

## 9. HITMAN 2: Whittleton Creek (Janus's house and its neighbours)

**Sources**
- https://hitman.fandom.com/wiki/Whittleton_Creek, https://hitman.fandom.com/wiki/Another_Life (API wikitext)
- Labelled map: https://static.wikia.nocookie.net/hitman/images/c/cd/WhittCreekMapLabelled2018.png/revision/latest?cb=20190323141509

**What the map shows** [image]
- A suburban block bounded by Mapletree Ln., Highland Park Ave., Crestwood Dr. and Stonybrook Rd., with the creek to the south.
- **The houses share one template.** West, Janus, Cassidy and Batty have the same footprint of overlapping wings, mirrored or
  turned [inferred from the outlines]. Lewinsky, Wilson, Schmidt and Griswold are variants of it.
- Each house carries **two stair icons**: one in its middle (the main stair) and one at a corner (the basement or exterior
  stair) [inferred].
- Each house sits back on its lot behind a front walk and drive, with a garden at the rear. Janus's and Cassidy's back onto the
  middle of the block.

**What the text gives** [text, Another Life]
- **Ground floor:** Janus's kitchen; an upstairs bedroom with an oxygen tank "upstairs" from the kitchen.
- **Basement:** Janus's basement holds a sculpture and evidence. The Schmidt basement has "the security door".
- **Upper floor:** Frank Schmidt's "master bedroom doors" (plural: double doors).
- **Other levels:** the Cassidy house's attic; Helen West's basement with an oven; the Hansons' basement.
- **Lockdown:** Janus is taken to "his shed in the backyard ..., his basement, or his garage".

**Takeaway** [inferred]. Each house is small (one stair, basement + 2 floors + attic). The "rich house" read comes from:
- each one standing apart on its own lot;
- the master bedroom behind double doors;
- the basement as a private world.

---

## 10. Level-design talks (www.gamedeveloper.com)

- "Mapping out the subtle social cues throughout Hitman's level design" (Mette Andersen, GDC 2019):
  https://www.gamedeveloper.com/design/mapping-out-the-subtle-social-cues-throughout-i-hitman-i-s-level-design
  - [text] Levels are split into public spaces (public, public purpose, public rule) and private ones (private, private
    professional such as kitchens, private personal).
  - [text] "'Private personal' spaces are, and should be, rare ... these are where [...] we tell you who the target is through
    the level ... it should feel special."
  - [inferred] The pattern underneath: a mansion runs from a public foyer → guarded reception rooms → service corridors and
    kitchens (professional) → one or two personal rooms (bedroom, study), up the stairs at the end of the sequence.
- "Video: How Hitman guides players through non-linear level design" (GDC Europe 2016, Andersen and Mikkelsen):
  https://www.gamedeveloper.com/design/video-how-i-hitman-i-guides-players-through-non-linear-level-design
  - [text] It points to the talk video only; the article has no layout specifics.
- No Payday postmortem with layout content was found on gamedeveloper.com in this pass.

---

## Patterns across the mansions

Each pattern lists where it is seen, then what it means for LICKS.

1. **One showpiece stair in a double-height hall, with a gallery round it.**
   - Seen in:
     - Paris: an imperial stair, three storeys of hall, arcaded side galleries [image].
     - Villa Caruso: a split stair, a double-height hall, an arcaded loggia gallery [image].
     - Hoxton Revenge's safe house: a return stair with a gallery landing over the front door [image].
     - Touch the Sky: a glass-railed gallery over the double-height living room [image].
   - Even Big Oil's modern villa puts its main stair in the double-height main hall, under the "LIGHTWELL MAIN HALL" [image].
   - The stair is wider than any corridor. In Paris the central flight takes four or five people [inferred]. The arms of a
     split or imperial stair are about half the central flight.
   - For LICKS: from the front door you should see the stair, the landing and the upper gallery in one view.
2. **The grand stair lands on a landing against the back wall, then turns.** Paris (one flight up, two arms back), Caruso (one
   flight up, arms left and right), Hoxton (a U return) [image]. A straight run from the door to the upper floor is rare; Big
   Oil's straight flights belong to its modern type [image]. A landing gives a place to stand and look back over the hall.
3. **A second stair for staff or private use, hidden near the first or at the far end.**
   - Paris: a basement door "to the left of the main staircase", and a kitchen staff stair [text].
   - Big Oil: the pool-room stair landing by the office [image].
   - Scarface: a "right side" service stair and a "stairway next to the office" [text].
   - Thornbridge: stairs from Alexa's office upward [text].
   - The private stair often connects the owner's office or suite straight to the floor below or the roof.
4. **The upper floor wraps round a void.**
   - Big Oil's top floor is a U round the hall's light well and the roof over the living room [image].
   - Thornbridge's first floor walks round a gallery over the Sitting Room [text].
   - Paris's first floor overlooks the atrium [image].
   - Upstairs corridors are partly galleries: on one side you see down into the public rooms.
5. **A long axis from the front door through the house.**
   - Big Oil: the north doors → MAIN HALL → indoor greenhouse → dining area → the south doors [image].
   - Thornbridge: a portrait corridor ending on glazed double doors [image].
   - Paris: the entrance → the central flight → a statue niche on the axis [image].
   - Put something to look at at the end of the axis: a tree, a statue, a window, doors.
6. **Reception rooms in a ring, each a different colour or purpose; private rooms upstairs.**
   - Scarface: a red fireplace room, a green library, a dining room, the red lobby [text].
   - Thornbridge: foyer, library, sitting room, dining room, trophy room [text].
   - Big Oil: lounge, kitchen, gym, hockey court, cinema, pool room, dining [image].
   - Bedrooms, the master suite with en suite and walk-in robe, offices and studies go upstairs [image + text].
   - The master bedroom gets double doors (Schmidt [text]) or an anteroom; the owner's office gets a balcony (Big Oil's library
     balcony, Buluc's office over the ocean, Thornbridge's office balcony, Touch the Sky's office balcony [text]).
7. **Service works as its own world.**
   - A kitchen in a separate building linked by a tunnel (Caruso [text]).
   - A basement of kitchens, changing rooms, wine stores and security (Paris [text]).
   - Staff quarters and changing rooms (Thornbridge [text]).
   - A wine cellar entry (Buluc [text]).
   - The basement or a tunnel ties the house to the outbuildings and the lab (Caruso, Big Oil [text]).
8. **Doors carry the rank of a room.**
   - Double doors at the main entrance and the garden front: Big Oil's paired bars [image], Caruso's glazed doubles [image].
   - Round or pointed arched doorways for reception rooms (Paris, Thornbridge) [image].
   - Single panel doors for bedrooms and corridors (Hoxton) [image].
   - Wide cased openings with no door between linked public rooms (Hoxton, Touch the Sky) [image].
9. **Ceiling height ranks the rooms.**
   - Halls and main rooms run double or triple height with coffered or painted ceilings and chandeliers (Paris, Caruso,
     Thornbridge's dining room, Touch the Sky's living room) [image].
   - Corridors and bedrooms stay single height.
10. **The house sits on a terrace or ledge, with outside stairs to the garden and a pool or water at one corner.**
    - Big Oil's L-shaped deck and pool over the slope [image].
    - Thornbridge's flights down from the trophy room and up to the dining room [text].
    - Caruso's lawn to the cliff [image].
    - Scarface's reflecting pool and dock [text].
    - Buluc's ocean balcony [text].
11. **Where a mansion stops reading as one.** Scarface's community criticism: rooms "linked together by bare hallways"; the grand
    staircase and office cut off in a separate structure (see `payday.md`). Overkill's own wiki says its interior is "a lot less
    grand and more crammed" than the film's [text].
    - The fix the other maps use: corridors that are galleries or picture halls (furnished, hung, lit by sconces, ending on a
      window or doors), and a stair in the main hall, not off a corridor.

**Gaps.** No allowed source gave a measured stair width, tread count or ceiling height. The Big Oil sizes rest on an assumed
0.5 m grid. Scarface and Touch the Sky have no plan images on the wiki. The "three main staircases" at Thornbridge rests on one
search summary from a site this session can't open. Opening hitmaps.com (Hitman's per-floor interactive maps) or
gamepressure.com would close most of these.
