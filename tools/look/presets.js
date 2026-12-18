// The look test's lighting presets: where the sun is, the sky's colours and the lamps (linear light, 1 = a white surface's full
// brightness before the exposure). The bake (bake.mjs) and the page (page.js) share these.

export const RANGE = 8;   // the bake stores light / RANGE (square-root encoded)

const norm = v => { const l = Math.hypot(...v); return v.map(x => x / l); };

// the lamps from markers.json, each at its bulb (the marker is the piece's foot)
const BULB = {
  SM_Prop_Streetlamp_01: { up: 4.4, power: 7, range: 11 },
  SM_Prop_Streetlamp_02: { up: 4.4, power: 7, range: 11 },
  SM_Prop_Outdoor_Light_01: { up: 0.45, power: 0.5, range: 2.5 },
  SM_Prop_CeilingLight_06: { up: -0.35, power: 2.2, range: 6 },
  SM_Prop_CeilingLight_05: { up: -0.35, power: 2.2, range: 6 },
  SM_Prop_LampStanding_01: { up: 1.55, power: 1.6, range: 5 },
  SM_Prop_Lamp_03: { up: 0.45, power: 1.0, range: 4 },
};
const WARM = [1, 0.62, 0.32];
// the bake fills each preset's lamps from tools/house1/source/markers.json
export const lampsFrom = (markers, scale = 1) => markers.lights.filter(l => BULB[l.piece]).map(l => {
  const b = BULB[l.piece];
  return { at: [l.at[0], l.at[1] + b.up, l.at[2]], color: WARM, power: b.power * scale, range: b.range, piece: l.piece };
});

export const PRESETS = {
  // late golden hour into dusk: a low orange sun from the street's west side, a purple sky, the lamps just on
  golden: {
    sunDir: norm([-0.88, 0.19, 0.45]),
    sun: [2.8, 1.25, 0.5],
    zenith: [0.16, 0.2, 0.46],
    horizon: [1.05, 0.5, 0.36],
    ambient: [0.02, 0.02, 0.04],
    albedo: 0.38,
    lampScale: 1,
    exposure: 0.72,
  },
};
