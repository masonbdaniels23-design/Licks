// The keyboard and mouse turned into one player's commands (player/player.js emptyCommand). The local player's command source;
// bots and the network write the same commands for theirs.
//   WASD move · Shift sprint · C crouch (hold) · mouse look (click to lock) · E: hold to open a door quietly, tap to kick it
import { emptyCommand } from '../player/player.js';
import { lookDelta, clampPitch } from '../player/look.js';

const TAP = 0.25;   // s: an E released sooner is a kick

export function createInput(target, { sens = { x: 1, y: 1 } } = {}) {
  const keys = new Set();
  const cmd = emptyCommand();
  let eDown = -1, kickQueued = false, now = 0;
  const look = { yaw: 0, pitch: 0 };
  const onKey = down => e => {
    if (e.repeat) return;
    const k = e.code;
    if (down) keys.add(k); else keys.delete(k);
    if (k === 'KeyE') {
      if (down) eDown = now;
      else { if (eDown >= 0 && now - eDown < TAP) kickQueued = true; eDown = -1; }
    }
  };
  const kd = onKey(true), ku = onKey(false);
  const onMouse = e => {
    if (document.pointerLockElement !== target) return;
    const d = lookDelta(e.movementX, e.movementY, false, sens);
    look.yaw += d.yaw; look.pitch = clampPitch(look.pitch + d.pitch);
  };
  const onClick = () => { if (document.pointerLockElement !== target && target.requestPointerLock) target.requestPointerLock(); };
  const onBlur = () => { keys.clear(); eDown = -1; };
  window.addEventListener('keydown', kd); window.addEventListener('keyup', ku);
  window.addEventListener('mousemove', onMouse); window.addEventListener('blur', onBlur);
  target.addEventListener('click', onClick);
  return {
    look,
    keys,
    // this frame's command (dt: real seconds since the last)
    read(dt) {
      now += dt;
      cmd.f = (keys.has('KeyW') ? 1 : 0) - (keys.has('KeyS') ? 1 : 0);
      cmd.s = (keys.has('KeyD') ? 1 : 0) - (keys.has('KeyA') ? 1 : 0);
      cmd.sprint = keys.has('ShiftLeft') || keys.has('ShiftRight');
      cmd.crouch = keys.has('KeyC') || keys.has('ControlLeft');
      cmd.use = keys.has('KeyE');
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
