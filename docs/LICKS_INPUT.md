The owner: LICKS must be fully playable on an Xbox or PS5 controller; many friends don't own a mouse. Plug one in (USB or
Bluetooth, before or during play) and press a button: the sandbox, the duel and THE LICK play on it, and so do the menus.

## The map
Standard Gamepad mapping (`src/core/keys.js` `PAD`):

| Action | Pad | Keys / mouse |
| --- | --- | --- |
| Walk / look | left stick / right stick | WASD / mouse |
| Fire / sights | RT / LT (R2 / L2) | left / right mouse |
| Reload (again in the window: fast) | X / Square | R |
| Interact: grab loot, open a door (held) | Y / Triangle | E |
| The other gun | LB / L1 | 1 / 2 |
| Throw the bag | RB / R1 | G |
| Crouch | B / Circle | C |
| Sprint | LS click (L3), held on until the stick comes back | Shift |
| Kick a door | RS click (R3) | F |
| Pause (the menu) | Menu / Options | Esc (or the pointer let go) |
| The score (held) | View / Create | Tab |
| Jump, ping | A, D-pad up: bound, no such actions yet | |

**Prompts follow the device you used last** (`device.kind`): every prompt and hint drawn each frame (the price's HOLD Y, the bag
bar's RB: THROW, the door prompt, HOLD Y TO GRAB, the menus' A: CHOOSE) shows the keys, Xbox letters, or PlayStation shapes for a
Sony pad (vendor 054c, or a DualSense / DualShock name). A pad needs no pointer lock: pressing anything starts play.

**Hot-plug:** connect or drop a pad at any time; a note says CONTROLLER CONNECTED · XBOX (or PLAYSTATION) / DISCONNECTED. A
Bluetooth pad that only shows itself on its first press is found then. **A pad without the standard layout** (an old or
odd pad, some Bluetooth stacks) gets a one-time setup the first time you press a button on it: "PUSH THE LEFT STICK RIGHT ...
PRESS FIRE (RIGHT TRIGGER) ..." through every control (`src/ui/padUi.js`), kept per pad (its id) in localStorage
`licks.padmaps`; SETTINGS > CONTROLLER > SET UP THIS CONTROLLER runs it again for any pad. The menus read such a pad through
its map too (`src/front/nav.js` reads `src/core/pad.js`). (SLIDE CITY's `src/gamepad.js` read a non-standard pad in the Xbox order
and hoped; this asks.)

## The look on a stick (`src/player/padLook.js`, numbers `src/player/tuning.js` `PAD_LOOK`)
- A radial dead zone: nothing inside 0.12 of the stick's travel, full past 0.95, rescaled between (the left stick: 0.15 / 0.95).
- A response curve, exponent 2: half tilt turns at a quarter of the speed (fine aim near the middle, fast at the edge).
- **At full tilt:** **200 deg/s across, 130 deg/s up and down** from the hip; **90 / 58.5 deg/s down the sights** (x 0.45).
- **Turn acceleration:** held past 0.9 across for 0.12 s, it climbs over 0.3 s to **+160 deg/s (360 deg/s)**: **a 180 in 0.62 s**;
  never on the sights, never up and down, never below 0.9 tilt, so small aims don't overshoot.
- The player's speeds: SETTINGS > GAME > PAD LOOK · HIP and · SIGHTS (0.25-3x), INVERT Y (`src/front/settings.js`, live).

