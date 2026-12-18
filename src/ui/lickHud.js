// THE LICK's HUD (step 6; the view only): no minimap, no radar. The top bar (your cash, the clock, theirs; the rounds; the
// cops' countdown and NO RESPAWNS), your bag as a value bar (the half mark: no sprint past it; BANKING at your van), the price of
// what you look at with its hold bar, the six world markers drawn through walls (your van, their van, the jackpot, loose or
// thrown bags with their value, exposed enemies, your teammate) with UP / DOWN floor tags and arrows at the screen's edge, the
// wheelman's subtitles, the three first-match hints, the 3 s rule card, "+$X" flying into your score, the death and recap
// banners, the spawn-protection cue and the cops' lights. Health, the hurt flash and the down veil as the duel's.
import * as THREE from 'three';
import { HP } from '../weapons/tuning.js';
import { BAG, LICK, RESPAWN } from '../lick/tuning.js';
import { keyName } from '../core/keys.js';

const money = v => `$${Math.round(v).toLocaleString('en-US')}`;
const clock = s => { s = Math.max(0, Math.ceil(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const MARKS = 24;

export function createLickHud(root) {
  const el = document.createElement('div');
  el.className = 'hud duel lick';
  el.innerHTML = `
    <div class="hurt"></div><div class="downveil" hidden></div><div class="copsflash" hidden></div><div class="shield" hidden><span>PROTECTED</span></div>
    <div class="marks"></div>
    <div class="top"><span class="you">YOU $0</span><span class="clock">3:00</span><span class="them">$0 THEM</span></div>
    <div class="sub2"><span class="rounds"></span><span class="cops" hidden></span></div>
    <div class="banner" hidden></div>
    <div class="lookat" hidden><div class="ltext"></div><div class="bar"><div class="fill"></div></div></div>
    <div class="bag"><div class="btext"></div><div class="btrack"><div class="bfill"></div><div class="bhalf"></div></div><div class="bstate"></div></div>
    <div class="subtitle" hidden></div>
    <div class="hint" hidden></div>
    <div class="rules" hidden><b>THE LICK</b><span>GRAB LOOT</span><span>GET IT TO YOUR VAN</span><span>MOST CASH WHEN THE COPS SHOW UP WINS</span></div>
    <div class="onehand" hidden><div class="bagicon"></div><span>ONE HAND ON THE BAG · PISTOL ONLY</span></div>
    <div class="health"><div class="hp">${HP}</div><div class="hbar"><div class="hfill"></div></div></div>`;
  root.appendChild(el);
  const $ = s => el.querySelector(s);
  const you = $('.top .you'), them = $('.top .them'), clk = $('.top .clock'), rounds = $('.rounds'), cops = $('.cops');
  const banner = $('.banner'), lookat = $('.lookat'), ltext = $('.ltext'), lfill = $('.lookat .fill');
  const btext = $('.btext'), bfill = $('.bfill'), bstate = $('.bstate'), bagEl = $('.bag');
  const subtitle = $('.subtitle'), hintEl = $('.hint'), rules = $('.rules'), shield = $('.shield'), copsflash = $('.copsflash');
  const onehand = $('.onehand');
  let oneT = 0;
  const hp = $('.hp'), hfill = $('.hfill'), hurt = $('.hurt'), veil = $('.downveil'), marksEl = $('.marks');
  const marks = Array.from({ length: MARKS }, () => {
    const m = document.createElement('div'); m.className = 'mark'; m.hidden = true;
    m.innerHTML = '<div class="arrow"></div><div class="mtext"></div><div class="mtag"></div>';
    marksEl.appendChild(m);
    return { el: m, text: m.querySelector('.mtext'), tag: m.querySelector('.mtag'), arrow: m.querySelector('.arrow'), kind: '' };
  });
  const P3 = new THREE.Vector3();
  let bannerT = 0, hurtA = 0, subT = 0, hintT = 0, rulesT = 0, flies = [], vanLit = false, copsT = 0;

  // a world point to the screen: on screen, or pinned to its edge with an arrow toward it
  function place(m, at, camera, rect) {
    P3.set(at.x, at.y, at.z).applyMatrix4(camera.matrixWorldInverse);
    const behind = P3.z > 0;
    P3.applyMatrix4(camera.projectionMatrix);
    let x = P3.x, y = P3.y;
    if (behind) { x = -x; y = -y; }
    const inside = !behind && Math.abs(x) <= 0.96 && Math.abs(y) <= 0.92;
    if (!inside) {   // to the edge, along the direction from the centre
      const k = 1 / Math.max(Math.abs(x) / 0.94, Math.abs(y) / 0.88, 1e-6);
      if (behind && Math.abs(y) < 0.1) y = -0.88;   // (straight behind: the bottom edge)
      x *= k; y *= k;
    }
    m.el.style.left = `${rect.left + (x + 1) / 2 * rect.width}px`;
    m.el.style.top = `${rect.top + (1 - y) / 2 * rect.height}px`;
    m.arrow.hidden = inside;
    if (!inside) m.arrow.style.transform = `rotate(${Math.atan2(-y, x)}rad)`;
  }

  return {
    // the round's state, you, the markers' list ({ kind, x, y, z, text }), the camera
    update({ L, me, P, myCrew, marksList, camera, rect, dt, level, mode, deadFor, devKeys = true }) {
      const c = L.crews[myCrew], o = L.crews[1 - myCrew];
      you.textContent = `YOU ${money(c.banked)}`; them.textContent = `${money(o.banked)} THEM`;
      const left = L.state === 'overtime' ? 0 : LICK.round - L.t;
      clk.textContent = L.state === 'overtime' ? 'OVERTIME' : L.state === 'over' ? 'COPS' : clock(left);
      clk.classList.toggle('late', L.cops);
      rounds.textContent = `ROUND ${L.round} · ROUNDS ${L.score[myCrew]}-${L.score[1 - myCrew]} · FIRST TO ${LICK.winRounds} · ${mode.toUpperCase()} · ${level.toUpperCase()}${devKeys ? `   ${keyName('level')}: difficulty · ${keyName('lick')}: sandbox` : ''}`;
      cops.hidden = !L.cops || L.state === 'over';
      if (L.cops) cops.textContent = `COPS IN ${clock(left)} · NO RESPAWNS`;
      // you: health, protection, down (and when you're back)
      hp.textContent = me.alive ? Math.ceil(me.hp) : (c.respawnAt != null && !L.cops ? `BACK IN ${Math.ceil(c.respawnAt - L.t)}` : 'DOWN');
      hfill.style.width = `${Math.max(0, me.hp / HP) * 100}%`; hfill.classList.toggle('low', me.hp <= 50);
      shield.hidden = !(me.alive && me.shield > 0);
      oneT = Math.max(0, oneT - dt);
      onehand.hidden = !(me.alive && me.oneHand);
      onehand.classList.toggle('flash', oneT > 0);
      veil.hidden = me.alive;
      // the bag
      const v = P ? P.bag.value : 0, f = Math.min(1, v / BAG.cap);
      btext.textContent = `BAG ${money(v)} / ${money(BAG.cap)}`;
      bfill.style.width = `${f * 100}%`;
      bfill.classList.toggle('heavy', f > BAG.noSprintPast);
      bstate.textContent = P && P.bank > 0 ? `BANKING ${Math.round(P.bank / BAG.bank * 100)}%` : f >= 1 ? `FULL · ${keyName('throw')}: THROW IT` : f > BAG.noSprintPast ? 'HEAVY · NO SPRINT' : v > 0 ? `${keyName('throw')}: THROW` : '';
      bagEl.classList.toggle('banking', !!(P && P.bank > 0));
      // what you look at: its name and price, hold to grab
      const look = P && me.alive ? P.look : null;
      lookat.hidden = !look;
      if (look) {
        ltext.textContent = look.bag ? `BAG · ${money(look.value)} · HOLD ${keyName('use')}` : `${look.name} · ${money(look.value)} · HOLD ${keyName('use')}`;
        const need = look.bag ? BAG.bagGrab : look.hold;
        lfill.style.width = `${P.grab && P.grab.target === look ? Math.min(100, P.grab.t / need * 100) : 0}%`;
        lookat.classList.toggle('full', !look.bag && v + look.value > BAG.cap);
      }
      // the markers
      let k = 0;
      for (const mk of marksList) {
        if (k >= MARKS) break;
        if (mk.kind === 'myvan' && !vanLit) continue;   // (your van lights up on your first grab)
        const m = marks[k++];
        m.el.hidden = false;
        if (m.kind !== mk.kind) { m.kind = mk.kind; m.el.className = `mark ${mk.kind}`; }
        m.text.textContent = mk.text;
        const dy = mk.y - (me.y + 1.0);
        m.tag.textContent = dy > 1.8 ? 'UP' : dy < -1.8 ? 'DOWN' : '';
        place(m, mk, camera, rect);
      }
      for (; k < MARKS; k++) marks[k].el.hidden = true;
      // timers
      bannerT = Math.max(0, bannerT - dt); banner.hidden = bannerT <= 0;
      hurtA = Math.max(0, hurtA - dt * 2.2); hurt.style.opacity = hurtA.toFixed(3);
      subT = Math.max(0, subT - dt); subtitle.hidden = subT <= 0;
      hintT = Math.max(0, hintT - dt); hintEl.hidden = hintT <= 0;
      rulesT = Math.max(0, rulesT - dt); rules.hidden = rulesT <= 0;
      if (rulesT > 0 && me.speed > 0.6 && rulesT < RESPAWN.time) rulesT = Math.min(rulesT, 0.25);   // moving dismisses it
      copsT = Math.max(0, copsT - dt); copsflash.hidden = copsT <= 0;
      if (copsT > 0) copsflash.style.background = Math.floor(copsT * 6) % 2 ? 'rgba(220,30,30,.28)' : 'rgba(30,60,240,.28)';
      for (const fl of flies) { fl.t += dt; if (fl.t > 0.05 && !fl.moved) { fl.moved = true; fl.el.classList.add('go'); } }
      flies = flies.filter(fl => { if (fl.t > 1.2) { fl.el.remove(); return false; } return true; });
      void deadFor;
    },
    banner(text, t = 2) { banner.textContent = text; bannerT = t; banner.hidden = false; },
    say(line, t = 2.6) { subtitle.textContent = line.who ? `${line.who}: ${line.text}` : line.text; subT = t; subtitle.hidden = false; },
    hint(text, t = 4) { hintEl.textContent = text; hintT = t; hintEl.hidden = false; },
    rules(t = 3) { rulesT = t; rules.hidden = false; },
    lightVan() { vanLit = true; },
    resetRound() { vanLit = false; },
    // banked: "+$X" flies from the middle into your score
    fly(value) {
      const f = document.createElement('div'); f.className = 'fly'; f.textContent = `+${money(value)}`;
      el.appendChild(f); flies.push({ el: f, t: 0, moved: false });
    },
    // the primary refused (or swapped away): the bag in the left hand flashes
    oneHand() { oneT = 0.8; },
    hurt(damage) { hurtA = Math.min(0.8, hurtA + 0.25 + damage / 150); },
    cops(t = 2.5) { copsT = t; },
    get vanLit() { return vanLit; },
  };
}
