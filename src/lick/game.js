// THE LICK v1's rules (step 6), pure and headless: a mod on the simulation (src/core/sim.js `mods`), the same for the page, the
// bots and the tests. "Grab loot, get it to your van. Most cash when the cops show up wins." (THE_LICK.md section 0.)
//   loot      random spots each round, a value each (joke names, real prices), held E to grab when looked at; one item in sight
//             of each van for the first grab; at 1:00 the jackpot (announced) and the late loot, deep in the house
//   the bag   a value bar (BAG.cap); fuller: slower (to 75%), no sprint past half, louder steps; G throws it (an arc, never through
//             a wall, never banked by landing: a bag that lands in a van or out of bounds snaps back to walkable ground)
//   banking   at your van, 0.5 s, cancelled by damage; banked cash is final
//   one hand  a bag half full or more: only the pistol fires (RULES.bagOneHand, on by default)
//   death     the bag rips: half its value spills on the floor, the rest lies in the bag; anyone grabs either
//   respawn   5 s (2v2: one timer for the crew), at the van's point with no enemy in sight and furthest from them, 2 s of
//             protection (cancelled by firing, a pickup, the house, dealing damage); none in the cops' last 30 s
//   the round 3:00, the cops' last 30 s, the overtime grace for a carrier at his van; first to 3, the vans swapping
//   helpers   the idle scanner (20 s without loot: exposed, 1.5 s every 5 s), the carrier pulse (a full bag or the jackpot: you
//             see enemies within 15 m for 2.5 s, they hear a sting), the jackpot carrier's flash
//   THE WHEELMAN  per van: warns at 10 m (a yell and a honk), racks 0.6 s, fires inside his painted 6 m; two shots kill
// It speaks only in events (sim.events, type 'lick-*') and its own state; what a player sees and hears of it is the page's.
import { LICK, BAG, THROW, LOOT, JACKPOT, STOCK, RESPAWN, SCAN, WHEELMAN, RULES } from './tuning.js';
import { GUNS, GUN_ORDER } from '../weapons/tuning.js';
import { createBuy, loadoutOf } from './buy.js';
import { atVan, vanDistance, driverSeat, towardHouse } from './world.js';
import { roomAt } from '../bots/rooms.js';
import { eyeHeight } from '../player/player.js';
import { lookDir } from '../player/look.js';
import { clearLine, partPoints } from '../bots/senses.js';
import { createDummy } from '../combat/dummy.js';
import { HP } from '../weapons/tuning.js';
import { LOT } from '../world/map.js';
import { damagePlayer } from '../core/sim.js';

const DEG = Math.PI / 180;

