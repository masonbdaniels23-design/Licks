// The pad, as a device (the controller pass, 12-18): navigator.getGamepads() read once a frame, its buttons by action name (the
// standard mapping, src/core/keys.js PAD; a pad without it uses the map its owner set up once by pressing each button: src/ui/
// padSetup.js, kept per pad id in settings.padMaps), hot-plug (USB or Bluetooth: the browser's connect / disconnect events, and
// a pad that only shows itself on its first press), which pad (Xbox letters or PlayStation shapes: Sony's vendor 054c), and
// rumble (off in the settings). read() -> { id, kind, standard, held, pressed, lx, ly, rx, ry, active } or null.
import { PAD, device } from './keys.js';
import { settings } from './settings.js';

const listeners = new Set();
export const onPadEvent = fn => { listeners.add(fn); return () => listeners.delete(fn); };
const tell = ev => { for (const fn of listeners) fn(ev); };
if (typeof window !== 'undefined') {
  window.addEventListener('gamepadconnected', e => tell({ type: 'connected', id: e.gamepad.id, standard: e.gamepad.mapping === 'standard' }));
  window.addEventListener('gamepaddisconnected', e => tell({ type: 'disconnected', id: e.gamepad.id }));
}
export const kindOf = id => (/054c|sony|dualsense|dualshock|playstation/i.test(id) ? 'ps' : 'xbox');

// the pad in use: the standard-mapped one first, else the first connected
export function currentPad() {
  let all = [];
  try { all = typeof navigator !== 'undefined' && navigator.getGamepads ? [...navigator.getGamepads()] : []; } catch { return null; }
  const pads = all.filter(g => g && g.connected);
  return pads.find(g => g.mapping === 'standard') || pads[0] || null;
}

// a control of a custom map: { b: button } or { a: axis, s: +1 / -1 } (an axis pushed past half that way)
const valueOf = (g, c) => (!c ? 0 : c.b != null ? (g.buttons[c.b]?.value ?? (g.buttons[c.b]?.pressed ? 1 : 0)) : Math.max(0, (g.axes[c.a] || 0) * c.s));
export const ACTIONS = Object.keys(PAD);

export function createPadReader() {
  let prev = {}, lastId = null;
  return {
    read() {
      const g = currentPad();
      if (!g) { if (lastId) { tell({ type: 'lost', id: lastId }); lastId = null; } prev = {}; return null; }
      if (g.id !== lastId) { if (!lastId) tell({ type: 'found', id: g.id, standard: g.mapping === 'standard' }); lastId = g.id; prev = {}; }
      const custom = g.mapping !== 'standard' ? settings.padMaps[g.id] : null;
      if (g.mapping !== 'standard' && !custom) return { id: g.id, kind: kindOf(g.id), standard: false, unmapped: true, held: {}, pressed: {}, lx: 0, ly: 0, rx: 0, ry: 0, active: false };
      const held = {}, pressed = {};
      for (const a of ACTIONS) {
        const v = custom ? valueOf(g, custom.buttons[a]) : (g.buttons[PAD[a]]?.value ?? 0) || (g.buttons[PAD[a]]?.pressed ? 1 : 0);
        held[a] = v > 0.5; pressed[a] = held[a] && !prev[a];
      }
      // the D-pad (menus): standard 12-15
      for (const [a, i] of [['up', 12], ['down', 13], ['left', 14], ['right', 15], ['ok', 0], ['back', 1]]) {
        const v = custom ? valueOf(g, custom.buttons[a] || custom.buttons[{ ok: 'jump', back: 'crouch' }[a]]) : (g.buttons[i]?.pressed ? 1 : 0);
        held[a] = v > 0.5; pressed[a] = held[a] && !prev[a];
      }
      const ax = (n, i) => (custom ? (g.axes[custom.axes[n]?.a] || 0) * (custom.axes[n]?.s || 1) : g.axes[i] || 0);
      const out = { id: g.id, kind: kindOf(g.id), standard: g.mapping === 'standard', held, pressed, lx: ax('lx', 0), ly: ax('ly', 1), rx: ax('rx', 2), ry: ax('ry', 3) };
      out.active = Object.values(held).some(Boolean) || Math.hypot(out.lx, out.ly) > 0.3 || Math.hypot(out.rx, out.ry) > 0.3;
      if (out.active) device.kind = out.kind;
      prev = held;
      return out;
    },
  };
}

// rumble: a short buzz by kind (the gun that fired, a hit taken, a bank); nothing on a pad without a motor or with it off
const RUMBLE = {
  c9: { duration: 60, weak: 0.25, strong: 0.15 },
  draco: { duration: 45, weak: 0.35, strong: 0.35 },
  hurt: { duration: 160, weak: 0.4, strong: 0.8 },
  bank: { duration: 220, weak: 0.6, strong: 0.2 },
  blast: { duration: 300, weak: 0.5, strong: 1.0 },
};
export const rumbleLog = [];   // (the checks read it)
export function rumble(kind) {
  if (!settings.rumble || device.kind === 'keys') return false;
  const g = currentPad(), fx = RUMBLE[kind];
  if (!g || !fx) return false;
  rumbleLog.push(kind); if (rumbleLog.length > 50) rumbleLog.shift();
  const act = g.vibrationActuator;
  try { act?.playEffect?.('dual-rumble', { startDelay: 0, duration: fx.duration, weakMagnitude: fx.weak, strongMagnitude: fx.strong }); } catch { /* (no motor) */ }
  return true;
}
