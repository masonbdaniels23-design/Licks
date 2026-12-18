// The guns' sounds, synthesised (SLIDE CITY '04's audio.js: its gunshot recipe, the bolt / slide clack, the reload foley, the
// dry click, the hitmarker), at one mix: a shot loud, the reload and brass quiet, all through one limiter. Shots are made once
// per gun at first use from seeded noise (the same every time). Others' shots are placed where they are; a hit through cover is
// muffled and dimmer.
import { ctxOf, masterOf } from './sounds.js';

export const MIX = {
  shot: 0.55, clack: 0.4, reload: 0.5, dry: 0.5, hit: 0.5, brass: 0.12, impact: 0.18, fumble: 0.5,
  reloadParts: { out: 0.06, in: 0.35, rack: 0.8 },       // shares of the reload (GUN_SAMPLES.reload there)
  rifle: 0.8,                                            // the Draco's foley pitched down
};
// the shot's recipe per gun (audio.js queueGunshots there): length, the crack, the sub punch, the body and tail decays, the
// mechanism's ring; the clack's band and level (GUN_SYNTH.clack)
const SHOT = {
  c9: { dur: 0.38, crackAmp: 1.05, subPunch: 88, subAmp: 1.45, crackMix: 0.88, bodyDecay: 14.5, tailDecay: 6.0, metallicFreq: 1420, loud: 1.25, clack: [2600, 1.15] },
  draco: { dur: 0.52, crackAmp: 1.15, subPunch: 72, subAmp: 1.15, crackMix: 1.1, bodyDecay: 12.0, tailDecay: 5.2, metallicFreq: 1550, loud: 1, clack: [1750, 1] },
  // the van buy's (PROPOSED, by ear): the switch a sharp short pop (they run together at 1100 rpm), the .357 a deep heavy crack
  // with a long tail and no slide, the 870 the biggest and lowest, a boom
  glock: { dur: 0.3, crackAmp: 1.1, subPunch: 95, subAmp: 1.25, crackMix: 0.95, bodyDecay: 17, tailDecay: 7.5, metallicFreq: 1500, loud: 1.1, clack: [2800, 0.9] },
  revolver: { dur: 0.7, crackAmp: 1.3, subPunch: 62, subAmp: 1.6, crackMix: 1.05, bodyDecay: 10, tailDecay: 4.2, metallicFreq: 1250, loud: 1.4, clack: [1200, 0.15] },
  shotgun: { dur: 0.85, crackAmp: 1.2, subPunch: 52, subAmp: 1.9, crackMix: 0.8, bodyDecay: 8.5, tailDecay: 3.6, metallicFreq: 980, loud: 1.45, clack: [900, 0.1] },
};
const HEAVY = { draco: 1, shotgun: 1 };   // the long guns' foley pitched down (MIX.rifle)
const buffers = {};
let noiseBuf = null;

function shotBuffer(a, id) {
  if (buffers[id]) return buffers[id];
  const cfg = SHOT[id], sr = a.sampleRate, len = Math.floor(sr * cfg.dur), buf = a.createBuffer(2, len, sr);
  let seed = 357 + id.length * 7919;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let ch = 0; ch < 2; ch++) {
    const out = buf.getChannelData(ch);
    let brown = 0, mid = 0, low = 0;
    for (let i = 0; i < len; i++) {
      const t = i / sr, white = rand() * 2 - 1;
      brown = (brown + 0.045 * white) / 1.045;
      const roar = brown * 3.8;
      const shock = t < 0.0022 ? (1 - t / 0.0011) * cfg.crackAmp : 0;
      const blast = Math.exp(-t * cfg.bodyDecay);
      const sub = Math.sin(2 * Math.PI * cfg.subPunch * t * Math.exp(-t * 14)) * Math.exp(-t * 24) * cfg.subAmp;
      mid = mid * 0.62 + white * 0.38;
      const crack = (white - mid) * Math.exp(-t * 55) * cfg.crackMix;
      low = low * 0.88 + roar * 0.12;
      const room = low * Math.exp(-t * cfg.tailDecay) * 0.85;
      let mech = 0;
      if (t > 0.026 && t < 0.044) { const mt = t - 0.026; mech = Math.sin(2 * Math.PI * cfg.metallicFreq * mt) * Math.exp(-mt * 180) * 0.28; }
      out[i] = Math.tanh((shock + sub + roar * blast * 1.35 + crack + room + mech) * 1.55) * 0.85;
    }
  }
  return (buffers[id] = buf);
}
function noise(a) {
  if (noiseBuf) return noiseBuf;
  const sr = a.sampleRate, b = a.createBuffer(1, sr, sr), d = b.getChannelData(0);
  let seed = 90001;
  for (let i = 0; i < d.length; i++) { seed = (seed * 16807) % 2147483647; d[i] = seed / 1073741823.5 - 1; }
  return (noiseBuf = b);
}
let noiseAt = 0;
function noiseHit(a, out, at, { hz, to = hz, q = 5, type = 'bandpass', dur = 0.03, attack = 0.002, level = 1 }) {
  const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
  src.buffer = noise(a);
  f.type = type; f.Q.value = q; f.frequency.setValueAtTime(hz, at); if (to !== hz) f.frequency.exponentialRampToValueAtTime(to, at + dur);
  g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(level, at + attack); g.gain.exponentialRampToValueAtTime(1e-4, at + dur);
  src.connect(f); f.connect(g); g.connect(out);
  noiseAt = (noiseAt + 0.137) % 0.85;
  src.start(at, noiseAt, dur + 0.01);
}
function toneHit(a, out, at, { from, to = from, dur = 0.08, attack = 0.004, level = 1, type = 'sine' }) {
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(from, at); if (to !== from) o.frequency.exponentialRampToValueAtTime(to, at + dur);
  g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(level, at + attack); g.gain.exponentialRampToValueAtTime(1e-4, at + dur);
  o.connect(g); g.connect(out); o.start(at); o.stop(at + dur + 0.02);
}

