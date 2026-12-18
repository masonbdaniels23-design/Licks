// node tools/maps/ref-foyer.mjs [drill-city]: THE REFERENCE FOYER (assets/maps/ref-foyer/, ?map=ref-foyer): the mansion's stair hall
// at the plan's proportions (docs/maps/forest-mansion/PLAN.md L8, G2, G3, 5.2), after Synty's POLYGON Dark Fantasy Manor hall,
// built from Synty pieces we own. Writes tools/maps/ref-foyer/layout.json (House 1's exporter's format: Synty meshes placed by
// matrices) and assets/maps/ref-foyer/map.json, then runs tools/house1/export.mjs on it (textured geometry, colliders fitted per
// piece). Sizes below are measured where the exporter draws each piece (tools/maps/synty-measure.mjs).
//
// The hall (x east, z south, metres; north is -z): 10 x 12.5, a 7.5 m square void (x 2.5-10, z 2.5-10) open 6.4 m to the ceiling,
// galleries on its north, west and south (2.5 m deep, the floor at +3.5 over a 0.35 m slab), the east wall the void's own with the
// two-storey window. The grand stair rises along that east wall (x 8.4-10), two flights of 10 rises (0.175 m on 0.27 m) with a
// landing in front of the window, to the north gallery. Ground storey 3.5 m, upper 3.25 m (the ceiling at 6.4 under a 0.35 m roof).
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

