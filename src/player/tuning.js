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
  step: 0.4,            // m stepped up without a climb (stairs yes, a sofa's seat no: LICKS_COVER.md's walk-only pieces). 0.4 (the owner,
                        // 12-18): Synty's House 1 stands as built, its porch 0.33 m over the path and its back door 0.39 m over the
                        // patio with no steps (the demo's deck-steps mesh is broken, 1.7 cm across in its FBX)
  gravity: 18,          // m/s2
  look: { hip: 0.0020, ads: 0.0011, pitch: 1.25 },   // rad a pixel of mouse, and the pitch's limit either way
};

// THE PAD's look (the controller pass, 12-18; src/player/padLook.js). PROPOSED, for the owner to tune by playing.
export const PAD_LOOK = {
  inner: 0.12, outer: 0.95,   // the right stick's radial dead zone: nothing inside 0.12, full past 0.95
  exponent: 2,                // the response curve: rate = full x tilt^2 (fine aim near the middle, fast at the edge)
  yaw: 200 * Math.PI / 180,   // rad/s at full tilt from the hip (across)
  pitch: 130 * Math.PI / 180, // rad/s at full tilt (up and down)
  sights: 0.45,               // x down the sights
  accel: { from: 0.9, delay: 0.12, ramp: 0.3, extra: 160 * Math.PI / 180 },   // turn acceleration: tilt past 0.9 for 0.12 s, then up
  //   to +160 deg/s across over 0.3 s (a 180 in about 0.75 s; not on the sights, not up and down)
  move: { inner: 0.15, outer: 0.95 },   // the left stick's dead zone
};
// THE AIM ASSIST: pad players only (never a bot, never the mouse), never a lock-on, never through walls or cover: it slows the
// look near an enemy it can see and lets it follow him a little; it never turns the look by itself (no stick, no assist).
export const AIM_ASSIST = {
  on: true,
  reach: 25,                  // m
  cone: 4.0,                  // deg off the body's centre line (chest) where it starts
  headCone: 2.0,              // deg off the head
  slow: 0.3,                  // the look's rate x (1 - slow) right on him, easing to x 1 at the cone's edge
  friction: 0.6,              // share of his angular drift (a strafe) the look follows while you're steering
  sightsK: 1.0,               // x the same down the sights
};
