// Bots that play THE LICK (step 6), on the duel bot (src/bots/bot.js): its senses, aim and fight plan stay as they are; out of a
// fight this plan picks what to do with the mode's own rules, reading only what a player could: the loot it has seen (it
// glows), the markers every player has (both vans, the announced jackpot, loose bags and their value, enemies the scanner or
// the pulse shows its crew), its crew's bags, what it hears (a honk at its van) and the clock.
//   strategy  'looter'  loots, banks at BOT.bankAt of a bag, fights what it meets
//             'camper'  waits on the enemy's way home for a carrier, scoops what it drops, banks that; loots nothing itself
//             'mixed'   loots, and goes after a carrier the markers or its ears give it when its own bag is light
// All of them: bank early when the clock or their health says so, scoop loose bags and spills near them, grab the jackpot,
// pass the bag to a teammate nearer the van, answer a honk at their van, and keep out of the enemy wheelman's range.
import { BAG, WHEELMAN, LICK } from './tuning.js';
import { vanDistance } from './world.js';
import { kit } from '../bots/bot.js';
import { clearLine, eyeOf, anglesTo, wrap } from '../bots/senses.js';

export const BOT = {
  bankAt: { looter: 0.4, camper: 0.01, mixed: 0.45 },   // share of a full bag at which it heads home (about $500)
  seeEvery: 0.25,      // s between looks for loot in view
  seeReach: 16,        // m it notices glowing loot within (in its view cone, or anywhere inside 3 m)
  avoid: WHEELMAN.warn + 1.5,   // m round the enemy van its paths keep out of
  honk: 25,            // m from its van a honk calls it back (when it isn't carrying)
  pass: [3, 9],        // m to a teammate it would throw its bag to
  passGain: 8,         // m nearer the van the teammate must be
  hunt: 18,            // m: a revealed or heard enemy carrier this close is worth going after (mixed, camper)
  campFrom: [11.5, 16],   // m (walking) from the enemy van a camper waits
};

