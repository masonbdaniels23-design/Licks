// THE LOCKER's catalogue (pure: no DOM, no three.js, so the tests and later a server read the same list). Six slots, each item
// unlocked at a Rep level known in advance (src/front/progress.js UNLOCKS lists them by level). Placeholders that work end to
// end: the tracksuit and ski mask are recolours of the tracksuit man's palette (src/front/looks.js), the van a paint over its
// box body (its roof keeps the crew's colour so a van still reads blue or red), the horns and the wheelman's voices synthesised
// (src/audio/sounds.js). Real art replaces them later; the ids stay.
//   rgb: [r, g, b] 0-255; hex: 0xRRGGBB
export const SLOTS = [
  { id: 'suit', name: 'TRACKSUIT', blurb: 'On your sleeves in the match (and on you, once it is online).' },
  { id: 'mask', name: 'SKI MASK', blurb: 'Shown on you here and at the end of a match.' },
  { id: 'paint', name: 'VAN PAINT', blurb: "Your crew's van. The roof keeps your crew's colour." },
  { id: 'horn', name: 'HORN', blurb: 'Your wheelman honks it when someone creeps on your van.' },
  { id: 'wheelman', name: 'WHEELMAN', blurb: 'What your driver wears.' },
  { id: 'voice', name: 'VOICE', blurb: 'How your wheelman talks.' },
];

export const ITEMS = {
  suit: [
    { id: 'blue', name: 'CREW BLUE', level: 1, suit: [58, 122, 189], panel: [51, 108, 167] },
    { id: 'grey', name: 'GREY SWEATS', level: 1, suit: [128, 131, 138], panel: [104, 107, 114] },
    { id: 'grape', name: 'GRAPE SODA', level: 2, suit: [118, 64, 170], panel: [98, 52, 146] },
    { id: 'green', name: 'MONEY GREEN', level: 5, suit: [52, 140, 78], panel: [40, 116, 62] },
    { id: 'white', name: 'ALL WHITE', level: 9, suit: [226, 226, 222], panel: [196, 196, 192] },
    { id: 'black', name: 'ALL BLACK', level: 12, suit: [36, 36, 40], panel: [58, 58, 64] },
    { id: 'gold', name: 'DRIPPED OUT', level: 20, suit: [214, 168, 52], panel: [184, 140, 36] },
  ],
  mask: [
    { id: 'black', name: 'CLASSIC BLACK', level: 1, rgb: [58, 60, 66] },
    { id: 'navy', name: 'NAVY', level: 1, rgb: [36, 48, 84] },
    { id: 'orange', name: 'HUNTER ORANGE', level: 3, rgb: [236, 112, 28] },
    { id: 'pink', name: 'BUBBLEGUM', level: 8, rgb: [240, 128, 186] },
    { id: 'camo', name: 'SWAMP GREEN', level: 17, rgb: [86, 104, 56] },
  ],
  paint: [
    { id: 'crew', name: 'CREW BLUE', level: 1, hex: 0x3d7bd9 },
    { id: 'white', name: 'WORK VAN WHITE', level: 1, hex: 0xe4e4de },
    { id: 'teal', name: 'BEACH TEAL', level: 4, hex: 0x1fa5a0 },
    { id: 'gold', name: 'GOLD FLAKE', level: 7, hex: 0xd6a834 },
    { id: 'purple', name: 'CANDY PURPLE', level: 11, hex: 0x8e2fc4 },
    { id: 'chrome', name: 'CHROME', level: 15, hex: 0xc8d0d8 },
    { id: 'pink', name: 'HOT PINK', level: 19, hex: 0xff4fa8 },
  ],
  horn: [
    { id: 'classic', name: 'CLASSIC', level: 1 },
    { id: 'clown', name: 'CLOWN HONK', level: 3 },
    { id: 'cucaracha', name: 'LA CUCARACHA', level: 6 },
    { id: 'airhorn', name: 'AIR HORN', level: 13 },
    { id: 'icecream', name: 'ICE CREAM TRUCK', level: 18 },
  ],
  wheelman: [
    { id: 'crew', name: 'CREW COLOURS', level: 1, suit: null },   // (null: your crew's blue, like everyone's)
    { id: 'grandpa', name: 'GRANDPA BEIGE', level: 12, suit: [196, 178, 140], panel: [170, 152, 116], mask: [110, 96, 80] },
    { id: 'gold', name: 'ALL GOLD', level: 16, suit: [214, 168, 52], panel: [184, 140, 36], mask: [40, 34, 20] },
  ],
  voice: [
    // pitch: the babble's base note (Hz); lines: your wheelman's own words for some of his line kinds (src/lick/tuning.js LINES)
    { id: 'og', name: 'THE OG', level: 1, pitch: 150, rate: 11, lines: {} },
    { id: 'nervous', name: 'NERVOUS', level: 8, pitch: 260, rate: 15, lines: {
      firstGrab: 'OK OK OK, FILL THE BAG, FILL IT!', bank: "OH THANK GOD", bigBank: 'WE RICH?? WE RICH!!', bagDown: 'THE BAG! THE BAG IS ON THE FLOOR!',
      cops: "COPS!! I'M NOT GOING BACK, 30 SECONDS!", empty: 'NOTHING?? WE DID ALL THIS FOR NOTHING?' } },
    { id: 'hype', name: 'HYPE MAN', level: 14, pitch: 190, rate: 13, lines: {
      firstGrab: "LET'S GOOOO, FILL IT UP!", bank: 'CHA-CHING BABY!', bigBank: "WE'RE BUYING A BOAT", safe: 'THE SAFE! CRACK IT, I GOT THE ENGINE RUNNING!',
      cops: '30 SECONDS, MAKE IT COUNT!', buzzer: 'AT THE BUZZER!! DID YOU SEE THAT?!' } },
  ],
};

export const DEFAULT_LOADOUT = { suit: 'blue', mask: 'black', paint: 'crew', horn: 'classic', wheelman: 'crew', voice: 'og' };
export const item = (slot, id) => ITEMS[slot]?.find(i => i.id === id) ?? ITEMS[slot]?.[0];
export const isUnlocked = (slot, id, level) => (item(slot, id)?.level ?? Infinity) <= level;
// a saved locker, checked against the catalogue and the level (an unknown or locked pick falls back to the default)
export function cleanLocker(saved, level) {
  const out = { ...DEFAULT_LOADOUT };
  for (const s of SLOTS) {
    const id = saved?.[s.id];
    if (id && ITEMS[s.id].some(i => i.id === id) && isUnlocked(s.id, id, level)) out[s.id] = id;
  }
  return out;
}
