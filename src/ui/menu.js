// The menus, on the pad as on the keys and mouse (the controller pass): the PAUSE (Menu / Esc, or the pointer let go), the
// SCORE (View / Tab, held), the END of a match (play again), the pad's SETUP for a pad without the standard layout, and short
// notes (a pad connected or gone). Pad: D-pad or left stick to move, A to choose, B to go back, left / right to change a value;
// keys: arrows / WASD, Enter, Esc; the mouse: hover and click. The view only; main.js wires what the choices do.
import { settings, saveSettings } from '../core/settings.js';
import { device, padGlyph } from '../core/keys.js';
import { currentPad, kindOf } from '../core/pad.js';

const glyph = b => (device.kind === 'keys' ? { ok: 'ENTER', back: 'ESC', left: '←', right: '→' }[b] : padGlyph(device.kind, { ok: 0, back: 1, left: 14, right: 15 }[b]));

export function createMenu(root, { modes, onMode, level, onLevel, onResume }) {
  const el = document.createElement('div');
  el.className = 'menu';
  el.hidden = true;
  root.appendChild(el);
  const score = document.createElement('div'); score.className = 'scoreboard'; score.hidden = true; root.appendChild(score);
  const note = document.createElement('div'); note.className = 'padnote'; note.hidden = true; root.appendChild(note);
  let open = null, sel = 0, items = [], noteT = 0, stickHeld = 0;
  const pct = v => `${Math.round(v * 100)}%`;
  const pages = {
    pause: () => [
      { label: 'RESUME', act: () => close() },
      { label: 'MODE', value: () => modes.find(m => m.on())?.name, left: () => onMode(-1), right: () => onMode(1), act: () => onMode(0) },
      { label: 'BOTS', value: () => level().toUpperCase(), left: () => onLevel(-1), right: () => onLevel(1), act: () => onLevel(1) },
      { label: 'AIM ASSIST (PAD)', value: () => (settings.aimAssist ? 'ON' : 'OFF'), act: () => toggle('aimAssist'), left: () => toggle('aimAssist'), right: () => toggle('aimAssist') },
      { label: 'RUMBLE', value: () => (settings.rumble ? 'ON' : 'OFF'), act: () => toggle('rumble'), left: () => toggle('rumble'), right: () => toggle('rumble') },
      { label: 'LOOK SPEED (HIP)', value: () => pct(settings.sensHip), left: () => step('sensHip', -0.1), right: () => step('sensHip', 0.1) },
      { label: 'LOOK SPEED (SIGHTS)', value: () => pct(settings.sensSights), left: () => step('sensSights', -0.1), right: () => step('sensSights', 0.1) },
      { label: 'INVERT LOOK', value: () => (settings.invertY ? 'ON' : 'OFF'), act: () => toggle('invertY'), left: () => toggle('invertY'), right: () => toggle('invertY') },
      { label: 'CONTROLLER SETUP', act: () => show('setup') },
    ],
  };
  const toggle = k => { settings[k] = !settings[k]; saveSettings(); };
  const step = (k, d) => { settings[k] = Math.round(Math.max(0.3, Math.min(2.5, settings[k] + d)) * 10) / 10; saveSettings(); };

  // ---- the pad's setup: press each button once (a pad without the standard layout; or asked for) ----
  const SETUP = [
    ['lx', 'PUSH THE LEFT STICK RIGHT', 'axis'], ['ly', 'PUSH THE LEFT STICK DOWN', 'axis'], ['rx', 'PUSH THE RIGHT STICK RIGHT', 'axis'], ['ry', 'PUSH THE RIGHT STICK DOWN', 'axis'],
    ['fire', 'PRESS FIRE (RIGHT TRIGGER)'], ['ads', 'PRESS SIGHTS (LEFT TRIGGER)'], ['use', 'PRESS INTERACT (Y / TRIANGLE)'], ['reload', 'PRESS RELOAD (X / SQUARE)'],
    ['swap', 'PRESS SWAP (LEFT BUMPER)'], ['throw', 'PRESS THROW (RIGHT BUMPER)'], ['crouch', 'PRESS CROUCH (B / CIRCLE)'], ['jump', 'PRESS A / CROSS'],
    ['pause', 'PRESS MENU / OPTIONS'], ['score', 'PRESS VIEW / CREATE'], ['sprint', 'CLICK THE LEFT STICK'], ['kick', 'CLICK THE RIGHT STICK'],
    ['up', 'PRESS D-PAD UP'], ['down', 'PRESS D-PAD DOWN'], ['left', 'PRESS D-PAD LEFT'], ['right', 'PRESS D-PAD RIGHT'],
  ];
  let setup = null;
  function setupStep() {
    const g = currentPad();
    if (!g || !setup) return;
    const [key, , kind] = SETUP[setup.i];
    const rest = setup.rest;
    if (!rest) { setup.rest = { b: g.buttons.map(b => b.pressed || b.value > 0.5), a: [...g.axes] }; return; }
    let got = null;
    if (kind === 'axis') { g.axes.forEach((v, i) => { if (!got && Math.abs(v - (rest.a[i] || 0)) > 0.6) got = { a: i, s: Math.sign(v - (rest.a[i] || 0)) }; }); }
    else g.buttons.forEach((b, i) => { if (!got && (b.pressed || b.value > 0.5) && !rest.b[i]) got = { b: i }; });
    if (!got) return;
    if (kind === 'axis') setup.map.axes[key] = got; else setup.map.buttons[key] = got;
    setup.i++; setup.rest = null; setup.wait = 0.35;   // (let go first)
    if (setup.i >= SETUP.length) { settings.padMaps[g.id] = setup.map; saveSettings(); setup = null; flash('CONTROLLER SET UP'); close(); return; }
    draw();
  }
  function show(page) {
    open = page; el.hidden = false; sel = 0;
    if (page === 'setup') { const g = currentPad(); setup = g ? { id: g.id, i: 0, rest: null, wait: 0.3, map: { buttons: {}, axes: {} } } : null; if (!g) { flash('NO CONTROLLER FOUND: PRESS A BUTTON ON IT'); open = 'pause'; } }
    draw();
  }
  function close() { open = null; setup = null; el.hidden = true; onResume?.(); }
  function draw() {
    if (open === 'setup' && setup) {
      el.innerHTML = `<div class="panel"><b>CONTROLLER SETUP</b><span class="dim">${kindOf(setup.id) === 'ps' ? 'PLAYSTATION' : 'CONTROLLER'} · ${setup.i + 1} / ${SETUP.length}</span><div class="ask">${SETUP[setup.i][1]}</div><span class="dim">ESC: CANCEL</span></div>`;
      return;
    }
    if (open === 'end') { el.innerHTML = `<div class="panel"><b>${endText.head}</b><span class="dim">${endText.lines}</span>${items.map((it, i) => `<div class="item${i === sel ? ' sel' : ''}" data-i="${i}">${it.label}</div>`).join('')}<span class="dim">${glyph('ok')}: CHOOSE</span></div>`; return; }
    items = pages[open]?.() || [];
    el.innerHTML = `<div class="panel"><b>PAUSED</b>${items.map((it, i) => `<div class="item${i === sel ? ' sel' : ''}" data-i="${i}"><span>${it.label}</span>${it.value ? `<span class="val">${it.left ? '‹ ' : ''}${it.value()}${it.right ? ' ›' : ''}</span>` : ''}</div>`).join('')}<span class="dim">${glyph('ok')}: CHOOSE · ${glyph('back')}: BACK · ${glyph('left')} ${glyph('right')}: CHANGE</span></div>`;
  }
  let endText = { head: '', lines: '' };
  function nav(d) { if (!items.length) return; sel = (sel + d + items.length) % items.length; draw(); }
  function act(kind) { const it = items[sel]; if (!it) return; (it[kind] || (kind === 'act' ? null : null))?.(); if (open) draw(); }
  el.addEventListener('mousemove', e => { const i = e.target.closest('.item')?.dataset.i; if (i != null && +i !== sel) { sel = +i; draw(); } });
  el.addEventListener('click', e => { const i = e.target.closest('.item')?.dataset.i; if (i != null) { sel = +i; act('act'); } });
  window.addEventListener('keydown', e => {
    if (!open) return;
    if (open === 'setup') { if (e.code === 'Escape') { setup = null; show('pause'); } return; }
    const k = e.code;
    if (k === 'ArrowUp' || k === 'KeyW') nav(-1); else if (k === 'ArrowDown' || k === 'KeyS') nav(1);
    else if (k === 'ArrowLeft' || k === 'KeyA') act('left'); else if (k === 'ArrowRight' || k === 'KeyD') act('right');
    else if (k === 'Enter' || k === 'Space') act('act');
    else if (k === 'Escape' && open === 'pause') close();
    else return;
    e.preventDefault();
  });
  function flash(text, t = 3) { note.textContent = text; note.hidden = false; noteT = t; }
  return {
    get open() { return open; },
    pause() { if (!open) show('pause'); },
    close,
    // the match is over: its result and PLAY AGAIN
    end(head, lines, again) { endText = { head, lines }; items = [{ label: 'PLAY AGAIN', act: () => { close(); again(); } }, { label: 'SETTINGS', act: () => show('pause') }]; open = 'end'; el.hidden = false; sel = 0; draw(); },
    setup() { show('setup'); },
    note: flash,
    // the score (View / Tab held): rows [[name, ...cells]], a heading row
    score(on, head = [], rows = []) {
      score.hidden = !on;
      if (on) score.innerHTML = `<table><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr>${rows.map(r => `<tr class="${r.cls || ''}">${r.cells.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;
    },
    // each frame: the pad's presses for the menu (pad: src/core/pad.js read()), the notes' timers
    update(pad, dt) {
      noteT = Math.max(0, noteT - dt); note.hidden = noteT <= 0;
      if (!open) return;
      if (open === 'setup') { if (setup && (setup.wait -= dt) <= 0) setupStep(); return; }
      if (!pad || pad.unmapped) return;
      const p = pad.pressed;
      // the left stick moves the selection too, repeating while held
      const sy = Math.abs(pad.ly) > 0.6 ? Math.sign(pad.ly) : 0, sx = Math.abs(pad.lx) > 0.6 ? Math.sign(pad.lx) : 0;
      if (sy || sx) { stickHeld -= dt; if (stickHeld <= 0) { if (sy) nav(sy); else act(sx < 0 ? 'left' : 'right'); stickHeld = 0.22; } } else stickHeld = 0;
      if (p.up) nav(-1); if (p.down) nav(1);
      if (p.left) act('left'); if (p.right) act('right');
      if (p.ok) act('act');
      if (p.back && open === 'pause') close();
      if (p.pause && open === 'pause') close();
    },
  };
}
