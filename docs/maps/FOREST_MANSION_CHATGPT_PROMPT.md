# Prompt for ChatGPT: design LICKS's first intentional map, THE FOREST MANSION

Paste this whole file into ChatGPT, attach `docs/LICKS_GAME_BRIEF.md`, and, if you can, a few House 1 screenshots
(`docs/house1/synty-as-is/sheet-*.jpg`).

---

You're the level designer for **LICKS**, a browser first-person PvP shooter. The attached brief describes the game. Read it
first. The only game mode is **THE LICK**: two crews (1v1 or 2v2; later 1v1v1 and 2v2v2) rob the same house at once. Loot spawns
around the house. You fill your bag and walk it to your crew's van, where an NPC wheelman with a shotgun guards it. Most cash
banked when the cops arrive wins.

**Your job: design THE FOREST MANSION**, our first map designed on purpose for this mode. It's a big house alone in a forest at
night. It has the same Synty low-poly suburban style as our current map (POLYGON Town's House_01), but larger and laid out for
the gameplay, not copied from a demo. We'll build it from your design, so it has to be precise and buildable.

## Hard constraints (the build kit and the game's sizes)
- **The kit:** POLYGON Town's modular house pieces only, on a **2.5 m grid**:
  - outside walls (plain, window, door, garage door), with corners;
  - inside walls (plain and with a doorway), floors, ceilings and stairs (straight flights);
  - rails, a deck with posts and steps, and roofs (angled and flat).
  - Rooms are whole multiples of 2.5 m. Doorways are about 1 m wide; windows are in wall pieces.
  - A storey is 3 m. Stairs are straight flights: about 1 m wide and about 5 m long for a storey.
- **Props and nature:** Town's furniture (kitchen, couches, beds, tables, shelves, a garage's contents), Generic's pine, dead and
  leafy trees, bushes, rocks and stumps, and POLYGON Heist's loot (cash, gold, safes, duffels).
- **Players:** 1.8 m tall, about 0.6 m wide. They step up 0.4 m and crouch to about 1.1 m. There's no jumping or vaulting yet.
- **Guns:** pistols and a Draco (short rifle) now; SMGs and shotguns later. Falloff starts at about 12-20 m. The best range in
  this game is 3-15 m. Sightlines over 25 m are rare and deliberate.
- **Walls:** inside and outside walls stop bullets. Doors, furniture, glass and thin clutter only weaken rounds. Nothing is
  destructible.
- **Doors:** only outside doors have leaves. They open slowly and quietly when held, or instantly and loudly when kicked, and
  defenders can't close them. Inside doorways are open frames.
- **Size:**
  - the playable lot about **60 x 60 m** (House 1's is about 30 x 40 m and is tight for 2v2);
  - the house about **25-35 m across**, on **two floors plus a basement or a cellar** (optional, but a third level is welcome);
  - fenced or tree-walled edges.
- **Performance (a browser on a laptop):** about 150 draw calls and 300k triangles at most in view. Use the forest as a wall
  round the play space, not as a huge open area.
- **Readability:** a new player must understand the map within one match. Rooms each have a clear identity and a nickname for
  callouts. Clear landmarks.

## What the mode needs from the map
1. **Vans:** two spots for 1v1 / 2v2, plus a third for 1v1v1 / 2v2v2. Each is outside the house on a different side (for
   example a gravel drive out front, a back service road, a boat dock or shed path). Each needs **the same walk distance to the
   loot**, about 25-35 m on average, the same number of ways into the house, and some cover round the van. Mirror or rotate the
   layout's logic so no van is better.
2. **Loot zones:** 60-90 spots where items spawn (drawers, counters, beds, shelves, the garage, the cellar). Spread them across
   every room, with the richest rooms deep inside, the same distance from every van.
3. **A jackpot room:** a vault, a study or a master bedroom with a safe, deep and central. It must be reachable by at least
   **3 routes**, and the same distance from every van.
4. **Routes and loops:**
   - every room has **at least 2 ways in or out** (no dead ends that trap a carrier);
   - there are **2 or 3 ways between floors** (a main staircase, a back or servant's stair, and maybe a ladder, a dumbwaiter
     shaft you can't use, or a balcony with an outside stair);
   - loops round the house, inside and out, so a chase can go round.
5. **Sightlines:** mostly 3-15 m fights. A few deliberate long lines (a grand hall, a long corridor, a lawn) that are risky to
   cross with a heavy bag. Windows that let you peek inside from outside.
6. **Cover:** furniture and low walls at sensible spacing, so a fight is never just two people in an empty room. Plus cover on
   the routes to each van.
7. **Anti-camping by layout:** no single spot covers a van's whole approach. Each van has at least 2 approaches from the house.
8. **Clip moments by design:**
   - a grand staircase or a balcony over a hall, for dramatic falls and shots;
   - a window you can throw a bag out of to a teammate below;
   - a kitchen and dining room for chaotic fights;
   - a garage with the cars;
   - a cellar or wine room;
   - an indoor pool or hot tub? (your call);
   - the forest's edge, lit by moonlight, for the run to the van.
9. **Mood:** night, a low blue moon, warm lamps inside glowing out of the windows, wet ground, a misty forest. Rich but not a
   palace: a nouveau-riche mansion in the woods that the crews are robbing.

## What to deliver (all of it, precise)
1. **A one-paragraph pitch and the map's personality.**
2. **Floor plans for every level, on the 2.5 m grid** (ASCII grids are fine, one character per 2.5 m cell, with a legend; or
   SVG). Show walls, doorways, windows, stairs and their direction, room names, and coordinates (x right, z down, in metres,
   with the origin at the lot's corner).
3. **A site plan:** the lot, the house's footprint, the vans with their coordinates, the drive or road to each van, the forest
   edge, fences, paths, lights, the yard's cover.
4. **A room list:** for each room, its name and callout, its size, its floor, its doors and windows, what furniture and cover is
   in it, its loot spots and their count, and its job in play (a chokepoint, a loop, a high-value room or a sightline).
5. **Every route** between each van and the jackpot room, with estimated walk distances. Show that they're about equal for each van.
6. **The sightlines:** the three longest, with lengths and where they are.
7. **The heights:** the storey levels, the stairs, and the basement's depth if any.
8. **A props and dressing list** per room, using real Synty-style pieces (sofas, beds, a kitchen run, a pool table, a safe,
   shelves, a wine rack), plus outside (trees, rocks, a dock, a shed, lamps).
9. **Lighting notes** for the night: where the warm lamps are, which windows glow, and the moon's direction.
10. **Risks** you see in your own layout (a spawn-camp spot, an unfair van, a dead end, too long a sightline), and how you avoided them.
11. **Concept images** if you can make them: an overhead view of the site, the hall, the jackpot room, a van at the forest edge.

**Keep it buildable:**
- **Concept images** may only show what the plans contain.
- **The plans are the source of truth.** If a concept image and the plans disagree, the plans win.
- **The grid:** every measurement is a multiple of 2.5 m.
- **No curved walls and no glass floors.**
- **Props:** nothing that needs a custom model, except as an optional extra listed separately.
