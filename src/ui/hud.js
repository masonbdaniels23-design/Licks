import { keyName } from '../core/keys.js';

// The HUD: the aim dot, the door prompt with its hold bar, the click-to-play card, and a perf readout (F3).
export function createHud(root) {
  const el = document.createElement('div');
  el.className = 'hud';
  el.innerHTML = `
    <div class="dot"></div>
    <div class="prompt" hidden><div class="text"></div><div class="bar"><div class="fill"></div></div></div>
    <div class="card"><b>LICKS</b><span>House 1 sandbox</span><span>click to play</span>
      <small>WASD move · Shift sprint · C crouch · hold ${keyName('use')}: open a door quietly · ${keyName('kick')}: kick it</small></div>
    <pre class="perf" hidden></pre>`;
  root.appendChild(el);
  const prompt = el.querySelector('.prompt'), text = el.querySelector('.text'), fill = el.querySelector('.fill');
  const card = el.querySelector('.card'), perf = el.querySelector('.perf');
  window.addEventListener('keydown', e => { if (e.code === 'F3') { perf.hidden = !perf.hidden; e.preventDefault(); } });
  return {
    update(player, locked) {
      card.hidden = locked;
      const p = player.prompt;
      prompt.hidden = !p;
      if (p) {
        const use = keyName('use'), kick = keyName('kick');
        text.textContent = p.kind === 'rollup' ? `HOLD ${use} · RAISE (LOUD)` : `HOLD ${use} · OPEN QUIETLY  |  ${kick} · KICK`;
        fill.style.width = `${Math.round(Math.min(1, p.progress) * 100)}%`;
      }
    },
    perf(lines) { if (!perf.hidden) perf.textContent = lines; },
  };
}
