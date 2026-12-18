# LICKS's front end: menus, settings, progression (as built, 12-18)

The title and menus, the settings, THE LOCKER, the pause and the post-match screen, and local progression. Everything here
works on mouse and keyboard and on an Xbox or PS5 pad. Flat and readable on purpose: one font, big uppercase text, a little
goofy. The graphics pass restyles it. The code is `src/front/`. Its tests are `test/sim/front.test.js` (headless) and the
browser checks' `menus` and `lick` parts (`tools/checks/browser.mjs`).

## Play it

`npm run dev`, then open the printed URL: **`/` is now the title**. The old sandbox is `?sandbox`, called THE RANGE in the menu.
Direct links still skip the menu, so a TikTok link drops a player straight into a match: `?lick`, `?lick&mode=2v2&level=hard&tier=broke`,
`?duel`. The checks' `?test` boots the sandbox as before, and `?menu&test` shows the menu with the test input.

## The screens (`src/front/front.js`)

| Screen | What's on it |
| --- | --- |
| **Title and main menu** (one screen) | LICKS, the one-line rule, **▶ QUICK LICK focused**, so Enter, A or a click starts a match: **one press from the title**. Under it: PLAY, THE LOCKER, SETTINGS, THE RANGE. On the right, the profile card: Rep level, the bar, Street Cred, cred to the next level, the next unlock, the win streak. |
| **PLAY** | MODE 1 V 1 / 2 V 2 · BOTS EASY / REGULAR / HARD · BUDGET BROKE $500 / HUSTLE $1,000 (REP 5) / HEIST $1,500 (REP 10), locked ones dimmed with their level · LOADOUT C9 + DRACO (the same for everyone until the van buy) · ▶ START THE LICK. Choices are saved and become QUICK LICK's next time. |
| **THE LOCKER** | Six tabs: TRACKSUIT, SKI MASK, VAN PAINT, HORN, WHEELMAN, VOICE. A grid of items (locked ones show their REP level), and a preview: you, your van (paint, crew roof) with your wheelman in the window. Picking a horn or a voice plays it. |
| **SETTINGS** | GAME: mouse sensitivity, pad look from the hip and down the sights, invert Y, field of view, rumble, reset. SOUND: master, effects, voice lines. KEYBOARD: every rebindable action (select, press a key; Esc cancels; a key another action had swaps over), reset keys. CONTROLLER: the pad's layout for the device connected (Xbox letters, or PlayStation shapes for a Sony pad), or how to connect one. |
| **Loading** | CASING THE HOUSE... and a tip, while the match boots (about 2 s here). |
| **Pause** (in a match) | Esc, or the pad's Menu / Options button (losing the pointer lock too). RESUME · SETTINGS · THE LOCKER (shows next match) · QUIT TO MENU (asks first: a quit earns nothing). **The match's clock stops**: against bots there's nobody to keep playing. |
| **Post-match** | YOU GOT AWAY WITH IT / THEY GOT AWAY WITH IT / MATCH DRAWN, the rounds, YOU BANKED, WIN BONUS +50%, GAS MONEY, = STREET CRED +$X. The Rep bar fills from where you were, level by level (the badge pops), each unlock appears as it's crossed, then the cred to the next level and the next unlock. The win streak. ▶ RUN IT BACK (the same match again, in place) · MENU. |

**Navigation (`src/front/nav.js`)**, the same on every screen: arrows or WASD (D-pad or left stick, held repeats) move the
focus to the nearest element that way. Edge to edge, so lists, rows, grids and tabs all work. Enter or Space (A / Cross)
selects, Esc or Backspace (B / Circle) goes back, Q / E or PageUp / PageDown (LB / RB) switch tabs. On a choice or a slider,
left and right change it. The mouse hovers and clicks. The prompt bar along the bottom follows the device last used (ENTER /
ESC, or A / B, or ✕ / ○). Back returns to the element you came from.

## Settings (`src/front/settings.js`), saved and applied live

Saved in `localStorage` `licks.settings`. Every change applies at once through the live store's listeners:

