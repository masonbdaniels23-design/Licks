// Placeholder sounds, synthesised (no files yet): a door's creak, a kick's bang, the roll-up's rattle, a thud, a footstep. Each is heard
// only within its radius (the event's), fading with distance from the listener; no occlusion yet.
let ctx = null;
function audio() {
  if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ctx = new C(); }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
export function unlockAudio() { audio(); }
export const ctxOf = () => (ctx && ctx.state !== 'closed' ? audio() : null);
// one limiter for the whole mix (the guns stack up), behind the settings' volumes (src/front/settings.js): master, and under
// it the effects (everything that isn't a voice) and the voice lines
let buses = null;
const VOL = { master: 0.8, fx: 1, voice: 1 };
function busesOf() {
  const a = audio();
  if (buses?.master.context === a) return buses;
  const lim = a.createDynamicsCompressor();
  lim.threshold.value = -3; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.002; lim.release.value = 0.15;
  lim.connect(a.destination);
  const g = v => { const n = a.createGain(); n.gain.value = v; return n; };
  buses = { master: g(VOL.master), fx: g(VOL.fx), voice: g(VOL.voice) };
  buses.master.connect(lim); buses.fx.connect(buses.master); buses.voice.connect(buses.master);
  return buses;
}
// the effects' bus (the guns and every event sound)
export function masterOf() { return busesOf().fx; }
export const voiceOf = () => busesOf().voice;
// the volumes, 0-1, applied at once (before the first sound: kept for when the mix is made)
export function setVolumes({ master: m = VOL.master, fx = VOL.fx, voice = VOL.voice }) {
  Object.assign(VOL, { master: m, fx, voice });
  if (buses) { buses.master.gain.value = m; buses.fx.gain.value = fx; buses.voice.gain.value = voice; }
}

