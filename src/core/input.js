// The keyboard and mouse turned into one player's commands (player/player.js emptyCommand). The local player's command source;
// bots and the network write the same commands for theirs.
// The keys are in core/keys.js. Mouse look once the pointer is locked (click the game).
import { emptyCommand } from '../player/player.js';
import { lookDelta, clampPitch } from '../player/look.js';
import { KEYS } from './keys.js';

export function createInput(target, { sens = { x: 1, y: 1 } } = {}) {
  const keys = new Set();
  const cmd = emptyCommand();
  let kickQueued = false;
  const look = { yaw: 0, pitch: 0 };
  const onKey = down => e => {
    if (e.repeat) return;
    const k = e.code;
    if (down) keys.add(k); else keys.delete(k);
    if (down && KEYS.kick.includes(k)) kickQueued = true;   // a press, used once
  };
  const kd = onKey(true), ku = onKey(false);
  const onMouse = e => {
    if (document.pointerLockElement !== target) return;
    const d = lookDelta(e.movementX, e.movementY, false, sens);
    look.yaw += d.yaw; look.pitch = clampPitch(look.pitch + d.pitch);
  };
  const onClick = () => { if (document.pointerLockElement !== target && target.requestPointerLock) target.requestPointerLock(); };
  const onBlur = () => { keys.clear(); };
  window.addEventListener('keydown', kd); window.addEventListener('keyup', ku);
  window.addEventListener('mousemove', onMouse); window.addEventListener('blur', onBlur);
  target.addEventListener('click', onClick);
  return {
    look,
    keys,
    // this frame's command (dt: real seconds since the last)
    read(dt) {
      const held = action => KEYS[action].some(k => keys.has(k));
      cmd.f = (held('forward') ? 1 : 0) - (held('back') ? 1 : 0);
      cmd.s = (held('right') ? 1 : 0) - (held('left') ? 1 : 0);
      cmd.sprint = held('sprint');
      cmd.crouch = held('crouch');
      cmd.use = held('use');
      cmd.kick = kickQueued; kickQueued = false;
      cmd.yaw = look.yaw; cmd.pitch = look.pitch;
      return cmd;
    },
    locked: () => document.pointerLockElement === target,
    dispose() {
      window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku);
      window.removeEventListener('mousemove', onMouse); window.removeEventListener('blur', onBlur);
      target.removeEventListener('click', onClick);
    },
  };
}
