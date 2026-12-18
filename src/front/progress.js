// Progression (PROPOSED numbers, local for now): pure, no DOM and no storage, so a server can own it later by running this same
// award() on its own copy of the profile (src/front/store.js keeps the local one in localStorage).
//   Street Cred   lifetime banked cash: what YOU banked in a match, +50% if your crew won the match; finishing a match pays at
//                 least the gas money (losers and empty-handed players still earn); quitting a match earns nothing
//   Rep level     Street Cred filling a level table (levelCost); every level unlocks something known in advance (UNLOCKS)
//   win streak    matches won in a row (a loss or a draw ends it); shown by your name
// No loot boxes, no stat upgrades: unlocks are cosmetics and the budget tiers.
import { ITEMS, SLOTS } from './cosmetics.js';
import { TIERS } from './tiers.js';

export const CRED = {
  winBonus: 0.5,   // +50% of your banked cash when your crew wins the match (PROPOSED in the brief)
  gas: 250,        // a finished match pays at least this (PROPOSED): a new player who banked nothing still moves the bar
};
export const MAX_LEVEL = 50;
// cred from `level` to the next: 4,000 for the first, 2,000 more each level, at most 30,000. A match against regular bots banks
// a player about $5-10k (the bots bank $6-12k: tools/lick/balance.mjs), so level 2 comes in the first match, HUSTLE (level 5,
// $28k) in about three, HEIST (level 10, $108k) in about ten to twelve.
export const levelCost = level => Math.min(30000, 4000 + 2000 * (level - 1));
// a lifetime cred as { level, into (cred past the level's start), need (the level's cost), frac 0-1, total (the level's start) }
export function levelOf(cred) {
  let level = 1, start = 0;
  while (level < MAX_LEVEL && cred >= start + levelCost(level)) { start += levelCost(level); level++; }
  const need = level >= MAX_LEVEL ? 0 : levelCost(level), into = cred - start;
  return { level, into, need, frac: need ? Math.min(1, into / need) : 1, total: start };
}
// cred needed to reach a level from zero
export const credFor = level => { let c = 0; for (let l = 1; l < level; l++) c += levelCost(l); return c; };

// everything unlocked by a level, in level order: the locker's items and the budget tiers
export const UNLOCKS = [
  ...SLOTS.flatMap(s => ITEMS[s.id].filter(i => i.level > 1).map(i => ({ level: i.level, kind: s.id, kindName: s.name, id: i.id, name: i.name }))),
  ...TIERS.filter(t => t.level > 1).map(t => ({ level: t.level, kind: 'tier', kindName: 'BUDGET TIER', id: t.id, name: t.name })),
].sort((a, b) => a.level - b.level || (a.kind === 'tier' ? -1 : 1));
export const unlocksAt = level => UNLOCKS.filter(u => u.level === level);
export const nextUnlock = level => UNLOCKS.find(u => u.level > level) ?? null;

export const newProfile = () => ({ v: 1, cred: 0, banked: 0, matches: 0, wins: 0, streak: 0, bestStreak: 0, history: [] });
export function cleanProfile(p) {
  const d = newProfile();
  if (!p || typeof p !== 'object') return d;
  for (const k of Object.keys(d)) if (typeof d[k] === typeof p[k]) d[k] = p[k];
  for (const k of ['cred', 'banked', 'matches', 'wins', 'streak', 'bestStreak']) d[k] = Math.max(0, Math.floor(Number(d[k]) || 0));
  if (!Array.isArray(d.history)) d.history = [];
  return d;
}

// a finished match into the profile: returns the new profile (the old one untouched) and the report the post-match screen shows
//   result: { banked (what you banked, $), won (your crew won the match), draw, mode, level (the bots'), tier, score: [yours, theirs] }
export function award(profile, result) {
  const p = cleanProfile(profile);
  const banked = Math.max(0, Math.round(result.banked || 0));
  const bonus = result.won ? Math.round(banked * CRED.winBonus) : 0;
  const gas = Math.max(0, CRED.gas - (banked + bonus));
  const earned = banked + bonus + gas;
  const before = levelOf(p.cred);
  const next = {
    ...p,
    cred: p.cred + earned, banked: p.banked + banked, matches: p.matches + 1, wins: p.wins + (result.won ? 1 : 0),
    streak: result.won ? p.streak + 1 : 0,
  };
  next.bestStreak = Math.max(p.bestStreak, next.streak);
  next.history = [...p.history, { at: result.at ?? null, banked, earned, won: !!result.won, draw: !!result.draw, mode: result.mode, level: result.level, tier: result.tier, score: result.score }].slice(-10);
  const after = levelOf(next.cred);
  const unlocked = UNLOCKS.filter(u => u.level > before.level && u.level <= after.level);
  return { profile: next, report: { banked, bonus, gas, earned, won: !!result.won, draw: !!result.draw, before, after, levelsUp: after.level - before.level, unlocked, streak: next.streak, bestStreak: next.bestStreak, next: nextUnlock(after.level) } };
}
