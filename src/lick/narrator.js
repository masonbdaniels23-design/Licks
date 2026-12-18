// THE LICK's words for one player (the page's; pure, so the tests can read them): the wheelman's rationed lines (subtitled until
// recorded), the three first-match hints, and the death and recap lines. hear(ev) takes a 'lick-*' event and returns what to
// show: { line: { who, text }?, hint?, banner?, fly? } or null.
//   rationed  one line at a time (LINES.show s); each kind at most every LINES.every s (a kind's own `every` wins); the teaching
//             lines only in a player's first match
import { LINES, HINTS, BAG } from './tuning.js';
import { keyName } from '../core/keys.js';

const SHOW = 2.6;

// lines: your wheelman's own words for some line kinds (THE LOCKER's voice: src/front/cosmetics.js ITEMS.voice)
export function createNarrator(L, me, { firstMatch = true, lines = {} } = {}) {
  const last = new Map(), hinted = new Set();
  let busyUntil = -1, grabbedThisRound = false, halfSaid = false, theirDrill = false;
  const mine = () => L.crewOf(me);
  const money = v => `$${Math.round(v).toLocaleString('en-US')}`;
  function say(kind, now, who = 'WHEELMAN') {
    const k = LINES[kind];
    if (!k || (k.teach && !firstMatch)) return null;
    const every = k.every ?? LINES.every;
    if (now < busyUntil && every > 0) return null;   // (the warnings and his death lines cut in)
    if (last.has(kind) && now - last.get(kind) < every) return null;
    last.set(kind, now); busyUntil = now + SHOW;
    return { who, text: (who === 'WHEELMAN' && lines[kind]) || k.text };
  }
  const hint = id => { if (!firstMatch || hinted.has(id)) return null; hinted.add(id); const t = HINTS.find(h => h.id === id)?.text; return t ? t.replace(/\{(\w+)\}/g, (_, a) => keyName(a)) : null; };
  return {
    show: SHOW,
    hinted,
    // the player looked at loot for the first time (the page asks each frame)
    looked() { return hint('grab'); },
    hear(ev) {
      const now = ev.t ?? L.t, c = mine();
      switch (ev.type) {
        case 'lick-round': grabbedThisRound = false; halfSaid = false; theirDrill = false; return null;
        case 'lick-grab': {
          if (ev.id !== me) return null;
          const out = {};
          if (!grabbedThisRound) { grabbedThisRound = true; out.line = say('firstGrab', now); out.hint = hint('van'); out.firstGrab = true; }
          if (!halfSaid && ev.total >= BAG.cap * 0.5) { halfSaid = true; out.line = say('halfBag', now) || out.line; }
          return out;
        }
        case 'lick-bank':
          if (ev.crew !== c) return null;
          return { line: ev.overtime ? say('buzzer', now) : ev.value >= 800 ? say('bigBank', now) : say('bank', now), fly: ev.value, mineBank: ev.id === me };
        case 'lick-drop': return ev.crew === c ? { line: say('bagDown', now) } : null;
        case 'lick-pulse': {
          const P = L.players.get(ev.id);
          if (P && P.crew !== c && ev.seen?.includes(me)) return { line: say('loaded', now), sting: true };
          return null;
        }
        case 'lick-safe': return { line: say('safe', now), banner: `THE SAFE IS IN THE ${ev.room}`, sting: true };
        case 'lick-drill': return ev.crew !== c && !theirDrill ? (theirDrill = true, { line: say('theirSafe', now) }) : null;
        case 'lick-safe-lost': theirDrill = false; return null;
        case 'lick-safe-open': return { line: ev.crew === c ? say('safeOpen', now) : say('theirSafe', now), banner: `${ev.crew === c ? "YOU'RE IN" : 'THEY CRACKED IT'} · THE SAFE · ${money(ev.value)}` };
        case 'lick-exposed': return ev.crew === c ? { line: say('exposed', now), hint: hint('exposed') } : null;
        case 'lick-snap': return ev.van >= 0 && L.crews[c] && L.crews[c].van === ev.van ? { line: say('walkIn', now) } : null;
        case 'lick-cops': return { line: say('cops', now), banner: 'COPS IN 30 · NO RESPAWNS', cops: true };
        case 'lick-warn': return ev.id === me ? { line: say(last.has('warn') && now - last.get('warn') < 6 ? 'warn2' : 'warn', now, 'THEIR WHEELMAN') } : null;
        case 'lick-died': {
          if (ev.id !== me) return null;
          const lines = [];
          if (ev.wheelman) lines.push('WHEELMAN: TOLD YOU');
          if (ev.lost > 0) lines.push(`DIED HOLDING ${money(ev.lost)}`);
          return { banner: lines.join(' · ') || 'DOWN', line: ev.wheelman ? say('killed', now, 'THEIR WHEELMAN') : null };
        }
        case 'lick-wheelman-down': return ev.crew === c ? { line: { who: '', text: LINES.dead.text } } : { banner: 'THEIR WHEELMAN IS DOWN' };
        case 'lick-wheelman-back': return ev.crew === c ? { line: say('newDriver', now) } : null;
        case 'lick-round-over': {
          const b = ev.banked, them = 1 - c;
          const head = ev.winner == null ? 'NOBODY GOT PAID' : ev.winner === c ? 'ROUND IS YOURS' : 'THEY GOT AWAY WITH IT';
          const out = { banner: `${head}\nYOU BANKED ${money(b[c])} · THEY BANKED ${money(b[them])}`, recap: true };
          if (b[c] === 0) out.line = say('empty', now);
          if (ev.matchOver) out.banner += `\n${ev.matchWinner == null ? 'MATCH DRAWN' : ev.matchWinner === c ? 'YOU WIN THE MATCH' : 'THEY WIN THE MATCH'} ${ev.score[c]}-${ev.score[them]}`;
          return out;
        }
        default: return null;
      }
    },
  };
}
