// THE VAN BUY (step 8; docs/LICKS_BUY.md), pure and headless: between rounds, 15 s in the van; the budget tier (src/front/
// tiers.js: BROKE $500, HUSTLE $1,000, HEIST $1,500) sets everyone's money each round, and nothing carries over. One pistol, one
// primary, the vest. The C9 is free and always yours. What you don't touch is bought for you: last round's buy if it still fits,
// else the tier's suggestion, so a player who ignores the van still has a sensible loadout. Prices PROPOSED.
import { GUNS, ARMOUR } from '../weapons/tuning.js';

export const TIER_ORDER = ['broke', 'hustle', 'heist'];
export const BUDGET = { broke: 500, hustle: 1000, heist: 1500 };
// what's on the van's shelf: its slot, its price, the first tier that sells it
// (the owner, 12-18: the Glock with the switch, the .357 and the 870 for now; with no SMG the 870 is HUSTLE's primary)
export const SHELF = [
  { id: 'c9', kind: 'pistol', price: 0, tier: 'broke' },
  { id: 'revolver', kind: 'pistol', price: 250, tier: 'broke' },
  { id: 'glock', kind: 'pistol', price: 450, tier: 'broke' },
  { id: 'shotgun', kind: 'primary', price: 950, tier: 'hustle' },
  { id: 'draco', kind: 'primary', price: 1200, tier: 'heist' },
  { id: 'vest', kind: 'armour', price: 350, tier: 'heist' },   // ($350: the Draco or the vest, not both: 12-18, the Draco and the vest
                                                                 //  together won 63% of stand-offs against the next best buy)
];
export const item = id => SHELF.find(s => s.id === id);
export const nameOf = id => (GUNS[id] ? GUNS[id].name : ARMOUR[id]?.name ?? id.toUpperCase());
export const sells = (tier, id) => TIER_ORDER.indexOf(item(id).tier) <= TIER_ORDER.indexOf(tier);
// a buy: { pistol, primary, armour }; its cost; whether it's allowed at a tier
export const costOf = b => item(b.pistol).price + (b.primary ? item(b.primary).price : 0) + (b.armour ? item('vest').price : 0);
export const fits = (tier, b) => costOf(b) <= BUDGET[tier] && sells(tier, b.pistol) && (!b.primary || sells(tier, b.primary)) && (!b.armour || sells(tier, 'vest'));
// the tier's suggestion (a new player's): the most a tier buys of what it sells, a gun before the vest
export const SUGGEST = {
  broke: { pistol: 'glock', primary: null, armour: false },
  hustle: { pistol: 'c9', primary: 'shotgun', armour: false },
  heist: { pistol: 'revolver', primary: 'draco', armour: false },
};
// a buy as a round's loadout: the guns (the pistol first) and the vest
export const loadoutOf = b => ({ guns: [b.pistol, ...(b.primary ? [b.primary] : [])], armour: !!b.armour });

// one player's buy at a tier: start from `last` if it fits, else the suggestion; `toggle(id)` buys or sells an item (a pistol
// replaces the pistol, buying a primary replaces it, buying what you have sells it back) when the money allows
export function createBuy(tier, last = null) {
  const b = { ...(last && fits(tier, last) ? last : SUGGEST[tier]) };
  return {
    get buy() { return { ...b }; },
    get left() { return BUDGET[tier] - costOf(b); },
    has: id => b.pistol === id || b.primary === id || (id === 'vest' && b.armour),
    // a whole buy at once (a bot's), when it fits
    set(next) { if (!fits(tier, next)) return false; Object.assign(b, next); return true; },
    toggle(id) {
      const it = item(id);
      if (!it || !sells(tier, id)) return false;
      const next = { ...b };
      if (it.kind === 'pistol') next.pistol = b.pistol === id && id !== 'c9' ? 'c9' : id;
      else if (it.kind === 'primary') next.primary = b.primary === id ? null : id;
      else next.armour = !b.armour;
      if (!fits(tier, next)) return false;
      Object.assign(b, next);
      return true;
    },
  };
}

// a bot's buy (src/lick/bots.js calls it): by tier and how it plays; seeded
// looters carry a bag (one hand on it from half full: the pistol is what they fight with), campers fight close (the 870),
// the mixed take the tier's best all-round buy
export function botBuy(tier, strategy, rnd) {
  const r = rnd();
  const pick = {
    broke: () => ({ pistol: r < 0.6 ? 'glock' : 'revolver', primary: null, armour: false }),
    hustle: () => strategy === 'camper' || (strategy === 'mixed' && r < 0.6) ? { pistol: 'c9', primary: 'shotgun', armour: false } : { pistol: 'glock', primary: null, armour: false },
    heist: () => strategy === 'camper' ? { pistol: 'c9', primary: 'shotgun', armour: true }
      : strategy === 'looter' ? { pistol: 'revolver', primary: 'draco', armour: false }
        : r < 0.5 ? { pistol: 'revolver', primary: 'draco', armour: false } : r < 0.75 ? { pistol: 'c9', primary: 'shotgun', armour: true } : { pistol: 'glock', primary: 'shotgun', armour: false },
  }[tier]();
  return fits(tier, pick) ? pick : SUGGEST[tier];
}
