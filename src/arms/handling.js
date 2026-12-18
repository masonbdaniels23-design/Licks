// Wild handling, true aim (the brief 12-17; LICKS_GAMEPLAY.md 3.3): the LOOK layer on the gun model and the camera, far past
// the gun's real kick, that never moves the dot or a round. Each shot bucks the gun back, flips it, cants and twists it in the
// hand and shoves it sideways; underdamped springs are the hands fighting it, settling in the gun's `settle` s so a paced shot's
// gun lines up with the dot again; full auto never settles. Down the sights it's LOOK.sightsDamp of the hip's. The camera gets a
// FOV punch (SLIDE CITY '04's GUN_FEEL.punch), a roll and a shake, all springs back to nothing. Pure: no three.js, no random.
import { GUNS, LOOK } from '../weapons/tuning.js';

const RAD = Math.PI / 180;
const CHANNELS = ['back', 'flip', 'cant', 'twist', 'side'];          // the gun model: m back, rad up, rad roll, rad yaw, m right
const CAMERA = ['roll', 'shake'];                                       // the camera: rad roll, rad pitch

export function createHandling() {
  const H = { gun: null, punch: 0, x: {}, v: {}, w: {}, z: {} };
  for (const c of [...CHANNELS, ...CAMERA]) { H.x[c] = 0; H.v[c] = 0; }
  return H;
}

// a spring's angular frequency and damping ratio for a gun: settles to 2% in `settle` s
function springOf(g) {
  const z = g.look.wobble, w = 3.9 / (z * g.look.settle);
  return { w, z };
}
// the velocity that peaks a resting spring at `amp`
function impulse(amp, { w, z }) {
  const d = Math.sqrt(1 - z * z), peak = Math.exp(-z / d * Math.atan2(d, z)) / w;
  return amp / peak;
}

// one shot of `gunId` (n: its number in the string; sights 0..1)
export function kickHandling(H, gunId, n = 0, sights = 0) {
  const g = GUNS[gunId], L = g.look, k = LOOK.hip + (LOOK.sightsDamp * (L.sights ?? 1) - LOOK.hip) * sights, S = springOf(g);
  H.gun = gunId;
  const alt = n % 2 ? -0.35 : 1;                                     // every other shot a smaller swing back the other way
  H.v.back += impulse(L.back * k, S);
  H.v.flip += impulse(L.flip * RAD * k * ((L.hipFlip ?? 1) + (1 - (L.hipFlip ?? 1)) * sights), S);   // (a gun may rise less at the hip: hipFlip)
  H.v.cant += impulse(L.cant * RAD * k * alt, S);
  H.v.twist += impulse(L.twist * RAD * k * (n % 3 === 1 ? -0.6 : 1), S);
  H.v.side += impulse(L.side * k * alt, S);
  const C = { w: 30, z: 0.45 };
  H.v.roll += impulse(L.roll * RAD * (n % 2 ? -1 : 1) * (1 - 0.5 * sights), C);
  H.v.shake += impulse(L.shake * RAD * (1 - 0.5 * sights), C);
  H.punch = Math.min(LOOK.punchCap, H.punch + L.punch * k);
}

export function stepHandling(H, dt) {
  const g = H.gun ? GUNS[H.gun] : null;
  const S = g ? springOf(g) : { w: 30, z: 0.6 }, C = { w: 30, z: 0.45 };
  const n = Math.max(1, Math.ceil(dt / 0.004)), h = dt / n;
  for (let i = 0; i < n; i++) {
    for (const c of CHANNELS) spring(H, c, S, h);
    for (const c of CAMERA) spring(H, c, C, h);
  }
  H.punch = Math.max(0, H.punch - LOOK.fovPunchFall * dt);
}
function spring(H, c, { w, z }, h) {
  const a = -w * w * H.x[c] - 2 * z * w * H.v[c];
  H.v[c] += a * h; H.x[c] += H.v[c] * h;
}

// how far off its true pose the gun model is (rad of its worst turn; the back and side as rad at an arm's length)
export function handlingOff(H) {
  return Math.max(Math.abs(H.x.flip), Math.abs(H.x.cant), Math.abs(H.x.twist), Math.abs(H.x.back) / 0.5, Math.abs(H.x.side) / 0.5);
}
