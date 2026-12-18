import { keyName } from '../core/keys.js';
import { GUNS, HP } from '../weapons/tuning.js';

// The HUD: the aim dot (where the gun really points: it moves with the gun, it is not the screen's centre), your own count
// (magazine / spares), the reload bar with its window, the hitmarker (dimmer through cover), the door prompt with its hold bar,
// the click-to-play card, and a perf readout (F3).
export function createHud(root, { bots = false } = {}) {
  const el = document.createElement('div');
  el.className = 'hud';
  el.innerHTML = `
    <div class="dot"></div>
    <div class="hitmark" hidden></div>
    <div class="prompt" hidden><div class="text"></div><div class="bar"><div class="fill"></div></div></div>
    <div class="reload" hidden><div class="track"><div class="window"></div><div class="fill"></div></div><div class="label">R AGAIN IN THE WINDOW</div></div>
    <div class="ammo"><div class="name"></div><div class="count"></div><div class="state"></div></div>
    <div class="target" hidden></div>
    <div class="hp"><div class="num"></div><div class="track"><div class="fill"></div></div></div>
    <div class="hurt"></div>
    <div class="downed" hidden><b>DOWN</b><span></span></div>
    <div class="card"><b>LICKS</b><span>House 1 sandbox: the gun</span><span>click to play</span>
      <small>WASD move · Shift sprint · C crouch · hold ${keyName('use')}: open a door quietly · ${keyName('kick')}: kick it</small>
      <small>left click fire · right click sights · R reload (R again in the window) · 1 C9 · 2 Draco</small>
      <small>${bots ? 'three bots wait: LOOKOUT on the stairs, CREW behind the kitchen counter, OG in the living room' : 'a dummy waits in the kitchen'}</small></div>
    <pre class="perf" hidden></pre>`;
  root.appendChild(el);
  const $ = s => el.querySelector(s);
  const prompt = $('.prompt'), text = $('.text'), fill = $('.prompt .fill');
  const card = $('.card'), perf = $('.perf'), dot = $('.dot'), hitmark = $('.hitmark');
  const reload = $('.reload'), rWindow = $('.reload .window'), rFill = $('.reload .fill'), rLabel = $('.reload .label');
  const name = $('.ammo .name'), count = $('.ammo .count'), state = $('.ammo .state'), target = $('.target');
  const hpNum = $('.hp .num'), hpFill = $('.hp .fill'), hurt = $('.hurt'), downed = $('.downed'), downedT = $('.downed span');
  let hitT = 0, targetT = 0, hurtA = 0, respawnIn = null;
  window.addEventListener('keydown', e => { if (e.code === 'F3') { perf.hidden = !perf.hidden; e.preventDefault(); } });
  return {
    // dotPx: the aim dot in CSS pixels (null to centre it)
    update(player, locked, dotPx = null, dt = 0) {
      card.hidden = locked;
      const p = player.prompt;
      prompt.hidden = !p;
      if (p) {
        const use = keyName('use'), kick = keyName('kick');
        text.textContent = p.kind === 'rollup' ? `HOLD ${use} · RAISE (LOUD)` : `HOLD ${use} · OPEN QUIETLY  |  ${kick} · KICK`;
        fill.style.width = `${Math.round(Math.min(1, p.progress) * 100)}%`;
      }
      if (dotPx) { dot.style.left = `${dotPx.x}px`; dot.style.top = `${dotPx.y}px`; hitmark.style.left = `${dotPx.x}px`; hitmark.style.top = `${dotPx.y}px`; }
      const L = player.gun;
      if (L) {
        const g = GUNS[L.current], A = L.guns[L.current];
        name.textContent = g.name;
        count.textContent = `${A.mag} / ${A.spare === Infinity ? '∞' : A.spare}`;
        count.classList.toggle('empty', A.mag === 0);
        state.textContent = L.reload ? (L.reload.fumbled ? 'FUMBLED' : 'RELOAD') : L.raise ? `${L.state} >` : L.state;
        dot.classList.toggle('low', L.state === 'LOW');
        reload.hidden = !L.reload;
        if (L.reload) {
          const R = L.reload, T = g.reload.time;
          rWindow.style.left = `${g.reload.window[0] * 100}%`; rWindow.style.width = `${(g.reload.window[1] - g.reload.window[0]) * 100}%`;
          const t = R.fumbleAt !== undefined ? (R.t < R.fumbleAt ? R.t : Math.max(R.fumbleAt, R.t - g.reload.fumble)) : R.t;
          rFill.style.width = `${Math.min(100, t / T * 100)}%`;
          rWindow.classList.toggle('used', R.pressed);
          rLabel.textContent = R.fumbled ? 'FUMBLED: FETCHING ANOTHER' : R.pressed ? 'FAST' : 'R AGAIN IN THE WINDOW';
        }
      }
      // your HP, the red of a hit fading, and the downed card while you're down
      const hp = Math.max(0, player.hp ?? HP);
      hpNum.textContent = `${Math.ceil(hp)}`; hpFill.style.width = `${hp / HP * 100}%`; hpFill.classList.toggle('low', hp <= HP * 0.35);
      hurtA = Math.max(0, hurtA - dt * 2.2); hurt.style.opacity = player.alive === false ? 0.55 : hurtA.toFixed(3);
      downed.hidden = player.alive !== false;
      if (player.alive === false) downedT.textContent = respawnIn != null ? `back up in ${Math.max(0, Math.ceil(respawnIn - player.down))} s` : '';
      hitT = Math.max(0, hitT - dt); hitmark.hidden = hitT <= 0;
      targetT = Math.max(0, targetT - dt); target.hidden = targetT <= 0;
    },
    // you were hit: the screen's edge goes red for a moment, the more the harder
    hurt(damage) { hurtA = Math.min(0.8, hurtA + 0.25 + damage / 120); },
    // s after going down that you're back up (null: you stay down)
    set respawn(s) { respawnIn = s; },
    // your round hit someone: through cover the marker is dimmer
    hit(h, d) {
      hitT = 0.18;
      hitmark.className = `hitmark${h.through ? ' through' : ''}${h.zone === 'head' ? ' head' : ''}${h.dropped ? ' kill' : ''}`;
      targetT = 2.5;
      target.textContent = `${d.label || 'DUMMY'}  ${h.zone.toUpperCase()}${h.through ? ' (THROUGH COVER)' : ''}  -${h.damage.toFixed(0)}  ·  ${d.alive ? `${Math.ceil(d.hp)} HP` : 'DOWN'}`;
    },
    perf(lines) { if (!perf.hidden) perf.textContent = lines; },
  };
}
