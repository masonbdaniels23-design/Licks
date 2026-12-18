// Bots that play THE LICK (step 6), on the duel bot (src/bots/bot.js): its senses, aim and fight plan stay as they are; out of a
// fight this plan picks what to do with the mode's own rules, reading only what a player could: the loot it has seen (it
// glows), the markers every player has (both vans, the announced safe, loose bags and their value, enemies the scanner or
// the pulse shows its crew), its crew's bags, what it hears (a honk at its van) and the clock.
//   strategy  'looter'  loots, banks at BOT.bankAt of a bag, fights what it meets
//             'camper'  waits on the enemy's way home for a carrier, scoops what it drops, banks that; loots nothing itself
//             'mixed'   loots, and goes after a carrier the markers or its ears give it when its own bag is light
// All of them: bank early when the clock or their health says so, scoop loose bags and spills near them, pass the bag to a
// teammate nearer the van, answer a honk at their van, and keep out of the enemy wheelman's range. THE SAFE: rush it when an
// enemy's drill is on it; in 2v2 the one nearer cracks and the other covers the room's likeliest way in; in 1v1 crack it only
// with the enemy down or not seen or heard near it lately; then grab what it spills.
import { botBuy } from './buy.js';
import { BAG, WHEELMAN, LICK } from './tuning.js';
import { vanDistance, vanFront } from './world.js';
import { roomAt } from '../bots/rooms.js';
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
  campSwitch: 20,      // s at another exit without hearing them before the camper goes back to the busiest
  campVan: WHEELMAN.fire + 2.5,   // m from the enemy van the camper may hold (inside his warning, yelled at: outside his range)
  safeQuiet: 20,       // m: in 1v1 it cracks only with the enemy down, or not seen or heard this near the safe in the last safeQuietFor s
  safeQuietFor: 6,
  safeBag: 0.5,        // it goes for the safe only with a bag under this share
  cover: [2.5, 5],     // m from the safe its cover stands
};

