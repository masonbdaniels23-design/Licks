// The keyboard and mouse turned into one player's commands (player/player.js emptyCommand). The local player's command source;
// bots and the network write the same commands for theirs.
// The keys are in core/keys.js. Mouse look once the pointer is locked (click the game).
import { emptyCommand } from '../player/player.js';
import { lookDelta, clampPitch } from '../player/look.js';
import { KEYS, BUTTONS, PAD, device } from './keys.js';

const PAD_LOOK = { yaw: 2.8, pitch: 2.0, sights: 0.5 };   // rad/s at full right stick (plain and linear: the controller pass shapes it)
const PAD_DEAD = 0.18;                                     // the sticks' dead zone (radial)
// the stick's (x, y) past a radial dead zone, rescaled to reach 1
const stick = (x, y) => { const m = Math.hypot(x, y); if (m < PAD_DEAD) return [0, 0]; const k = Math.min(1, (m - PAD_DEAD) / (1 - PAD_DEAD)) / m; return [x * k, y * k]; };

// unlocked: take the mouse's buttons without the pointer lock (the checks' ?test page; in play the first click only locks it)
// sens: the look's multipliers, read live (the mouse's x and y, y negative inverts; the pad's padHip, padSights, invertY)
export function createInput(target, { sens = { x: 1, y: 1 }, unlocked = false } = {}) {
  const keys = new Set();
  const cmd = emptyCommand();
  let kickQueued = false, reloadQueued = false, slotQueued = 0, firePressed = false, throwQueued = false;
  const buttons = new Set();
  const look = { yaw: 0, pitch: 0 };
  const onKey = down => e => {
    if (e.repeat) return;
    device.kind = 'keys';
    const k = e.code;
    if (down) keys.add(k); else keys.delete(k);
    if (down && KEYS.kick.includes(k)) kickQueued = true;   // a press, used once
    if (down && KEYS.reload.includes(k)) reloadQueued = true;
    if (down && KEYS.throw.includes(k)) throwQueued = true;
    if (down && KEYS.slot1.includes(k)) slotQueued = 1;
    if (down && KEYS.slot2.includes(k)) slotQueued = 2;
  };
  const onDown = e => {
    if (!unlocked && document.pointerLockElement !== target) return;
    buttons.add(e.button);
    if (e.button === BUTTONS.fire) firePressed = true;   // a click shorter than a frame still fires
  };
  const onUp = e => buttons.delete(e.button);
  const onMenu = e => e.preventDefault();
  const kd = onKey(true), ku = onKey(false);
  const onMouse = e => {
    if (document.pointerLockElement !== target) return;
    device.kind = 'keys';
    const d = lookDelta(e.movementX, e.movementY, buttons.has(BUTTONS.ads), sens);   // slower down the sights
    look.yaw += d.yaw; look.pitch = clampPitch(look.pitch + d.pitch);
  };
  // the pad (navigator.getGamepads, polled each frame): its presses are edges, used once like the keys'
  const padPrev = [];
  let padSeen = false, padSprint = false;
  function readPad(dt) {
    const pads = typeof navigator !== 'undefined' && navigator.getGamepads ? [...navigator.getGamepads()].filter(g => g && g.connected) : [];
    const g = pads.find(q => q.mapping === 'standard') || pads[0];
    if (!g) return null;
    const btn = i => !!g.buttons[i]?.pressed || (g.buttons[i]?.value ?? 0) > 0.5;
    const [lx, ly] = stick(g.axes[0] || 0, g.axes[1] || 0), [rx, ry] = stick(g.axes[2] || 0, g.axes[3] || 0);
    const now = g.buttons.map((_, i) => btn(i));
    if (now.some(Boolean) || lx || ly || rx || ry) { device.kind = /054c/i.test(g.id) ? 'ps' : 'xbox'; padSeen = true; }
    const press = i => now[i] && !padPrev[i];
    const out = {
      f: -ly, s: lx, fire: now[PAD.fire], ads: now[PAD.ads], use: now[PAD.use], crouch: now[PAD.crouch],
      reload: press(PAD.reload), swap: press(PAD.swap), throw: press(PAD.throw), kick: press(PAD.kick),
    };
    // sprint: a click of the left stick, held until the stick comes back (the usual pad habit)
    if (press(PAD.sprint)) padSprint = true;
    if (Math.hypot(lx, ly) < 0.3) padSprint = false;
    out.sprint = padSprint;
    // the settings' pad look (src/front/settings.js: sens.padHip, sens.padSights, sens.invertY; read live)
    const k = (out.ads ? PAD_LOOK.sights * (sens.padSights ?? 1) : (sens.padHip ?? 1)) * dt;
    look.yaw -= rx * PAD_LOOK.yaw * k; look.pitch = clampPitch(look.pitch - ry * PAD_LOOK.pitch * k * (sens.invertY ? -1 : 1));
    padPrev.length = 0; padPrev.push(...now);
    return out;
  }
  const onClick = () => { if (document.pointerLockElement !== target && target.requestPointerLock) target.requestPointerLock(); };
  const onBlur = () => { keys.clear(); buttons.clear(); };
  window.addEventListener('keydown', kd); window.addEventListener('keyup', ku);
  window.addEventListener('mousemove', onMouse); window.addEventListener('blur', onBlur);
  target.addEventListener('click', onClick);
  window.addEventListener('mousedown', onDown); window.addEventListener('mouseup', onUp);
  target.addEventListener('contextmenu', onMenu);
  return {
    look,
    keys,
    buttons,
    // this frame's command (dt: real seconds since the last)
    read(dt) {
      const held = action => KEYS[action].some(k => keys.has(k));
      const pad = readPad(dt);
      cmd.f = (held('forward') ? 1 : 0) - (held('back') ? 1 : 0);
      cmd.s = (held('right') ? 1 : 0) - (held('left') ? 1 : 0);
      cmd.sprint = held('sprint');
      cmd.crouch = held('crouch');
      cmd.use = held('use');
      cmd.kick = kickQueued; kickQueued = false;
      cmd.fire = buttons.has(BUTTONS.fire) || firePressed; firePressed = false;
      cmd.ads = buttons.has(BUTTONS.ads);
      cmd.reload = reloadQueued; reloadQueued = false;
      cmd.slot = slotQueued; slotQueued = 0;
      cmd.throw = throwQueued; throwQueued = false;
      if (pad) {   // the pad on top of the keys: either moves, either fires
        if (Math.abs(pad.f) > Math.abs(cmd.f)) cmd.f = pad.f;
        if (Math.abs(pad.s) > Math.abs(cmd.s)) cmd.s = pad.s;
        cmd.sprint ||= pad.sprint; cmd.crouch ||= pad.crouch; cmd.use ||= pad.use; cmd.kick ||= pad.kick;
        cmd.fire ||= pad.fire; cmd.ads ||= pad.ads; cmd.reload ||= pad.reload; cmd.throw ||= pad.throw;
        if (pad.swap) cmd.slot = -1;   // (the other gun)
      }
      cmd.yaw = look.yaw; cmd.pitch = look.pitch;
      return cmd;
    },
    // playing: the pointer locked, or a pad in use (no lock needed)
    locked: () => document.pointerLockElement === target || padSeen,
    dispose() {
      window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku);
      window.removeEventListener('mousemove', onMouse); window.removeEventListener('blur', onBlur);
      target.removeEventListener('click', onClick);
      window.removeEventListener('mousedown', onDown); window.removeEventListener('mouseup', onUp);
      target.removeEventListener('contextmenu', onMenu);
    },
  };
}
