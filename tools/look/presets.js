// The look test's lighting presets: the sun (or moon), the sky's colours, the lamps, the rain (linear light: 1 = a white surface's
// full brightness before the exposure). The bake (bake.mjs) and the page (page.js) share these.

export const RANGE = 8;   // the bake stores light / RANGE (square-root encoded)

const norm = v => { const l = Math.hypot(...v); return v.map(x => x / l); };

// the lamps from markers.json, each at its bulb (the marker is the piece's foot). `out`: outdoors (its reflection on wet ground)
const SODIUM = [1, 0.48, 0.14], BULB_WARM = [1, 0.64, 0.36], PORCH = [1, 0.72, 0.45];
const BULB = {
  SM_Prop_Streetlamp_01: { up: 4.4, power: 7, range: 12, color: SODIUM, out: true, glow: 0.5 },
  SM_Prop_Streetlamp_02: { up: 4.4, power: 7, range: 12, color: SODIUM, out: true, glow: 0.5 },
  SM_Prop_Outdoor_Light_01: { up: 0.45, power: 0.5, range: 2.5, color: PORCH, out: true, glow: 0.12 },
  SM_Prop_CeilingLight_06: { up: -0.35, power: 2.2, range: 6, color: BULB_WARM, glow: 0.25 },
  SM_Prop_CeilingLight_05: { up: -0.35, power: 2.2, range: 6, color: BULB_WARM, glow: 0.25 },
  SM_Prop_LampStanding_01: { up: 1.55, power: 1.6, range: 5, color: BULB_WARM, glow: 0.2 },
  SM_Prop_Lamp_03: { up: 0.45, power: 1.0, range: 4, color: BULB_WARM, glow: 0.15 },
};
// indoorFill: light added under a roof (rooms readable at night, the owner 12-18: "as bright as golden hour" inside)
// ambient: the light every bounce surface adds, a stand-in for the bounces after the first (so rooms never go black)
// the bake fills each preset's lamps from tools/house1/source/markers.json
// `inside`: which indoor lamps are on (marker ids), or 'all'; outdoor lamps are always on
export const lampsFrom = (markers, scale = 1, inside = 'all', boost = {}) => markers.lights.filter(l => BULB[l.piece]).filter(l => BULB[l.piece].out || inside === 'all' || inside.includes(l.id)).map(l => {
  const b = BULB[l.piece];
  return { id: l.id, at: [l.at[0], l.at[1] + b.up, l.at[2]], color: b.color, power: b.power * scale * (boost[l.id] ?? 1), range: b.range * Math.sqrt(boost[l.id] ?? 1), out: !!b.out, glow: b.glow };
});

export const PRESETS = {
  // late golden hour into dusk: a low orange sun from the street's west side, a purple sky, the lamps just on, dry
  golden: {
    sunDir: norm([-0.88, 0.19, 0.45]), sun: [2.8, 1.25, 0.5],
    zenith: [0.16, 0.2, 0.46], horizon: [1.05, 0.5, 0.36], ambient: [0.16, 0.12, 0.12],
    albedo: 0.38, lampScale: 1, exposure: 0.72, key: 0.2, shafts: 0.011, wet: 0, glows: 0.4, sunDisc: 1,
  },
  // blue hour: the sun just gone (its glow left on the west horizon), a deep blue sky, every lamp on, the ground wet from rain
  bluehour: {
    sunDir: norm([-0.88, -0.04, 0.45]), sun: [0, 0, 0],
    zenith: [0.035, 0.06, 0.2], horizon: [0.42, 0.24, 0.3], ambient: [0.05, 0.055, 0.09],
    albedo: 0.38, lampScale: 1.4, exposure: 1.5, key: 0.13, shafts: 0, wet: 1, glows: 1, sunDisc: 0,
  },
  // night (the owner, 12-18: teal-green moonlight, a few warm lamps on inside; then "more aggressive moonlight rays", "a little
  // more blue and less green", warm light "shining out", a lit-up bathroom): a low strong moon from the golden sun's side, so it
  // rakes through the same windows; a dark blue sky; the street and porch lights; inside only the ground-floor bath (bright),
  // the living room's standing lamp and the upstairs lamp, each throwing warm shafts out of its windows; wet
  night: {
    sunDir: norm([-0.8, 0.4, 0.45]), sun: [0.42, 0.62, 1.15],
    zenith: [0.004, 0.008, 0.024], horizon: [0.03, 0.04, 0.065], ambient: [0.018, 0.028, 0.055],
    albedo: 0.38, lampScale: 1.7, inside: ['light-19', 'light-20', 'light-11'], boost: { 'light-19': 2.2 },
    exposure: 1.8, key: 0.06, maxGain: 2.2, indoorFill: [0.085, 0.078, 0.072], shafts: 0.032, lampShafts: 0.09, wet: 1, glows: 1.2, sunDisc: 0.15, motes: 1,
  },
};
