// The pad's look (the controller pass; numbers in tuning.js PAD_LOOK), pure, headless: the right stick's radial dead zone, the
// response curve, hip and sights speeds (x the player's sensitivities), turn acceleration for big turns, and the aim assist's
// hook. step() returns how far the look turns this frame; the input layer adds it to the look (src/core/input.js).
//   at full tilt from the hip: 200 deg/s across, 130 up and down; down the sights 90 / 58.5; held past 0.9 for 0.12 s across, it
//   climbs to 360 deg/s over 0.3 s (a 180 in about 0.75 s); half tilt is a quarter of the speed (the curve's exponent 2)
import { PAD_LOOK } from './tuning.js';

// a stick's (x, y) through a radial dead zone: 0 inside `inner`, rescaled to reach 1 at `outer`; the direction kept
export function deadzone(x, y, inner, outer) {
  const m = Math.hypot(x, y);
  if (m <= inner) return { x: 0, y: 0, m: 0 };
  const k = Math.min(1, (m - inner) / (outer - inner));
  return { x: x / m * k, y: y / m * k, m: k };
}

export function createPadLook(P = PAD_LOOK) {
  let held = 0;   // s the stick has been past accel.from, mostly across
  return {
    // rx, ry: the raw right stick; ads: down the sights (0..1); sens: { hip, sights } the player's x; assist(rates) -> rates
    step(rx, ry, ads, dt, sens = { hip: 1, sights: 1 }, assist = null) {
      const d = deadzone(rx, ry, P.inner, P.outer);
      const curve = d.m > 0 ? Math.pow(d.m, P.exponent) / d.m : 0;   // (x the unit direction's share: m^e along the stick)
      const k = (1 - ads) * sens.hip + ads * P.sights * sens.sights;
      let yaw = -d.x * curve * P.yaw * k, pitch = -d.y * curve * P.pitch * k;
      // turn acceleration: a big turn across from the hip
      if (d.m >= P.accel.from && Math.abs(d.x) > Math.abs(d.y) && ads < 0.2) held += dt; else held = 0;
      if (held > P.accel.delay) yaw += -Math.sign(d.x) * P.accel.extra * Math.min(1, (held - P.accel.delay) / P.accel.ramp) * sens.hip;
      const out = { yaw, pitch, steering: d.m > 0 };
      if (assist) { const a = assist(out, dt); out.yaw = a.yaw; out.pitch = a.pitch; }
      return { dyaw: out.yaw * dt, dpitch: out.pitch * dt, rateYaw: out.yaw, ratePitch: out.pitch, accel: held > P.accel.delay };
    },
    reset() { held = 0; },
  };
}