## The aim assist (`src/player/aimAssist.js`, `AIM_ASSIST` in `src/player/tuning.js`)
**For a pad only** (main.js sets it on the input; the mouse and every bot never get it). SETTINGS > GAME > AIM ASSIST (PAD) turns it off.
- It reads only what you see: an enemy (the other team, a dummy, the other van's wheelman) within 25 m whose chest or head is
  in a clear line from your eye: anything but glass in the way, walls and cover included, and it's off.
- **Slowdown:** near him (4 deg of his chest's line, 2 deg of his head's) the look's speed x (1 - 0.3 x closeness), closeness 1 on
  him and 0 at the edge.
- **Friction:** while you steer, the look follows 0.6 x closeness of his angular drift (he strafes; your aim drifts with him a
  little).
- Never a lock-on: no stick (and no walking), no assist; it never turns the look toward him by itself.

**Measured** (`node tools/input/assist.mjs`; no hands here, so models of a player, the same in all but the device):

- **The range** (a target strafing 2.4 m/s across 4 m; the look starting 15-30 deg off; a hand that reacts in 0.22 s and steers
  toward him, 70% of his drift fed forward). The mouse turns the look as the hand asks (a tremor of 6% of the speed + 1 deg/s);
  the pad's thumb asks through the real pad look, its tilt lagging 0.08 s and wobbling 0.04 + 12% of the tilt. 150 trials each:

  | | 5 m | 7.5 m | 10 m |
  | --- | --- | --- | --- |
  | mouse: time on his chest | 82% | 80% | 79% |
  | pad | 67% | 65% | 64% |
  | **pad + assist** | **69%** | **65%** | **65%** |

  The pad with the assist lands below the mouse at every range, never above it. The first moment on him is about the same for
  all (0.53-0.66 s): the curve's fast edge and the turn acceleration get a thumb there; staying on is where the stick loses.
  Sweeping the assist (slowdown 0-0.45, friction 0.3-0.8) moved the pad 2-5 points at best: the slowdown slows the thumb's own
  corrections as much as its wobble; friction helps on a strafe. Kept: slowdown 0.3, friction 0.6. A real thumb overshoots, which
  the model doesn't, and the slowdown is for that: the owner tunes it by playing.
- **The duels** (bot v bot, regular, 30 decided rounds; bot a's aim taken through the pad look from what its brain wants): as a
  bot 18-12; through the pad 1-29, with the assist 1-29. A bot's aim snaps (it decides where to look; it doesn't steer), so a
  thumb model on it mostly measures the stick's speed limits: the pad never comes out ahead; it says nothing about "close". The
  range is the measure that does.

## Rumble (`src/core/pad.js` `rumble`)
A short buzz on your shots (the C9 light, the Draco heavier), on a hit taken, on the wheelman's blast, and on a bank, by kind
(`src/core/pad.js`), through the front end's `src/front/rumble.js`: SETTINGS > GAME > RUMBLE turns it off. A pad without motors
ignores it.

## The menus on the pad
The front end's (`docs/LICKS_FRONTEND.md`, `src/front/`): the title, PLAY, THE LOCKER, SETTINGS, the pause (Menu / Esc: the match
waits) and the post-match, all on the D-pad or left stick, A, B, LB / RB for tabs. This pass adds, in `src/ui/padUi.js`:
- **The score** (View / Tab held): THE LICK's players with their bag, banked cash, kills and deaths over the match (`L.tally`);
  the duel's wins; THE RANGE's shots.
- **Notes:** CONTROLLER CONNECTED · XBOX (or PLAYSTATION) / DISCONNECTED; an unknown layout is asked to set itself up.
- **The setup** for a pad without the standard layout (above).

## Settings
The front end's (`src/front/settings.js`, localStorage `licks.settings`): padHip, padSights, invertY, rumble, and this pass's
aimAssist. Each odd pad's map: localStorage `licks.padmaps` (`src/core/pad.js`). A private window keeps the defaults.

## Checks
- `test/sim/pad.test.js`: the dead zone, the curve, the speeds, the 180, no acceleration on a part tilt; the assist slows near a
  seen enemy, follows a strafe, does nothing without input or outside its cone, and never through a wall.
- The browser check (`tools/checks/browser.mjs`) stubs `navigator.getGamepads` with a pad it drives: on `?lick` Y held grabs and
  the prompts read HOLD Y / RB, a Sony id turns them to R1, RT fires, the left stick walks a bag into the van and it banks, the
  right stick turns, Menu pauses the match (the front end's pause), the D-pad moves its focus, B leaves it, and the pad rumbled
  for its shots and the bank. The front end's own check drives its menus with a fake pad.

## Not yet
Jump and ping (no such actions in the game). Menus beyond the pause (a title screen, a lobby) don't exist yet. The aim assist's
numbers are the models'; the owner tunes them by playing with a pad.