| Setting | Range | Where it goes |
| --- | --- | --- |
| Mouse sensitivity | 0.1-4x (1) | `settings.sens.x / .y` → `createInput`'s `sens` → `lookDelta` (`src/player/look.js`) |
| Pad look, hip / sights | 0.25-3x (1) | `sens.padHip / .padSights` × `PAD_LOOK` in `src/core/input.js` (a 3-line hook: see "the controller pass") |
| Invert Y | off | mouse: `sens.y` negative; pad: `sens.invertY` |
| Field of view | 60-90° vertical (68) | `VIEW.fov` (`src/arms/viewmodel.js`), the hip's; each gun's sights keep their own |
| Master / effects / voice | 0-100% (80 / 100 / 100) | `setVolumes` (`src/audio/sounds.js`): a master gain over an effects bus (guns, steps, doors, horns: everything `masterOf()` fed) and a voice bus (the wheelman's babble) |
| Rumble | on | `setRumble` (`src/front/rumble.js`); the page rumbles on your shots, your hurts and a bank |
| Keys | the defaults | `applyKeys` rewrites `src/core/keys.js` `KEYS` in place, which the input and every prompt (`keyName`) read live. The 12 rebindable actions are in `REBINDABLE`. The mouse buttons stay left / right; Esc, F3 and Tab are reserved; the page's own L / B / V aren't offered. |

## Progression (`src/front/progress.js`), local for now

All PROPOSED numbers, in one file. `award(profile, result)` is **pure**: it returns the new profile and the post-match report
and leaves the old profile alone. A server can own progression later by running the same function on its copy. The local
copy lives in `localStorage` `licks.profile` through `src/front/store.js`, the only file that touches storage, so moving to a
server is that file.

- **Street Cred** = lifetime banked cash: **what you banked** in the match (summed from your own `lick-bank` events), **+50%
  if your crew won**. A finished match pays at least **$250 of gas money**, so a loser or an empty-handed new player still
  moves the bar. **A quit earns nothing.** `&watch` matches earn nothing.
- **Rep level:** cred from level L to L+1 is 4,000 + 2,000 (L - 1), at most 30,000; max level 50. A match against regular
  bots banks a player about $5-10k (the bots bank $6-12k each), so level 2 comes in the first match, HUSTLE (level 5) in about
  three, and HEIST (level 10) in about ten to twelve.
- **Unlocks known in advance:** every level from 2 to 20 has something (the menu's NEXT line, the table below). Cosmetics
  and the budget tiers only. **No loot boxes, no stat upgrades.**
- **Win streak:** matches won in a row; a loss or a draw ends it; the best is kept. Shown on the profile card and the post-match.

| Rep | Total cred | This level | Unlocks |
| --- | --- | --- | --- |
| 1 | $0 | | CREW BLUE and GREY SWEATS tracksuits, CLASSIC BLACK and NAVY masks, CREW BLUE and WORK VAN WHITE paint, CLASSIC horn, CREW COLOURS wheelman, THE OG voice, BROKE |
| 2 | $4,000 | $4,000 | tracksuit: **GRAPE SODA** |
| 3 | $10,000 | $6,000 | ski mask: **HUNTER ORANGE**, horn: **CLOWN HONK** |
| 4 | $18,000 | $8,000 | van paint: **BEACH TEAL** |
| 5 | $28,000 | $10,000 | budget tier: **HUSTLE**, tracksuit: **MONEY GREEN** |
| 6 | $40,000 | $12,000 | horn: **LA CUCARACHA** |
| 7 | $54,000 | $14,000 | van paint: **GOLD FLAKE** |
| 8 | $70,000 | $16,000 | ski mask: **BUBBLEGUM**, voice: **NERVOUS** |
| 9 | $88,000 | $18,000 | tracksuit: **ALL WHITE** |
| 10 | $108,000 | $20,000 | budget tier: **HEIST** |
| 11 | $130,000 | $22,000 | van paint: **CANDY PURPLE** |
| 12 | $154,000 | $24,000 | tracksuit: **ALL BLACK**, wheelman: **GRANDPA BEIGE** |
| 13 | $180,000 | $26,000 | horn: **AIR HORN** |
| 14 | $208,000 | $28,000 | voice: **HYPE MAN** |
| 15 | $238,000 | $30,000 | van paint: **CHROME** |
| 16 | $268,000 | $30,000 | wheelman: **ALL GOLD** |
| 17 | $298,000 | $30,000 | ski mask: **SWAMP GREEN** |
| 18 | $328,000 | $30,000 | horn: **ICE CREAM TRUCK** |
| 19 | $358,000 | $30,000 | van paint: **HOT PINK** |
| 20 | $388,000 | $30,000 | tracksuit: **DRIPPED OUT** |

Past 10 the list leans to the van and the wheelman, as the brief asks. Unlocks aren't stored: they're derived from the level,
so a server only needs the cred.

## The budget tiers (`src/front/tiers.js`) and the van-buy hook

BROKE $500 (pistols only, level 1), HUSTLE $1,000 (level 5), HEIST $1,500 (level 10), as in the brief. PLAY shows them
locked or unlocked. The tier goes into the URL (`&tier=`), into `startLick({ tier })`, the funnel, and `lick.loadout`.
**The hook:** `loadoutFor(tier, purchases)` returns the fixed loadout today (`{ secondary: 'c9', primary: 'draco', armour:
0, budget, fixed: true }`). The van buy replaces that function: between rounds each player spends up to the tier's budget,
and the purchases come back through it. Nothing else reads the loadout yet: the sim still gives everyone both guns.

## THE LOCKER (`src/front/cosmetics.js`, `looks.js`), shown in the match

The catalogue is pure data: six slots, three to seven items each, each with its unlock level. The placeholders all work end
to end:

| Slot | How it's made | Where it shows in a match |
| --- | --- | --- |
| Tracksuit | a recolour of the tracksuit man's palette sheet (16 × 8 texels): the suit and panel slots the body export found (`body.json` palette.suit) | **your sleeves** (`tintSleeves`); your body isn't drawn in first person, so the full man shows in the locker's preview (and to others once online) |
| Ski mask | the same sheet, slots 71 and 2 (the balaclava: measured on the mesh as the head's most used slot and its neck band) | the locker's preview (your head isn't seen in first person) |
| Van paint | the van's box body in vertex colours (`src/lick/view.js` `paintVan`); **the roof above the windows keeps the crew's colour**, so a van still reads as blue or red | **your crew's van** |
| Horn | a synthesised voice per horn (`src/audio/sounds.js` `horn-*`; CLASSIC is the old honk) | **your van's honk** (the wheelman's warning when an enemy is near your van) |
| Wheelman | a recolour (suit, panel, mask) registered as a look (`defineLook` in `src/body/view.js`) | **your crew's wheelman** in the driver's seat |
| Voice | a babble (a syllable per letter pair, round the voice's pitch) on the voice bus, plus the voice's own words for some lines (`createNarrator({ lines })`) | **your wheelman's subtitled lines**, and how they sound; the other wheelman babbles lower in his default words |

Saved in `localStorage` `licks.locker`, checked against the catalogue and your level on every read: a locked or unknown pick
falls back to the default.

## Judgement calls (the owner can overrule any of these)

1. **Title and main menu are one screen**, with QUICK LICK focused, so "one press from the title" is literal. No
   press-start screen.
2. **QUICK LICK uses your last PLAY choices.** A brand-new player gets **1v1 against an EASY bot** (their first match should
   teach, not punish), then REGULAR.
3. **A match launched from the menu boots in the same page** (no reload), so the PLAY click is also the gesture that takes the
   pointer lock and unlocks audio: you're in the match with the mouse captured, no second click. QUIT TO MENU reloads to `/`.
   RUN IT BACK restarts in place (`lick.restart`).
4. **The pause stops the clock** (the sim doesn't step). Fine against bots; online play will need a pause that doesn't (a menu
   over a running match).
5. **Credit is what *you* banked**, not your crew's: in 2v2 your bot teammate's banks don't pay you. +50% on a match win.
   **Gas money $250** for any finished match. **A quit earns nothing** (the quit screen says so). Draws end a streak.
6. **The level curve** aims at HUSTLE in about three matches and HEIST in about ten to twelve against regular bots (by the bots'
   banking; a new human banks less). Cred doesn't scale with the bots' difficulty yet.
7. **Your tracksuit vs team colours:** in a match only your sleeves show it; teammates still draw blue and enemies red. When
   online play makes your body visible to others, the crew needs to read another way (PROPOSED: the crew colour on the mask's
   trim or an outline). Van paint keeps a crew-coloured roof for the same reason.
8. **The page's own keys** (L to the sandbox, V the bots' difficulty) stay for direct links (`?lick`) and are **off in a match
   launched from the menu**, where a stray L would quit the match. The HUD's hint line follows.
9. **FOV is a setting** (60-90°, the hip's) though `VIEW.fov` said "everyone's": most PC shooters allow it, and players on big
   or small screens need it. Each gun's sights keep their absolute FOV, so a wider hip view zooms more down the sights.
10. **Voice lines are a babble until lines are recorded**, so the voice slider and the VOICE slot do something now.
11. **The font:** the system UI sans (heavy, uppercase), one family for every menu. The in-match HUD keeps its monospace for
    now; the graphics pass picks the final face for both.

## The planned menu (the owner, 12-18): an overlay on a 3D hero scene

The final main menu centres on customisation: a non-walkable 3D scene of your character, your wheelman and your van posed
together (heavy graphics), with PLAY and THE LOCKER as an overlay on it, and a pick changing the scene live. What's here is the
functional placeholder for that, built to fit:
- **the UI is an overlay** (`.front`, fixed over the page): its backdrop is one CSS variable, `--front-bg`; add the class
  `over-scene` to clear it and show a scene behind. The panels and buttons carry their own backgrounds. The locker's CSS
  preview (`preview()` in `front.js`) is the stand-in the scene replaces. No effort went into a menu background.
- **the selections are data:** `store.locker()` gives the equipped ids (`suit`, `mask`, `paint`, `horn`, `wheelman`,
  `voice`), `item(slot, id)` their data (colours, the horn's sound, the voice), and every change fires a `licks:locker` window
  event with the picks, so the scene can follow live.

## The controller pass

Another session is doing the controller pass on `src/core/input.js` and `src/core/keys.js`. This front end only **reads**
`device`, `PAD` and `padGlyph` from keys.js, and adds **three lines to input.js** (`readPad`'s look multiplier reads
`sens.padHip`, `sens.padSights`, `sens.invertY` from the `sens` object the page passes in). When that pass lands: keep those
multipliers on top of its curves, route its rumble through `src/front/rumble.js` (so the RUMBLE setting covers it), and the
CONTROLLER tab follows its `PAD` map and glyphs automatically. The menus read the pad themselves (`src/front/nav.js`, polled
each frame) and set `device.kind` the same way input.js does (vendor 054c = PlayStation).

## The checks

- `test/sim/front.test.js`: the level table, the award (bonus, gas money, streak, unlocks), the catalogue (free defaults,
  early cosmetics, van and wheelman items past 10), settings cleaning and rebind swaps.
- `tools/checks/browser.mjs`:
  - **menus**: the title focuses QUICK LICK; by keyboard (PLAY, 2V2 kept, back); by a fake Xbox pad (D-pad, A, RB / LB tabs, D-pad right on a slider, B back, the prompts in its buttons); a rebind and a setting kept over a reload.
  - **lick**: the match is **launched from the menu** by keyboard (PLAY, REGULAR, START); Esc pauses and the clock holds; a won match's post-match screen crosses a Rep level with an unlock and saves the profile; RUN IT BACK starts a new match.
- Perf: the menus are DOM only (no WebGL until a match), so a match's draw calls and triangles are unchanged. The van paint
  is one vertex-coloured mesh per van, as before.