// give a bot (src/bots/bot.js createBot) THE LICK's plan
export function lickBrain(bot, L, nav, { strategy = 'mixed' } = {}) {
  const brain = { strategy, known: new Map(), seeAt: 0, task: null, campSpot: null, explore: null, seenRoom: new Map(), stats: { grabs: 0, banks: 0, passes: 0, scoops: 0, hunts: 0, honks: 0 },
    roam: (b, sim, me, now, dt, ctx) => roam(b, sim, me, now, dt, ctx), overdue: (b) => { brain.task = null; b.lick.blocked = { at: now0, until: now0 + 3 }; } };
  let now0 = 0;
  bot.lick = brain;

  function roam(b, sim, me, now, dt, { seen, heard }) {
    now0 = now;
    const P = L.players.get(me.id);
    if (!P || (L.state !== 'live' && L.state !== 'overtime')) { brain.task = null; return { want: null }; }
    const c = L.crews[P.crew], van = L.vans[c.van], enemyVan = L.vans[1 - c.van];
    const avoid = [{ x: enemyVan.x, z: enemyVan.z, r: BOT.avoid + Math.max(enemyVan.hx, enemyVan.hz) }];
    look(b, sim, me, now);
    // the enemy wheelman's yells, honks and blasts aren't worth walking to (that's his range)
    if (b.heard && vanDistance(enemyVan, b.heard.x, b.heard.z) < BOT.avoid + 2) b.heard = null;
    if (heard && vanDistance(enemyVan, heard.x, heard.z) < BOT.avoid + 2) heard = null;
    const bag = P.bag.value, fill = bag / BAG.cap, left = LICK.round - L.t;
    const home = Math.max(1, vanDistance(van, me.x, me.z)) / 3;   // s to walk home, about
    // a fresh fight memory (a man it just lost) is the fight plan's: hunters peek and hunt, carriers don't
    const lostRecently = seen && now - seen.m.at < 4;
    // 1) BANK: a bag worth taking home (its strategy's share, the jackpot, the clock, its health)
    const goHome = bag > 0 && (fill >= BOT.bankAt[strategy] || P.bag.items.some(i => i.jackpot) || left < home + 12 || me.hp < 70 || L.cops);
    if (goHome) {
      // pass to a teammate nearer the van
      const pass = passTo(b, sim, me, P, c, van);
      if (pass) return pass;
      if (L.inZone(c.van, me)) return { want: kit.lookAt(me, { x: van.x, y: 1, z: van.z }) };   // (it banks in 0.5 s)
      return go(b, sim, me, now, 'bank', nearestZone(c.van, me), avoid, { sprint: !P.noSprint && !me.noSprint });
    }
    // 2) answer a honk at its van (its wheelman warns of an enemy there) when it isn't carrying
    if (heard && heard.kind === 'lick-warn' && now - heard.t < 2 && vanDistance(van, heard.x, heard.z) < 6 && vanDistance(van, me.x, me.z) < BOT.honk && bag === 0) {
      brain.stats.honks++;
      return go(b, sim, me, now, 'honk', { x: van.x, y: 0.05, z: van.z + van.house * (van.hz + 3) }, avoid, { aim: { x: heard.x, y: 1.4, z: heard.z } });
    }
    // (the fight plan's peek and hunt, unless he was lost by the enemy van: that's his wheelman's range)
    if (lostRecently && strategy !== 'looter' && bag < BAG.cap * 0.5 && vanDistance(enemyVan, seen.m.pos.x, seen.m.pos.z) > BOT.avoid) return null;
    // 3) THE JACKPOT (announced to everyone), loose bags and spills it knows of, nearest first by worth
    const loot = targets(me, P).filter(t => vanDistance(enemyVan, t.o.x, t.o.z) > BOT.avoid);   // (never inside the enemy wheelman's warning)
    if (strategy === 'camper') {
      // the camper scoops only what was dropped or thrown (and the jackpot), and waits on the enemy's way home for a carrier
      const scoop = loot.find(t => t.o.bag || t.o.spill || t.o.jackpot);
      if (scoop && scoop.d < 25) return grab(b, sim, me, now, scoop.o, avoid);
      const hunt = carrier(sim, me, c);
      if (hunt) { brain.stats.hunts++; return go(b, sim, me, now, 'hunt', hunt, avoid, { aim: { x: hunt.x, y: hunt.y + 1.4, z: hunt.z } }); }
      return camp(b, sim, me, now, c, avoid);
    }
    if (strategy === 'mixed' && fill < 0.3) {
      const hunt = carrier(sim, me, c);
      if (hunt) { brain.stats.hunts++; return go(b, sim, me, now, 'hunt', hunt, avoid, { aim: { x: hunt.x, y: hunt.y + 1.4, z: hunt.z } }); }
    }
    const fits = t => t.o.bag || t.o.value <= BAG.cap - bag;
    let best = loot.find(fits);
    // (it keeps the item it's walking to unless another is clearly better: by straight-line distance two items can trade places
    // over and over as it walks round a wall, and it never gets to either)
    const cur = brain.grabId != null ? loot.find(t => t.o.id === brain.grabId && fits(t)) : null;
    if (cur && best && best !== cur && best.score < cur.score * 1.5) best = cur;
    brain.grabId = best ? best.o.id : null;
    if (best) return grab(b, sim, me, now, best.o, avoid);
    // 4) nothing known: explore the house's rooms (never the yards by the enemy van), looking round each
    return explore(b, sim, me, now, avoid, enemyVan);
  }
  // a room of the house (inside: the loot is there) it hasn't looked in lately, nearer first, not by the enemy van
  function explore(b, sim, me, now, avoid, enemyVan) {
    const G = b.graph, E = brain.explore;
    if (E && E.lookUntil) {
      if (now < E.lookUntil) return { want: { yaw: E.yaw0 + (now - E.lookFrom) * 2.4, pitch: -0.15 } };   // a slow turn round the room
      brain.seenRoom.set(E.room, now); brain.explore = null;
    }
    if (!brain.explore) {
      const here = G.roomOf(me.x, me.y, me.z);
      let best = null, bs = -Infinity;
      for (const r of G.rooms) {
        if (!r.post || r.room.outside || r.i === here) continue;
        if (vanDistance(enemyVan, r.post.at.x, r.post.at.z) < BOT.avoid + 2) continue;
        const since = now - (brain.seenRoom.get(r.name) ?? -60), d = Math.hypot(r.post.at.x - me.x, r.post.at.z - me.z) + Math.abs(r.post.at.y - me.y) * 4;
        const score = Math.min(since, 60) - d * 0.8 + b.rng() * 6;
        if (score > bs) { bs = score; best = r; }
      }
      if (!best) return null;
      brain.explore = { room: best.name, at: best.post.at };
    }
    const X = brain.explore;
    const w = go(b, sim, me, now, 'explore', X.at, avoid);
    if (!w.arrived) return w;   // (walking, or at a door on the way)
    X.lookUntil = now + 1.6; X.lookFrom = now; X.yaw0 = me.yaw;
    return { want: { yaw: me.yaw, pitch: -0.15 } };
  }

  // what loot it knows of: what it has seen glow, and what everyone's markers show (the jackpot, loose bags); worth / distance
  function targets(me, P) {
    const out = [];
    for (const id of brain.known.keys()) {
      const o = L.loot.find(l => l.id === id);
      if (!o) { brain.known.delete(id); continue; }   // (gone: someone took it; a player finds that out on arrival, close enough)
      out.push(o);
    }
    if (L.jackpotAt != null) for (const o of L.loot) if (o.jackpot && !out.includes(o)) out.push(o);
    for (const o of L.bags) if (!o.flying) out.push(o);
    return out.map(o => {
      const d = Math.hypot(o.x - me.x, o.z - me.z) + Math.abs(o.y - me.y) * 3;
      return { o, d, score: (o.value + (o.jackpot ? 400 : 0)) / (8 + d) };
    }).filter(t => !(t.o.bag && t.o.crew === P.crew && t.o.thrown && t.o.by === me.id && L.t - (t.o.at ?? 0) < 1))
      .sort((a, b) => b.score - a.score);
  }
  // looks for glowing loot in view (its cone, or close all round), every BOT.seeEvery s
  function look(b, sim, me, now) {
    if (now < brain.seeAt) return;
    brain.seeAt = now + BOT.seeEvery;
    const eye = eyeOf(me), half = 50 * Math.PI / 180;
    for (const o of L.loot) {
      if (brain.known.has(o.id)) continue;
      const d = Math.hypot(o.x - me.x, o.z - me.z);
      if (d > BOT.seeReach || Math.abs(o.y - me.y) > 2.5) continue;
      const a = anglesTo(eye, { x: o.x, y: o.y + 0.15, z: o.z });
      if (d > 3 && Math.abs(wrap(a.yaw - me.yaw)) > half) continue;
      if (clearLine(sim.world, eye, { x: o.x, y: o.y + 0.15, z: o.z })) brain.known.set(o.id, now);
    }
  }
  // to an item or a bag: walk within reach, look at it, hold E
  function grab(b, sim, me, now, o, avoid) {
    const eye = eyeOf(me), d = Math.hypot(o.x - me.x, o.z - me.z);
    if (d < 1.3 && Math.abs(o.y - me.y) < 1.2) {
      const aim = kit.lookAt(me, { x: o.x, y: o.y + (o.bag ? 0.2 : 0.15), z: o.z });
      brain.task = { kind: 'grab', id: o.id, to: { x: o.x, y: o.y, z: o.z } };
      const P = L.players.get(me.id);
      if (P.grab && P.grab.t > 0 && P.grab.target === o) brain.grabbing = true;
      return { want: aim, use: Math.abs(wrap(aim.yaw - me.yaw)) < 0.2 && Math.abs(aim.pitch - me.pitch) < 0.25 };
    }
    void eye;
    return go(b, sim, me, now, 'grab', { x: o.x, y: o.y, z: o.z, id: o.id }, avoid);
  }
  // walk somewhere (re-planned when the goal moves or the path's gone), looking where the walk kit looks, or at `aim`
  function go(b, sim, me, now, kind, to, avoid, { aim = null, sprint = true } = {}) {
    const T = brain.task;
    if (b.lick.blocked && now < b.lick.blocked.until && T && T.kind === kind && Math.hypot(T.to.x - to.x, T.to.z - to.z) < 1) { brain.task = null; return null; }
    if (!T || T.kind !== kind || Math.hypot(T.to.x - to.x, T.to.z - to.z) > 1.0 || !b.path || now - b.planAt > 4) {
      kit.setMode(b, 'lick', now);
      kit.plan(b, me, to, now);
      const P2 = nav.path(me, to, avoid); if (P2) { b.path = P2; b.pathI = 1; }
      brain.task = { kind, to: { x: to.x, y: to.y, z: to.z } };
    }
    if (b.mode !== 'lick') b.mode = 'lick';
    const w = kit.walk(b, sim, me, now, null, aim);
    if (!w) { brain.task = null; return { want: aim ? kit.lookAt(me, aim) : null, arrived: true }; }
    return { ...w, move: w.move && { ...w.move, sprint: sprint && b.P.sprint && kit.pathLeft(b, me) > 6 && !b.slice } };
  }
  // the nearest spot of its van's zone
  function nearestZone(vi, me) {
    let best = null, bd = Infinity;
    // (well inside the reach, so stopping a little short of it still banks)
    const v = L.vans[vi];
    for (const s of L.map.zones[vi]) { const d = Math.hypot(nav.X[s] - me.x, nav.Z[s] - me.z) + 6 * Math.max(0, vanDistance(v, nav.X[s], nav.Z[s]) - 1.0); if (d < bd) { bd = d; best = s; } }
    return best != null ? nav.pos(best) : L.vans[vi];
  }
  // a teammate nearer the van, in throwing reach and in sight, with room in his bag: aim, throw
  function passTo(b, sim, me, P, c, van) {
    if (c.ids.length < 2) return null;
    const mine = vanDistance(van, me.x, me.z);
    for (const id of c.ids) {
      if (id === me.id) continue;
      const q = sim.player(id), Q = L.players.get(id);
      if (!q.alive || Q.bag.value + P.bag.value > BAG.cap) continue;
      const d = Math.hypot(q.x - me.x, q.z - me.z);
      if (d < BOT.pass[0] || d > BOT.pass[1] || vanDistance(van, q.x, q.z) > mine - BOT.passGain || Math.abs(q.y - me.y) > 1) continue;
      if (!clearLine(sim.world, eyeOf(me), eyeOf(q))) continue;
      const a = kit.lookAt(me, { x: q.x, y: q.y + 0.6, z: q.z });
      const ready = Math.abs(wrap(a.yaw - me.yaw)) < 0.08;
      if (ready) brain.stats.passes++;
      return { want: a, throw: ready };
    }
    return null;
  }
  // an enemy carrier it may go after: shown by its crew's markers (the scanner, the pulse, the jackpot flash) or heard, close
  function carrier(sim, me, c) {
    for (const r of L.revealed(c.i)) {
      const Q = L.players.get(r.id);
      if (Q && Q.bag.value > 0 && Math.hypot(r.x - me.x, r.z - me.z) < BOT.hunt && vanDistance(L.vans[1 - c.van], r.x, r.z) > BOT.avoid) return r;
    }
    return null;
  }
  // the camper's spot: on the walk from the house to the enemy van, BOT.campFrom m from it (outside its wheelman's warning)
  function camp(b, sim, me, now, c, avoid) {
    const ev = 1 - c.van;
    if (!brain.campSpot || brain.campSpot.van !== ev) {
      const F = L.map.fields[ev], cands = [];
      for (let s = 0; s < nav.count; s += 2) if (F[s] >= BOT.campFrom[0] && F[s] <= BOT.campFrom[1] && vanDistance(L.vans[ev], nav.X[s], nav.Z[s]) > WHEELMAN.warn + 1) cands.push(s);
      // the one the most loot spots' walks to that van pass nearest
      let best = cands[0], bs = -Infinity;
      for (const s of cands) { const n = L.map.spots.filter(sp => Math.abs(sp.d[ev] - F[s] - Math.hypot(sp.x - nav.X[s], sp.z - nav.Z[s])) < 2).length; if (n > bs) { bs = n; best = s; } }
      brain.campSpot = best != null ? { ...nav.pos(best), van: ev } : null;
    }
    if (!brain.campSpot) return null;
    const sp = brain.campSpot, d = Math.hypot(sp.x - me.x, sp.z - me.z);
    const house = { x: 0, y: 1.5, z: -18 };   // (it watches the way from the house)
    if (d > 0.8) return go(b, sim, me, now, 'camp', sp, avoid, { sprint: true });
    brain.task = null;
    return { want: kit.lookAt(me, house, 0.3), crouch: b.P.crouch > 0.4 };
  }
  return brain;
}
