// LICKS's front end (docs/LICKS_FRONTEND.md): the title and main menu (QUICK LICK one press away), PLAY (1v1 / 2v2, the bots'
// difficulty, the budget tier), THE LOCKER, SETTINGS (with key rebinding and the pad's layout), the loading screen, and in a
// match the pause menu and the post-match screen (Street Cred, the Rep bar filling, unlocks, the streak). Plain DOM over the
// game's canvas; every screen works on mouse and keyboard and on a pad (src/front/nav.js). Flat and readable on purpose: the
// graphics pass restyles it.
//   createFront({ settings, onLaunch(play), onResume(), onQuit(), onAgain(), onRange(), onMenuButton(), onTop() }) -> { root, show(name),
//     back(), close(), toast(text), handlers (the same object: swap them later), open }
import { createNav } from './nav.js';
import { store } from './store.js';
import { SLOTS, ITEMS, item } from './cosmetics.js';
import { TIERS, tier, tierUnlocked, loadoutFor } from './tiers.js';
import { levelOf, nextUnlock, UNLOCKS } from './progress.js';
import { RANGES, REBINDABLE, RESERVED, rebind, applyKeys, codeName } from './settings.js';
import { device, PAD, padGlyph } from '../core/keys.js';
import { playNear, hornSound, babble, unlockAudio } from '../audio/sounds.js';
import { LINES } from '../lick/tuning.js';

const money = v => `$${Math.round(v).toLocaleString('en-US')}`;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const hex = rgb => (Array.isArray(rgb) ? `rgb(${rgb.join(',')})` : `#${rgb.toString(16).padStart(6, '0')}`);
const MODES = [['1v1', '1 V 1', 'You against a bot'], ['2v2', '2 V 2', 'You and a bot against two']];
const LEVELS = [['easy', 'EASY'], ['regular', 'REGULAR'], ['hard', 'HARD']];
const TIPS = [
  'A FULL BAG IS SLOW. BANK EARLY, BANK OFTEN.', 'THROW THE BAG TO A MATE. IT NEVER BANKS BY LANDING.', 'THE WHEELMAN HONKS WHEN SOMEONE CREEPS ON YOUR VAN.',
  'AT 1:00 THE JEWELRY BOX COMES OUT. EVERYBODY WANTS IT.', 'DIE AND HALF YOUR BAG SPILLS. THE REST STAYS IN IT.', 'LAST 30 SECONDS: COPS. NO RESPAWNS.',
  "DON'T CAMP: SIT STILL 20 S AND THEY SEE YOU THROUGH WALLS.",
];
// the pad's layout, as the controls screen draws it: [action, the PAD button's name in src/core/keys.js]
const PAD_LAYOUT = [
  ['FIRE', 'fire'], ['SIGHTS', 'ads'], ['GRAB / OPEN (HOLD)', 'use'], ['RELOAD', 'reload'], ['OTHER GUN', 'swap'], ['THROW THE BAG', 'throw'],
  ['CROUCH', 'crouch'], ['SPRINT (CLICK)', 'sprint'], ['KICK A DOOR (CLICK)', 'kick'], ['PAUSE', 'pause'],
];

