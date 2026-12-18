// SETTINGS: what a player can change, their ranges, and how they're applied live. The values are pure data (cleanSettings,
// rebinding with applyKeys: the tests run them headless); the live store (createSettings) saves to localStorage through
// src/front/store.js and tells its listeners on every change, so the match picks each one up at once:
//   mouse      sensitivity (x the base turn of src/player/look.js), invert Y
//   pad        the right stick's speed from the hip and down the sights (x src/player/tuning.js PAD_LOOK), invert Y, the aim assist
//   view       field of view (the hip's, vertical degrees: src/arms/viewmodel.js VIEW.fov; each gun's sights keep their own)
//   sound      master, effects (guns, steps, doors, the horn) and voice lines (the wheelman's babble), 0-1 (src/audio/sounds.js)
//   rumble     on / off (src/front/rumble.js)
//   keys       keyboard rebinds: action -> [code], over src/core/keys.js KEYS's defaults (the mouse buttons stay left / right)
import { KEYS } from '../core/keys.js';

export const RANGES = {
  mouseSens: { min: 0.1, max: 4, step: 0.05, def: 1 },
  padHip: { min: 0.25, max: 3, step: 0.05, def: 1 },
  padSights: { min: 0.25, max: 3, step: 0.05, def: 1 },
  fov: { min: 60, max: 90, step: 1, def: 68 },
  volMaster: { min: 0, max: 1, step: 0.05, def: 0.8 },
  volFx: { min: 0, max: 1, step: 0.05, def: 1 },
  volVoice: { min: 0, max: 1, step: 0.05, def: 1 },
};
export const DEFAULTS = {
  v: 1, mouseSens: 1, padHip: 1, padSights: 1, invertY: false, aimAssist: true, fov: 68, volMaster: 0.8, volFx: 1, volVoice: 1, rumble: true, keys: {},
};
// the keyboard actions a player can rebind, in the controls screen's order (the page's own keys, L B V and F3, stay put)
export const REBINDABLE = [
  ['forward', 'MOVE FORWARD'], ['back', 'MOVE BACK'], ['left', 'MOVE LEFT'], ['right', 'MOVE RIGHT'], ['sprint', 'SPRINT'], ['crouch', 'CROUCH'],
  ['use', 'GRAB / OPEN (HOLD)'], ['kick', 'KICK A DOOR'], ['reload', 'RELOAD'], ['throw', 'THROW THE BAG'], ['slot1', 'PISTOL (C9)'], ['slot2', 'PRIMARY (DRACO)'],
];
// keys a rebind can't take: the pause key, the perf readout, the OS's
export const RESERVED = new Set(['Escape', 'F3', 'MetaLeft', 'MetaRight', 'Tab', 'F11', 'F12']);
// the defaults, copied before any rebind touches KEYS
const DEFAULT_KEYS = Object.fromEntries(Object.entries(KEYS).map(([k, v]) => [k, [...v]]));
export const defaultKeys = () => Object.fromEntries(Object.entries(DEFAULT_KEYS).map(([k, v]) => [k, [...v]]));

const clamp = (v, r) => Math.min(r.max, Math.max(r.min, Number.isFinite(+v) ? +v : r.def));
export function cleanSettings(s) {
  const out = { ...DEFAULTS, keys: {} };
  if (!s || typeof s !== 'object') return out;
  for (const [k, r] of Object.entries(RANGES)) if (k in s) out[k] = clamp(s[k], r);
  out.invertY = !!s.invertY; out.rumble = s.rumble !== false; out.aimAssist = s.aimAssist !== false;
  if (s.keys && typeof s.keys === 'object') {
    for (const [a] of REBINDABLE) {
      const c = s.keys[a];
      if (Array.isArray(c) && c.length && c.every(x => typeof x === 'string' && !RESERVED.has(x))) out.keys[a] = [...c];
    }
  }
  return out;
}
// the key map a set of rebinds makes: the defaults, each rebound action's keys replaced (written into `into`, KEYS itself in play)
export function applyKeys(overrides, into = KEYS) {
  const base = defaultKeys();
  for (const [a, codes] of Object.entries(base)) {
    const v = overrides[a] ?? codes;
    if (into[a]) into[a].splice(0, into[a].length, ...v); else into[a] = [...v];
  }
  return into;
}
// bind `code` to `action`: it leaves whichever rebindable action had it (that one takes the action's old key, a swap)
export function rebind(keys, action, code) {
  const now = applyKeys(keys, {}), old = now[action][0], out = { ...keys };
  for (const [a] of REBINDABLE) {
    if (a !== action && now[a].includes(code)) out[a] = now[a].map(c => (c === code ? old : c));
  }
  out[action] = [code];
  // drop the rebinds that are back to the default
  const def = defaultKeys();
  for (const a of Object.keys(out)) if (out[a].join() === def[a].join()) delete out[a];
  return out;
}
// a key code as a player reads it
export const codeName = code => code.replace(/^Key/, '').replace(/^Digit/, '').replace(/Left$|Right$/, m => (m === 'Left' ? ' L' : ' R'))
  .replace('Control', 'CTRL').replace('Shift', 'SHIFT').replace('Space', 'SPACE').replace('Arrow', '').toUpperCase();

// the live settings: get(), set(patch) saves and tells everyone; on(fn) for every change (fn(settings, patch))
export function createSettings(load, save) {
  let s = cleanSettings(load());
  const fns = new Set();
  applyKeys(s.keys);
  // the look's live multipliers (src/core/input.js reads this object every move)
  const sens = { x: 1, y: 1, padHip: 1, padSights: 1, invertY: false, aimAssist: true };
  const sync = () => { sens.x = s.mouseSens; sens.y = s.mouseSens * (s.invertY ? -1 : 1); sens.padHip = s.padHip; sens.padSights = s.padSights; sens.invertY = s.invertY; sens.aimAssist = s.aimAssist; };
  sync();
  return {
    sens,
    get: () => s,
    set(patch) {
      s = cleanSettings({ ...s, ...patch });
      if ('keys' in patch) applyKeys(s.keys);
      sync(); save(s);
      for (const f of fns) f(s, patch);
    },
    reset(keys) { this.set(keys ? { keys: {} } : { ...DEFAULTS, keys: s.keys }); },
    on(f) { fns.add(f); f(s, s); return () => fns.delete(f); },
  };
}
