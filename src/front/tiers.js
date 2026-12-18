// The budget tiers (docs/LICKS_GAME_BRIEF.md section 5, PROPOSED): each sets everyone's money for the van buy between rounds.
// Unlocked by Rep level (src/front/progress.js); the host's unlocks will set a lobby's tier. Pure.
export const TIERS = [
  { id: 'broke', name: 'BROKE', budget: 500, level: 1, blurb: 'Pistols only' },
  { id: 'hustle', name: 'HUSTLE', budget: 1000, level: 5, blurb: 'A pistol plus a cheap primary' },
  { id: 'heist', name: 'HEIST', budget: 1500, level: 10, blurb: 'The Draco, shotguns, armour' },
];
export const tier = id => TIERS.find(t => t.id === id) ?? TIERS[0];
export const tierUnlocked = (id, level) => tier(id).level <= level;

// THE VAN BUY HOOK. Today every tier plays the one fixed loadout (the C9 and the Draco, no armour) and the budget is only shown.
// The van buy replaces this function: between rounds each player spends up to tier(id).budget in the van, and what they bought
// comes back here as their loadout for the round. Callers (src/lick/page.js) already pass the tier and read `fixed`.
export function loadoutFor(tierId /* , purchases */) {
  const t = tier(tierId);
  return { tier: t.id, budget: t.budget, secondary: 'c9', primary: 'draco', armour: 0, fixed: true };
}
