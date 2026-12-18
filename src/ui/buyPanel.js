// THE VAN BUY's panel (step 8; docs/LICKS_BUY.md; the view only): while THE LICK is in its buy (src/lick/game.js L.state 'buy'),
// the van's shelf at this tier, your money left, the clock, READY. Keys: 1-6 buy or sell a row, E ready. Pad: D-pad up / down
// picks a row, A buys or sells it, Y ready. The pointer stays locked (the mouse looks), so no clicks. What you buy is the
// player's buyer (src/lick/buy.js createBuy); the game reads it when the van's doors open.
import { SHELF, BUDGET, sells, nameOf } from '../lick/buy.js';
import { currentPad } from '../core/pad.js';
import { device, padGlyph, keyName } from '../core/keys.js';

const money = v => `$${Math.round(v).toLocaleString('en-US')}`;
const BLURB = {
  c9: 'FREE · ALWAYS YOURS',
  revolver: 'SIX SHOTS · TWO TO THE BODY',
  glock: 'THE SWITCH · FULL AUTO, EMPTY IN A SECOND',
  shotgun: 'THE 870 · ONE PUMP UP CLOSE',
  draco: 'THE DRACO · ALL ROUND',
  vest: 'SOAKS HALF THE BODY HITS · NOT THE HEAD',
};

export function createBuyPanel(root) {
  const el = document.createElement('div');
  el.className = 'buypanel';
  el.hidden = true;
  el.innerHTML = `<div class="bhead"><b>THE VAN</b><span class="btier"></span><span class="bclock"></span></div>
    <div class="brows"></div><div class="bfoot"><span class="bleft"></span><span class="bready"></span></div>`;
  root.appendChild(el);
  const rows = el.querySelector('.brows'), tierEl = el.querySelector('.btier'), clockEl = el.querySelector('.bclock');
  const leftEl = el.querySelector('.bleft'), readyEl = el.querySelector('.bready');
  let L = null, sel = 0, prevPad = [], built = null;
  const P = () => L?.players.get('me');
  const live = () => L && L.state === 'buy' && P()?.buyer;
  const toggle = i => { const it = SHELF[i]; if (it && live()) P().buyer.toggle(it.id); };
  const ready = () => { if (live()) L.ready('me'); };

  function onKey(e) {
    if (!live()) return;
    const n = /^Digit([1-6])$/.exec(e.code);
    if (n) { toggle(+n[1] - 1); sel = +n[1] - 1; e.preventDefault(); } else if (e.code === 'KeyE') ready();
  }
  addEventListener('keydown', onKey);

  function readPad() {
    const g = currentPad();
    if (!g) return;
    const down = i => !!g.buttons[i]?.pressed, edge = i => down(i) && !prevPad[i];
    if (edge(12)) sel = (sel + SHELF.length - 1) % SHELF.length;
    if (edge(13)) sel = (sel + 1) % SHELF.length;
    if (edge(0)) toggle(sel);
    if (edge(3)) ready();
    prevPad = g.buttons.map(b => b.pressed);
  }

  return {
    el,
    update(lick) {
      L = lick;
      const on = !!live();
      el.hidden = !on;
      if (!on) { built = null; return; }
      readPad();
      const me = P(), b = me.buyer, tier = L.tier, pad = device.kind !== 'keys';
      if (built !== tier) {
        built = tier;
        rows.innerHTML = SHELF.map((it, i) => `<div class="brow" data-i="${i}"><span class="bkey">${i + 1}</span><span class="bname">${nameOf(it.id)}</span><span class="bblurb">${BLURB[it.id] || ''}</span><span class="bprice">${it.price ? money(it.price) : 'FREE'}</span></div>`).join('');
      }
      tierEl.textContent = `${tier.toUpperCase()} · ${money(BUDGET[tier])} A ROUND`;
      clockEl.textContent = `${Math.max(0, Math.ceil(L.buyT))}`;
      leftEl.textContent = `LEFT ${money(b.left)}`;
      readyEl.textContent = me.ready ? 'READY · WAITING' : pad ? `${padGlyph(device.kind, 3)} READY · ${padGlyph(device.kind, 0)} BUY` : `${keyName('use')} READY`;
      rows.querySelectorAll('.brow').forEach((r, i) => {
        const it = SHELF[i], open = sells(tier, it.id);
        r.classList.toggle('owned', b.has(it.id));
        r.classList.toggle('locked', !open);
        r.classList.toggle('dear', open && !b.has(it.id) && it.price > b.left + (it.kind === 'pistol' ? priceOf(b.buy.pistol) : it.kind === 'primary' && b.buy.primary ? priceOf(b.buy.primary) : 0));
        r.classList.toggle('sel', pad && i === sel);
        r.querySelector('.bkey').textContent = pad ? (i === sel ? '▶' : '') : `${i + 1}`;
        if (!open) r.querySelector('.bprice').textContent = it.tier.toUpperCase();
      });
    },
    dispose() { removeEventListener('keydown', onKey); el.remove(); },
  };
}
const priceOf = id => SHELF.find(s => s.id === id)?.price ?? 0;
