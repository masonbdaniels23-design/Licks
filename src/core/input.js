// The keyboard and mouse turned into one player's commands (player/player.js emptyCommand). The local player's command source;
// bots and the network write the same commands for theirs.
// The keys are in core/keys.js. Mouse look once the pointer is locked (click the game).
import { emptyCommand } from '../player/player.js';
import { lookDelta, clampPitch } from '../player/look.js';
import { KEYS, BUTTONS, device } from './keys.js';
import { createPadReader } from './pad.js';
import { createPadLook, deadzone } from '../player/padLook.js';
import { PAD_LOOK } from '../player/tuning.js';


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
    device.kind = 'keys';
    buttons.add(e.button);
    if (e.button === BUTTONS.fire) firePressed = true;   // a click shorter than a frame still fires
  };
  const onUp = e => buttons.delete(e.button);
  const onMenu = e => e.preventDefault();
  const kd = onKey(true), ku = onKey(false);
  const onMouse = e => {
    // A locked pointer can send zero-delta events while the player is using a pad.
    if (document.pointerLockElement !== target || (!e.movementX && !e.movementY)) return;
    device.kind = 'keys';
    const d = lookDelta(e.movementX, e.movementY, buttons.has(BUTTONS.ads), sens);   // slower down the sights
    look.yaw += d.yaw; look.pitch = clampPitch(look.pitch + d.pitch);
  };
  // the pad (src/core/pad.js, polled each frame): its presses are edges, used once like the keys'; its look shaped by
  // src/player/padLook.js (the dead zone, the curve, the speeds, turn acceleration) and the aim assist's hook (setAssist)
  const padReader = createPadReader(), padLook = createPadLook();
  let padSeen = false, padSprint = false, assist = null, lastPad = null, menuOpen = false;
  function readPad(dt) {
    const g = padReader.read();
    lastPad = g;
    if (!g || g.unmapped) return null;
    if (g.active) padSeen = true;
    if (menuOpen) return null;   // (the menu reads the pad itself: lastPad)
    const mv = deadzone(g.lx, g.ly, PAD_LOOK.move.inner, PAD_LOOK.move.outer);
    const out = {
      f: -mv.y, s: mv.x, fire: g.held.fire, ads: g.held.ads, use: g.held.use, crouch: g.held.crouch,
      reload: g.pressed.reload, swap: g.pressed.swap, throw: g.pressed.throw, kick: g.pressed.kick,
    };
    // sprint: a click of the left stick, held until the stick comes back (the usual pad habit)
    if (g.pressed.sprint) padSprint = true;
    if (mv.m < 0.3) padSprint = false;
    out.sprint = padSprint;
    // the look: the curve and speeds (src/player/padLook.js) x the settings' live multipliers (src/front/settings.js: sens.padHip,
    // sens.padSights, sens.invertY), and the aim assist when it's on (sens.aimAssist)
    const t = padLook.step(g.rx, sens.invertY ? -g.ry : g.ry, out.ads ? 1 : 0, dt, { hip: sens.padHip ?? 1, sights: sens.padSights ?? 1 },
      assist && sens.aimAssist !== false ? (r, h) => assist(r, h, { moving: mv.m > 0 }) : null);
    look.yaw += t.dyaw; look.pitch = clampPitch(look.pitch + t.dpitch);
    return out;
  }
  const onClick = () => { if (!unlocked && document.pointerLockElement !== target) target.requestPointerLock?.(); };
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
    // the pad's aim assist (main.js: pad players only): (rates, dt, { moving }) -> rates
    setAssist(fn) { assist = fn; },
    // the menu has the pad: the game's commands stop; the pad as last read (its presses for the menu)
    setMenu(on) { menuOpen = on; if (on) { keys.clear(); buttons.clear(); } },
    pad: () => lastPad,
    dispose() {
      window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku);
      window.removeEventListener('mousemove', onMouse); window.removeEventListener('blur', onBlur);
      target.removeEventListener('click', onClick);
      window.removeEventListener('mousedown', onDown); window.removeEventListener('mouseup', onUp);
      target.removeEventListener('contextmenu', onMenu);
    },
  };
}
