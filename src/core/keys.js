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
export const keyName = action => KEYS[action][0].replace(/^Key/, '');
