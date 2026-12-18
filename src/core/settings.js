// The player's settings (the pause menu's, src/ui/menu.js), kept in localStorage 'licks.settings'; safe where storage is blocked
// (a private window: the defaults, unsaved).
const KEY = 'licks.settings';
export const DEFAULTS = { rumble: true, aimAssist: true, sensHip: 1, sensSights: 1, invertY: false, padMaps: {} };
export const settings = { ...DEFAULTS };
try { Object.assign(settings, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { /* no storage: the defaults */ }
export function saveSettings() { try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch { /* no storage */ } }