const drill = process.argv[2] || '../drill-city';
const T = 'PolygonTown/Models/Buildings/', TP = 'PolygonTown/Models/Props/', H = '../heist/FBX/';
// the meshes: fbx, scale (Town's FBX in cm; Heist's building kit in m, its props in cm), material (0 Town's atlas, 1 Heist's, 2 glass)
const MESHES = {
  wall: [T + 'SM_Bld_House_InteriorWall_01', 0.01, 0], wall2: [T + 'SM_Bld_House_InteriorWall_02', 0.01, 0], wallDoor: [T + 'SM_Bld_House_InteriorWall_Door_01', 0.01, 0],
  floor: [T + 'SM_Bld_House_Interior_Floor_01', 0.01, 0], ceiling: [T + 'SM_Bld_House_Interior_Ceiling_01', 0.01, 0],
  stairs: [T + 'SM_Bld_House_Interior_Stairs_01', 0.01, 0], stairSide: [T + 'SM_Bld_House_Interior_StairsSide_Left_01', 0.01, 0],
  rail: [T + 'SM_Bld_House_Interior_Rail_01', 0.01, 0], railShort: [T + 'SM_Bld_House_Interior_Rail_04', 0.01, 0], railPost: [T + 'SM_Bld_House_Interior_Rail_02', 0.01, 0],
  newel: [T + 'SM_Bld_House_Interior_StairsRail_Post_01', 0.01, 0],
  doubleDoor: [H + 'SM_Env_Wall_Interior_DoubleDoor_01', 1, 1], pillar: [H + 'SM_Env_Pillar_Interior_01', 1, 1],
  glassWallLow: [H + 'SM_Env_Wall_Glass_Ground_01', 1, 1], glassLow: [H + 'SM_Env_Wall_Glass_Ground_Glass_01', 1, 2],
  glassWall: [H + 'SM_Env_Wall_Glass_01', 1, 1], glass: [H + 'SM_Env_Wall_Glass_Glass_01', 1, 2], glassBars: [H + 'SM_Env_Wall_Glass_Ground_Panels_01', 1, 1],
  pendant: [TP + 'SM_Prop_CeilingLight_06', 0.01, 0], shade: [TP + 'SM_Prop_CeilingLight_05', 0.01, 0], art3: [TP + 'SM_Prop_Art_05', 0.01, 0], art4: [TP + 'SM_Prop_Art_07', 0.01, 0],
  chandelier: [H + 'SM_Env_Ceiling_Light_03', 1, 1], statue: [H + 'SM_Prop_Statue_01', 1, 1], plinth: [H + 'SM_Prop_Pillar_02', 1, 1],
  rug: [TP + 'SM_Prop_Rug_03', 0.01, 0], couch: [TP + 'SM_Prop_Couch_04', 0.01, 0], armchair: [TP + 'SM_Prop_Couch_06', 0.01, 0],
  coffeeTable: [TP + 'SM_Prop_CoffeeTable_02', 0.01, 0], lampStanding: [TP + 'SM_Prop_LampStanding_02', 0.01, 0], potPlant: [TP + 'SM_Prop_PotPlant_01', 0.01, 0],
  wallLight: [TP + 'SM_Prop_WallLight_01', 0.01, 0], art: [TP + 'SM_Prop_Art_06', 0.01, 0], art2: [TP + 'SM_Prop_Art_02', 0.01, 0], clock: [TP + 'SM_Prop_Clock_02', 0.01, 0],
  cabinet: [TP + 'SM_Prop_Dresser_03', 0.01, 0], piano: [TP + 'SM_Prop_Piano_01', 0.01, 0], candles: [TP + 'SM_Prop_Candles_01', 0.01, 0],
};
const MATERIALS = [
  { name: 'PolygonTown_01_A.mat', tex: 'PolygonTown/Textures/Alts/PolygonTown_01_A.png', color: [1, 1, 1, 1], transparent: false },
  { name: 'PolygonHeist_Texture_01_A.mat', tex: '../heist/Textures/PolygonHeist_Texture_01_A.png', color: [1, 1, 1, 1], transparent: false },
  { name: 'Window_Glass_01.mat', tex: null, color: [0.18, 0.42, 0.6, 0.35], transparent: true },
];
// finishes (the mansion session's critique of v1): a piece painted one swatch of its atlas (the Town and Heist palettes sit at the
// same place on their atlases): [u, v]
const SW_ = { darkWood: [0.4453, 0.4336], floorWood: [0.4453, 0.458], ceiling: [0.4766, 0.4336], oxblood: [0.1016, 0.458], gold: [0.2109, 0.458], cream: [0.3828, 0.4824], leather: [0.1328, 0.4336] };
const FINISH = { wall: 'oxblood', wall2: 'oxblood', floor: 'floorWood', ceiling: 'ceiling', rail: 'darkWood', railShort: 'darkWood', railPost: 'darkWood', newel: 'darkWood', stairSide: 'darkWood', couch: 'leather', armchair: 'leather', cabinet: 'darkWood' };
const meshIds = Object.keys(MESHES), meshes = meshIds.map(k => ({ fbx: MESHES[k][0] + '.fbx', name: MESHES[k][0].split('/').pop(), scale: MESHES[k][1] }));
const items = [], counts = {};
// a piece placed: its own x along ex, y along ey, z along ez (scaled vectors), its origin at t
function put(id, t, ex, ey, ez, extra = {}) {
  const m = meshIds.indexOf(id); if (m < 0) throw new Error(id);
  const sw = 'swatch' in extra ? extra.swatch : FINISH[id] ? SW_[FINISH[id]] : null, rest = { ...extra }; delete rest.swatch;
  items.push({ mesh: m, mats: [MESHES[id][2]], M: [...ex, 0, ...ey, 0, ...ez, 0, t[0], t[1], t[2], 1], path: ['RefFoyer', id], ...(sw ? { swatch: sw } : {}), ...rest });
  counts[id] = (counts[id] || 0) + 1;
}
const turn = (yaw, s = [1, 1, 1]) => [[Math.cos(yaw) * s[0], 0, -Math.sin(yaw) * s[0]], [0, s[1], 0], [Math.sin(yaw) * s[2], 0, Math.cos(yaw) * s[2]]];
const at = (id, x, y, z, yaw = 0, s = [1, 1, 1], extra) => { const [ex, ey, ez] = turn(yaw, s); put(id, [x, y, z], ex, ey, ez, extra); };

// ---- the numbers (PLAN G2, G3) ----
const W = 10, D = 12.5, G0 = 3.5, G1 = 3.25, SLAB = 0.35, UP = G0, CEIL0 = G0 - SLAB, CEIL1 = G0 + G1 - SLAB;
const VOID = { x0: 2.5, x1: 10, z0: 2.5, z1: 10 };
const RISE = 0.175, TREAD = 0.27, STEPS = 10, SW = 1.6;   // a flight: 10 rises; the stair 1.6 m wide
const TW = 2.5, TH = 2.9, TT = 0.2;   // Town's interior wall: 2.5 x 2.9 x 0.2 (its x 0-2.5, y 0-2.9, z 0-0.2)

