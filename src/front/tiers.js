// The budget tiers (docs/LICKS_GAME_BRIEF.md section 5, PROPOSED): each sets everyone's money for the van buy between rounds.
// Unlocked by Rep level (src/front/progress.js); the host's unlocks will set a lobby's tier. Pure.
import { SUGGEST } from '../lick/buy.js';

export const TIERS = [
  { id: 'broke', name: 'BROKE', budget: 500, level: 1, blurb: 'Pistols only' },
  { id: 'hustle', name: 'HUSTLE', budget: 1000, level: 5, blurb: 'A pistol plus a cheap primary' },
  { id: 'heist', name: 'HEIST', budget: 1500, level: 10, blurb: 'The Draco, shotguns, armour' },
];
export const tier = id => TIERS.find(t => t.id === id) ?? TIERS[0];
// TIER_LOCKS off while we test (the owner, 12-18: every budget pickable from the menus); true brings the Rep locks back
export const TIER_LOCKS = false;
export const tierUnlocked = (id, level) => !TIER_LOCKS || tier(id).level <= level;

// THE VAN BUY (src/lick/buy.js): between rounds each player spends up to tier(id).budget in the van. This is what a player who
// doesn't touch the van gets (the tier's suggestion), for the menus to show; the match itself buys through src/lick/buy.js.
export function loadoutFor(tierId) {
  const t = tier(tierId), s = SUGGEST[t.id];
  return { tier: t.id, budget: t.budget, secondary: s.pistol, primary: s.primary, armour: s.armour ? 1 : 0, fixed: false };
}
