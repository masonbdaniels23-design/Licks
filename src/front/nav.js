// The menus' navigation, the same on every device: a focus that moves between a screen's [data-nav] elements by direction
// (the nearest one that way: lists, rows, grids and tabs all work), activate, back, and tabs.
//   keyboard  arrows (or WASD) move; Enter / Space activate; Esc / Backspace back; Q / E or PageUp / PageDown switch tabs
//   pad       D-pad or left stick move (held: repeats); A / Cross activate; B / Circle back; LB / RB tabs; Menu / Options: onMenu
//   mouse     hover focuses, click activates
// A focused [data-adjust] element (a choice or a slider) takes left / right itself: el.adjust(-1 | 1).
// It reads the pad itself (navigator.getGamepads, each frame) and sets src/core/keys.js `device`, so prompts follow the device.
import { device } from '../core/keys.js';
import { createPadReader, padState } from '../core/pad.js';

const REPEAT = { first: 0.38, every: 0.11 };
const DIRS = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', KeyW: 'up', KeyS: 'down', KeyA: 'left', KeyD: 'right' };

export function createNav({ onBack, onTab, onMenu, onDevice } = {}) {
  let scope = null, focused = null, active = false, capture = null;
  const held = { dir: null, t: 0, next: 0 };
  const list = () => (scope ? [...scope.querySelectorAll('[data-nav]')].filter(e => !e.closest('[hidden]') && e.offsetParent !== null) : []);
  function focus(el) {
    if (focused === el) return;
    focused?.classList.remove('focus');
    focused = el;
    if (el) { el.classList.add('focus'); el.scrollIntoView?.({ block: 'nearest' }); }
  }
  function move(dir) {
    if (!focused || !focused.isConnected) return focus(list()[0] ?? null);
    if ((dir === 'left' || dir === 'right') && focused.adjust) { focused.adjust(dir === 'left' ? -1 : 1); return; }
    const a = focused.getBoundingClientRect(), ax = a.left + a.width / 2, ay = a.top + a.height / 2;
    let best = null, bestScore = Infinity;
    for (const el of list()) {
      if (el === focused) continue;
      const b = el.getBoundingClientRect(), bx = b.left + b.width / 2, by = b.top + b.height / 2;
      const dx = bx - ax, dy = by - ay, vert = dir === 'up' || dir === 'down';
      if ((dir === 'up' ? -dy : dir === 'down' ? dy : dir === 'left' ? -dx : dx) <= 4) continue;   // (its centre that way)
      // edge to edge: the gap that way, and the gap across (0 when they overlap: a wide row right under a tab is next)
      const along = Math.max(0, dir === 'up' ? a.top - b.bottom : dir === 'down' ? b.top - a.bottom : dir === 'left' ? a.left - b.right : b.left - a.right);
      const across = vert ? Math.max(0, b.left - a.right, a.left - b.right) : Math.max(0, b.top - a.bottom, a.top - b.bottom);
      const score = along + across * 2.2 + (vert ? Math.abs(dx) : Math.abs(dy)) * 0.05;
      if (score < bestScore) { bestScore = score; best = el; }
    }
    if (best) focus(best);
  }
  const activate = () => { if (focused?.isConnected) focused.click(); };
  const setKind = k => { if (device.kind !== k) { device.kind = k; onDevice?.(k); } };

  function onKey(e) {
    if (!active) return;
    if (capture) { e.preventDefault(); e.stopPropagation(); setKind('keys'); const c = capture; capture = null; c(e.code); return; }
    setKind('keys');
    const dir = DIRS[e.code];
    if (dir) { e.preventDefault(); move(dir); return; }
    if (e.code === 'Enter' || e.code === 'Space' || e.code === 'NumpadEnter') { e.preventDefault(); if (!e.repeat) activate(); return; }
    if (e.code === 'Escape' || e.code === 'Backspace') { e.preventDefault(); if (!e.repeat) onBack?.(); return; }
    if (e.code === 'KeyQ' || e.code === 'PageUp') { e.preventDefault(); onTab?.(-1); return; }
    if (e.code === 'KeyE' || e.code === 'PageDown') { e.preventDefault(); onTab?.(1); }
  }
  function onMouse(e) {
    if (!active) return;
    const el = e.target.closest?.('[data-nav]');
    if (el && scope?.contains(el)) { setKind('keys'); focus(el); }
  }
  window.addEventListener('keydown', onKey, true);
  window.addEventListener('mousemove', onMouse);

  // the pad, each frame (also while the menus are closed: its Menu button opens the pause)
  let last = performance.now();
  const reader = createPadReader({ quiet: true });
  function poll(now) {
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    // (through src/core/pad.js: a pad without the standard layout by the map its owner set up; nothing while that setup runs)
    const g = padState.setup ? null : reader.read();
    if (g && !g.unmapped) {
      if (g.active) setKind(g.kind);
      const P = g.pressed, H = g.held;
      if (P.pause) onMenu?.();
      if (active && !capture) {
        if (P.ok) activate();
        else if (P.back) onBack?.();
        if (P.swap) onTab?.(-1);
        if (P.throw) onTab?.(1);
        const dir = H.up || g.ly < -0.6 ? 'up' : H.down || g.ly > 0.6 ? 'down' : H.left || g.lx < -0.6 ? 'left' : H.right || g.lx > 0.6 ? 'right' : null;
        if (dir !== held.dir) { held.dir = dir; held.t = 0; held.next = REPEAT.first; if (dir) move(dir); }
        else if (dir) { held.t += dt; if (held.t >= held.next) { held.next += REPEAT.every; move(dir); } }
      }
    }
    requestAnimationFrame(poll);
  }
  requestAnimationFrame(poll);

  return {
    // the screen whose [data-nav] elements are navigated; `first`: the element to focus (else the first)
    set(el, first) { scope = el; active = !!el; focused = null; focus(first ?? list()[0] ?? null); },
    off() { active = false; scope = null; focus(null); },
    focus, move, activate,
    get focused() { return focused; },
    get active() { return active; },
    // the next key pressed goes to fn(code) (a rebind); Esc too (fn decides)
    captureKey(fn) { capture = fn; },
    get capturing() { return !!capture; },
  };
}
