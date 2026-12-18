// The front end's saved state, local for now (localStorage; a private window or blocked storage just doesn't keep it): the
// settings, the profile (src/front/progress.js), the locker's picks, the last PLAY choices. One place, so moving the profile to a
// server later is this file. Keys: licks.settings, licks.profile, licks.locker, licks.play.
import { cleanSettings } from './settings.js';
import { cleanProfile, levelOf } from './progress.js';
import { cleanLocker } from './cosmetics.js';
import { tierUnlocked } from './tiers.js';

const get = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } };
const set = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* (private window) */ } };

export const store = {
  settings: () => cleanSettings(get('licks.settings', null)),
  saveSettings: s => set('licks.settings', s),
  profile: () => cleanProfile(get('licks.profile', null)),
  saveProfile: p => set('licks.profile', p),
  locker() { return cleanLocker(get('licks.locker', null), levelOf(this.profile().cred).level); },
  // (announced as a 'licks:locker' event with the picks: the menu's future 3D scene, of you, your wheelman and your van, reads
  // store.locker() and the catalogue's item data and follows this to change live)
  saveLocker(l) { set('licks.locker', l); if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('licks:locker', { detail: { ...l } })); },
  // the PLAY screen's last choices; a brand-new player's quick start is 1v1 against an easy bot
  play() {
    const p = get('licks.play', null), lvl = levelOf(this.profile().cred).level;
    const out = { mode: '1v1', level: this.profile().matches ? 'regular' : 'easy', tier: 'broke' };
    if (p && ['1v1', '2v2'].includes(p.mode)) out.mode = p.mode;
    if (p && ['easy', 'regular', 'hard'].includes(p.level)) out.level = p.level;
    if (p && ['broke', 'hustle', 'heist'].includes(p.tier) && tierUnlocked(p.tier, lvl)) out.tier = p.tier;
    return out;
  },
  savePlay: p => set('licks.play', p),
};
