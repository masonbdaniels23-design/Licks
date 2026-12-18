// The fixed-timestep loop: the simulation always steps 1/hz s at a time, however fast frames come; the view draws between.
// advance(realDt) runs as many steps as the time owed (at most maxSteps, so a stall doesn't spiral) and returns how many.
export function createLoop({ hz = 60, maxSteps = 8, step, frame = null }) {
  const dt = 1 / hz;
  let owed = 0;
  const loop = {
    dt, steps: 0, alpha: 0,   // alpha: how far the frame is past the last step, 0..1 of a step (src/core/present.js)
    advance(realDt) {
      owed += Math.max(0, realDt);
      let n = 0;
      while (owed >= dt && n < maxSteps) { step(dt); owed -= dt; n++; }
      if (n === maxSteps) owed = Math.min(owed, dt);
      loop.steps += n; loop.alpha = owed / dt;
      if (frame) frame(owed / dt, realDt);
      return n;
    },
  };
  return loop;
}