// a bus at `level`, panned and filtered for where the sound is from the listener
function placed(a, ev, listener, level, { lp = 20000 } = {}) {
  const g = a.createGain(), f = a.createBiquadFilter();
  f.type = 'lowpass'; f.frequency.value = lp;
  let gain = level, pan = 0;
  if (ev && listener && ev.by !== listener.id && ev.x !== undefined) {
    const dx = ev.x - listener.x, dy = (ev.y ?? listener.y) - listener.y, dz = ev.z - listener.z, d = Math.hypot(dx, dy, dz);
    gain *= Math.max(0.15, 1 - d / 60);
    f.frequency.value = Math.min(lp, 17000 * Math.pow(3200 / 17000, Math.min(1, d / 50)));
    const s = Math.sin(listener.yaw), c = Math.cos(listener.yaw);
    pan = Math.max(-1, Math.min(1, (dx * c - dz * s) / (Math.hypot(dx, dz) || 1)));
  }
  g.gain.value = gain;
  f.connect(g);
  if (a.createStereoPanner) { const p = a.createStereoPanner(); p.pan.value = pan; g.connect(p); p.connect(masterOf()); } else g.connect(masterOf());
  return f;
}

const reloadJobs = [];
function stopReload() { for (const s of reloadJobs.splice(0)) { try { s.disconnect(); } catch { /* gone */ } } }