// crews: [[ids of crew 0], [ids of crew 1]]; map: src/lick/world.js buildLickMap; nav: the walk map
// tier: the budget tier ('broke' | 'hustle' | 'heist': src/lick/buy.js): THE VAN BUY before each round; none: everyone the C9 and
// the Draco, no buy (the tests and balance runs before the buy)
export function createLick(sim, map, nav, { crews, seed = 1, mode = crews[0].length > 1 ? '2v2' : '1v1', rules = {}, tier = null } = {}) {
  let r = (seed >>> 0) || 1;
  const rnd = () => { r ^= r << 13; r >>>= 0; r ^= r >>> 17; r ^= r << 5; r >>>= 0; return r / 4294967296; };
  const world = sim.world, vans = map.vans;
  const L = {
    mode, map, vans, rules: { ...RULES, ...rules }, tier, buyT: 0, round: 0, state: 'idle', t: 0, overAt: 0, overtime: 0, cops: false,
    crews: crews.map((ids, i) => ({ i, ids, van: i, banked: 0, bankedAt: Infinity, active: 0, exposed: false, exposedAt: 0, respawnAt: null, team: `crew${i}` })),
    score: [0, 0], draws: 0, winner: null, rounds: [],
    tally: new Map(),   // id -> { kills, deaths, banked } over the match (the score screen)
    loot: [], bags: [], nextId: 1, jackpotAt: null, jackpotCarrier: null,
    players: new Map(),   // id -> { crew, bag: { value, items: [] }, grab, bank, shield, ... }
    wheelmen: vans.map((v, i) => makeWheelman(v, i)),
    stats: { trips: [], intercepted: 0, interceptedValue: 0, deaths: 0, quickDeaths: 0, snaps: 0, throws: 0, bonks: 0, firstContact: null, banks: 0 },
    start, step, command, player: playerStep, crewOf: id => L.players.get(id)?.crew, bagOf: id => L.players.get(id)?.bag,
    revealed, vanOf: c => vans[L.crews[c].van],
  };
  crews.forEach((ids, c) => ids.forEach(id => { const p = sim.player(id); p.team = L.crews[c].team; L.players.set(id, newPlayer(c)); }));
  sim.friendlyFire = false;
  for (const w of L.wheelmen) sim.targets.push(w.body);
  sim.mods.push(L);

  const tallyOf = id => L.tally.get(id) || L.tally.set(id, { kills: 0, deaths: 0, banked: 0 }).get(id);
  function newPlayer(crew) { return { crew, bag: { value: 0, items: [] }, grab: null, bank: 0, shield: 0, look: null, spawnAt: 0, spawnPoint: null, deadAt: null, lastHit: null, pulseUntil: 0, filledOnce: false, trip: null }; }
  const emit = ev => sim.events.push({ ...ev, type: `lick-${ev.type}`, t: L.t });

  // ---- a round ----
  function start() {
    L.round++; L.t = 0; L.state = 'live'; L.overtime = 0; L.cops = false; L.winner = null; L.jackpotAt = null; L.jackpotCarrier = null;
    if (L.round > 1) for (const c of L.crews) c.van = 1 - c.van;   // the vans swap every round
    sim.resetRound();
    for (const c of L.crews) { c.banked = 0; c.bankedAt = Infinity; c.active = 0; c.exposed = false; c.respawnAt = null; }
    L.loot.length = 0; L.bags.length = 0;
    for (const [i, w] of L.wheelmen.entries()) { w.crew = L.crews.findIndex(c => c.van === i); w.body.team = L.crews[w.crew].team; reviveWheelman(w); }
    stock();
    for (const c of L.crews) c.ids.forEach((id, k) => {
      const pts = map.spawns[c.van], at = pts[k % pts.length], P = L.players.get(id);
      Object.assign(P, newPlayer(c.i));
      sim.spawn(sim.player(id), { ...at, yaw: at.yaw }); P.spawnAt = 0; P.spawnPoint = k % pts.length; P.shield = RESPAWN.protect; sim.player(id).shield = RESPAWN.protect;
    });
    emit({ type: 'round', n: L.round, vans: L.crews.map(c => c.van) });
    // THE VAN BUY: with a tier, LICK.buy s in the van first (frozen; the clock waits), everyone's buy started from his last
    if (L.tier) {
      L.state = 'buy'; L.buyT = LICK.buy;
      for (const P of L.players.values()) { P.buyer = createBuy(L.tier, P.lastBuy); P.ready = false; }
      emit({ type: 'buy', n: L.round, tier: L.tier, time: LICK.buy });
    }
  }
  // a player done shopping; when everyone is, the doors close early (bots are ready once they've bought)
  L.ready = id => { const P = L.players.get(id); if (!P || L.state !== 'buy') return; P.ready = true; if ([...L.players.values()].every(q => q.ready)) goLive(); };
  // the van's doors close: each player's buy is his loadout for the round (and his respawns in it), the guns full, the vest on
  function goLive() {
    for (const [id, P] of L.players) {
      const b = P.buyer.buy, p = sim.player(id), lo = loadoutOf(b);
      P.lastBuy = b; p.loadout = lo.guns; p.armour = lo.armour;
    }
    sim.resetRound();
    L.state = 'live'; L.t = 0;
    emit({ type: 'live', n: L.round });
  }
  // the house's loot: STOCK bags' worth of ordinary items, at random spots, in pairs mirrored between the vans (an item a walk d0
  // from van 0 and d1 from van 1 has a twin at about d1 and d0), so the round favours neither; plus each van's first-grab item
  function stock(late = false) {
    const spots = map.spots.filter(s => !L.loot.some(l => Math.hypot(l.x - s.x, l.z - s.z) < 1 && Math.abs(l.y - s.y) < 1));
    let budget = (late ? STOCK.late * STOCK[mode] : STOCK[mode]) * BAG.cap;
    const table = LOOT.filter(k => late ? true : !k.late);
    let guard = 0;
    while (budget > 0 && spots.length > 1 && guard++ < 200) {
      const a = late ? deepest(spots) : spots[Math.floor(rnd() * spots.length)];
      spots.splice(spots.indexOf(a), 1);
      // its twin: the spot whose distances are a's swapped
      let b = null, bd = Infinity;
      for (const s of spots) { const d = Math.abs(s.d[0] - a.d[1]) + Math.abs(s.d[1] - a.d[0]); if (d < bd) { bd = d; b = s; } }
      if (b) spots.splice(spots.indexOf(b), 1);
      const kind = pick(table.filter(k => (!k.upstairs || a.upstairs) && (!k.downstairs || !a.upstairs)));
      for (const s of b ? [a, b] : [a]) { addLoot(kind, s); budget -= kind.value; }
    }
    if (!late) map.firstGrab.forEach(s => s && addLoot(LOOT.find(k => k.kind === 'cash'), s, { first: true }));
  }
  const deepest = spots => spots.reduce((best, s) => Math.min(...s.d) - Math.abs(s.d[0] - s.d[1]) * 0.5 > Math.min(...best.d) - Math.abs(best.d[0] - best.d[1]) * 0.5 ? s : best, spots[0]);
  function pick(table) {
    const sum = table.reduce((a, k) => a + k.w, 0);
    let x = rnd() * sum;
    for (const k of table) if ((x -= k.w) <= 0) return k;
    return table[table.length - 1];
  }
  function addLoot(kind, at, extra = {}) {
    const l = { id: L.nextId++, kind: kind.kind, name: kind.name, value: kind.value, hold: kind.hold, x: at.x, y: at.y, z: at.z, ...extra };
    L.loot.push(l);
    return l;
  }

  // at his van: in its zone (src/lick/world.js: within reach, on the van's side of any fence)
  const inZone = (vi, p) => atVan(vans[vi], p) && map.zoneSet[vi].has(nav.nearest(p.x, p.y, p.z, 1));
  L.inZone = inZone;

  // ---- a player's command, before his step: ONE HAND ON THE BAG ----
  // from half full only the pistol fires: holding the primary as the bag crosses half swaps to the pistol; asking for the primary
  // is refused (a 'lick-onehand' cue, at most every 0.6 s). p.oneHand is his own state: the HUD and the bots read it.
  function command(p, cmd) {
    const P = L.players.get(p.id);
    if (!P || !p.gun) return;
    // in the van (the buy): he looks round, nothing else
    if (L.state === 'buy') { cmd.f = cmd.s = 0; cmd.fire = cmd.sprint = cmd.use = cmd.kick = cmd.throw = cmd.reload = false; cmd.slot = 0; return; }
    p.oneHand = L.rules.bagOneHand && P.bag.value >= BAG.cap * BAG.oneHandAt;
    if (!p.oneHand) return;
    const pistol = GUN_ORDER.find(k => GUNS[k].cls === 'pistol' && p.gun.guns[k]);
    if (!pistol) return;
    const wants = cmd.slot === -1 ? GUN_ORDER.find(k => k !== p.gun.current && p.gun.guns[k]) : cmd.slot ? GUN_ORDER.find(k => GUNS[k].slot === cmd.slot && p.gun.guns[k]) : null;
    if (wants && wants !== pistol) {
      cmd.slot = 0;
      if (L.t - (P.refusedAt ?? -9) > 0.6) { P.refusedAt = L.t; emit({ type: 'onehand', id: p.id, refused: true }); }
    }
    if (p.gun.current !== pistol && !cmd.slot) { cmd.slot = GUNS[pistol].slot; emit({ type: 'onehand', id: p.id, swapped: true }); }
  }

  // ---- each player's step (the sim calls it with his command before his presses are spent) ----
  function playerStep(p, cmd, dt) {
    const P = L.players.get(p.id);
    if (!P || L.state === 'idle') return;
    // the bag's costs: slower, no sprint past half, louder
    const fill = Math.min(1, P.bag.value / BAG.cap);
    p.pace = 1 - (1 - BAG.slowFull) * fill;
    p.noSprint = fill > BAG.noSprintPast;
    p.loud = 1 + (BAG.loudFull - 1) * fill;
    // spawn protection: runs out; firing (below, from the events), a pickup or the house end it
    if (P.shield > 0) { P.shield -= dt; if (roomAt(p.x, p.y, p.z) && !roomAt(p.x, p.y, p.z).outside) P.shield = 0; }
    p.shield = Math.max(0, P.shield);
    if (L.state !== 'live' && L.state !== 'overtime') return;
    // G: the whole bag, in an arc
    if (cmd.throw && P.bag.value > 0) throwBag(p, P);
    // what he looks at: the nearest item or loose bag in reach, in his look's cone, in a clear line
    const eye = { x: p.x, y: p.y + eyeHeight(p), z: p.z }, dir = lookDir(p.yaw, p.pitch);
    P.look = looked(eye, dir);
    if (cmd.use && P.look) {
      if (!P.grab || P.grab.target !== P.look) P.grab = { target: P.look, t: 0 };
      P.grab.t += dt;
      const need = P.look.bag ? BAG.bagGrab : P.look.hold;
      if (P.grab.t >= need) { take(p, P, P.look); P.grab = null; }
    } else P.grab = null;
    // banking: at his van with something in the bag; damage cancels it (step, below)
    const c = L.crews[P.crew];
    if (P.bag.value > 0 && inZone(c.van, p)) {
      P.bank += dt;
      if (P.bank >= BAG.bank) bank(p, P, c);
    } else P.bank = 0;
  }
  function looked(eye, dir) {
    let best = null, bd = Infinity;
    const consider = (o, y) => {
      const dx = o.x - eye.x, dy = y - eye.y, dz = o.z - eye.z, d = Math.hypot(dx, dy, dz);
      if (d > BAG.grabReach + 0.6 || d < 0.05) return;
      const flat = Math.hypot(dx, dz);
      if (flat > BAG.grabReach) return;
      const cos = (dx * dir.x + dy * dir.y + dz * dir.z) / d;
      if (cos < Math.cos(BAG.grabCone * DEG) && d > 0.7) return;
      if (d >= bd) return;
      if (!clearLine(world, eye, { x: o.x, y, z: o.z })) return;
      best = o; bd = d;
    };
    for (const l of L.loot) consider(l, l.y + 0.15);
    for (const b of L.bags) if (!b.flying) consider(b, b.y + 0.2);
    return best;
  }
  function take(p, P, o) {
    const c = L.crews[P.crew], before = P.bag.value;
    if (o.bag) {   // a loose bag: it joins his, up to the cap; the rest stays on the floor
      const room = BAG.cap - P.bag.value;
      if (room <= 0) { emit({ type: 'full', id: p.id }); return; }
      o.items.sort((a, b) => b.value - a.value);
      const kept = [];
      for (const it of o.items) { if (it.value <= BAG.cap - P.bag.value) { P.bag.items.push(it); P.bag.value += it.value; } else kept.push(it); }
      o.items = kept; o.value = kept.reduce((a, it) => a + it.value, 0);
      if (!o.items.length) L.bags.splice(L.bags.indexOf(o), 1);
      if (o.crew !== P.crew && o.dropped) { L.stats.intercepted++; L.stats.interceptedValue += P.bag.value - before; }
      emit({ type: 'grab', id: p.id, bag: true, value: P.bag.value - before, total: P.bag.value, from: o.crew, x: o.x, y: o.y, z: o.z });
    } else {
      if (P.bag.value + o.value > BAG.cap) { emit({ type: 'full', id: p.id, need: o.value }); return; }
      L.loot.splice(L.loot.indexOf(o), 1);
      P.bag.items.push({ kind: o.kind, name: o.name, value: o.value, jackpot: !!o.jackpot });
      P.bag.value += o.value;
      if (o.jackpot) { L.jackpotCarrier = p.id; pulse(p, P); }
      emit({ type: 'grab', id: p.id, kind: o.kind, name: o.name, value: o.value, total: P.bag.value, jackpot: !!o.jackpot, spill: !!o.spill, x: o.x, y: o.y, z: o.z });
    }
    if (!P.trip) P.trip = { t: L.t };
    c.active = L.t; c.exposed = false;
    P.shield = 0;
    if (P.bag.value >= BAG.cap - 20 && before < BAG.cap - 20) pulse(p, P);
  }
  // the carrier pulse: HE sees enemies within SCAN.pulseReach for SCAN.pulseShow s; they hear a sting
  function pulse(p, P) {
    P.pulseUntil = L.t + SCAN.pulseShow;
    const seen = [];
    for (const q of sim.players) if (q.alive && L.players.get(q.id)?.crew !== P.crew && Math.hypot(q.x - p.x, q.z - p.z, q.y - p.y) <= SCAN.pulseReach) seen.push(q.id);
    emit({ type: 'pulse', id: p.id, seen });
  }
  function bank(p, P, c) {
    const v = P.bag.value;
    c.banked += v; c.bankedAt = L.t; c.active = L.t; c.exposed = false;
    if (P.trip) L.stats.trips.push({ t: L.t - P.trip.t, value: v });
    if (P.bag.items.some(it => it.jackpot) && L.jackpotCarrier === p.id) L.jackpotCarrier = null;
    P.bag = { value: 0, items: [] }; P.bank = 0; P.trip = null; L.stats.banks++; tallyOf(p.id).banked += v;
    emit({ type: 'bank', id: p.id, crew: c.i, value: v, total: c.banked, overtime: L.state === 'overtime' });
  }

  // ---- throwing (G): the whole bag, in an arc; flown in short steps, each a ray against the drawn house ----
  function throwBag(p, P) {
    const fill = Math.min(1, P.bag.value / BAG.cap), R = THROW.far - (THROW.far - THROW.near) * fill;
    // (R on level ground from the hand's height: y(x) = h + x tan a - g x^2 / (2 v^2 cos^2 a) = 0 at x = R)
    const a = Math.max(0.15, Math.min(1.1, p.pitch + THROW.up)), eye = { x: p.x, y: p.y + eyeHeight(p) - 0.2, z: p.z }, h = eye.y - p.y;
    const speed = Math.sqrt(THROW.gravity * R * R / (2 * Math.cos(a) ** 2 * (h + R * Math.tan(a))));
    const b = { id: L.nextId++, bag: true, crew: P.crew, by: p.id, thrown: true, value: P.bag.value, items: P.bag.items, x: eye.x, y: eye.y, z: eye.z,
      vx: -Math.sin(p.yaw) * Math.cos(a) * speed, vy: Math.sin(a) * speed, vz: -Math.cos(p.yaw) * Math.cos(a) * speed, flying: true, age: 0, bonked: new Set([p.id]) };
    L.bags.push(b);
    if (L.jackpotCarrier === p.id) L.jackpotCarrier = null;
    P.bag = { value: 0, items: [] }; P.bank = 0;
    L.stats.throws++;
    emit({ type: 'throw', id: p.id, value: b.value, bagId: b.id });
  }
  function flyBags(dt) {
    for (const b of L.bags) {
      if (!b.flying) continue;
      const n = Math.max(1, Math.ceil(dt / THROW.step)), h = dt / n;
      for (let i = 0; i < n && b.flying; i++) {
        b.vy -= THROW.gravity * h;
        const dx = b.vx * h, dy = b.vy * h, dz = b.vz * h, len = Math.hypot(dx, dy, dz);
        b.age += h;
        // a head in the way: bonk (no damage, no stun)
        for (const q of sim.players) {
          if (!q.alive || b.bonked.has(q.id)) continue;
          const head = partPoints(q).head;
          if (head && Math.hypot(head.x - (b.x + dx / 2), head.y - (b.y + dy / 2), head.z - (b.z + dz / 2)) < THROW.bonk) { b.bonked.add(q.id); L.stats.bonks++; emit({ type: 'bonk', id: q.id, by: b.by, x: head.x, y: head.y, z: head.z }); }
        }
        const hit = len > 1e-6 ? world.castRound(b, { x: dx / len, y: dy / len, z: dz / len }, len + 0.12).find(s => s.material !== 'SEE-THROUGH') : null;
        if (hit) {
          if (hit.normal.y > 0.6) { land(b, hit.point); break; }
          // a wall: it drops straight down from this side of it (never through)
          b.x = hit.point.x + hit.normal.x * 0.15; b.y = hit.point.y + hit.normal.y * 0.15; b.z = hit.point.z + hit.normal.z * 0.15;
          b.vx = 0; b.vz = 0; b.vy = Math.min(b.vy, 0);
          continue;
        }
        b.x += dx; b.y += dy; b.z += dz;
        if (b.y < -5 || b.age > THROW.maxFlight) { land(b, { x: b.x, y: Math.max(b.y, 0), z: b.z }); break; }
      }
    }
  }
  // where it lies; out of bounds, in or on a van, or off the walk map (a roof): snapped back to the nearest walkable ground
  function land(b, at) {
    b.flying = false; b.x = at.x; b.y = at.y; b.z = at.z;
    const out = at.x < LOT.x[0] + 0.3 || at.x > LOT.x[1] - 0.3 || at.z < LOT.z[0] + 0.3 || at.z > LOT.z[1] - 0.3;
    const inVan = vans.findIndex(v => vanDistance(v, at.x, at.z) <= BAG.vanReach);
    const s = nav.nearest(at.x, at.y, at.z, 2.5);
    const offMap = s < 0 || Math.abs(nav.Y[s] - at.y) > 0.6;
    if (out || inVan >= 0 || offMap) {
      const to = snapSpot(at, inVan >= 0 ? vans[inVan] : null);
      if (to) { b.x = to.x; b.y = to.y; b.z = to.z; L.stats.snaps++; }
      emit({ type: 'snap', bagId: b.id, why: out ? 'out' : inVan >= 0 ? 'van' : 'off', van: inVan, x: b.x, y: b.y, z: b.z });
    }
    emit({ type: 'landed', bagId: b.id, value: b.value, x: b.x, y: b.y, z: b.z, crew: b.crew, van: inVan });
  }
  function snapSpot(at, van) {
    let best = null, bd = Infinity;
    for (const s of nav.around(Math.max(LOT.x[0] + 1, Math.min(LOT.x[1] - 1, at.x)), at.y, Math.max(LOT.z[0] + 1, Math.min(LOT.z[1] - 1, at.z)), 8)) {
      const p = nav.pos(s);
      if (vans.some(v => vanDistance(v, p.x, p.z) <= BAG.vanReach + 0.5)) continue;
      const d = Math.hypot(p.x - at.x, p.z - at.z) + Math.abs(p.y - at.y);
      if (d < bd) { bd = d; best = p; }
    }
    if (best) return best;
    const s = nav.nearest(at.x, 0, at.z, 15);
    return s >= 0 ? nav.pos(s) : null;
  }

  // ---- after every sim step: deaths, damage, the wheelmen, respawns, the scanner, the clock ----
  function step(dt, events) {
    if (L.state === 'idle') return;
    if (L.state === 'over') { if ((L.t += dt) - L.overAt >= LICK.after && !L.matchOver) start(); return; }
    if (L.state === 'buy') { if ((L.buyT -= dt) <= 0) goLive(); return; }
    L.t += dt;
    for (const ev of events) {
      if (ev.type === 'hurt') {
        const P = L.players.get(ev.id); if (P) { P.bank = 0; P.lastHit = { by: ev.by, at: L.t }; }   // damage cancels a bank
        if (L.stats.firstContact == null && L.players.has(ev.by)) L.stats.firstContact = L.t;
        for (const w of L.wheelmen) if (w.alive && L.players.get(ev.id)?.crew === w.crew && !w.aggro) w.aggro = ev.by;
      } else if (ev.type === 'shot' && L.players.has(ev.by)) { const P = L.players.get(ev.by); P.shield = 0; sim.player(ev.by).shield = 0; }
      else if (ev.type === 'down' && L.players.has(ev.id)) died(sim.player(ev.id), ev);
    }
    flyBags(dt);
    for (const w of L.wheelmen) wheelman(w, dt);
    // respawns (none in the cops' last 30 s)
    for (const c of L.crews) {
      if (c.respawnAt != null && L.t >= c.respawnAt) {
        c.respawnAt = null;
        if (!L.cops) for (const id of c.ids) if (!sim.player(id).alive) respawn(sim.player(id), c);
      }
    }
    // the idle scanner: a crew that hasn't touched loot in SCAN.idle s is exposed (it runs through the cops' phase)
    for (const c of L.crews) {
      if (!c.exposed && L.t - c.active >= SCAN.idle) { c.exposed = true; c.exposedAt = L.t; emit({ type: 'exposed', crew: c.i }); }
    }
    // the jackpot and the late loot at 1:00
    if (L.jackpotAt == null && L.t >= JACKPOT.at) {
      const free = map.spots.filter(s => !L.loot.some(l => Math.hypot(l.x - s.x, l.z - s.z) < 1 && Math.abs(l.y - s.y) < 1));
      // (the map's jackpot spot when it has one and it's free: src/world/active.js jackpot; else the deepest, even between the vans)
      const s = map.jackpot && free.includes(map.jackpot) ? map.jackpot : deepest(free.length ? free : map.spots);
      const j = addLoot(JACKPOT, s, { jackpot: true });
      L.jackpotAt = L.t;
      stock(true);
      emit({ type: 'jackpot', x: j.x, y: j.y, z: j.z, room: s.room, value: j.value });
    }
    // the cops, then the end (with the overtime grace for a carrier at his van)
    if (!L.cops && L.t >= LICK.round - LICK.cops) { L.cops = true; emit({ type: 'cops' }); }
    if (L.state === 'live' && L.t >= LICK.round) {
      const near = [...L.players].some(([id, P]) => { const p = sim.player(id); return p.alive && P.bag.value > 0 && vanDistance(vans[L.crews[P.crew].van], p.x, p.z) <= LICK.overtimeReach; });
      if (near) { L.state = 'overtime'; L.overtime = 0; emit({ type: 'overtime' }); } else end();
    } else if (L.state === 'overtime') {
      L.overtime += dt;
      const near = [...L.players].some(([id, P]) => { const p = sim.player(id); return p.alive && P.bag.value > 0 && vanDistance(vans[L.crews[P.crew].van], p.x, p.z) <= LICK.overtimeReach; });
      if (!near || L.overtime >= LICK.overtime) end();
    }
  }
  function died(p, ev) {
    const P = L.players.get(p.id), c = L.crews[P.crew];
    L.stats.deaths++; tallyOf(p.id).deaths++;
    if (L.players.has(ev.by) && L.players.get(ev.by).crew !== P.crew) tallyOf(ev.by).kills++;
    if (L.t - P.spawnAt < RESPAWN.quickDeath && P.spawnAt > 0) { L.stats.quickDeaths++; P.badPoint = { point: P.spawnPoint, picks: 2 }; c.badPoint = P.badPoint; }
    P.deadAt = L.t;
    const lost = P.bag.value;
    if (lost > 0) drop(p, P);
    if (L.jackpotCarrier === p.id) L.jackpotCarrier = null;
    const byWheelman = typeof ev.by === 'string' && ev.by.startsWith('wheelman');
    emit({ type: 'died', id: p.id, by: ev.by, wheelman: byWheelman, lost, crew: P.crew, x: p.x, y: p.y, z: p.z });
    // the crew's one timer: the first death starts it, a teammate who dies before it ends joins it
    if (c.respawnAt == null) c.respawnAt = L.t + RESPAWN.time;
  }
  // the bag rips: half its value (rounding down) spills round him as loose items; the rest lies in the bag
  function drop(p, P) {
    const items = P.bag.items.slice(), half = Math.floor(P.bag.value * BAG.spill);
    for (let i = items.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [items[i], items[j]] = [items[j], items[i]]; }
    let spilled = 0; const keep = [], spill = [];
    for (const it of items) { if (spilled + it.value <= half) { spill.push(it); spilled += it.value; } else keep.push(it); }
    const near = nav.around(p.x, p.y, p.z, BAG.spillReach);
    for (const it of spill) {
      const s = near.length ? nav.pos(near[Math.floor(rnd() * near.length)]) : { x: p.x, y: p.y, z: p.z };
      addLoot({ ...it, hold: 0.4 }, s, { spill: true, jackpot: it.jackpot });
    }
    if (keep.length) L.bags.push({ id: L.nextId++, bag: true, crew: P.crew, dropped: true, value: keep.reduce((a, it) => a + it.value, 0), items: keep, x: p.x, y: p.y, z: p.z, at: L.t });
    emit({ type: 'drop', id: p.id, crew: P.crew, spilled, kept: P.bag.value - spilled, x: p.x, y: p.y, z: p.z });
    P.bag = { value: 0, items: [] };
  }
  // the spawn point round his van with no enemy in sight and furthest from the nearest enemy; a point someone died at soon
  // after spawning sits out the next two picks
  function respawn(p, c) {
    const pts = map.spawns[c.van], enemies = sim.players.filter(q => q.alive && L.players.get(q.id)?.crew !== c.i);
    let best = 0, bs = -Infinity;
    pts.forEach((pt, k) => {
      let s = 0, nearest = Infinity;
      for (const e of enemies) {
        nearest = Math.min(nearest, Math.hypot(e.x - pt.x, e.z - pt.z));
        if (clearLine(world, { x: e.x, y: e.y + eyeHeight(e), z: e.z }, { x: pt.x, y: pt.y + 1.2, z: pt.z })) s -= 100;
      }
      s += Math.min(nearest, 30);
      if (c.badPoint && c.badPoint.picks > 0 && c.badPoint.point === k) s -= 50;
      if (sim.players.some(q => q.alive && q !== p && Math.hypot(q.x - pt.x, q.z - pt.z) < 0.8)) s -= 20;
      if (s > bs) { bs = s; best = k; }
    });
    if (c.badPoint) c.badPoint.picks--;
    const at = pts[best], P = L.players.get(p.id);
    sim.spawn(p, { ...at });
    P.shield = RESPAWN.protect; p.shield = RESPAWN.protect; P.spawnAt = L.t; P.spawnPoint = best; P.bank = 0; P.grab = null;
    emit({ type: 'respawn', id: p.id, crew: c.i, point: best });
  }
  function end() {
    const [a, b] = L.crews;
    let winner = null;
    if (a.banked > b.banked) winner = 0; else if (b.banked > a.banked) winner = 1;
    else if (a.banked > 0) winner = a.bankedAt < b.bankedAt ? 0 : 1;   // a tie goes to who reached it first; $0 - $0 nobody
    L.winner = winner; L.state = 'over'; L.overAt = L.t;
    if (winner != null) L.score[winner]++; else L.draws++;
    L.rounds.push({ n: L.round, banked: [a.banked, b.banked], winner, vans: [a.van, b.van], length: L.t });
    L.matchOver = L.score.some(s => s >= LICK.winRounds) || L.round >= 5 + L.draws;
    if (L.matchOver && L.score[0] === L.score[1]) {   // after the rounds, the match's total cash decides
      const tot = c => L.rounds.reduce((s, rd) => s + rd.banked[c], 0);
      L.matchWinner = tot(0) === tot(1) ? null : tot(0) > tot(1) ? 0 : 1;
    } else if (L.matchOver) L.matchWinner = L.score[0] > L.score[1] ? 0 : 1;
    emit({ type: 'round-over', n: L.round, winner, banked: [a.banked, b.banked], score: L.score.slice(), matchOver: L.matchOver, matchWinner: L.matchWinner });
  }

  // ---- what a crew is shown of the other (the scanner, the pulse, the jackpot's flash): the page's markers and the bots' eyes ----
  // the enemies crew `c` sees through walls now: [{ id, x, y, z, why }]
  function revealed(c) {
    const out = [];
    const other = L.crews[1 - c];
    if (other.exposed && (L.t - other.exposedAt) % SCAN.every < SCAN.show) for (const id of other.ids) { const q = sim.player(id); if (q.alive) out.push({ id, x: q.x, y: q.y, z: q.z, why: 'exposed' }); }
    for (const id of L.crews[c].ids) {
      const P = L.players.get(id);
      if (P.pulseUntil > L.t) { const me = sim.player(id); for (const q of sim.players) if (q.alive && L.players.get(q.id)?.crew === other.i && Math.hypot(q.x - me.x, q.z - me.z, q.y - me.y) <= SCAN.pulseReach && !out.some(o => o.id === q.id)) out.push({ id: q.id, x: q.x, y: q.y, z: q.z, why: 'pulse' }); }
    }
    if (L.jackpotCarrier && L.t % SCAN.jackpotFlash[0] < SCAN.jackpotFlash[1]) { const q = sim.player(L.jackpotCarrier); if (q?.alive && !out.some(o => o.id === q.id)) out.push({ id: q.id, x: q.x, y: q.y, z: q.z, why: 'jackpot' }); }
    return out;
  }

  // ---- THE WHEELMAN ----
  function makeWheelman(v, i) {
    const seat = driverSeat(v);
    const body = createDummy({ id: `wheelman-${i}`, x: seat.x, y: seat.y, z: seat.z, yaw: seat.yaw, crouch: 0 });
    body.kind = 'wheelman'; body.gun = { current: 'draco', hip: 1, sights: 0, reload: null };
    const w = { i, van: v, body, crew: i, alive: true, hp: WHEELMAN.hp, state: 'idle', t: 0, shots: 0, heat: 0, target: null, warned: new Map(), honkAt: -99, deadAt: null, aggro: null, eye: { x: seat.x, y: 1.62, z: seat.z } };
    body.hurt = (amount, info, events) => {
      if (!w.alive) return false;
      body.hp = Math.max(0, body.hp - amount); body.hits++;
      events.push({ type: 'lick-wheelman-hit', i, by: info.by, damage: amount, hp: body.hp, t: L.t });
      if (body.hp <= 0) { w.alive = false; body.alive = false; w.deadAt = L.t; w.state = 'dead'; events.push({ type: 'lick-wheelman-down', i, by: info.by, crew: w.crew, t: L.t, x: body.x, y: 1.5, z: body.z }); return true; }
      return false;
    };
    return w;
  }
  function reviveWheelman(w) { w.alive = true; w.body.alive = true; w.body.hp = WHEELMAN.hp; w.state = 'idle'; w.shots = 0; w.target = null; w.aggro = null; w.warned.clear(); w.deadAt = null; }
  function wheelman(w, dt) {
    if (!w.alive) {
      if (L.t - w.deadAt >= WHEELMAN.back) { reviveWheelman(w); emit({ type: 'wheelman-back', i: w.i, crew: w.crew }); }
      return;
    }
    const v = w.van, eye = w.eye;
    // the enemies he sees out of his windows
    const seen = [];
    for (const q of sim.players) {
      if (!q.alive || L.players.get(q.id)?.crew === w.crew) continue;
      const d = Math.hypot(q.x - eye.x, q.z - eye.z);
      if (d > WHEELMAN.warn) continue;
      const chest = partPoints(q).chest;
      if (!clearLine(world, eye, chest)) continue;
      seen.push({ q, d });
    }
    // the warning: a yell and a honk for each who comes inside 10 m (the honk at most every 5 s)
    for (const { q, d } of seen) {
      if (!w.warned.has(q.id) || L.t - w.warned.get(q.id) > 8) {
        w.warned.set(q.id, L.t);
        const honk = L.t - w.honkAt >= WHEELMAN.honkEvery;
        if (honk) w.honkAt = L.t;
        emit({ type: 'warn', i: w.i, crew: w.crew, id: q.id, d, honk, x: v.x, y: 1.2, z: v.z, radius: honk ? 40 : 12 });
      }
    }
    const inRange = seen.filter(s => s.d <= WHEELMAN.fire);
    if (!inRange.length) {
      if (w.state !== 'idle' && (w.t += dt) > WHEELMAN.cool) { w.state = 'idle'; w.shots = 0; w.target = null; }
      if (w.state === 'rack') { w.state = 'idle'; }
      return;
    }
    // whom: whoever shot his crew first (if he's in range), else the nearest
    const pickT = inRange.find(s => s.q.id === w.aggro) || inRange.sort((a, b) => a.d - b.d)[0];
    if (w.state === 'idle' || !w.target || !inRange.some(s => s.q.id === w.target)) {
      w.target = pickT.q.id; w.state = 'rack'; w.t = 0;
      const far = towardHouse(v, pickT.q.x, pickT.q.z) < 0;   // the other side of the van: he slides over
      w.need = WHEELMAN.rack + (far ? WHEELMAN.slide : 0);
      emit({ type: 'rack', i: w.i, crew: w.crew, id: w.target, slide: far, x: eye.x, y: eye.y, z: eye.z });
      return;
    }
    w.t += dt;
    const tgt = inRange.find(s => s.q.id === w.target);
    if (w.state === 'rack' && w.t >= w.need) { fire(w, tgt); w.state = 'fired'; w.t = 0; }
    else if (w.state === 'fired' && w.t >= WHEELMAN.again) { fire(w, tgt); w.t = 0; }
  }
  function fire(w, { q, d }) {
    const [f1, d1, f2, d2] = WHEELMAN.first;
    const share = w.shots === 0 ? (d <= d1 ? f1 : d >= d2 ? f2 : f1 + (f2 - f1) * (d - d1) / (d2 - d1)) : 1;
    w.shots++;
    const dir = { x: (q.x - w.eye.x) / d, y: 0, z: (q.z - w.eye.z) / d };
    emit({ type: 'blast', i: w.i, crew: w.crew, id: q.id, from: w.eye, to: { x: q.x, y: q.y + 1.2, z: q.z }, x: w.eye.x, y: w.eye.y, z: w.eye.z, radius: 60 });
    // (the sim's own damage, so protection, deaths and drops all follow the rules)
    const info = { by: `wheelman-${w.i}`, zone: 'body', part: 'chest', gun: 'shotgun', through: false, dir };
    const P = L.players.get(q.id), was = q.alive;
    if (damagePlayer(q, HP * share, info, sim.events)) died(q, info);   // (inside this step: the events slice has passed)
    else if (was && q.hp < HP && P) P.bank = 0;
  }
  return L;
}