// give a bot (src/bots/bot.js createBot) THE LICK's plan
export function lickBrain(bot, L, nav, { strategy = 'mixed', world = null } = {}) {
  const brain = { strategy, known: new Map(), seeAt: 0, task: null, campSpot: null, explore: null, seenRoom: new Map(), lastEnemy: null, stats: { grabs: 0, banks: 0, passes: 0, scoops: 0, hunts: 0, honks: 0, cracks: 0, covers: 0, rushes: 0 },
    roam: (b, sim, me, now, dt, ctx) => roam(b, sim, me, now, dt, ctx), overdue: (b) => { brain.task = null; b.lick.blocked = { at: now0, until: now0 + 3 }; } };
  let now0 = 0;
  bot.lick = brain;
  if (strategy === 'camper' && world) for (let ev = 0; ev < L.vans.length; ev++) exitsFor(ev, world);   // (the exits, before any think)

  function roam(b, sim, me, now, dt, { seen, heard }) {
    now0 = now;
    const P = L.players.get(me.id);
    // THE VAN BUY: once a round, by its tier and how it plays (src/lick/buy.js botBuy), seeded by the round and its id
    if (P && L.state === 'buy' && P.buyer && brain.boughtRound !== L.round) {
      brain.boughtRound = L.round;
      let s = (L.round * 7919 + me.id * 104729 + 17) >>> 0;
      P.buyer.set(botBuy(L.tier, strategy, () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296)));
      L.ready(me.id);
    }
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
    // (where it last saw or heard an enemy: the safe's 1v1 rule)
    if (seen) brain.lastEnemy = { x: seen.m.pos.x, z: seen.m.pos.z, at: seen.m.at };
    if (heard && !String(heard.kind).startsWith('lick-')) brain.lastEnemy = { x: heard.x, z: heard.z, at: now };
    // 1) BANK: a bag worth taking home (its strategy's share, the clock, its health)
    const goHome = bag > 0 && (fill >= BOT.bankAt[strategy] || left < home + 12 || me.hp < 70 || L.cops);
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
      return go(b, sim, me, now, 'honk', { ...vanFront(van, 3), y: 0.05 }, avoid, { aim: { x: heard.x, y: 1.4, z: heard.z } });
    }
    // (the fight plan's peek and hunt, unless he was lost by the enemy van: that's his wheelman's range)
    if (lostRecently && strategy !== 'looter' && bag < BAG.cap * 0.5 && vanDistance(enemyVan, seen.m.pos.x, seen.m.pos.z) > BOT.avoid) return null;
    // 3) THE SAFE (announced to everyone, marked, the drill heard across the house)
    const safe = safePlan(b, sim, me, now, P, c, avoid, fill);
    if (safe) return safe;
    // 4) loot: what it's seen, loose bags and spills it knows of, what the opened safe spilled, nearest first by worth
    const loot = targets(me, P).filter(t => vanDistance(enemyVan, t.o.x, t.o.z) > BOT.avoid);   // (never inside the enemy wheelman's warning)
    if (strategy === 'camper') {
      // the camper scoops only what was dropped, thrown or spilled from the safe, and waits on the enemy's way home for a carrier
      const scoop = loot.find(t => t.o.bag || t.o.spill || t.o.safe);
      if (scoop && scoop.d < 25) return grab(b, sim, me, now, scoop.o, avoid);
      const hunt = carrier(sim, me, c);
      if (hunt) { brain.stats.hunts++; return go(b, sim, me, now, 'hunt', hunt, avoid, { aim: { x: hunt.x, y: hunt.y + 1.4, z: hunt.z } }); }
      return camp(b, sim, me, now, c, avoid, heard);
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
    // 5) nothing known: explore the house's rooms (never the yards by the enemy van), looking round each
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

  // what loot it knows of: what it has seen, and what everyone's markers show (the opened safe's spill, loose bags); worth / distance
  function targets(me, P) {
    const out = [];
    for (const id of brain.known.keys()) {
      const o = L.loot.find(l => l.id === id);
      if (!o) { brain.known.delete(id); continue; }   // (gone: someone took it; a player finds that out on arrival, close enough)
      out.push(o);
    }
    if (L.safe?.state === 'open') for (const o of L.loot) if (o.safe && !out.includes(o)) out.push(o);
    for (const o of L.bags) if (!o.flying) out.push(o);
    return out.map(o => {
      const d = Math.hypot(o.x - me.x, o.z - me.z) + Math.abs(o.y - me.y) * 3;
      return { o, d, score: o.value / (8 + d) };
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
    // (an item on a furniture top up to 1.8 m over its floor: a display cabinet's is 1.2 m, a shelf's more)
    if (d < 1.3 && o.y - me.y > -1.2 && o.y - me.y < 1.8) {
      const aim = kit.lookAt(me, { x: o.x, y: o.y + (o.bag ? 0.2 : 0.15), z: o.z });
      brain.task = { kind: 'grab', id: o.id, to: { x: o.x, y: o.y, z: o.z } };
      const P = L.players.get(me.id);
      if (P.grab && P.grab.t > 0 && P.grab.target === o) brain.grabbing = true;
      return { want: aim, use: Math.abs(wrap(aim.yaw - me.yaw)) < 0.2 && Math.abs(aim.pitch - me.pitch) < 0.25 };
    }
    void eye;
    // (to its stand spot when it has one: the item's own point is on a piece of furniture, off the walk map)
    const to = o.foot && !o.bag ? o.foot : o;
    return go(b, sim, me, now, 'grab', { x: to.x, y: to.y, z: to.z, id: o.id }, avoid);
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
  // THE SAFE's plan, or null
  function safePlan(b, sim, me, now, P, c, avoid, fill) {
    const S = L.safe;
    if (!S || S.state !== 'live' || fill >= BOT.safeBag) return null;
    const aimAt = { x: S.front.x, y: S.y + 0.6, z: S.front.z };
    // an enemy's drill on it: everyone goes, the gun up at the safe's door
    if (S.cracking && S.crew !== P.crew) { brain.stats.rushes++; return go(b, sim, me, now, 'rush', S.stand, avoid, { aim: { x: S.x, y: S.y + 1.2, z: S.z } }); }
    if (brain.strategy === 'camper') return null;
    const d = q => Math.hypot(S.stand.x - q.x, S.stand.z - q.z) + Math.abs(S.stand.y - q.y) * 3;
    const mates = c.ids.filter(id => id !== me.id && sim.player(id).alive && L.players.get(id).bag.value < BAG.cap * BOT.safeBag).map(id => sim.player(id));
    const cracker = mates.every(q => d(me) <= d(q));
    if (cracker) {
      // 1v1 (no teammate): only with the enemy down, or not seen or heard near the safe lately (it's a gamble)
      if (!mates.length) {
        const enemies = L.crews[1 - c.i].ids.map(id => sim.player(id)).filter(q => q.alive);
        const E = brain.lastEnemy, near = E && now - E.at < BOT.safeQuietFor && Math.hypot(E.x - S.x, E.z - S.z) < BOT.safeQuiet;
        if (enemies.length && near) return null;
      }
      if (Math.hypot(S.stand.x - me.x, S.stand.z - me.z) < 0.5 && Math.abs(S.stand.y - me.y) < 1) {
        const aim = kit.lookAt(me, aimAt);
        if (!brain.task || brain.task.kind !== 'crack') brain.stats.cracks++;
        brain.task = { kind: 'crack', to: S.stand };
        return { want: aim, use: Math.abs(wrap(aim.yaw - me.yaw)) < 0.25 && Math.abs(aim.pitch - me.pitch) < 0.3 };
      }
      return go(b, sim, me, now, 'crack-walk', S.stand, avoid);
    }
    // the cover: a few metres off the safe, watching the safe room's way in that the enemy's van is nearest by walk
    const R = b.graph.rooms[b.graph.roomOf(S.stand.x, S.stand.y, S.stand.z)], F = L.map.fields[1 - c.van];
    let way = null, wd = Infinity;
    for (const e of R?.exits || []) { const s = nav.nearest(e.at.x, e.at.y, e.at.z, 1.5); if (s >= 0 && F[s] < wd) { wd = F[s]; way = e.at; } }
    const watch = way || S.stand, dx = watch.x - S.stand.x, dz = watch.z - S.stand.z, L2 = Math.hypot(dx, dz) || 1, k = Math.min(BOT.cover[1], Math.max(BOT.cover[0], L2 * 0.5));
    const q = nav.nearest(S.stand.x + dx / L2 * k, S.stand.y, S.stand.z + dz / L2 * k, 2), spot = q >= 0 ? nav.pos(q) : S.stand;
    brain.stats.covers++;
    const w = go(b, sim, me, now, 'cover', spot, avoid, { aim: { x: watch.x, y: (watch.y ?? S.y) + 1.4, z: watch.z } });
    return w.arrived ? { want: kit.lookAt(me, { x: watch.x, y: (watch.y ?? S.y) + 1.4, z: watch.z }) } : w;
  }
  // an enemy carrier it may go after: shown by its crew's markers (the scanner, the pulse) or heard, close
  function carrier(sim, me, c) {
    for (const r of L.revealed(c.i)) {
      const Q = L.players.get(r.id);
      if (Q && Q.bag.value > 0 && Math.hypot(r.x - me.x, r.z - me.z) < BOT.hunt && vanDistance(L.vans[1 - c.van], r.x, r.z) > BOT.avoid) return r;
    }
    return null;
  }
  // THE CAMPER, an ambusher: it holds a house exit the enemy's carriers take home (weighted by the loot spots whose walk to their
  // van goes through it), from the side, 4-9 m off (outside, or inside where outside is in their wheelman's range), crouched, its sights on the doorway at head height; the fight plan takes over
  // the moment he shows. It moves to the exit it hears the enemy nearest (a carrier is louder), and after a while with nothing goes
  // back to the busiest. It takes the wheelman's yelling; never his range.
  // (measured once a map, shared by every camper on it: at a camper's creation when it's given the world, never inside a think;
  // 1.5 s on THE FOREST MANSION)
  function exitsFor(ev, world) {
    const cache = L.map.campExits || (L.map.campExits = {});
    if (cache[ev]) return cache[ev];
    const G = bot.graph, F = L.map.fields[ev], v = L.vans[ev], out = [];
    for (const o of G.openings) {
      const A = G.rooms[o.a].room, B = G.rooms[o.b].room;
      if (!A || !B || !!A.outside === !!B.outside) continue;   // inside to outside only
      const se = nav.nearest(o.at.x, o.at.y, o.at.z, 1.5); if (se < 0) continue;
      // the loot spots whose shortest walk to the van passes through this doorway (the walk from it, measured once per map)
      const cache = L.map.exitFields || (L.map.exitFields = new Map());
      const Fx = cache.get(se) || cache.set(se, nav.field([se])).get(se), Fe = F[se];
      const w = L.map.spots.filter(sp => Fx[sp.id] + Fe <= sp.d[ev] + 1.5).length;
      if (!w) continue;
      // a hold spot: outside, 4-9 m from the doorway, seeing it at head height from a crouch, off the line from it to the van
      const lx = v.x - o.at.x, lz = v.z - o.at.z, ll = Math.hypot(lx, lz) || 1;
      let best = null, bs = -Infinity;
      for (const s of nav.around(o.at.x, o.at.y, o.at.z, 9)) {
        const x = nav.X[s], z = nav.Z[s], d = Math.hypot(x - o.at.x, z - o.at.z);
        if (d < 4 || Math.abs(nav.Y[s] - o.at.y) > 0.8 || vanDistance(v, x, z) < BOT.campVan) continue;
        // (outside, off the line to the van; or, where outside is the wheelman's, inside, the doorway seen from the rooms' side)
        const r = roomAt(x, nav.Y[s], z), inside = r && !r.outside;
        const side = Math.abs((x - o.at.x) * lz - (z - o.at.z) * lx) / ll, along = ((x - o.at.x) * lx + (z - o.at.z) * lz) / ll;
        const sc = Math.min(side, 4) - Math.abs(d - 6) * 0.5 - (!inside && along < 0 ? 3 : 0) - (inside ? 1.5 : 0);
        if (sc <= bs) continue;
        if (!(Fx[s] < d + 3)) continue;   // (a short walk to the doorway: not a fence away)
        const eye = { x, y: nav.Y[s] + 1.15, z }, door = { x: o.at.x, y: o.at.y + 1.5, z: o.at.z };
        if (!clearLine(world, eye, door)) continue;
        bs = sc; best = { ...nav.pos(s) };
      }
      if (best) out.push({ at: o.at, w, hold: best });
    }
    out.sort((p, q) => q.w - p.w);
    // (only the exits that carry a real share of the routes: a quarter of the busiest's)
    return (cache[ev] = out.length ? out.filter(e => e.w >= out[0].w * 0.25) : []);
  }
  function camp(b, sim, me, now, c, avoid, heard) {
    const ev = L.crews[1 - c.i].van, exits = exitsFor(ev, sim.world);
    if (!exits.length) return null;
    const C = brain.camp && brain.camp.ev === ev ? brain.camp : (brain.camp = { ev, i: 0, since: now });
    // a sound of theirs nearer another exit: go and hold that one; nothing for a while: the next
    if (heard && now - heard.t < 1.5) {
      let bi = C.i, bd = Math.hypot(heard.x - exits[C.i].at.x, heard.z - exits[C.i].at.z) - 4;
      exits.forEach((e, i) => { const d = Math.hypot(heard.x - e.at.x, heard.z - e.at.z); if (d < bd) { bd = d; bi = i; } });
      if (bi !== C.i) { C.i = bi; C.since = now; }
    } else if (now - C.since > BOT.campSwitch && C.i !== 0) { C.i = 0; C.since = now; }   // (back to the busiest)
    const E = exits[C.i], d = Math.hypot(E.hold.x - me.x, E.hold.z - me.z);
    if (d > 0.6) return go(b, sim, me, now, 'camp', E.hold, avoid, { sprint: true, aim: d < 6 ? { x: E.at.x, y: E.at.y + 1.5, z: E.at.z } : null });
    brain.task = null;
    return { want: kit.lookAt(me, { x: E.at.x, y: E.at.y + 1.45, z: E.at.z }), crouch: true };
  }
  return brain;
}
