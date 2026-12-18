// The pad, as a device (the controller pass, 12-18): navigator.getGamepads() read once a frame, its buttons by action name (the
// standard mapping, src/core/keys.js PAD; a pad without it uses the map its owner set up once by pressing each button: src/ui/
// padUi.js, kept per pad id in localStorage 'licks.padmaps'), hot-plug (USB or Bluetooth: the browser's connect / disconnect events, and
// a pad that only shows itself on its first press), which pad (Xbox letters or PlayStation shapes: Sony's vendor 054c), and
// rumble (by kind, through src/front/rumble.js). read() -> { id, kind, standard, held, pressed, lx, ly, rx, ry, active } or null.
import { PAD, device } from './keys.js';
// each odd pad's map (src/ui/padUi.js's setup), by its id, kept in localStorage 'licks.padmaps'
export const padMaps = (() => { try { return JSON.parse(localStorage.getItem('licks.padmaps') || '{}'); } catch { return {}; } })();
export function savePadMap(id, map) { padMaps[id] = map; try { localStorage.setItem('licks.padmaps', JSON.stringify(padMaps)); } catch { /* no storage */ } }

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

// quiet: no found / lost events (a second reader: the menus')
export const padState = { setup: false };   // (the setup listens to the raw pad: the readers stand aside)
export function createPadReader({ quiet = false } = {}) {
  let prev = {}, lastId = null;
  return {
    read() {
      const g = currentPad();
      if (!g) { if (lastId && !quiet) tell({ type: 'lost', id: lastId }); lastId = null; prev = {}; return null; }
      if (g.id !== lastId) { if (!lastId && !quiet) tell({ type: 'found', id: g.id, standard: g.mapping === 'standard' }); lastId = g.id; prev = {}; }
      const custom = g.mapping !== 'standard' ? padMaps[g.id] : null;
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

// rumble by kind, through src/front/rumble.js (the RUMBLE setting covers it): the gun that fired (the C9 light, the Draco
// heavier), a hit taken, the wheelman's blast, a bank
import { rumble as buzz } from '../front/rumble.js';
const RUMBLE = {
  c9: [0.15, 0.25, 60], draco: [0.35, 0.35, 45], hurt: [0.8, 0.4, 160], blast: [1.0, 0.5, 300], bank: [0.2, 0.6, 220],
};
export const rumbleLog = [];   // (the checks read it)
export function rumble(kind) {
  const fx = RUMBLE[kind];
  if (!fx || device.kind === 'keys') return false;
  rumbleLog.push(kind); if (rumbleLog.length > 50) rumbleLog.shift();
  buzz(fx[0], fx[1], fx[2]);
  return true;
}
