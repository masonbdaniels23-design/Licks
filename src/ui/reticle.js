// The aim dot and the hip's bracket reticle "(   )" (the owner, 12-18): two thin arcs round the dot, each a literal piece of the
// spread circle (SCREEN.arc deg of it, left and right), drawn through the very directions a round at the spread's edge takes, so
// the arcs show exactly where a round can land. The simulation decides the spread (its radius in the gun's state,
// src/weapons/gun.js, held so the arcs fit the screen: fitSpread); this only draws it, crisp, at the display's full resolution (a canvas over the game's, sized in CSS px x the device pixel ratio,
// antialiased), so it looks the same at 1080p and above.
//
// Easing (no snapping, no frame jumps): the drawn radius is the simulation's spread as presented (gun.js eases it; the sights'
// raise shrinks it exactly, 12-18); the arcs' and the dot's strength ease both ways on a critically damped spring. The dot's place is never eased: it is
// the true aim.
import { SCREEN } from '../weapons/tuning.js';

export const RETICLE = {
  arc: SCREEN.arc,                 // deg of arc a side
  color: '#ffffff', outline: 'rgba(0,0,0,0.8)',
  line: 1.75, edge: 1,             // CSS px: the arcs' line, and the dark outline round it (A, polished: the owner's pick, 12-18)
  dot: 2.4,                        // CSS px: the dot's radius
  close: 38,                       // 1/s: the drawn radius's spring (the simulation's spread already eases: gun.js SPREAD_EASE)
  fade: 14,                        // 1/s: the spring on the arcs' and the dot's strength
  min: 3,                          // CSS px under which the arcs hide
};

// the spread's angle R (rad) on screen round the screen's centre, in pixels of a picture `height` px tall at a vertical FOV of `fovDeg`
// (off the centre the perspective draws it a little larger: the arcs are drawn from the exact projected points, arcPoints)
export const spreadPx = (R, fovDeg, height) => Math.tan(R) / Math.tan(fovDeg * Math.PI / 360) * height / 2;

// the two arcs: [start, end] angles (rad, canvas: 0 right, clockwise), the right one round 0 and the left round pi
export function arcs(arcDeg = RETICLE.arc) {
  const h = arcDeg * Math.PI / 360;
  return [[-h, h], [Math.PI - h, Math.PI + h]];
}

// a critically damped spring toward `to` ({ x, v }, rate w 1/s); `upNow`: a rise is taken at once (the drawn spread never lags
// the real one), only a fall is eased
export function ease(s, to, w, dt, upNow = false) {
  if (upNow && to >= s.x) { s.x = to; s.v = 0; return s.x; }
  const n = Math.max(1, Math.ceil(dt / 0.008)), h = dt / n;
  for (let i = 0; i < n; i++) { const a = w * w * (to - s.x) - 2 * w * s.v; s.v += a * h; s.x += s.v * h; }
  if (upNow && s.x < to) { s.x = to; s.v = 0; }   // (a fall never undershoots the real spread)
  return s.x;
}

// a piece of the spread circle as screen points: project(R, a) gives where a round R rad off the dot at angle a (0 right, pi / 2
// up: gun.js spreadDir) lands on the screen, so the drawn arcs are exactly where the rounds at the spread's edge go
export function arcPoints(R, project, n = 12, arcDeg = RETICLE.arc) {
  const out = [], h = arcDeg * Math.PI / 360;
  for (const c of [0, Math.PI]) {
    const pts = [];
    for (let i = 0; i <= n; i++) pts.push(project(R, c - h + 2 * h * i / n));
    out.push(pts);
  }
  return out;
}

export function createReticle(host) {
  const c = document.createElement('canvas');
  c.className = 'reticle';
  host.appendChild(c);
  const x = c.getContext('2d');
  const r = { x: 0, v: 0 }, arcsA = { x: 0, v: 0 }, dotA = { x: 0, v: 0 };
  const last = { r: 0, target: 0, px: 0, alpha: 0, dot: 0, x: 0, y: 0 };
  return {
    last,
    // dot: the dot in CSS px; spread: the simulation's radius now (rad); project(R, a): a point of the spread circle in CSS px;
    // fov: the camera's (deg); view: the game picture's CSS rect; arcsTo / dotTo: the strengths to ease toward (1 at the hip,
    // 0 at full raise; LOW dimmer)
    draw(dot, spread, project, fov, view, arcsTo, dotTo, dt) {
      const dpr = window.devicePixelRatio || 1, W = Math.round(innerWidth * dpr), H = Math.round(innerHeight * dpr);
      if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
      x.setTransform(1, 0, 0, 1, 0, 0);
      x.clearRect(0, 0, W, H);
      x.setTransform(dpr, 0, 0, dpr, 0, 0);
      // (rad) the simulation's spread as it is (the owner, 12-18: the brackets follow the sights' raise exactly; the sim already
      // eases the move, the bloom and the sights dropping). `close` is kept for ease()'s other users.
      const R = spread; r.x = spread; r.v = 0;
      const a = Math.min(1, Math.max(0, ease(arcsA, arcsTo, RETICLE.fade, dt)));
      const d = Math.min(1, Math.max(0, ease(dotA, dotTo, RETICLE.fade, dt)));
      const px = spreadPx(R, fov, view.height);
      Object.assign(last, { r: R, target: spread, px, alpha: a, dot: d, x: dot.x, y: dot.y });
      if (px >= RETICLE.min && a > 0.02) {
        const pieces = arcPoints(R, project);
        x.globalAlpha = a; x.lineCap = 'round'; x.lineJoin = 'round';
        for (const [w, col] of [[RETICLE.line + 2 * RETICLE.edge, RETICLE.outline], [RETICLE.line, RETICLE.color]]) {
          x.lineWidth = w; x.strokeStyle = col;
          for (const pts of pieces) { x.beginPath(); pts.forEach((q, i) => (i ? x.lineTo(q.x, q.y) : x.moveTo(q.x, q.y))); x.stroke(); }
        }
      }
      if (d > 0.02) {
        x.globalAlpha = d;
        x.beginPath(); x.arc(dot.x, dot.y, RETICLE.dot + RETICLE.edge, 0, Math.PI * 2); x.fillStyle = RETICLE.outline; x.fill();
        x.beginPath(); x.arc(dot.x, dot.y, RETICLE.dot, 0, Math.PI * 2); x.fillStyle = RETICLE.color; x.fill();
      }
      x.globalAlpha = 1;
    },
  };
}