function noise(a, seconds) {
  const b = a.createBuffer(1, Math.ceil(a.sampleRate * seconds), a.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const s = a.createBufferSource(); s.buffer = b; return s;
}

const VOICES = {
  creak(a, out) { // a slow, squeaky sweep
    const o = a.createOscillator(), g = a.createGain(), t = a.currentTime;
    o.type = 'sawtooth'; o.frequency.setValueAtTime(420, t); o.frequency.linearRampToValueAtTime(260, t + 0.9);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.12, t + 0.1); g.gain.linearRampToValueAtTime(0, t + 1.0);
    const f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 700; f.Q.value = 6;
    o.connect(f).connect(g).connect(out); o.start(t); o.stop(t + 1.05);
  },
  kick(a, out) { // a bang: a noise burst over a low thump
    const t = a.currentTime, n = noise(a, 0.4), g = a.createGain();
    g.gain.setValueAtTime(0.9, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
    const f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 2200;
    n.connect(f).connect(g).connect(out); n.start(t);
    const o = a.createOscillator(), og = a.createGain();
    o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.25);
    og.gain.setValueAtTime(0.8, t); og.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
    o.connect(og).connect(out); o.start(t); o.stop(t + 0.32);
  },
  rollup(a, out) { // a long metal rattle
    const t = a.currentTime, n = noise(a, 4.0), g = a.createGain(), f = a.createBiquadFilter();
    f.type = 'bandpass'; f.frequency.value = 1400; f.Q.value = 2;
    const lfo = a.createOscillator(), lg = a.createGain(); lfo.frequency.value = 14; lg.gain.value = 0.15;
    lfo.connect(lg).connect(g.gain); lfo.start(t); lfo.stop(t + 4);
    g.gain.setValueAtTime(0.35, t); g.gain.setValueAtTime(0.35, t + 3.6); g.gain.linearRampToValueAtTime(0, t + 4);
    n.connect(f).connect(g).connect(out); n.start(t);
  },
  step(a, out) { // a footfall: a short dull knock
    const t = a.currentTime, n = noise(a, 0.08), g = a.createGain(), f = a.createBiquadFilter();
    f.type = 'lowpass'; f.frequency.value = 520;
    g.gain.setValueAtTime(0.5, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
    n.connect(f).connect(g).connect(out); n.start(t);
  },
  thud(a, out) {
    const t = a.currentTime, o = a.createOscillator(), g = a.createGain();
    o.frequency.setValueAtTime(80, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.15);
    g.gain.setValueAtTime(0.6, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
    o.connect(g).connect(out); o.start(t); o.stop(t + 0.22);
  },
  // THE LICK's (src/lick/hud.js): placeholders like the rest
  jingle(a, out) { // the bag: coins and keys, three bright pings
    const t = a.currentTime;
    [1760, 2350, 2090].forEach((f, i) => {
      const o = a.createOscillator(), g = a.createGain(), s = t + i * 0.05;
      o.type = 'triangle'; o.frequency.value = f * (0.97 + Math.random() * 0.06);
      g.gain.setValueAtTime(0.0001, s); g.gain.linearRampToValueAtTime(0.18, s + 0.005); g.gain.exponentialRampToValueAtTime(0.001, s + 0.18);
      o.connect(g).connect(out); o.start(s); o.stop(s + 0.2);
    });
  },
  cash(a, out) { // banked: a register's two-note ding
    const t = a.currentTime;
    [1320, 1980].forEach((f, i) => {
      const o = a.createOscillator(), g = a.createGain(), s = t + i * 0.09;
      o.type = 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, s); g.gain.linearRampToValueAtTime(0.3, s + 0.01); g.gain.exponentialRampToValueAtTime(0.001, s + 0.5);
      o.connect(g).connect(out); o.start(s); o.stop(s + 0.55);
    });
  },
  honk(a, out) { // the van's horn: two detuned squares, twice
    const t = a.currentTime;
    for (const s of [t, t + 0.32]) for (const f of [349, 440]) {
      const o = a.createOscillator(), g = a.createGain(), lp = a.createBiquadFilter();
      o.type = 'square'; o.frequency.value = f; lp.type = 'lowpass'; lp.frequency.value = 1800;
      g.gain.setValueAtTime(0.0001, s); g.gain.linearRampToValueAtTime(0.12, s + 0.02); g.gain.setValueAtTime(0.12, s + 0.22); g.gain.linearRampToValueAtTime(0, s + 0.26);
      o.connect(lp).connect(g).connect(out); o.start(s); o.stop(s + 0.27);
    }
  },
  rack(a, out) { // a pump racked: two clacks
    const t = a.currentTime;
    for (const s of [t, t + 0.22]) {
      const n = noise(a, 0.05), g = a.createGain(), f = a.createBiquadFilter();
      f.type = 'bandpass'; f.frequency.value = 2600; f.Q.value = 3;
      g.gain.setValueAtTime(0.7, s); g.gain.exponentialRampToValueAtTime(0.001, s + 0.05);
      n.connect(f).connect(g).connect(out); n.start(s);
    }
  },
  blast(a, out) { // the wheelman's shotgun
    const t = a.currentTime, n = noise(a, 0.6), g = a.createGain(), f = a.createBiquadFilter();
    f.type = 'lowpass'; f.frequency.value = 3000;
    g.gain.setValueAtTime(1.0, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.55);
    n.connect(f).connect(g).connect(out); n.start(t);
  },
  drill(a, out) { // THE SAFE being cracked: a drill's whine, half a second, a little wobble
    const t = a.currentTime, o = a.createOscillator(), g = a.createGain(), f = a.createBiquadFilter();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(820, t); o.frequency.linearRampToValueAtTime(900, t + 0.25); o.frequency.linearRampToValueAtTime(840, t + 0.5);
    f.type = 'bandpass'; f.frequency.value = 1800; f.Q.value = 1.5;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.35, t + 0.04); g.gain.setValueAtTime(0.35, t + 0.42); g.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
    o.connect(f).connect(g).connect(out); o.start(t); o.stop(t + 0.52);
  },
  bonk(a, out) { // a bag off a head: a hollow boing
    const t = a.currentTime, o = a.createOscillator(), g = a.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(330, t); o.frequency.exponentialRampToValueAtTime(140, t + 0.3);
    g.gain.setValueAtTime(0.5, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
    o.connect(g).connect(out); o.start(t); o.stop(t + 0.36);
  },
  sting(a, out) { // you're seen by a carrier's pulse: a rising stab
    const t = a.currentTime, o = a.createOscillator(), g = a.createGain();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(220, t); o.frequency.exponentialRampToValueAtTime(880, t + 0.25);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.15, t + 0.03); g.gain.exponentialRampToValueAtTime(0.001, t + 0.4);
    o.connect(g).connect(out); o.start(t); o.stop(t + 0.42);
  },
  siren(a, out) { // the cops: a wailing sweep, 3 s
    const t = a.currentTime, o = a.createOscillator(), g = a.createGain(), lfo = a.createOscillator(), lg = a.createGain();
    o.type = 'triangle'; o.frequency.value = 900; lfo.frequency.value = 0.9; lg.gain.value = 300;
    lfo.connect(lg).connect(o.frequency);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.14, t + 0.3); g.gain.setValueAtTime(0.14, t + 2.6); g.gain.linearRampToValueAtTime(0, t + 3);
    o.connect(g).connect(out); o.start(t); lfo.start(t); o.stop(t + 3); lfo.stop(t + 3);
  },
  // THE LOCKER's horns (src/front/cosmetics.js; 'honk' is the CLASSIC): placeholders, synthesised like the rest
  'horn-clown'(a, out) { // a squeeze horn: a quick nasal up-down, twice
    const t = a.currentTime;
    for (const s of [t, t + 0.28]) {
      const o = a.createOscillator(), g = a.createGain(), f = a.createBiquadFilter();
      o.type = 'sawtooth'; o.frequency.setValueAtTime(520, s); o.frequency.linearRampToValueAtTime(700, s + 0.08); o.frequency.linearRampToValueAtTime(480, s + 0.2);
      f.type = 'bandpass'; f.frequency.value = 1200; f.Q.value = 4;
      g.gain.setValueAtTime(0.0001, s); g.gain.linearRampToValueAtTime(0.35, s + 0.02); g.gain.linearRampToValueAtTime(0, s + 0.22);
      o.connect(f).connect(g).connect(out); o.start(s); o.stop(s + 0.23);
    }
  },
  'horn-cucaracha'(a, out) { tune(a, out, [[392, 0.11], [392, 0.11], [392, 0.11], [523, 0.3], [659, 0.3]], 'square', 0.1); },
  'horn-airhorn'(a, out) { // a truck's air horn: three detuned saws, long
    const t = a.currentTime;
    for (const f of [233, 277, 311]) {
      const o = a.createOscillator(), g = a.createGain(), lp = a.createBiquadFilter();
      o.type = 'sawtooth'; o.frequency.setValueAtTime(f * 0.94, t); o.frequency.linearRampToValueAtTime(f, t + 0.08);
      lp.type = 'lowpass'; lp.frequency.value = 2400;
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.1, t + 0.05); g.gain.setValueAtTime(0.1, t + 0.85); g.gain.linearRampToValueAtTime(0, t + 1.0);
      o.connect(lp).connect(g).connect(out); o.start(t); o.stop(t + 1.02);
    }
  },
  'horn-icecream'(a, out) { tune(a, out, [[784, 0.12], [659, 0.12], [784, 0.12], [880, 0.12], [784, 0.24], [659, 0.24]], 'triangle', 0.16); },
};
// a little tune, note by note ([Hz, s])
function tune(a, out, notes, type, vol) {
  let s = a.currentTime;
  for (const [f, d] of notes) {
    const o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, s); g.gain.linearRampToValueAtTime(vol, s + 0.01); g.gain.setValueAtTime(vol, s + d * 0.75); g.gain.linearRampToValueAtTime(0, s + d * 0.95);
    o.connect(g).connect(out); o.start(s); o.stop(s + d);
    s += d;
  }
}
// a horn's sound event type by its locker id
export const hornSound = id => (id && id !== 'classic' && VOICES[`horn-${id}`] ? `horn-${id}` : 'honk');

