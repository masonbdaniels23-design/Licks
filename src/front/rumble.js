// Rumble on the pad in use (the Gamepad API's dual-rumble, where the browser has it), off when the settings say so. The page
// calls it on your shots, your hurts and a bank; the controller pass can route its own through here so the setting covers it.
import { device } from '../core/keys.js';

let enabled = true;
export const setRumble = on => { enabled = !!on; };
// strong, weak: 0-1; ms: how long
export function rumble(strong, weak = strong, ms = 80) {
  if (!enabled || device.kind === 'keys' || typeof navigator === 'undefined' || !navigator.getGamepads) return false;
  for (const g of navigator.getGamepads()) {
    const act = g?.connected && g.vibrationActuator;
    if (act?.playEffect) { act.playEffect('dual-rumble', { duration: ms, strongMagnitude: strong, weakMagnitude: weak }).catch(() => {}); return true; }
  }
  return false;
}
