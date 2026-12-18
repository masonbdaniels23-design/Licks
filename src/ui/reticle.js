// The hip's bracket reticle "(   )" (the owner, 12-18): two thin arcs round the dot, each a literal piece of the spread circle
// (ARC deg of it, left and right), so the arcs show exactly where a round can land. The simulation decides the spread (its radius
// in the gun's state, src/weapons/gun.js); this only draws it. Drawn on its own canvas at the game's internal resolution (480
// lines), pixel-snapped: a 1 px line in the dot's colour over a 1 px dark outline. As the sights come up the radius (the
// simulation's) closes into the dot and the arcs fade with the raise; none on the sights.
export const RETICLE = { arc: 76, color: '#ffffff', outline: 'rgba(0,0,0,0.85)', min: 2 };   // deg of arc a side, px under which it hides

// the spread's angle R (rad) on screen, in pixels of a picture `height` px tall at a vertical FOV of `fovDeg` (round the screen's centre)
export const spreadPx = (R, fovDeg, height) => Math.tan(R) / Math.tan(fovDeg * Math.PI / 360) * height / 2;

// the two arcs: [start, end] angles (rad, canvas: 0 right, clockwise), the right one round 0 and the left round pi
export function arcs(arcDeg = RETICLE.arc) {
  const h = arcDeg * Math.PI / 360;
  return [[-h, h], [Math.PI - h, Math.PI + h]];
}

export function createReticle(host, renderer) {
  const c = document.createElement('canvas');
  c.className = 'reticle';
  host.appendChild(c);
  const x = c.getContext('2d');
  const last = { r: 0, alpha: 0, x: 0, y: 0 };
  return {
    last,
    // dotNdc: the dot in normalised device coords (-1..1); spread: the simulation's radius now (rad); fov: the camera's (deg);
    // alpha: the arcs' strength (1 at the hip, down to 0 at full raise)
    draw(dotNdc, spread, fov, alpha) {
      const W = renderer.domElement.width, H = renderer.domElement.height;
      if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
      x.clearRect(0, 0, W, H);
      const r = spreadPx(spread, fov, H);
      const cx = Math.floor((dotNdc.x + 1) / 2 * W) + 0.5, cy = Math.floor((1 - dotNdc.y) / 2 * H) + 0.5;
      Object.assign(last, { r, alpha, x: cx, y: cy });
      if (r < RETICLE.min || alpha <= 0.02) return;
      const R = Math.round(r) + 0.5;   // on a pixel's centre
      x.globalAlpha = Math.min(1, alpha);
      for (const [w, col] of [[3, RETICLE.outline], [1, RETICLE.color]]) {
        x.lineWidth = w; x.strokeStyle = col;
        for (const [a, b] of arcs()) { x.beginPath(); x.arc(cx, cy, R, a, b); x.stroke(); }
      }
      x.globalAlpha = 1;
    },
  };
}