export const gunAudio = {
  last: null,
  // a shot: its buffer, a little pitch spread by shot number, its clack on top
  shot(ev, listener) {
    const a = ctxOf(); if (!a) return;
    const cfg = SHOT[ev.gun], now = a.currentTime;
    const out = placed(a, ev, listener, MIX.shot * cfg.loud);
    const src = a.createBufferSource(); src.buffer = shotBuffer(a, ev.gun);
    src.playbackRate.value = 0.96 + ((ev.n * 0.618) % 1) * 0.08;
    src.connect(out); src.start(now);
    // the slide / bolt cycling (GUN_SYNTH.clack)
    const c = a.createBufferSource(), bp = a.createBiquadFilter(), env = a.createGain(), lv = a.createGain();
    c.buffer = noise(a); bp.type = 'bandpass'; bp.frequency.value = cfg.clack[0]; bp.Q.value = 5;
    const t = now + 0.018; env.gain.setValueAtTime(0, t); env.gain.linearRampToValueAtTime(1.5, t + 0.0015); env.gain.exponentialRampToValueAtTime(1e-3, t + 0.032);
    lv.gain.value = MIX.clack * cfg.clack[1];
    c.connect(bp); bp.connect(env); env.connect(lv); lv.connect(out); c.start(t, 0.2, 0.05);
    this.last = { type: 'shot', gun: ev.gun };
  },
  dry(ev, listener) {
    const a = ctxOf(); if (!a) return;
    const out = placed(a, ev, listener, MIX.dry), now = a.currentTime, m = HEAVY[ev.gun] ? MIX.rifle : 1;
    noiseHit(a, out, now, { hz: 3200 * m, q: 8, dur: 0.012, attack: 0.0006, level: 0.9 });
    toneHit(a, out, now + 0.002, { from: 1300 * m, to: 220, dur: 0.028, level: 0.6, type: 'triangle' });
    this.last = { type: 'dry', gun: ev.gun };
  },
  // the reload's parts laid on its time: the mag out, the mag in, the rack; a fast finish plays the in and rack at once; a fumble
  // the mag clattering to the floor, then the rest once the fresh one's fetched
  reload(ev, listener, time) {
    const a = ctxOf(); if (!a) return;
    const out = placed(a, ev, listener, MIX.reload), now = a.currentTime, m = HEAVY[ev.gun] ? MIX.rifle : 1, S = MIX.reloadParts;
    const click = (at, hz, level = 0.9, dur = 0.012) => noiseHit(a, out, at, { hz: hz * m, q: 8, dur, attack: 0.0008, level });
    const thud = (at, from, to, level = 0.8, dur = 0.06) => toneHit(a, out, at, { from: from * m, to: to * m, dur, attack: 0.003, level });
    const scrape = (at, hz, to, level = 0.35, dur = 0.09) => noiseHit(a, out, at, { hz: hz * m, to: to * m, q: 3, dur, attack: 0.02, level });
    const magIn = at => { thud(at, 180, 90); click(at + 0.045, 2900, 0.8, 0.015); };
    const rack = at => { scrape(at, 1800, 1200, 0.45, 0.07); click(at, 2600, 0.6, 0.01); click(at + 0.11, 2200, 1, 0.018); thud(at + 0.11, 140, 70, 0.7, 0.07); };
    // the shotgun: a shell at a time, each a push and a click; no magazine, no rack
    if (ev.shells || ev.phase === 'shell') {
      if (ev.phase === 'shell') { thud(now, 260, 160, 0.5, 0.04); click(now + 0.03, 2400, 0.7, 0.012); }
      else if (ev.phase === 'start') stopReload();
      this.last = { type: 'reload', phase: ev.phase, gun: ev.gun };
      return;
    }
    if (ev.phase === 'start') {
      stopReload();
      const bus = a.createGain(); bus.connect(out); reloadJobs.push(bus);
      const o = bus;
      noiseHit(a, o, now + S.out * time, { hz: 3200 * m, q: 8, dur: 0.012, attack: 0.0008, level: 0.9 });
      noiseHit(a, o, now + S.out * time + 0.015, { hz: 1400 * m, to: 2600 * m, q: 3, dur: 0.09, attack: 0.02, level: 0.35 });
      toneHit(a, o, now + S.in * time, { from: 180 * m, to: 90 * m, dur: 0.06, attack: 0.003, level: 0.8 });
      noiseHit(a, o, now + S.in * time + 0.045, { hz: 2900 * m, q: 8, dur: 0.015, attack: 0.0008, level: 0.8 });
      const rk = now + S.rack * time;
      noiseHit(a, o, rk, { hz: 1800 * m, to: 1200 * m, q: 3, dur: 0.07, attack: 0.02, level: 0.45 });
      noiseHit(a, o, rk + 0.11, { hz: 2200 * m, q: 8, dur: 0.018, attack: 0.0008, level: 1 });
      toneHit(a, o, rk + 0.11, { from: 140 * m, to: 70 * m, dur: 0.07, attack: 0.003, level: 0.7 });
    } else if (ev.phase === 'fast') {
      stopReload(); magIn(now); rack(now + 0.06);
      toneHit(a, out, now, { from: 1800, to: 2400, dur: 0.08, level: 0.25, type: 'triangle' });   // a bright tick: you nailed it
    } else if (ev.phase === 'fumble') {
      stopReload();
      // the magazine hitting the floor and skittering
      toneHit(a, placed(a, ev, listener, MIX.fumble), now + 0.25, { from: 600 * m, to: 300 * m, dur: 0.05, level: 0.6, type: 'triangle' });
      noiseHit(a, out, now + 0.25, { hz: 2400 * m, q: 4, dur: 0.06, level: 0.7 });
      noiseHit(a, out, now + 0.36, { hz: 2000 * m, q: 4, dur: 0.05, level: 0.4 });
      const rest = time;   // the fresh magazine in and the rack once it's fetched
      const bus = a.createGain(); bus.connect(out); reloadJobs.push(bus);
      toneHit(a, bus, now + rest * 0.75, { from: 180 * m, to: 90 * m, dur: 0.06, level: 0.8 });
      noiseHit(a, bus, now + rest * 0.75 + 0.045, { hz: 2900 * m, q: 8, dur: 0.015, level: 0.8 });
      noiseHit(a, bus, now + rest * 0.95, { hz: 2200 * m, q: 8, dur: 0.018, level: 1 });
      toneHit(a, bus, now + rest * 0.95, { from: 140 * m, to: 70 * m, dur: 0.07, level: 0.7 });
    } else if (ev.phase === 'cancel') stopReload();
    this.last = { type: 'reload', phase: ev.phase, gun: ev.gun };
  },
  // the 870's pump: back (a scrape and a clack), forward (a heavier clack)
  // a dead man's magazines taken: two magazine clacks and a pat
  ammo(ev, listener) {
    const a = ctxOf(); if (!a) return;
    const out = placed(a, ev, listener, MIX.reload * 1.2), now = a.currentTime;
    noiseHit(a, out, now, { hz: 1200, to: 700, q: 2, dur: 0.06, attack: 0.01, level: 0.4 });
    for (const [t, hz] of [[0.07, 2600], [0.17, 2300]]) { noiseHit(a, out, now + t, { hz, q: 8, dur: 0.014, attack: 0.0008, level: 0.8 }); toneHit(a, out, now + t, { from: 200, to: 110, dur: 0.05, attack: 0.003, level: 0.5 }); }
    this.last = { type: 'ammo' };
  },
  pump(ev, listener) {
    const a = ctxOf(); if (!a) return;
    const out = placed(a, ev, listener, MIX.reload * 1.4), now = a.currentTime;
    noiseHit(a, out, now, { hz: 1500, to: 900, q: 3, dur: 0.08, attack: 0.01, level: 0.5 });
    noiseHit(a, out, now + 0.08, { hz: 2100, q: 8, dur: 0.02, attack: 0.0008, level: 0.9 });
    noiseHit(a, out, now + 0.2, { hz: 1700, q: 8, dur: 0.022, attack: 0.0008, level: 1 });
    toneHit(a, out, now + 0.2, { from: 150, to: 70, dur: 0.07, attack: 0.003, level: 0.7 });
    this.last = { type: 'pump', gun: ev.gun };
  },
  // your round landed on a body: a crisp tick; a head adds a ding; through cover dimmer and muffled
  hit(h) {
    const a = ctxOf(); if (!a) return;
    const now = a.currentTime, lv = MIX.hit * (h.through ? 0.45 : 1);
    const out = placed(a, null, null, lv, { lp: h.through ? 900 : 20000 });
    toneHit(a, out, now, { from: 2300, to: 1500, dur: 0.05, level: 0.5, type: 'triangle' });
    noiseHit(a, out, now, { hz: 4200, q: 1.5, type: 'highpass', dur: 0.025, level: 0.35 });
    if (h.zone === 'head' && !h.through) for (const [f, t] of [[2600, 0], [3900, 0.045]]) toneHit(a, out, now + t, { from: f, dur: 0.22, attack: 0.006, level: 0.32 });
    if (h.dropped) toneHit(a, out, now + 0.05, { from: 290, to: 55, dur: 0.11, level: 0.5, type: 'sawtooth' });
    this.last = { type: 'hit', through: !!h.through };
  },
  // a round into a surface near you: a tick in the material's band
  impact(s, listener) {
    const a = ctxOf(); if (!a) return;
    const d = Math.hypot(s.point.x - listener.x, s.point.y - listener.y, s.point.z - listener.z);
    if (d > 25) return;
    const out = placed(a, null, null, MIX.impact * (1 - d / 25)), now = a.currentTime;
    const band = { WALL: [900, 2], WOOD: [1300, 4], SOFT: [500, 1], HEDGE: [700, 1], SOLID: [3200, 9], GLASS: [5200, 6] }[s.material] || [1500, 3];
    noiseHit(a, out, now + d / 340, { hz: band[0], q: band[1], dur: s.material === 'SOLID' ? 0.08 : 0.05, level: 1 });
    if (s.material === 'SOLID') toneHit(a, out, now + d / 340, { from: 2800, to: 520, dur: 0.12, level: 0.3, type: 'sawtooth' });
  },
  brass(level = 1, rifle = false) {
    const a = ctxOf(); if (!a) return;
    const out = placed(a, null, null, MIX.brass * level), now = a.currentTime, f = rifle ? 3800 : 4800;
    toneHit(a, out, now, { from: f, dur: 0.045, attack: 0.001, level: 1 });
    toneHit(a, out, now, { from: f * 1.38, dur: 0.045, attack: 0.001, level: 0.5 });
  },
};
