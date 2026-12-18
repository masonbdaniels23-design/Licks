// The keyboard and mouse turned into one player's commands (player/player.js emptyCommand). The local player's command source;
// bots and the network write the same commands for theirs.
// The keys are in core/keys.js. Mouse look once the pointer is locked (click the game).
import { emptyCommand } from '../player/player.js';
import { lookDelta, clampPitch } from '../player/look.js';
import { KEYS, BUTTONS } from './keys.js';

// unlocked: take the mouse's buttons without the pointer lock (the checks' ?test page; in play the first click only locks it)
export function createInput(target, { sens = { x: 1, y: 1 }, unlocked = false } = {}) {
  const keys = new Set();
  const cmd = emptyCommand();
  let kickQueued = false, reloadQueued = false, slotQueued = 0, firePressed = false, throwQueued = false;
  const buttons = new Set();
  const look = { yaw: 0, pitch: 0 };
  const onKey = down => e => {
    if (e.repeat) return;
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
    const d = lookDelta(e.movementX, e.movementY, buttons.has(BUTTONS.ads), sens);   // slower down the sights
    look.yaw += d.yaw; look.pitch = clampPitch(look.pitch + d.pitch);
  };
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
      cmd.yaw = look.yaw; cmd.pitch = look.pitch;
      return cmd;
    },
    locked: () => document.pointerLockElement === target,
    dispose() {
      window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku);
      window.removeEventListener('mousemove', onMouse); window.removeEventListener('blur', onBlur);
      target.removeEventListener('click', onClick);
      window.removeEventListener('mousedown', onDown); window.removeEventListener('mouseup', onUp);
      target.removeEventListener('contextmenu', onMenu);
    },
  };
}
