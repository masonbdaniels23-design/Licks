// The pad's own screens, beside the front end's menus (src/front/: the pause, the settings, the post-match): THE SCORE (View /
// Tab, held), the notes (a pad connected or gone), and THE SETUP for a pad without the standard layout: the first time one is
// pressed (or from SETTINGS > CONTROLLER), press each control once; the map is kept per pad (src/core/pad.js savePadMap). The
// view only; main.js wires it.
import { currentPad, kindOf, savePadMap, padState } from '../core/pad.js';

const STEPS = [
  ['lx', 'PUSH THE LEFT STICK RIGHT', 'axis'], ['ly', 'PUSH THE LEFT STICK DOWN', 'axis'], ['rx', 'PUSH THE RIGHT STICK RIGHT', 'axis'], ['ry', 'PUSH THE RIGHT STICK DOWN', 'axis'],
  ['fire', 'PRESS FIRE (RIGHT TRIGGER)'], ['ads', 'PRESS SIGHTS (LEFT TRIGGER)'], ['use', 'PRESS INTERACT (Y / TRIANGLE)'], ['reload', 'PRESS RELOAD (X / SQUARE)'],
  ['swap', 'PRESS SWAP (LEFT BUMPER)'], ['throw', 'PRESS THROW (RIGHT BUMPER)'], ['crouch', 'PRESS CROUCH (B / CIRCLE)'], ['jump', 'PRESS A / CROSS'],
  ['pause', 'PRESS MENU / OPTIONS'], ['score', 'PRESS VIEW / CREATE'], ['sprint', 'CLICK THE LEFT STICK'], ['kick', 'CLICK THE RIGHT STICK'],
  ['up', 'PRESS D-PAD UP'], ['down', 'PRESS D-PAD DOWN'], ['left', 'PRESS D-PAD LEFT'], ['right', 'PRESS D-PAD RIGHT'],
];

export function createPadUi(root) {
  const setupEl = document.createElement('div'); setupEl.className = 'padsetup'; setupEl.hidden = true; root.appendChild(setupEl);
  const score = document.createElement('div'); score.className = 'scoreboard'; score.hidden = true; root.appendChild(score);
  const note = document.createElement('div'); note.className = 'padnote'; note.hidden = true; root.appendChild(note);
  let noteT = 0, setup = null;
  const flash = (text, t = 3) => { note.textContent = text; note.hidden = false; noteT = t; };
  function draw() {
    setupEl.innerHTML = `<div class="panel"><b>CONTROLLER SETUP</b><span class="dim">${kindOf(setup.id) === 'ps' ? 'PLAYSTATION' : 'CONTROLLER'} · ${setup.i + 1} / ${STEPS.length}</span><div class="ask">${STEPS[setup.i][1]}</div><span class="dim">ESC: CANCEL</span></div>`;
  }
  function start() {
    const g = currentPad();
    if (!g) { flash('NO CONTROLLER FOUND: PRESS A BUTTON ON IT'); return false; }
    setup = { id: g.id, i: 0, rest: null, wait: 0.3, map: { buttons: {}, axes: {} } }; padState.setup = true;
    setupEl.hidden = false; draw();
    return true;
  }
  function end(text) { setup = null; padState.setup = false; setupEl.hidden = true; if (text) flash(text); }
  window.addEventListener('keydown', e => { if (setup && e.code === 'Escape') { e.stopPropagation(); end('SETUP CANCELLED'); } }, true);
  // one control: the first button newly down, or the first axis moved past 0.6 from where it rested
  function listen() {
    const g = currentPad();
    if (!g) return end('CONTROLLER DISCONNECTED');
    const [key, , kind] = STEPS[setup.i];
    if (!setup.rest) { setup.rest = { b: g.buttons.map(b => b.pressed || b.value > 0.5), a: [...g.axes] }; return; }
    let got = null;
    if (kind === 'axis') g.axes.forEach((v, i) => { if (!got && Math.abs(v - (setup.rest.a[i] || 0)) > 0.6) got = { a: i, s: Math.sign(v - (setup.rest.a[i] || 0)) }; });
    else g.buttons.forEach((b, i) => { if (!got && (b.pressed || b.value > 0.5) && !setup.rest.b[i]) got = { b: i }; });
    if (!got) return;
    (kind === 'axis' ? setup.map.axes : setup.map.buttons)[key] = got;
    setup.i++; setup.rest = null; setup.wait = 0.35;   // (let go first)
    if (setup.i >= STEPS.length) { savePadMap(setup.id, setup.map); return end('CONTROLLER SET UP'); }
    draw();
  }
  return {
    get setup() { return !!setup; },
    startSetup: start,
    note: flash,
    // the score (held): a heading row and rows { cls, cells }
    score(on, head = [], rows = []) {
      score.hidden = !on;
      if (on) score.innerHTML = `<table><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr>${rows.map(r => `<tr class="${r.cls || ''}">${r.cells.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;
    },
    update(dt) {
      noteT = Math.max(0, noteT - dt); note.hidden = noteT <= 0;
      if (setup && (setup.wait -= dt) <= 0) listen();
    },
  };
}
