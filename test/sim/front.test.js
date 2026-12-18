// The front end's pure parts, headless: the level table and the award (Street Cred, the win bonus, losers earning, unlocks, the
// streak), the locker's catalogue, the settings' cleaning and the key rebinds.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { award, levelOf, credFor, levelCost, newProfile, cleanProfile, UNLOCKS, CRED } from '../../src/front/progress.js';
import { ITEMS, SLOTS, cleanLocker, DEFAULT_LOADOUT } from '../../src/front/cosmetics.js';
import { TIERS, loadoutFor } from '../../src/front/tiers.js';
import { cleanSettings, applyKeys, rebind, DEFAULTS, REBINDABLE } from '../../src/front/settings.js';

test('the level table: costs rise, HUSTLE about level 5, HEIST about level 10', () => {
  assert.equal(levelOf(0).level, 1);
  assert.equal(levelOf(credFor(5)).level, 5);
  assert.equal(levelOf(credFor(5) - 1).level, 4);
  for (let l = 1; l < 30; l++) assert.ok(levelCost(l + 1) >= levelCost(l));
  assert.equal(TIERS.find(t => t.id === 'hustle').level, 5);
  assert.equal(TIERS.find(t => t.id === 'heist').level, 10);
  // a match banks a player about $5-10k: level 2 in the first match, HUSTLE in a few, HEIST in about a dozen
  assert.ok(credFor(2) <= 6000 && credFor(5) <= 40000 && credFor(10) >= 80000 && credFor(10) <= 150000, `${credFor(2)} ${credFor(5)} ${credFor(10)}`);
});

test('the award: banked cash is cred, a win adds half, losers still earn, the streak counts wins', () => {
  let p = newProfile();
  const w = award(p, { banked: 3000, won: true, mode: '1v1', level: 'regular', tier: 'broke', score: [3, 1] });
  assert.equal(w.report.bonus, 1500); assert.equal(w.report.earned, 4500); assert.equal(w.profile.cred, 4500);
  assert.equal(w.profile.streak, 1); assert.equal(w.report.after.level, 2); assert.equal(w.report.levelsUp, 1);
  assert.ok(w.report.unlocked.some(u => u.level === 2), 'something unlocked at level 2');
  assert.equal(p.cred, 0, 'the old profile untouched');
  p = w.profile;
  const l = award(p, { banked: 0, won: false, score: [1, 3] });
  assert.equal(l.report.earned, CRED.gas, 'a loss with nothing banked still pays the gas money');
  assert.equal(l.profile.streak, 0); assert.equal(l.profile.bestStreak, 1); assert.equal(l.profile.matches, 2);
  const l2 = award(l.profile, { banked: 2000, won: false });
  assert.equal(l2.report.earned, 2000, 'a loser earns what he banked');
  assert.equal(cleanProfile({ cred: -5, streak: 'x', history: 3 }).cred, 0);
});

test('the catalogue: every slot has a free default, unlock levels known, nothing for sale', () => {
  for (const s of SLOTS) {
    assert.ok(ITEMS[s.id].length >= 3, `${s.id}: three or more`);
    assert.equal(ITEMS[s.id].find(i => i.id === DEFAULT_LOADOUT[s.id]).level, 1, `${s.id}: the default is free`);
    assert.equal(new Set(ITEMS[s.id].map(i => i.id)).size, ITEMS[s.id].length);
  }
  assert.ok(UNLOCKS.filter(u => u.level <= 4).length >= 3, 'early cosmetics');
  assert.ok(UNLOCKS.some(u => u.level > 10 && (u.kind === 'paint' || u.kind === 'horn')) && UNLOCKS.some(u => u.level > 10 && (u.kind === 'wheelman' || u.kind === 'voice')), 'van and wheelman items after HEIST');
  assert.deepEqual(cleanLocker({ suit: 'gold', mask: 'nope', horn: 'clown' }, 3), { ...DEFAULT_LOADOUT, horn: 'clown' }, 'locked and unknown picks fall back');
  assert.deepEqual(loadoutFor('heist'), { tier: 'heist', budget: 1500, secondary: 'revolver', primary: 'draco', armour: 0, fixed: false });   // (what the van suggests)
});

test('settings: cleaned to their ranges; a rebind swaps keys and comes back to the default', () => {
  const s = cleanSettings({ mouseSens: 99, fov: 'x', invertY: 1, keys: { use: ['Escape'], kick: ['KeyQ'] } });
  assert.equal(s.mouseSens, 4); assert.equal(s.fov, DEFAULTS.fov); assert.equal(s.invertY, true);
  assert.equal(s.keys.use, undefined, 'Escape is reserved'); assert.deepEqual(s.keys.kick, ['KeyQ']);
  let k = rebind({}, 'use', 'KeyF');   // F was the kick's: the kick takes E
  const m = applyKeys(k, {});
  assert.deepEqual(m.use, ['KeyF']); assert.deepEqual(m.kick, ['KeyE']);
  k = rebind(k, 'use', 'KeyE');
  assert.deepEqual(applyKeys(k, {}).use, ['KeyE']); assert.deepEqual(applyKeys(k, {}).kick, ['KeyF']);
  assert.deepEqual(k, {}, 'back to the defaults: no rebinds kept');
  assert.equal(REBINDABLE.length, 12);
});
