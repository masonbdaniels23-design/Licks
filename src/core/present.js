// What a frame draws of a player: between the last two simulation steps (the loop's `alpha`, 0..1 of the way from the one before
// to the last), so the world, the camera, the gun and the HUD's dot and brackets move smoothly at any frame rate, all from the
// same moment. The look is the input's own (the newest mouse), as the camera's; the aim's offset off it, the spread, the sights'
// and the raise's progress are interpolated. Presentation only: the simulation never reads this. No three.js.
const lerp = (a, b, t) => a + (b - a) * t;

// before a step: keep what the frame will interpolate from
export function snapshot(p) {
  const L = p.gun, s = p.prev || (p.prev = { aim: { yaw: 0, pitch: 0 } });
  s.x = p.x; s.y = p.y; s.z = p.z; s.crouch = p.crouch; s.speed = p.speed;
  if (L) { s.aim.yaw = L.aim.yaw; s.aim.pitch = L.aim.pitch; s.spread = L.spread; s.sights = L.sights; s.hip = L.hip; }
}

// the player at `alpha` between the steps, looking along `look` ({ yaw, pitch }: the input's, else the simulation's)
export function presentPlayer(p, alpha, look = null, out = { aim: { yaw: 0, pitch: 0 } }) {
  const s = p.prev || p, L = p.gun, a = Math.max(0, Math.min(1, alpha));
  out.x = lerp(s.x, p.x, a); out.y = lerp(s.y, p.y, a); out.z = lerp(s.z, p.z, a);
  out.crouch = lerp(s.crouch, p.crouch, a); out.speed = lerp(s.speed ?? p.speed, p.speed, a);
  out.yaw = look ? look.yaw : p.yaw; out.pitch = look ? look.pitch : p.pitch;
  if (L) {
    const pa = p.prev ? s.aim : L.aim;
    out.aim.yaw = lerp(pa.yaw, L.aim.yaw, a); out.aim.pitch = lerp(pa.pitch, L.aim.pitch, a);
    out.spread = lerp(p.prev ? s.spread : L.spread, L.spread, a);
    out.sights = lerp(p.prev ? s.sights : L.sights, L.sights, a);
    out.hip = lerp(p.prev ? s.hip : L.hip, L.hip, a);
  }
  return out;
}
