// THE LICK on the page (?lick, ?lick&mode=2v2): you (crew 0, blue) against bots; in 2v2 a bot teammate. The rules run in the sim
// (src/lick/game.js), the bots through their walking kit (src/lick/bots.js); this file wires the view (src/lick/view.js), the HUD
// (src/ui/lickHud.js), the wheelman's words (src/lick/narrator.js), the sounds, and the playtest funnel (window.__licks.funnel,
// kept in localStorage 'licks.funnel').
import { buildLickMap, vansFor } from './world.js';
import { createLick } from './game.js';
import { lickBrain } from './bots.js';
import { createNarrator } from './narrator.js';
import { createLickView } from './view.js';
import { createLickHud } from '../ui/lickHud.js';
import { createBuyPanel } from '../ui/buyPanel.js';
import { createBot, createBotRunner } from '../bots/bot.js';
import { playEvent, babble } from '../audio/sounds.js';
import { loadoutFor } from '../front/tiers.js';
import { stateOf } from '../body/man.js';
import { presentPlayer } from '../core/present.js';
import { SENSE } from '../bots/tuning.js';
import { BAG } from './tuning.js';

const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* (private window) */ } },
};

// tier: the budget tier (src/front/tiers.js; the fixed loadout until the van buy); looks: THE LOCKER's picks as the match shows
// them: { paint (your van's body, hex), horn (its sound's type), wheelLook (your wheelman's look), voice ({ pitch, rate, lines }) };
// devKeys: the page's own keys (V, L) shown on the HUD
const OG = { pitch: 150, rate: 11, lines: {} }, THEIRS = { pitch: 120, rate: 10, lines: {} };
export function startLick({ sim, me, world, nav, posts, graph, scene, makeMan, level, mode, seed, watch, rules = {}, tier = 'broke', looks = {}, devKeys = true }) {
  const loadout = loadoutFor(tier);   // (what the van suggests at this tier: the buy itself is src/lick/buy.js, in the game)
  const voice = looks.voice ?? OG, horn = looks.horn ?? 'honk';
  const crews = mode === '2v2' ? [['me', 'mate'], ['bot1', 'bot2']] : [['me'], ['bot']];
  const ids = crews.flat().filter(id => id !== 'me');
  for (const id of ids) sim.addPlayer({ id, x: 0, y: 0.5, z: -20, infiniteSpare: false });
  const map = buildLickMap(nav, graph, world, vansFor(mode));
  const L = createLick(sim, map, nav, { crews, seed, mode, rules, tier });
  const newBot = (id, lvl) => { const b = createBot({ id, level: lvl, seed: (Math.random() * 1e9) >>> 0, nav, posts, graph }); lickBrain(b, L, nav, { strategy: 'mixed' }); return b; };
  const bots = ids.map(id => newBot(id, level));
  if (watch) bots.push(newBot('me', watch));
  const runner = createBotRunner(sim, bots);
  const men = new Map(ids.map(id => [id, { p: sim.player(id), man: makeMan(L.crewOf(id) === 0 ? 'blue' : 'red', id), stride: 0, view: { aim: { yaw: 0, pitch: 0 } } }]));
  const view = createLickView(scene, L, { makeMan, paint: looks.paint ?? null, wheelLook: looks.wheelLook ?? null });
  const hud = createLickHud(document.body);
  const buyPanel = createBuyPanel(document.body);
  document.body.classList.add('lick-mode');
  const matches = store.get('licks.lickMatches', 0);
  const narrator = createNarrator(L, 'me', { firstMatch: matches < 1, lines: voice.lines });
  // the playtest funnel: when you first did each thing (s since the page's match began), kept across visits
  const funnel = { started: Date.now(), mode, level, tier, firstMatch: matches < 1, steps: [] };
  const mark = (step, extra = {}) => { if (funnel.steps.some(s => s.step === step) && !extra.repeat) return; funnel.steps.push({ step, t: +(sim.time.toFixed(1)), round: L.round, ...extra }); save(); };
  const save = () => { const all = store.get('licks.funnel', []); all[all.length - 1] = funnel; store.set('licks.funnel', all.slice(-20)); };
  store.set('licks.funnel', [...store.get('licks.funnel', []), funnel].slice(-20));
  let started = false, firstSpawnCard = false, lookedOnce = false;

  function restart(lvl) {
    level = lvl;
    bots.forEach((b, k) => { if (b.id !== 'me') { bots[k] = newBot(b.id, lvl); } });
    runner.bots.splice(0, runner.bots.length, ...bots);
    L.score = [0, 0]; L.draws = 0; L.round = 0; L.rounds.length = 0; L.matchOver = false; L.matchWinner = null; L.tally.clear();
    L.start();
  }
  // a man's view: in his crew's colour (yours blue), posed between the steps; his footfalls heard as a bot hears yours
  function poseMen(alpha, dt, camera, listener) {
    for (const m of men.values()) {
      const v = presentPlayer(m.p, alpha, null, m.view);
      m.man.update(v.x, v.y, v.z, stateOf(m.p), dt, camera);
      const p = m.p, loud = (p.running ? SENSE.hear.run : p.speed > 1.5 && p.crouch < 0.5 ? SENSE.hear.walk * 2 : 0) * (p.loud || 1);
      if (loud && p.alive && p.onGround && (m.stride += dt * p.speed / 0.8) >= 1) { m.stride -= 1; playEvent({ type: 'step', x: p.x, y: p.y, z: p.z, radius: loud }, listener); }
    }
    view.poseWheelmen(stateOf, dt, camera, 0, id => sim.player(id));
  }
  // the six markers: your van (once you've grabbed), their van, the safe (live: where; cracking: how far; open: what's left), loose or
  // thrown bags, enemies shown to your crew,
  // your teammate
  function markers() {
    const out = [], myVan = L.vans[L.crews[0].van], theirVan = L.vans[L.crews[1].van];
    out.push({ kind: 'myvan', x: myVan.x, y: 2.6, z: myVan.z, text: 'YOUR VAN' });
    out.push({ kind: 'theirvan', x: theirVan.x, y: 2.6, z: theirVan.z, text: 'THEIR VAN' });
    const S = L.safe;
    if (S && S.state === 'live') out.push({ kind: 'safe', x: S.x, y: S.y + 1.6, z: S.z, text: S.cracking ? `THE SAFE ${Math.round(S.progress / S.hold * 100)}% · ${S.crew === 0 ? 'YOURS' : 'THEIRS'}` : `THE SAFE · ${S.room}` });
    else if (S && S.state === 'open') { const left = L.loot.reduce((a, l) => a + (l.safe ? l.value : 0), 0); if (left) out.push({ kind: 'safe', x: S.x, y: S.y + 1.6, z: S.z, text: `SAFE OPEN · $${left}` }); }
    for (const b of L.bags) out.push({ kind: 'bag', x: b.x, y: b.y + 0.7, z: b.z, text: `BAG $${b.value}` });
    for (const r of L.revealed(0)) out.push({ kind: 'enemy', x: r.x, y: r.y + 2.0, z: r.z, text: r.why === 'pulse' ? 'SPOTTED' : 'EXPOSED' });
    for (const id of L.crews[0].ids) if (id !== 'me') { const q = sim.player(id); if (q.alive) out.push({ kind: 'mate', x: q.x, y: q.y + 2.0, z: q.z, text: `MATE $${L.bagOf(id).value}` }); }
    return out;
  }
  const sounds = {
    'lick-grab': ev => ({ type: 'jingle', radius: 14, x: ev.x, y: ev.y, z: ev.z }),
    'lick-bank': ev => ({ type: 'cash', radius: 30, ...L.vans[L.crews[ev.crew].van], y: 1 }),
    'lick-warn': ev => ev.honk ? { type: ev.crew === L.crewOf('me') ? horn : 'honk', radius: 60, x: ev.x, y: ev.y, z: ev.z } : null,   // (your van: your horn)
    'lick-rack': ev => ({ type: 'rack', radius: 25, x: ev.x, y: ev.y, z: ev.z }),
    'lick-blast': ev => ({ type: 'blast', radius: 80, x: ev.x, y: ev.y, z: ev.z }),
    'lick-bonk': ev => ({ type: 'bonk', radius: 20, x: ev.x, y: ev.y, z: ev.z }),
    'lick-landed': ev => ({ type: 'jingle', radius: 14, x: ev.x, y: ev.y, z: ev.z }),
    'lick-drill': ev => ({ type: 'drill', radius: ev.radius, x: ev.x, y: ev.y, z: ev.z }),
    'lick-safe-open': ev => ({ type: 'cash', radius: 40, x: ev.x, y: ev.y + 1, z: ev.z }),
  };
  return {
    L, map, runner, view, hud, narrator, men, funnel, bots, loadout, tier,
    get level() { return level; },
    start() { if (!started) { started = true; L.start(); } },
    restart,
    step(dt) { runner.step(dt); },
    // a sim event, as the page presents it
    event(ev, listener) {
      if (ev.type === 'shot') { if (!ev.pellet) men.get(ev.by)?.man.shot(ev); for (const h of ev.hits) { men.get(h.target)?.man.hit(h.part, ev.dir, ev.gun); const W = view.wheelmen.find(w => w.w.body.id === h.target); W?.man.hit(h.part, ev.dir, ev.gun); } return; }
      if (ev.type === 'hurt' && ev.id === 'me') { hud.hurt(ev.damage); return; }
      if (ev.type === 'spawn' && ev.id === 'me' && !firstSpawnCard) { firstSpawnCard = true; hud.rules(3); mark('card'); }
      if (!ev.type.startsWith('lick-')) return;
      const s = sounds[ev.type]?.(ev);
      if (s) playEvent(s, listener);
      if (ev.type === 'lick-cops') playEvent({ type: 'siren', radius: 999, x: listener.x, y: listener.y, z: listener.z }, listener);
      if (ev.type === 'lick-live') hud.banner('GO', 0.8);
      if (ev.type === 'lick-round') { hud.resetRound(); hud.banner(`ROUND ${ev.n}`, 1.4); mark('round', { repeat: true, n: ev.n }); }
      const said = narrator.hear(ev);
      if (said) {
        if (said.line) { hud.say(said.line, narrator.show); if (said.line.who) babble(said.line.text, said.line.who === 'WHEELMAN' ? voice : THEIRS); }
        if (said.hint) hud.hint(said.hint);
        if (said.banner) hud.banner(said.banner, said.recap ? 3.6 : 2.4);
        if (said.fly) hud.fly(said.fly);
        if (said.sting) playEvent({ type: 'sting', radius: 999, x: listener.x, y: listener.y, z: listener.z }, listener);
        if (said.cops) hud.cops(2.5);
        if (said.firstGrab) { hud.lightVan(); mark('grab'); }
        if (said.mineBank) mark('bank', { value: said.fly });
      }
      if (ev.type === 'lick-onehand' && ev.id === 'me') hud.oneHand();
      if (ev.type === 'lick-bonk' && ev.id === 'me') hud.banner('BONK', 0.8);
      if (ev.type === 'lick-died' && ev.id === 'me') mark('death', { by: ev.by, lost: ev.lost });
      if (ev.type === 'lick-throw' && ev.id === 'me') mark('throw');
      if (ev.type === 'lick-round-over') {
        mark('round-over', { repeat: true, n: ev.n, banked: ev.banked, winner: ev.winner });
        if (ev.matchOver) { store.set('licks.lickMatches', matches + 1); mark('match-over', { score: ev.score, winner: ev.matchWinner }); }
        hud.cops(1.6);   // (the cops arrive: the round's last shot)
      }
    },
    frame({ alpha, dt, camera, rect, listener }) {
      const P = L.players.get('me');
      if (!lookedOnce && P?.look) { lookedOnce = true; const h = narrator.looked(); if (h) hud.hint(h); }
      view.update(dt, 0, camera);
      poseMen(alpha, dt, camera, listener);
      hud.update({ L, me, P, myCrew: 0, marksList: markers(), camera, rect, dt, level, mode, devKeys });
      buyPanel.update(L);
    },
    // (the checks)
    bagCap: BAG.cap,
  };
}