// ---- walls: Town's interior walls, a segment of 2.5 m (scaled to its length and height), set outside the hall's line ----
// a wall along [a, b] (x, z) at height y0..y1; out: which side is outside ([dx, dz] unit); id: the piece
function wall(a, b, y0, y1, out, id = 'wall') {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
  const ex = [u[0] * L / TW, 0, u[1] * L / TW], ey = [0, (y1 - y0) / TH, 0], ez = [out[0], 0, out[1]];
  put(id, [a[0], y0, a[1]], ex, ey, ez);
}
const cellsAlong = (a, b) => { const out = [], n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / TW); for (let i = 0; i < n; i++) out.push([[a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n], [a[0] + (b[0] - a[0]) * (i + 1) / n, a[1] + (b[1] - a[1]) * (i + 1) / n]]); return out; };
// both storeys, each a segment: the ground's to the slab's top (3.5: it runs through the slab, no gap), the upper's to the roof's top
function storeyWalls(a, b, out, special = {}) {
  cellsAlong(a, b).forEach(([p, q], i) => {
    const g = special.ground?.[i], u = special.upper?.[i];
    if (g !== null) { if (g) g(p, q); else { wall(p, q, 0, G0, out, i % 2 ? 'wall2' : 'wall'); bands(p, q, 0, out); } }
    if (u !== null) { if (u) u(p, q); else { wall(p, q, G0, G0 + G1, out, i % 2 ? 'wall2' : 'wall'); bands(p, q, UP, out); } }
  });
}
// two bands (the critique: a dark wood wainscot to 1.1 m under a deep colour) and a crown under the ceiling: thin bands of the same
// wall, on the room's side of the wall's line, each its own finish
function bands(p, q, y0, out) {
  const L = Math.hypot(q[0] - p[0], q[1] - p[1]), u = [(q[0] - p[0]) / L, (q[1] - p[1]) / L], ex = [u[0] * L / TW, 0, u[1] * L / TW], into = d => [-out[0] * d / TT, 0, -out[1] * d / TT];
  const top = y0 === 0 ? CEIL0 : CEIL1;
  put('wall', [p[0], y0, p[1]], ex, [0, 1.1 / TH, 0], into(0.03), { swatch: SW_.darkWood });
  put('wall', [p[0], y0 + 1.06, p[1]], ex, [0, 0.07 / TH, 0], into(0.06), { swatch: SW_.darkWood });
  put('wall', [p[0], top - 0.2, p[1]], ex, [0, 0.2 / TH, 0], into(0.08), { swatch: SW_.cream });
}
// the window bay (the east wall's middle, z 5-7.5): Heist's glass wall, the ground's and the upper's, each scaled to the bay
const glassBay = (low) => (p, q) => {
  const L = Math.hypot(q[0] - p[0], q[1] - p[1]), u = [(q[0] - p[0]) / L, (q[1] - p[1]) / L], y0 = low ? 0 : G0, h = low ? G0 : G1;
  const ex = [u[0] * L / 5, 0, u[1] * L / 5], ey = [0, h / 3, 0], ez = [1, 0, 0];
  put(low ? 'glassWallLow' : 'glassWall', [p[0], y0, p[1]], ex, ey, ez); put(low ? 'glassLow' : 'glass', [p[0], y0, p[1]], ex, ey, ez);
  // the glazing bars (Heist's ground pane's panels: over the low pane as made, stretched over the upper one: its pane 0.236-2.74 of 3)
  if (low) put('glassBars', [p[0], y0, p[1]], ex, ey, ez);
  else { const k = 2.5015 / 2.0533, sy = h / 3; put('glassBars', [p[0], y0 + (0.2362 - 0.6844 * k) * sy, p[1]], ex, [0, sy * k, 0], ez); }
};
// north (z 0, out -z), south (z 12.5, out +z), west (x 0, out -x), east (x 10, out +x)
storeyWalls([0, 0], [W, 0], [0, -1], { upper: [null, null, (p, q) => wall(p, q, G0, G0 + G1, [0, -1], 'wallDoor'), null].map((v, i) => (i === 2 ? v : undefined)) });
storeyWalls([W, D], [0, D], [0, 1]);
// the west: the entrance's double doors (Heist's 5 m wall, its doors in the middle) on the ground floor, z 3.75-8.75
storeyWalls([0, D], [0, 0], [-1, 0], { ground: [undefined, (p) => { put('doubleDoor', [0, 0, 8.75], [0, 0, -1], [0, G0 / 3, 0], [-1, 0, 0]); void p; }, null, null, undefined] });
storeyWalls([W, 0], [W, D], [1, 0], { ground: [undefined, undefined, glassBay(true), undefined, undefined], upper: [undefined, undefined, glassBay(false), undefined, undefined] });
// (the west wall's bays 1.25-3.75 and 8.75-11.25 round the 5 m double doors: walls of their own)
wall([0, 3.75], [0, 1.25], 0, G0, [-1, 0]); wall([0, 11.25], [0, 8.75], 0, G0, [-1, 0], 'wall2'); bands([0, 3.75], [0, 1.25], 0, [-1, 0]); bands([0, 11.25], [0, 8.75], 0, [-1, 0]);

