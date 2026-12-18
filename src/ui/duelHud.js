// The duel's HUD (step 5): the score and the difficulty at the top, your health bottom left, a banner for a round's start and
// end, a red flash when you're hit, a dark veil while you're down. The view only.
import { keyName } from '../core/keys.js';
import { HP } from '../weapons/tuning.js';

export function createDuelHud(root) {
  const el = document.createElement('div');
  el.className = 'hud duel';
  el.innerHTML = `
    <div class="hurt"></div><div class="downveil" hidden></div>
    <div class="score"><span class="you">YOU 0</span><span class="sep">·</span><span class="them">0 BOT</span></div>
    <div class="level"></div>
    <div class="banner" hidden></div>
    <div class="health"><div class="hp">${HP}</div><div class="hbar"><div class="hfill"></div></div></div>`;
  root.appendChild(el);
  const $ = s => el.querySelector(s);
  const you = $('.you'), them = $('.them'), level = $('.level'), banner = $('.banner'), hp = $('.hp'), hfill = $('.hfill');
  const hurt = $('.hurt'), veil = $('.downveil');
  let bannerT = 0, hurtA = 0;
  return {
    update(duel, me, lvl, dt) {
      you.textContent = `YOU ${duel.score.me}`; them.textContent = `${duel.score.bot} BOT`;
      level.textContent = `${lvl.toUpperCase()} · ROUND ${duel.round}   ${keyName('level')}: difficulty · ${keyName('duel')}: sandbox`;
      hp.textContent = me.alive ? Math.ceil(me.hp) : 'DOWN';
      hfill.style.width = `${Math.max(0, me.hp / HP) * 100}%`;
      hfill.classList.toggle('low', me.hp <= 50);
      bannerT = Math.max(0, bannerT - dt); banner.hidden = bannerT <= 0;
      hurtA = Math.max(0, hurtA - dt * 2.2); hurt.style.opacity = hurtA.toFixed(3);
      veil.hidden = me.alive;
    },
    banner(text, t = 1.6) { banner.textContent = text; bannerT = t; banner.hidden = false; },
    hurt(damage) { hurtA = Math.min(0.8, hurtA + 0.25 + damage / 150); },
  };
}