// the wheelman's voice until lines are recorded: a babble (a syllable a letter-pair, up and down round the voice's pitch) on the
// voice bus, as long as the subtitle's text; voice: { pitch, rate } (src/front/cosmetics.js ITEMS.voice)
export function babble(text, voice = { pitch: 150, rate: 11 }, loud = 1) {
  const a = loud ? audio() : null;
  if (!a) return 0;
  const n = Math.min(14, Math.max(3, Math.round(text.replace(/[^A-Z]/gi, '').length / 2.5)));
  const out = a.createGain(); out.gain.value = 0.22 * loud; out.connect(voiceOf());
  let s = a.currentTime + 0.02, seed = text.length * 7;
  for (let i = 0; i < n; i++) {
    seed = (seed * 9301 + 49297) % 233280;
    const d = 1 / voice.rate * (0.8 + 0.4 * (seed / 233280)), f = voice.pitch * (0.85 + 0.45 * ((seed % 97) / 97)) * (text.includes('!') && i === n - 1 ? 1.3 : 1);
    const o = a.createOscillator(), g = a.createGain(), bp = a.createBiquadFilter();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(f, s); o.frequency.linearRampToValueAtTime(f * 0.92, s + d);
    bp.type = 'bandpass'; bp.frequency.value = f * 4; bp.Q.value = 2.5;
    g.gain.setValueAtTime(0.0001, s); g.gain.linearRampToValueAtTime(1, s + 0.012); g.gain.linearRampToValueAtTime(0, s + d * 0.85);
    o.connect(bp).connect(g).connect(out); o.start(s); o.stop(s + d);
    s += d;
  }
  return n;
}
// a sound straight at the listener, full loudness (the menus' previews)
export function playNear(type) { return playEvent({ type, x: 0, y: 0, z: 0, radius: 1 }, { x: 0, y: 0, z: 0, yaw: 0 }); }

// the loudness an event has at the listener: 1 at the source, 0 at its radius
export function heardGain(ev, lx, ly, lz) {
  const d = Math.hypot(ev.x - lx, ev.y - ly, ev.z - lz);
  return Math.max(0, 1 - d / ev.radius);
}

export function playEvent(ev, listener) {
  const gain = heardGain(ev, listener.x, listener.y, listener.z);
  const a = gain > 0 && VOICES[ev.type] ? audio() : null;
  if (!a) return 0;
  const g = a.createGain(); g.gain.value = gain * gain;
  // left / right by where it is
  const pan = a.createStereoPanner ? a.createStereoPanner() : null;
  if (pan) {
    const dx = ev.x - listener.x, dz = ev.z - listener.z, s = Math.sin(listener.yaw), c = Math.cos(listener.yaw);
    const right = dx * c - dz * s, len = Math.hypot(dx, dz) || 1;
    pan.pan.value = Math.max(-1, Math.min(1, right / len));
    g.connect(pan).connect(masterOf());
  } else g.connect(masterOf());
  VOICES[ev.type](a, g);
  return gain;
}