// ---- floors and ceilings: Town's 2.5 m tiles (floor at y 0 of its own, the ceiling at 2.9) ----
const tile = (id, x, z, y) => put(id, [x, id === 'ceiling' ? y - TH : y, z + TW], [1, 0, 0], [0, 1, 0], [0, 0, 1]);
const inVoid = (x, z) => x >= VOID.x0 && x < VOID.x1 && z >= VOID.z0 && z < VOID.z1;
for (let x = 0; x < W; x += TW) for (let z = 0; z < D; z += TW) {
  tile('floor', x, z, 0);
  tile('ceiling', x, z, CEIL1);
  if (!inVoid(x, z)) { tile('floor', x, z, UP); tile('ceiling', x, z, CEIL0); }
}
// ---- the gallery's edge round the void: a fascia (the slab's face, 3.1 to the floor), a knee wall 0.31 m, Town's balustrade ----
// (an edge from p to q with the void on side `into`; skip: [from, to] along it where the stair arrives)
function galleryEdge(p, q, into, stop = null) {
  const L = Math.hypot(q[0] - p[0], q[1] - p[1]), u = [(q[0] - p[0]) / L, (q[1] - p[1]) / L], back = [-into[0], 0, -into[1]];
  const end = stop ? stop : L;
  // the fascia: a band of the same wall, flush with the edge, its depth inside the gallery (L10: a slab face)
  put('wall', [p[0], CEIL0 - 0.06, p[1]], [u[0] * end / TW, 0, u[1] * end / TW], [0, (SLAB + 0.06) / TH, 0], back, { swatch: SW_.darkWood });
  // the knee wall on the floor, then the balustrade's panels on it (2.5 m, a short one to finish), a post at each joint
  put('wall2', [p[0], UP, p[1]], [u[0] * end / TW, 0, u[1] * end / TW], [0, 0.31 / TH, 0], back, { swatch: SW_.darkWood });
  let s = 0;
  while (s < end - 0.05) {
    const len = Math.min(TW, end - s), id = len > 1.5 ? 'rail' : 'railShort', base = id === 'rail' ? TW : 0.97;
    // (the rail's own z is -0.25..-0.07: turned so its back is the gallery side, it stands on the knee wall)
    put(id, [p[0] + u[0] * s - into[0] * 0.03, UP - 0.0, p[1] + u[1] * s - into[1] * 0.03], [u[0] * len / base, 0, u[1] * len / base], [0, 1, 0], [into[0] * -1, 0, into[1] * -1].map(v => -v));
    put('railPost', [p[0] + u[0] * s, UP, p[1] + u[1] * s], [u[0], 0, u[1]], [0, 1, 0], [-into[0], 0, -into[1]].map(v => -v));
    s += len;
  }
  put('railPost', [p[0] + u[0] * end, UP, p[1] + u[1] * end], [u[0], 0, u[1]], [0, 1, 0], [into[0], 0, into[1]]);
}
galleryEdge([VOID.x0, VOID.z0], [VOID.x1, VOID.z0], [0, 1], 8.4 - VOID.x0 - 0.02);   // north: to the stair's arrival
galleryEdge([VOID.x0, VOID.z1], [VOID.x0, VOID.z0], [1, 0]);                         // west
galleryEdge([VOID.x1, VOID.z1], [VOID.x0, VOID.z1], [0, -1]);                         // south
// posts under the void's two inner corners, to the ceiling under the gallery
// (the photo's are wooden posts: Town's newel drawn up to the ceiling, 0.23 m square; Heist's interior pillar read as a black box)
for (const [x, z] of [[VOID.x0, VOID.z0], [VOID.x0, VOID.z1]]) at('newel', x, 0, z + 0.12, 0, [1.6, CEIL0 / 1.1783, 1.6]);

