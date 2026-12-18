// The key map: which keys write which command. One place, so a rebind is one line.
// Provisional (the planning session, 12-17; the owner hasn't confirmed): hold E ~0.5 s opens an outside door quietly (let go
// early and nothing happens); F kicks it.
export const KEYS = {
  forward: ['KeyW'], back: ['KeyS'], left: ['KeyA'], right: ['KeyD'],
  sprint: ['ShiftLeft', 'ShiftRight'],
  crouch: ['KeyC', 'ControlLeft'],
  use: ['KeyE'],
  kick: ['KeyF'],
  reload: ['KeyR'],                   // R starts the reload; R again in its window finishes it (LICKS_GAMEPLAY.md 3.4)
  slot1: ['Digit1'], slot2: ['Digit2'],   // the C9, the Draco (the buy menu is a later step)
  throw: ['KeyG'],                    // THE LICK: throw your whole bag
  lick: ['KeyL'],                     // the page: the sandbox <-> THE LICK (?lick)
  duel: ['KeyB'],                     // the page: the sandbox <-> the duel against a bot (?duel)
  level: ['KeyV'],                    // in the duel: the bot's difficulty, easy -> regular -> hard (a new match)
};
// the mouse: left fires, right holds the sights
export const BUTTONS = { fire: 0, ads: 2 };
// THE PAD (the owner, 12-18: LICKS is fully playable on an Xbox or PS5 controller): the Gamepad API's standard mapping, button
// numbers. RT fire, LT sights, X reload, Y interact (grab loot, open a door: held), LB the other gun, RB throw the bag, B crouch,
// LS click sprint, RS click kick (not in the owner's map: proposed). A jump, Menu pause, View score, D-pad up ping: no such
// actions in the game yet (bound here so the controller pass finds them). The sticks: the left walks, the right looks
// (src/core/input.js; plain and linear until the controller pass: curves, deadzones, aim assist, rumble).
export const PAD = { jump: 0, crouch: 1, reload: 2, use: 3, swap: 4, throw: 5, ads: 6, fire: 7, score: 8, pause: 9, sprint: 10, kick: 11, ping: 12 };
const GLYPHS = {
  xbox: ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'VIEW', 'MENU', 'LS', 'RS', 'D-PAD UP', 'D-PAD DOWN', 'D-PAD LEFT', 'D-PAD RIGHT'],
  ps: ['✕', '○', '□', '△', 'L1', 'R1', 'L2', 'R2', 'CREATE', 'OPTIONS', 'L3', 'R3', 'D-PAD UP', 'D-PAD DOWN', 'D-PAD LEFT', 'D-PAD RIGHT'],
};
// the device last used: 'keys' (keyboard and mouse), 'xbox' or 'ps' (a Sony pad, vendor 054c); the prompts follow it
export const device = { kind: 'keys' };
const PAD_OF = { slot1: 'swap', slot2: 'swap' };   // (the pad has one button for the other gun)
// an action's button as the player sees it now: the key, or the pad's button when a pad is in use (keys-only actions: the key)
export const keyName = action => {
  const pad = PAD[PAD_OF[action] ?? action];
  if (device.kind !== 'keys' && pad != null) return GLYPHS[device.kind][pad];
  return KEYS[action][0].replace(/^Key/, '');
};
export const padGlyph = (kind, button) => GLYPHS[kind][button];
