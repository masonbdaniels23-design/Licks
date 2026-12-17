// On-foot numbers (LICKS_GAMEPLAY.md section 2; SLIDE CITY '04's TUNING.onFoot as the start). Every number is a starting point.
export const FOOT = {
  walk: 2.4,            // m/s
  run: 4.05,            // the sprint: forward only, the gun low (later)
  accel: 14,            // 1/s toward the pace
  pace: { back: 0.7, strafe: 0.85, decel: 10 },  // backing up x back, a pure strafe x strafe; stopping at decel
  crouch: { eye: 1.08, walk: 1.3, height: 1.25, ease: 9 },
  eye: 1.62,            // m off the floor, standing
  height: 1.8,          // m, the body's top standing
  radius: 0.3,          // m
  step: 0.3,            // m stepped up without a climb (stairs yes, a sofa's seat no: LICKS_COVER.md's walk-only pieces)
  gravity: 18,          // m/s2
  look: { hip: 0.0020, ads: 0.0011, pitch: 1.25 },   // rad a pixel of mouse, and the pitch's limit either way
};