// ---- the grand stair along the east wall: Town's stair (its 16 steps of 0.1875 on 0.25, up toward its -z), cut to 10 steps and
// scaled to 0.175 on 0.27 and 1.6 m wide; its open side Town's side panel scaled to the flight; Town's balustrade sheared to it ----
const SX = SW / 1.5, SY = RISE / 0.1875, SZ = TREAD / 0.25, RUN = STEPS * TREAD;
const flight = (z0, y0) => {
  put('stairs', [VOID.x1 - SW, y0, z0], [SX, 0, 0], [0, SY, 0], [0, 0, SZ], { clipZ: [-2.5, 0], swatch: SW_.darkWood });
  // the runner: the same stair, 1.0 m wide and 1 cm proud, in its own red carpet (the critique: a runner up the stair)
  put('stairs', [VOID.x1 - SW + 0.3, y0 + 0.012, z0 + 0.004], [1.0 / 1.5, 0, 0], [0, SY, 0], [0, 0, SZ], { clipZ: [-2.5, 0], collider: 'none' });
  // the open side (x 8.4): the side panel, its run and rise scaled to this flight's
  put('stairSide', [VOID.x1 - SW, y0, z0 + 0.0], [1, 0, 0], [0, (STEPS * RISE) / 3.0, 0], [0, 0, RUN / 4.0]);
  // the balustrade up the flight: sheared (its own x up the slope, y still up: the balusters stand straight)
  const len = Math.hypot(RUN, STEPS * RISE), k = 1 / TW;
  put('rail', [VOID.x1 - SW + 0.05, y0 + 0.02, z0], [0, STEPS * RISE * k, -RUN * k], [0, 1, 0], [-1, 0, 0].map(v => -v * 0.8));
  void len;
};
const Z0 = 9.6, LAND = 1.6;
flight(Z0, 0);
// the landing (y 1.75): a floor tile cut to it, its open side a wall to the floor
const LZ1 = Z0 - RUN, LZ0 = LZ1 - LAND;
put('floor', [VOID.x1 - SW, STEPS * RISE, LZ1], [SW / TW, 0, 0], [0, 1, 0], [0, 0, LAND / TW]);
wall([VOID.x1 - SW, LZ0], [VOID.x1 - SW, LZ1], 0, STEPS * RISE, [1, 0], 'wall');
wall([VOID.x1 - SW, LZ0], [VOID.x1, LZ0], 0, STEPS * RISE, [0, -1], 'wall2');
put('rail', [VOID.x1 - SW + 0.05, STEPS * RISE, LZ0], [0, 0, LAND / TW], [0, 1, 0], [0.8, 0, 0]);
flight(LZ0, STEPS * RISE);
// newels: at the foot, the landing's corners, the top
at('newel', VOID.x1 - SW + 0.07, 0, Z0 + 0.1, 0); at('newel', VOID.x1 - SW + 0.07, STEPS * RISE, LZ1, 0); at('newel', VOID.x1 - SW + 0.07, STEPS * RISE, LZ0 + 0.1, 0);

