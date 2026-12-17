// Placeholder sounds, synthesised (no files yet): a door's creak, a kick's bang, the roll-up's rattle, a thud. Each is heard
// only within its radius (the event's), fading with distance from the listener; no occlusion yet.
let ctx = null;
function audio() {
  if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ctx = new C(); }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
export function unlockAudio() { audio(); }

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
  thud(a, out) {
    const t = a.currentTime, o = a.createOscillator(), g = a.createGain();
    o.frequency.setValueAtTime(80, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.15);
    g.gain.setValueAtTime(0.6, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
    o.connect(g).connect(out); o.start(t); o.stop(t + 0.22);
  },
};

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
    g.connect(pan).connect(a.destination);
  } else g.connect(a.destination);
  VOICES[ev.type](a, g);
  return gain;
}