export function createFront(h = {}) {
  const { settings } = h;   // (h: the handlers, read when called: the page swaps them in for a match)
  const root = document.createElement('div');
  root.className = 'front';
  root.hidden = true;
  root.innerHTML = '<div class="fscreen"></div><div class="fprompts"></div><div class="ftoast" hidden></div>';
  document.body.appendChild(root);
  const screenEl = root.querySelector('.fscreen'), promptsEl = root.querySelector('.fprompts'), toastEl = root.querySelector('.ftoast');
  const stack = [];
  let current = null, toastT = 0;
  const nav = createNav({
    onBack: () => current?.back ? current.back() : back(),
    onTab: d => current?.tab?.(d),
    onMenu: () => h.onMenuButton?.(),
    onDevice: () => { renderPrompts(); current?.onDevice?.(); },
  });

  // ---- the frame of every screen ----
  function renderPrompts() {
    const k = device.kind, pad = k !== 'keys';
    const A = pad ? padGlyph(k, 0) : 'ENTER', B = pad ? padGlyph(k, 1) : 'ESC', tabs = pad ? `${padGlyph(k, PAD.swap)} ${padGlyph(k, PAD.throw)}` : 'Q E';
    promptsEl.innerHTML = `<span><b>${pad ? 'D-PAD' : '↑↓←→'}</b> MOVE</span><span><b>${A}</b> SELECT</span>${current?.tabs ? `<span><b>${tabs}</b> TABS</span>` : ''}${current?.noBack ? '' : `<span><b>${B}</b> BACK</span>`}`;
  }
  function toast(text, t = 1.8) {
    toastEl.textContent = text; toastEl.hidden = false; toastT = t;
  }
  setInterval(() => { if (toastT > 0 && (toastT -= 0.1) <= 0) toastEl.hidden = true; }, 100);
  function mount(s, focusSel) {
    current = s;
    toastEl.hidden = true; toastT = 0;
    screenEl.innerHTML = '';
    screenEl.className = `fscreen ${s.name}`;
    screenEl.appendChild(s.el);
    root.hidden = false;
    renderPrompts();
    nav.set(screenEl, focusSel ? s.el.querySelector(focusSel) : null);
  }
  function show(name, arg) {
    const s = SCREENS[name](arg);
    s.name = name;
    if (current && !current.transient) stack.push({ name: current.name, arg: current.arg, at: [...screenEl.querySelectorAll('[data-nav]')].indexOf(nav.focused) });
    s.arg = arg;
    mount(s);
    return s;
  }
  function back() {
    const prev = stack.pop();
    if (!prev) return h.onTop?.();
    const s = SCREENS[prev.name](prev.arg); s.name = prev.name; s.arg = prev.arg;
    mount(s);
    const to = screenEl.querySelectorAll('[data-nav]')[prev.at];   // (back where you were)
    if (to) nav.focus(to);
  }
  function close() { root.hidden = true; nav.off(); current = null; stack.length = 0; }
  const el = (html, cls = '') => { const d = document.createElement('div'); d.className = `fpanel ${cls}`; d.innerHTML = html; return d; };
  const btn = (label, sub = '', cls = '') => `<button class="fbtn ${cls}" data-nav><span class="fl">${label}</span>${sub ? `<small>${sub}</small>` : ''}</button>`;

  // the profile's card: Rep level, the bar, Street Cred, the next unlock, the streak
  function profileCard() {
    const p = store.profile(), L = levelOf(p.cred), nx = nextUnlock(L.level);
    return `<div class="fprofile"><div class="frep"><span>REP</span><b>${L.level}</b></div>
      <div class="fbar"><div class="ffill" style="width:${(L.frac * 100).toFixed(1)}%"></div></div>
      <div class="fcred">STREET CRED <b>${money(p.cred)}</b>${L.need ? ` · ${money(L.need - L.into)} TO REP ${L.level + 1}` : ''}</div>
      ${nx ? `<div class="fnext">NEXT: ${esc(nx.name)} <small>(${nx.kindName}, REP ${nx.level})</small></div>` : ''}
      <div class="fstreak">${p.streak ? `WIN STREAK <b>${p.streak}</b>` : p.matches ? `${p.wins} WON OF ${p.matches}` : 'NO MATCHES YET'}</div></div>`;
  }

  // a choice row: left / right (or click its arrows) cycles `options` ([value, label, locked?]); onChange(value)
  function choiceRow(label, options, value, onChange, note = () => '') {
    const r = document.createElement('div');
    r.className = 'frow fchoice'; r.dataset.nav = '';
    let i = Math.max(0, options.findIndex(o => o[0] === value));
    const draw = () => {
      r.innerHTML = `<span class="fl">${label}</span><span class="fopts">${options.map((o, k) => `<span class="fopt${k === i ? ' on' : ''}${o[2] ? ' locked' : ''}" data-k="${k}">${o[1]}${o[2] ? ` <small>REP ${o[2]}</small>` : ''}</span>`).join('')}</span><span class="fnote">${note(options[i][0])}</span>`;
      r.querySelectorAll('.fopt').forEach(o => o.addEventListener('click', e => { e.stopPropagation(); pick(+o.dataset.k); }));
    };
    const pick = k => {
      if (options[k][2]) { toast(`${options[k][1]} UNLOCKS AT REP ${options[k][2]}`); return; }
      i = k; draw(); onChange(options[i][0]);
    };
    r.adjust = d => { let k = i; do { k = (k + d + options.length) % options.length; } while (options[k][2] && k !== i); if (k !== i) pick(k); else if (options.some(o => o[2])) toast('LOCKED: LEVEL UP YOUR REP'); };
    r.addEventListener('click', () => r.adjust(1));
    draw();
    return r;
  }
  // a slider row: left / right steps (held repeats), a click on the track sets it
  function sliderRow(label, key, fmt, after) {
    const R = RANGES[key], r = document.createElement('div');
    r.className = 'frow fslider'; r.dataset.nav = '';
    r.innerHTML = `<span class="fl">${label}</span><span class="ftrack"><span class="ffill"></span></span><span class="fval"></span>`;
    const draw = () => { const v = settings.get()[key]; r.querySelector('.ffill').style.width = `${(v - R.min) / (R.max - R.min) * 100}%`; r.querySelector('.fval').textContent = fmt(v); };
    const set = v => { settings.set({ [key]: Math.round(v / R.step) * R.step }); draw(); after?.(); };
    r.adjust = d => set(settings.get()[key] + d * R.step * (R.step < 1 && R.max > 2 ? 2 : 1));
    r.querySelector('.ftrack').addEventListener('click', e => { const b = e.currentTarget.getBoundingClientRect(); set(R.min + (R.max - R.min) * Math.min(1, Math.max(0, (e.clientX - b.left) / b.width))); });
    r.dataset.key = key;
    draw();
    return r;
  }
  function toggleRow(label, key) {
    const r = document.createElement('div');
    r.className = 'frow ftoggle'; r.dataset.nav = ''; r.dataset.key = key;
    const draw = () => { const v = settings.get()[key]; r.innerHTML = `<span class="fl">${label}</span><span class="fopts"><span class="fopt${v ? '' : ' on'}">OFF</span><span class="fopt${v ? ' on' : ''}">ON</span></span>`; };
    const flip = v => { settings.set({ [key]: v }); draw(); };
    r.adjust = d => flip(d > 0);
    r.addEventListener('click', () => flip(!settings.get()[key]));
    draw();
    return r;
  }
  function tabsRow(names, i, go) {
    const r = document.createElement('div'); r.className = 'ftabs';
    r.innerHTML = names.map((n, k) => `<button class="ftab${k === i ? ' on' : ''}" data-nav>${n}</button>`).join('');
    r.querySelectorAll('.ftab').forEach((b, k) => b.addEventListener('click', () => go(k)));
    return r;
  }

  // ---- the screens ----
  const SCREENS = {
    // the title and main menu in one: QUICK LICK focused, one press into a match
    main() {
      const play = store.play();
      const d = el(`<div class="flogo">LICKS</div><div class="ftag">GRAB LOOT · GET IT TO YOUR VAN · MOST CASH WHEN THE COPS SHOW UP WINS</div>
        <div class="fcols"><div class="fmenu">
          ${btn('▶ QUICK LICK', `${play.mode.toUpperCase()} · ${play.level.toUpperCase()} BOTS · ${tier(play.tier).name}`, 'big quick')}
          ${btn('PLAY', 'THE LICK: PICK YOUR MATCH')}${btn('THE LOCKER', 'TRACKSUITS, MASKS, THE VAN, THE WHEELMAN')}${btn('SETTINGS', 'CONTROLS, SOUND, VIEW')}${btn('THE RANGE', 'PRACTICE ON THE DUMMIES')}
        </div>${profileCard()}</div>`, 'main');
      const [quick, playB, locker, sets, range] = d.querySelectorAll('.fbtn');
      quick.addEventListener('click', () => { unlockAudio(); launch(store.play()); });
      // the budget on the main menu (the owner, 12-18): pick BROKE / HUSTLE / HEIST for QUICK LICK without opening PLAY
      const lvl = levelOf(store.profile().cred).level;
      const budget = choiceRow('BUDGET', TIERS.map(t => [t.id, `${t.name} ${money(t.budget)}`, tierUnlocked(t.id, lvl) ? 0 : t.level]), play.tier, v => {
        play.tier = v; store.savePlay(play);
        const sub = quick.querySelector('small, .fsub'); if (sub) sub.textContent = `${play.mode.toUpperCase()} · ${play.level.toUpperCase()} BOTS · ${tier(v).name}`;
      }, v => tier(v).blurb.toUpperCase());
      // in the right column under the Rep card (on screen at 720p), last in the focus order so the other items keep their places
      const card = d.querySelector('.fcols').lastElementChild, side = document.createElement('div');
      side.className = 'fside'; card.replaceWith(side); side.append(card, budget); budget.classList.add('fbudget');
      playB.addEventListener('click', () => show('play'));
      locker.addEventListener('click', () => show('locker'));
      sets.addEventListener('click', () => show('settings'));
      range.addEventListener('click', () => h.onRange?.());
      return { el: d, noBack: true, back: () => {} };
    },
    play() {
      const p = store.play(), lvl = levelOf(store.profile().cred).level;
      const d = el('<h1>THE LICK</h1><div class="frows"></div><div class="fstart"></div>', 'play');
      const rows = d.querySelector('.frows');
      const save = () => store.savePlay(p);
      rows.append(
        choiceRow('MODE', MODES.map(m => [m[0], m[1]]), p.mode, v => { p.mode = v; save(); }, v => MODES.find(m => m[0] === v)[2]),
        choiceRow('BOTS', LEVELS, p.level, v => { p.level = v; save(); }),
        choiceRow('BUDGET', TIERS.map(t => [t.id, `${t.name} ${money(t.budget)}`, tierUnlocked(t.id, lvl) ? 0 : t.level]), p.tier, v => { p.tier = v; save(); }, v => tier(v).blurb.toUpperCase()),
      );
      const lo = loadoutFor(p.tier);
      const gunName = id => ({ c9: 'C9', glock: 'GLOCK', revolver: '.357', shotgun: '870', draco: 'DRACO' }[id] || id.toUpperCase());
      rows.insertAdjacentHTML('beforeend', `<div class="frow finfo"><span class="fl">LOADOUT</span><span>${[lo.secondary, lo.primary].filter(Boolean).map(gunName).join(' + ')}${lo.armour ? ' + VEST' : ''}</span><span class="fnote">THE VAN BUY: ${money(lo.budget)} EVERY ROUND, 15 S IN THE VAN · THIS IF YOU DON'T SHOP</span></div>`);
      d.querySelector('.fstart').innerHTML = btn('▶ START THE LICK', '', 'big');
      d.querySelector('.fstart .fbtn').addEventListener('click', () => { unlockAudio(); launch(store.play()); });
      return { el: d };
    },
    locker(arg = 0) {
      let slotI = arg;
      const lvl = levelOf(store.profile().cred).level;
      const d = el('<h1>THE LOCKER</h1><div class="ftabsw"></div><div class="fcols"><div class="fitems"></div><div class="fpreview"></div></div><div class="fblurb"></div>', 'locker');
      const draw = () => {
        const L = store.locker(), slot = SLOTS[slotI];
        d.querySelector('.ftabsw').replaceChildren(tabsRow(SLOTS.map(s => s.name), slotI, k => { slotI = k; current.arg = k; draw(); nav.set(screenEl, d.querySelector('.ftab.on')); }));
        d.querySelector('.fitems').innerHTML = ITEMS[slot.id].map(it => {
          const locked = it.level > lvl, on = L[slot.id] === it.id;
          const sw = it.suit ? hex(it.suit) : it.rgb ? hex(it.rgb) : it.hex != null ? hex(it.hex) : slot.id === 'wheelman' ? '#3a7abd' : '';
          return `<button class="fitem${on ? ' on' : ''}${locked ? ' locked' : ''}" data-nav data-id="${it.id}">${sw ? `<span class="fsw" style="background:${sw}"></span>` : `<span class="fsw fsnd">♪</span>`}<span class="fl">${it.name}</span><small>${locked ? `REP ${it.level}` : on ? 'EQUIPPED' : slot.id === 'horn' || slot.id === 'voice' ? 'HEAR IT' : ''}</small></button>`;
        }).join('');
        d.querySelector('.fblurb').textContent = slot.blurb;
        d.querySelector('.fpreview').innerHTML = preview(L);
        d.querySelectorAll('.fitem').forEach(b => b.addEventListener('click', () => {
          unlockAudio();
          const it = item(slot.id, b.dataset.id);
          if (slot.id === 'horn') playNear(hornSound(it.id));
          if (slot.id === 'voice') babble(it.lines.firstGrab ?? LINES.firstGrab.text, it);
          if (it.level > lvl) { toast(`${it.name} UNLOCKS AT REP ${it.level}`); return; }
          store.saveLocker({ ...store.locker(), [slot.id]: it.id });
          const id = it.id;
          draw();
          nav.focus(d.querySelector(`.fitem[data-id="${id}"]`));
        }));
      };
      draw();
      return { el: d, tabs: true, tab(k) { slotI = (slotI + k + SLOTS.length) % SLOTS.length; this.arg = slotI; draw(); nav.set(screenEl, d.querySelector('.ftab.on')); } };
    },
    settings(arg = 0) {
      let tabI = arg;
      const TABS = ['GAME', 'SOUND', 'KEYBOARD', 'CONTROLLER'];
      const d = el('<h1>SETTINGS</h1><div class="ftabsw"></div><div class="frows"></div>', 'settings');
      const s = { el: d, tabs: true, tab(k) { tabI = (tabI + k + TABS.length) % TABS.length; this.arg = tabI; draw(); nav.set(screenEl, d.querySelector('.ftab.on')); }, onDevice: () => { if (tabI === 3) draw(); } };
      const draw = () => {
        d.querySelector('.ftabsw').replaceChildren(tabsRow(TABS, tabI, k => { tabI = k; s.arg = k; draw(); nav.set(screenEl, d.querySelector('.ftab.on')); }));
        const rows = d.querySelector('.frows'); rows.innerHTML = '';
        const x2 = v => `${v.toFixed(2)}x`, pct = v => `${Math.round(v * 100)}%`;
        if (tabI === 0) {
          rows.append(sliderRow('MOUSE SENSITIVITY', 'mouseSens', x2), sliderRow('PAD LOOK · HIP', 'padHip', x2), sliderRow('PAD LOOK · SIGHTS', 'padSights', x2),
            toggleRow('INVERT Y', 'invertY'), toggleRow('AIM ASSIST (PAD)', 'aimAssist'), sliderRow('FIELD OF VIEW', 'fov', v => `${Math.round(v)}°`), toggleRow('RUMBLE', 'rumble'));
          rows.insertAdjacentHTML('beforeend', btn('RESET TO DEFAULTS', '', 'small reset'));
          rows.querySelector('.reset').addEventListener('click', () => { settings.reset(false); draw(); toast('DEFAULTS BACK'); });
        } else if (tabI === 1) {
          rows.append(sliderRow('MASTER', 'volMaster', pct, () => playNear('jingle')), sliderRow('EFFECTS', 'volFx', pct, () => playNear('jingle')),
            sliderRow('VOICE LINES', 'volVoice', pct, () => babble('YO', item('voice', store.locker().voice))));
        } else if (tabI === 2) {
          const keys = applyKeys(settings.get().keys, {});
          for (const [a, label] of REBINDABLE) {
            rows.insertAdjacentHTML('beforeend', `<button class="frow fkey" data-nav data-action="${a}"><span class="fl">${label}</span><span class="fval">${keys[a].map(codeName).join(' / ')}</span></button>`);
          }
          rows.insertAdjacentHTML('beforeend', `<div class="frow finfo"><span class="fl">FIRE · SIGHTS · PAUSE</span><span class="fval">LEFT MOUSE · RIGHT MOUSE · ESC</span></div>${btn('RESET KEYS', '', 'small reset')}`);
          rows.querySelector('.reset').addEventListener('click', () => { settings.reset(true); draw(); toast('KEYS BACK TO DEFAULT'); });
          rows.querySelectorAll('.fkey').forEach(b => b.addEventListener('click', () => {
            const a = b.dataset.action;
            b.classList.add('wait'); b.querySelector('.fval').textContent = 'PRESS A KEY · ESC CANCELS';
            nav.captureKey(code => {
              if (code !== 'Escape') {
                if (RESERVED.has(code)) toast(`${codeName(code)} IS TAKEN`);
                else settings.set({ keys: rebind(settings.get().keys, a, code) });
              }
              draw(); nav.focus(d.querySelector(`.fkey[data-action="${a}"]`));
            });
          }));
        } else {
          const pads = navigator.getGamepads ? [...navigator.getGamepads()].filter(g => g && g.connected) : [];
          const g = pads.find(q => q.mapping === 'standard') || pads[0];
          const kind = g ? (/054c/i.test(g.id) ? 'ps' : 'xbox') : device.kind === 'keys' ? 'xbox' : device.kind;
          rows.insertAdjacentHTML('beforeend', `<div class="fpadhead">${g ? `CONNECTED: <b>${esc(g.id.replace(/\s*\(.*$/, ''))}</b>` : 'NO CONTROLLER YET · PRESS ANY BUTTON ON ONE (XBOX AND PLAYSTATION LAYOUTS)'}</div>
            <div class="fpad ${kind}">${PAD_LAYOUT.map(([what, b]) => `<div class="fpadrow" data-nav><b class="fglyph">${padGlyph(kind, PAD[b])}</b><span>${what}</span></div>`).join('')}
            <div class="fpadrow" data-nav><b class="fglyph">L STICK</b><span>WALK</span></div><div class="fpadrow" data-nav><b class="fglyph">R STICK</b><span>LOOK</span></div></div>
            <div class="fnote">LOOK SPEED, INVERT Y, AIM ASSIST AND RUMBLE: THE GAME TAB</div>
            <button class="fbtn" data-nav data-padsetup>SET UP THIS CONTROLLER (PRESS EACH BUTTON)</button>`);
          // (a pad without the standard layout sets itself up the first time; any pad again from here: src/ui/padUi.js)
          rows.querySelector('[data-padsetup]').addEventListener('click', () => window.dispatchEvent(new Event('licks:padsetup')));
        }
      };
      draw();
      return s;
    },
    loading() {
      const d = el(`<div class="flogo small">LICKS</div><div class="fload">CASING THE HOUSE<span class="fdots">...</span></div><div class="ftip">TIP: ${TIPS[Math.floor(Math.random() * TIPS.length)]}</div>`, 'loading');
      return { el: d, noBack: true, back: () => {}, transient: true };
    },
    // in a match
    pause() {
      const d = el(`<h1>PAUSED</h1><div class="fmenu">${btn('▶ RESUME')}${btn('SETTINGS')}${btn('THE LOCKER', 'CHANGES SHOW NEXT MATCH')}${btn('QUIT TO MENU', 'THIS MATCH EARNS NOTHING')}</div>`, 'pause');
      const [res, sets, locker, quit] = d.querySelectorAll('.fbtn');
      res.addEventListener('click', () => h.onResume?.());
      sets.addEventListener('click', () => show('settings'));
      locker.addEventListener('click', () => show('locker'));
      quit.addEventListener('click', () => show('quit'));
      return { el: d, back: () => h.onResume?.() };
    },
    quit() {
      const d = el(`<h1>QUIT?</h1><div class="fnote">YOU LEAVE THE MATCH AND EARN NO STREET CRED FOR IT.</div><div class="fmenu">${btn('STAY')}${btn('QUIT TO MENU')}</div>`, 'pause');
      const [stay, quit] = d.querySelectorAll('.fbtn');
      stay.addEventListener('click', () => back());
      quit.addEventListener('click', () => h.onQuit?.());
      return { el: d };
    },
    // after the match: banked, the win bonus, Street Cred earned, the Rep bar filling level by level, what unlocked, the streak
    post(R) {
      const head = R.draw ? 'MATCH DRAWN' : R.won ? 'YOU GOT AWAY WITH IT' : 'THEY GOT AWAY WITH IT';
      const d = el(`<h1 class="${R.won ? 'won' : 'lost'}">${head}</h1><div class="fscore">${R.score ? `${R.score[0]} - ${R.score[1]}` : ''}</div>
        <div class="fsum"><div><span>YOU BANKED</span><b>${money(R.banked)}</b></div>${R.bonus ? `<div><span>WIN BONUS +50%</span><b>+${money(R.bonus)}</b></div>` : ''}${R.gas ? `<div><span>GAS MONEY</span><b>+${money(R.gas)}</b></div>` : ''}
        <div class="ftot"><span>STREET CRED</span><b>+${money(R.earned)}</b></div></div>
        <div class="fprofile post"><div class="frep"><span>REP</span><b class="flv">${R.before.level}</b></div><div class="fbar"><div class="ffill" style="width:${(R.before.frac * 100).toFixed(1)}%"></div></div><div class="fcred"></div></div>
        <div class="funlocks"></div><div class="fstreak">${R.streak ? `WIN STREAK <b>${R.streak}</b>${R.streak >= R.bestStreak && R.streak > 1 ? ' · YOUR BEST' : ''}` : R.bestStreak ? `BEST STREAK ${R.bestStreak}` : ''}</div>
        <div class="fmenu row">${btn('▶ RUN IT BACK', 'SAME MATCH AGAIN')}${btn('MENU')}</div>`, 'post');
      const [again, menu] = d.querySelectorAll('.fbtn');
      again.addEventListener('click', () => h.onAgain?.());
      menu.addEventListener('click', () => h.onQuit?.());
      // the bar: from where you were, through each level gained, to where you are
      const fill = d.querySelector('.ffill'), lv = d.querySelector('.flv'), cred = d.querySelector('.fcred'), un = d.querySelector('.funlocks');
      let level = R.before.level, frac = R.before.frac, t0 = performance.now();
      const shown = new Set();
      const end = () => { cred.textContent = R.after.need ? `${money(R.after.need - R.after.into)} TO REP ${R.after.level + 1}${R.next ? ` · NEXT: ${R.next.name}` : ''}` : 'MAX REP'; };
      const step = now => {
        if (!d.isConnected) return;
        const k = Math.min(1, (now - t0) / 700);
        const target = level < R.after.level ? 1 : R.after.frac;
        fill.style.width = `${((frac + (target - frac) * k) * 100).toFixed(1)}%`;
        if (k >= 1) {
          if (level < R.after.level) {
            level++; frac = 0; t0 = now; lv.textContent = level; d.querySelector('.frep').classList.remove('pop'); void d.offsetWidth; d.querySelector('.frep').classList.add('pop');
            for (const u of R.unlocked.filter(u => u.level === level && !shown.has(u))) { shown.add(u); un.insertAdjacentHTML('beforeend', `<div class="fun"><small>REP ${u.level} · ${u.kindName} UNLOCKED</small><b>${esc(u.name)}</b></div>`); }
          } else { end(); return; }
        }
        requestAnimationFrame(step);
      };
      setTimeout(() => requestAnimationFrame(n => { t0 = n; step(n); }), 400);
      return { el: d, noBack: true, back: () => {}, report: R };
    },
  };
  // the locker's preview: you (tracksuit and mask), your van (paint, the crew's roof), your wheelman
  function preview(L) {
    const s = item('suit', L.suit), m = item('mask', L.mask), p = item('paint', L.paint), w = item('wheelman', L.wheelman);
    const man = (suit, panel, mask, cls = '') => `<div class="fman ${cls}"><div class="fhead" style="background:${hex(mask)}"><i></i><i></i></div><div class="fbody" style="background:${hex(suit)}"><span style="background:${hex(panel)}"></span></div><div class="flegs" style="background:${hex(suit)}"><span style="background:${hex(panel)}"></span></div></div>`;
    return `${man(s.suit, s.panel, m.rgb)}<div class="fvan"><div class="froof"></div><div class="fvbody" style="background:${hex(p.hex)}"><div class="fwin">${man(w.suit ?? [58, 122, 189], w.panel ?? [51, 108, 167], w.mask ?? [58, 60, 66], 'tiny')}</div></div><div class="fwheel a"></div><div class="fwheel b"></div></div>
      <div class="fcap">${esc(s.name)} · ${esc(m.name)}<br>${esc(p.name)} VAN · ${esc(item('horn', L.horn).name)} HORN<br>WHEELMAN: ${esc(w.name)} · ${esc(item('voice', L.voice).name)}</div>`;
  }
  function launch(play) {
    store.savePlay(play);
    h.onLaunch?.(play);
  }

  const api = {
    root, nav, show, back, close, toast, screens: SCREENS, launch,
    get current() { return current; },
    get open() { return !root.hidden; },
    handlers: h,
    // the whole list of unlocks (the docs' table)
    unlocks: UNLOCKS,
  };
  return api;
}