// ---- the ceiling over the void: dark, three beams across it (the critique: L8's is dark wood) ----
for (const z of [3.75, 6.25, 8.75]) put('wall', [VOID.x0, CEIL1 - 0.3, z - 0.125], [(W - VOID.x0) / TW, 0, 0], [0, 0.3 / TH, 0], [0, 0, 0.25 / TT], { swatch: SW_.darkWood });

// ---- the hall dressed (L8's groups): a big rug and a warm seating group beside the stair's foot, a console with candles and urns at
// the foot itself, a bust on a plinth, a piano; fewer, much bigger paintings (a focal one the stair climbs toward, the art wall
// facing the window with a light over each frame); wall lights in pairs; the chandelier a big ring at the gallery's eye height ----
at('rug', 5.6, 0.01, 7.4, Math.PI / 2, [1.9, 1, 1.9]);
at('couch', 4.0, 0, 7.4, Math.PI / 2); at('armchair', 6.9, 0, 5.6, Math.PI); at('armchair', 6.9, 0, 9.2, 0);
at('coffeeTable', 5.3, 0, 7.4, Math.PI / 2); at('lampStanding', 3.4, 0, 9.6, 0);
at('cabinet', 7.4, 0, 12.1, Math.PI); at('candles', 6.9, 0.99, 12.1, 0); at('candles', 7.9, 0.99, 12.1, 0);
at('potPlant', 6.0, 0, 12.0, 0, [1.4, 1.4, 1.4]); at('potPlant', 8.8, 0, 11.9, 0, [1.4, 1.4, 1.4]);
at('plinth', 3.0, 0, 11.3, 0); at('statue', 3.0, 1.42, 11.3, Math.PI);
at('piano', 1.4, 0, 2.2, Math.PI / 2);
// the focal painting: on the north gallery's wall where the stair arrives (x 7.5-10), 2.6x, its middle 1.55 over the gallery floor
at('art', 8.9, UP + 1.55 - 0.85 * 2.6 / 2, 0.06, 0, [2.6, 2.6, 2.6]); at('wallLight', 8.9, UP + 1.55 + 0.85 * 2.6 / 2 + 0.12, 0.0, 0);
// the art wall facing the window (the west gallery's wall, x 0): three frames at 2.2x, a picture light over each (PLAN A13)
for (const [id, z] of [['art3', 3.6], ['art4', 6.25], ['art2', 8.9]]) {
  const h = { art3: 0.4715, art4: 0.6215, art2: 0.8008 }[id] * 2.2, y = UP + 1.5 - (id === 'art2' ? 0 : h / 2);
  at(id, 0.06, y, z, Math.PI / 2, [2.2, 2.2, 2.2]); at('wallLight', 0.0, UP + 1.5 + h / 2 + 0.12, z, Math.PI / 2);
}
// the hall: a big painting over the console's wall, the clock by the doors
at('art', 4.0, 1.75 - 0.85 * 2.4 / 2, D - 0.06, Math.PI, [2.4, 2.4, 2.4]); at('clock', 0.06, 2.1, 2.0, Math.PI / 2);
// wall lights in pairs: either side of the double doors, of the hall's painting
for (const z of [3.2, 9.3]) at('wallLight', 0.0, 2.3, z, Math.PI / 2);
for (const x of [2.6, 5.4]) at('wallLight', x, 2.3, D, Math.PI);
// the chandelier (none in our packs: made of our own pieces): Heist's pendant rod and Town's ornate pendant at its middle, a gold
// hoop 2.3 m across at the gallery's eye height (5.1) hung on three chains, ten of Town's shades on it, five more inside
const CX = 6.25, CZ = 6.25, HOOP = 1.15, HY = UP + 1.6;
at('chandelier', CX, CEIL1, CZ, 0); at('pendant', CX, HY + 0.15, CZ, 0, [1.6, 1.6, 1.6]);
for (let k = 0; k < 10; k++) {
  const a0 = k * Math.PI / 5, a1 = (k + 1) * Math.PI / 5, p0 = [CX + Math.cos(a0) * HOOP, CZ + Math.sin(a0) * HOOP], p1 = [CX + Math.cos(a1) * HOOP, CZ + Math.sin(a1) * HOOP];
  const L = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), u = [(p1[0] - p0[0]) / L, (p1[1] - p0[1]) / L];
  put('wall', [p0[0], HY - 0.03, p0[1]], [u[0] * L / TW, 0, u[1] * L / TW], [0, 0.06 / TH, 0], [-u[1] * 0.25, 0, u[0] * 0.25], { swatch: SW_.gold, collider: 'none' });
  at('shade', CX + Math.cos(a0 + Math.PI / 10) * HOOP, HY + 0.02, CZ + Math.sin(a0 + Math.PI / 10) * HOOP, -a0, [0.7, 0.7, 0.7]);
}
for (let k = 0; k < 5; k++) { const a = k * 2 * Math.PI / 5; at('shade', CX + Math.cos(a) * 0.55, HY + 0.3, CZ + Math.sin(a) * 0.55, -a, [0.6, 0.6, 0.6]); }
for (let k = 0; k < 3; k++) { const a = k * 2 * Math.PI / 3 + 0.3, x = CX + Math.cos(a) * HOOP, z = CZ + Math.sin(a) * HOOP; put('wall', [x - 0.015, HY, z], [0.03 / TW, 0, 0], [0, (CEIL1 - HY) / TH, 0], [0, 0, 0.03 / TT], { swatch: SW_.gold, collider: 'none' }); }

// ---- write the layout and the map; export ----
fs.mkdirSync('tools/maps/ref-foyer', { recursive: true });
fs.writeFileSync('tools/maps/ref-foyer/layout.json', JSON.stringify({ pack: 'town', scene: 'RefFoyer', meshes, materials: MATERIALS, items, colliders: [] }));
fs.mkdirSync('assets/maps/ref-foyer', { recursive: true });
const map = {
  name: 'ref-foyer', title: 'THE REFERENCE FOYER',
  note: 'The mansion\'s stair hall at the plan\'s proportions (docs/maps/forest-mansion/PLAN.md L8, G2, G3), after Synty\'s POLYGON Dark Fantasy Manor hall, from Synty pieces we own: tools/maps/ref-foyer.mjs, docs/maps/ref-foyer/README.md. Not a LICK map.',
  geometry: 'geometry', textures: 'textures/',
  lot: { x: [-1, W + 1], z: [-1, D + 1], top: 8 }, edge: { y: [-0.5, G0 + G1 + 0.5], thick: 0.5 },
  doors: [], vans: [], loot: null, jackpot: null, lootSpots: null, safes: [], dummies: [],
  rooms: [{ name: 'HALL', floor: 0, box: [[0, 0], [W, D]], level: 0 }, { name: 'GALLERY', floor: UP, box: [[0, 0], [W, D]], level: 1 }],
  spawn: { x: 1.2, y: 0, z: 6.25, yaw: -Math.PI / 2, note: 'inside the double doors, facing the hall (east)' },
  duelEnds: { east: [{ x: 7, y: 0, z: 11, yaw: Math.PI / 2 }], west: [{ x: 1.5, y: 0, z: 2, yaw: -Math.PI / 2 }] },
  navSeed: { x: 5, y: 0, z: 6 },
  levels: [{ name: 'ground', y: 0, below: 0.7, min: -0.5 }, { name: 'upper', y: UP, below: UP + 0.7, min: UP - 0.2 }],
  markers: {}, bagRooms: [],
  built: { storeys: [G0, G1], slab: SLAB, void: { w: VOID.x1 - VOID.x0, d: VOID.z1 - VOID.z0, clear: CEIL1 }, stair: { rise: RISE, tread: TREAD, width: SW, flights: 2, risesPerFlight: STEPS, landing: LAND }, gallery: 2.5, pieces: counts },
};
fs.writeFileSync('assets/maps/ref-foyer/map.json', JSON.stringify(map, null, 1) + '\n');
console.log(`layout: ${items.length} pieces (${Object.entries(counts).map(([k, v]) => `${v} ${k}`).join(', ')})`);
execFileSync('node', ['tools/house1/export.mjs', drill, '--layout', 'tools/maps/ref-foyer/layout.json', '--out', 'assets/maps/ref-foyer'], { stdio: 'inherit' });
