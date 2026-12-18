// THE PLAN IMPORTER (docs/LICKS_MAPS.md): a text plan (a grid per level, one character a 2.5 m cell, levels 3 m apart, a legend)
// becomes a GRAYBOX map: plain boxes for walls (with their door and window openings), floors, ceilings and roofs, stair flights,
// rails round stairwells and low and tall cover, in the same geometry format House 1's exporter writes (header + buffer:
// src/world/map.js readWorld), so it goes through the same walking colliders, cover classes, rounds' BVH and walk map. Each box is
// drawn flat-shaded in its room's tint, and its room's name lies on the floor. Pure, no three.js, no I/O.
//
//   importPlan(text, { name }) -> { data, header, buffer, boxes, modules, warnings, grid }
//     data      the map's description (src/world/active.js useMap): lot, rooms, vans, loot spots, safes, spawns, doors ...
//     modules   every 2.5 m piece the graybox stands for (a wall, a door wall, a window wall, a floor, a stair flight, cover):
//               what a dresser will swap for Synty Town's pieces later (docs/LICKS_MAPS.md "Dressing")
//
// WALLS ARE THIN. A row or column of the grid whose wall characters have rooms on both sides (a wall drawn one character thick)
// is a wall LINE: it takes no metres, its walls are 0.2 m thick, centred on the grid line between the cells round it, so every
// room is a whole number of 2.5 m cells between wall centres, as Synty's modules are. Everything else is a 2.5 m cell.

export const PLAN = {
  cell: 2.5,          // m a cell
  storey: 3,          // m a level
  wall: 0.2,          // m a wall's thickness (a wall line's width)
  slab: 0.35,         // m a floor's thickness (its top is the level's floor; the ceiling under it 2.65 m over the floor below: the owner, 12-18: thin slabs read as paper)
  fence: 1.1,         // m an outside wall's height (a wall with no room on either side: a garden wall)
  door: { w: 1.1, h: 2.2 },         // m a doorway
  garage: { w: 2.3, h: 2.4 },       // m a roll-up's opening
  window: { w: 1.5, sill: 0.9, top: 2.1 },   // m a window's opening (glass in it)
  rail: { h: 1.0, t: 0.06, kerb: { h: 0.15, t: 0.12 } },   // m round a stairwell; a solid kerb at its foot
  cover: { low: { h: 1.0, w: 1.4 }, tall: { h: 1.9, w: 1.2 }, display: { h: 1.2, w: 1.2 } },   // m: crouch cover, standing cover, a display cabinet (loot on top: a package's 1.2 m shelf) (a square in the cell)
  steps: 12,          // a flight's steps (a 3 m storey: 0.25 m each, under the body's 0.4 m step)
  leaf: 0.06,         // m an outside door's leaf
  van: { hx: 2.3, hz: 0.95, h: 2.1 },   // THE LICK's van (src/lick/world.js)
  table: { w: 0.8, h: 0.8 },            // m: a loot cell's table (its spot on top)
};

// the legend: a character's meaning (a plan's own `legend:` section adds or changes these). Room letters come from `rooms:`.
export const LEGEND = {
  '#': 'wall', '+': 'door', '!': 'window', '=': 'garage',
  '^': 'up-n', 'v': 'up-s', '<': 'up-w', '>': 'up-e', '_': 'well',
  '.': 'outside', ' ': 'void',
  '1': 'van', '2': 'van', '3': 'van', '4': 'van',
  '$': 'loot', '*': 'safe', '@': 'spawn', '%': 'low', '&': 'tall',
};
// THE FOREST MANSION's legend (docs/maps/forest-mansion/CHATGPT_FOLLOWUP.md, what ChatGPT was asked to deliver): `format: chatgpt`
// in a plan's header picks it, with walls through the middle of their cells (`walls: cells`) and rooms named in `areas:`
export const CHATGPT_LEGEND = {
  '.': 'outside', ',': 'drive', 'T': 'trees', '#': 'wall', 'F': 'floor', 'D': 'doorway', 'E': 'outer-door', 'W': 'window',
  'G': 'bay', 'U': 'stair-foot', 'u': 'stair', 'O': 'open', 'R': 'roof', 'V': 'van', 'L': 'loot', 'J': 'safe', 'S': 'van-spawn',
  'C': 'low', 'H': 'tall', 'h': 'hedge', 'p': 'planter', 'w': 'garden-wall', 'B': 'outbuilding', '~': 'water', ' ': 'void',
};
const KINDS = new Set(['wall', 'door', 'window', 'garage', 'up-n', 'up-s', 'up-w', 'up-e', 'well', 'outside', 'void', 'van', 'loot', 'safe', 'jackpot', 'spawn', 'low', 'tall', 'display', 'floor',
  'drive', 'trees', 'doorway', 'outer-door', 'bay', 'stair-foot', 'stair', 'open', 'roof', 'van-spawn', 'hedge', 'planter', 'garden-wall', 'outbuilding', 'water']);
const WALLISH = new Set(['wall', 'door', 'window', 'garage', 'doorway', 'outer-door', 'bay']);
const STAIR = { 'up-n': [0, -1], 'up-s': [0, 1], 'up-w': [-1, 0], 'up-e': [1, 0] };
const MARK = new Set(['loot', 'safe', 'jackpot', 'spawn', 'low', 'tall', 'display', 'van', 'van-spawn']);   // stand in a cell of the room round them
// the grounds: outside cells with something on them (ground under it): its box (src/maps/plan.js thing)
const GROUNDS = new Set(['drive', 'trees', 'hedge', 'planter', 'garden-wall', 'water', 'outbuilding']);
const DIRS = { n: [0, -1], s: [0, 1], w: [-1, 0], e: [1, 0] };

// tints (0..1): a room's own (rooms: section, #rgb) or the next of these
const PALETTE = ['#d9c7a0', '#a9c4d9', '#c9a9c9', '#a9d1a9', '#d9a9a0', '#c4c4a0', '#a0c9c4', '#d1b48c', '#b4a9d9', '#d9d1a0',
  '#a0b4c9', '#c9b4a9', '#b9d9c0', '#d9b9c9', '#c0c0d9', '#b0c890'];
const COLOR = { wall: [0.80, 0.80, 0.78], outerWall: [0.70, 0.69, 0.66], fence: [0.55, 0.52, 0.47], ground: [0.42, 0.50, 0.38],
  drive: [0.47, 0.47, 0.49], stone: [0.62, 0.58, 0.52], ramp: [0.50, 0.55, 0.40], tree: [0.20, 0.36, 0.20], hedge: [0.13, 0.30, 0.13], planter: [0.42, 0.62, 0.34], water: [0.30, 0.50, 0.70], shed: [0.55, 0.45, 0.38],
  roof: [0.45, 0.33, 0.30], ceiling: [0.62, 0.62, 0.62], trim: [0.50, 0.42, 0.34], stair: [0.80, 0.66, 0.40], rail: [0.55, 0.40, 0.25], cover: [0.58, 0.42, 0.26],
  tall: [0.45, 0.33, 0.22], leaf: [0.42, 0.26, 0.16], rollup: [0.60, 0.60, 0.64], glass: [0.6, 0.8, 0.9] };
const hex = h => { const s = h.replace('#', ''), f = s.length === 3 ? s.split('').map(c => c + c).join('') : s; return [0, 2, 4].map(i => parseInt(f.slice(i, i + 2), 16) / 255); };

// ---- the text ----
export function parsePlan(text) {
  const lines = text.replace(/\r/g, '').split('\n');
  const head = {}, levels = [], rooms = [], overrides = {}, vanNames = {}, vanCells = [], areas = [], stairs = [], heights = [], warnings = [];
  let section = 'head', level = null;
  for (const raw of lines) {
    const line = raw.replace(/\s+$/, '');
    const lv = /^level\s+(-?\d+)\s*(.*)$/i.exec(line);
    if (lv) { level = { index: Number(lv[1]), name: (lv[2] || `LEVEL ${lv[1]}`).trim(), rows: [] }; levels.push(level); section = 'grid'; continue; }
    // a level's ground heights (elevation): a grid like the level's, a character a cell (docs/LICKS_MAPS.md)
    const hv = /^heights\s+(-?\d+)\s*$/i.exec(line);
    if (hv) { level = { index: Number(hv[1]), rows: [] }; heights.push(level); section = 'grid'; continue; }
    if (/^(rooms|legend|vans|notes|areas|stairs):\s*$/i.test(line)) { section = line.replace(':', '').trim().toLowerCase(); continue; }
    if (section === 'grid') { if (!/^\s*```/.test(line) && !/^\s*\/\//.test(line)) level.rows.push(line); continue; }   // (a pasted code fence, a // comment: skipped)
    if (/^\s*\/\//.test(line) || !line.trim()) continue;   // comments: // ...
    if (section === 'head') { const m = /^(\w+):\s*(.*)$/.exec(line); if (m) head[m[1].toLowerCase()] = m[2].trim(); else warnings.push(`plan: a header line not understood: "${line}"`); continue; }
    if (section === 'rooms') {   // L NAME [#tint] [outside]
      const m = /^\s*(\S)\s+(.+?)\s*$/.exec(line); if (!m) continue;
      let rest = m[2], tint = null, outside = false;
      rest = rest.replace(/\s#([0-9a-f]{3}|[0-9a-f]{6})\b/i, (_, t) => { tint = `#${t}`; return ''; });
      rest = rest.replace(/\s+outside\s*$/i, () => { outside = true; return ''; });
      rooms.push({ ch: m[1], name: rest.trim().toUpperCase(), tint, outside });
      continue;
    }
    if (section === 'legend') {  // c = kind
      const m = /^\s*(\S)\s*=\s*([\w-]+)/.exec(line); if (!m) continue;
      if (!KINDS.has(m[2])) warnings.push(`legend: "${m[2]}" is not a kind (${[...KINDS].join(', ')})`);
      else overrides[m[1]] = m[2];
      continue;
    }
    if (section === 'vans') {   // "1 front" (the van written 1), or "23 11 front" (the van on row 23, column 11)
      const rc = /^\s*(\d+)\s+(\d+)\s+(\S+)/.exec(line), m = /^\s*(\S)\s+(\S+)/.exec(line);
      if (rc) vanCells.push({ r: +rc[1], c: +rc[2], id: rc[3] }); else if (m) vanNames[m[1]] = m[2];
      continue;
    }
    if (section === 'areas') {   // NAME: level r0 c0 r1 c1 [; r0 c0 r1 c1 ...] [#tint] [outside]   (rows and columns from 0, inclusive)
      const m = /^\s*([^:]+):\s*(-?\d+)\s+(.*)$/.exec(line); if (!m) { warnings.push(`areas: not understood: "${line}"`); continue; }
      let rest = m[3], tint = null, outside = false;
      rest = rest.replace(/#([0-9a-f]{3}|[0-9a-f]{6})\b/i, (_, t) => { tint = `#${t}`; return ''; });
      rest = rest.replace(/\boutside\b/i, () => { outside = true; return ''; });
      const rects = rest.split(';').map(s => s.trim().split(/[\s,]+/).filter(Boolean).map(Number)).filter(a => a.length === 4 && a.every(Number.isFinite));
      if (!rects.length) warnings.push(`areas: "${m[1].trim()}" has no rectangle (r0 c0 r1 c1)`);
      areas.push({ name: m[1].trim().toUpperCase(), level: +m[2], rects, tint, outside });
      continue;
    }
    if (section === 'stairs') {   // level r c dir length: a flight from its foot cell, climbing n / s / e / w, length cells
      const m = /^\s*(-?\d+)\s+(\d+)\s+(\d+)\s+([nsew])\w*\s+(\d+)/i.exec(line);
      if (m) stairs.push({ level: +m[1], r: +m[2], c: +m[3], dir: m[4].toLowerCase(), len: +m[5] }); else warnings.push(`stairs: not understood: "${line}"`);
      continue;
    }
  }
  for (const l of levels) {
    while (l.rows.length && !l.rows[l.rows.length - 1].trim()) l.rows.pop();
    // rows written with a space between the characters (". . # #"): every other character a space in every row
    const rows = l.rows.filter(r => r.trim());
    if (rows.length && rows.every(r => r.length > 2 && [...r].every((ch, i) => i % 2 === 0 || ch === ' '))) l.rows = l.rows.map(r => [...r].filter((_, i) => i % 2 === 0).join(''));
  }
  const chatgpt = /^chatgpt$/i.test(head.format || '');
  const legend = { ...(chatgpt ? CHATGPT_LEGEND : LEGEND), ...overrides };
  if (!head.walls) head.walls = chatgpt ? 'cells' : 'lines';
  for (const r of rooms) { if (legend[r.ch] && legend[r.ch] !== 'floor') warnings.push(`rooms: "${r.ch}" is the legend's ${legend[r.ch]}; the room wins`); legend[r.ch] = 'floor'; }
  for (const h of heights) while (h.rows.length && !h.rows[h.rows.length - 1].trim()) h.rows.pop();
  return { head, levels: levels.sort((a, b) => a.index - b.index), rooms, legend, vanNames, vanCells, areas, stairs, heights, warnings };
}

// ---- the plan in metres ----
export function importPlan(text, { name = 'plan', kit = null } = {}) {
  const P = parsePlan(text), warnings = P.warnings;
  const cell = Number(P.head.cell) || PLAN.cell, storey = Number(P.head.storey) || PLAN.storey, half = PLAN.wall / 2;
  const [ox, oz] = (P.head.origin || '0 0').split(/[\s,]+/).map(Number);
  if (!P.levels.length) throw new Error('plan: no levels (a line "level 0 GROUND" before each grid)');
  const H = Math.max(...P.levels.map(l => l.rows.length)), W = Math.max(...P.levels.map(l => Math.max(0, ...l.rows.map(r => r.length))));
  const roomByCh = new Map(P.rooms.map((r, i) => [r.ch, { ...r, i }]));
  // each level's cells: { kind, ch }
  const grids = P.levels.map(l => {
    const g = [];
    for (let r = 0; r < H; r++) {
      const row = [];
      for (let c = 0; c < W; c++) {
        const ch = (l.rows[r] || '')[c] ?? ' ';
        let kind = P.legend[ch];
        if (!kind) { warnings.push(`${l.name}: "${ch}" at row ${r}, column ${c} isn't in the legend or the rooms; read as void`); kind = 'void'; }
        row.push({ kind, ch });
      }
      g.push(row);
    }
    return g;
  });
  const at = (g, r, c) => (r < 0 || c < 0 || r >= H || c >= W ? null : g[r][c]);
  const wallish = (g, r, c) => { const k = at(g, r, c); return !!k && WALLISH.has(k.kind); };
  // the wall lines: a column whose wall characters have no wall left and right of them (a wall drawn one character thick), a row
  // likewise up and down
  const CELLS = P.head.walls === 'cells';   // walls through the middle of their own 2.5 m cells (ChatGPT's plans), not on lines
  const thinC = new Array(W).fill(false), thinR = new Array(H).fill(false);
  if (!CELLS) for (const g of grids) for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
    if (!wallish(g, r, c)) continue;
    if (!wallish(g, r, c - 1) && !wallish(g, r, c + 1)) thinC[c] = true;
    if (!wallish(g, r - 1, c) && !wallish(g, r + 1, c)) thinR[r] = true;
  }
  // metres: a cell spans its 2.5 m less half a wall where a wall line borders it; a wall line is 0.2 m on its grid line
  const span = (thin, n, o) => {
    const out = []; let k = 0;
    for (let i = 0; i < n; i++) {
      if (thin[i]) { const g = o + k * cell; out.push({ lo: g - half, hi: g + half, line: g, thin: true }); continue; }
      const g0 = o + k * cell, g1 = g0 + cell; k++;
      out.push({ lo: g0 + (i > 0 && thin[i - 1] ? half : 0), hi: g1 - (i < n - 1 && thin[i + 1] ? half : 0), g0, g1, thin: false, index: k - 1 });
    }
    return out;
  };
  const X = span(thinC, W, ox), Z = span(thinR, H, oz);
  const cellsX = X.filter(s => !s.thin).length, cellsZ = Z.filter(s => !s.thin).length;
  const yOf = li => P.levels[li].index * storey;

  // ---- elevation (the grounds only; the house stands on a flat pad): a level's `heights` grid, a character a cell: a digit a height
  // in steps of `heightstep` m (0.5) from `heightbase` (the pad's digit, 0: a digit under it is sunken), `/` a ramp and `=` steps
  // joining the heights either side along a line; anything else the pad. A height change at a cell's edge with neither is a
  // retaining wall (the higher cell's stone side) ----
  const hstep = Number(P.head.heightstep) || 0.5, hbase = Number(P.head.heightbase) || 0;
  const TER = P.levels.map(l => {
    const src = P.heights.find(h => h.index === l.index);
    if (!src) return null;
    const hv = [], mk = [];
    for (let r = 0; r < H; r++) {
      hv.push([]); mk.push([]);
      for (let c = 0; c < W; c++) {
        const ch = (src.rows[r] || '')[c] ?? '.';
        if (ch === '/' || ch === '=') { hv[r].push(null); mk[r].push(ch); }
        else { hv[r].push(/\d/.test(ch) ? (Number(ch) - hbase) * hstep : 0); mk[r].push(null); }
      }
    }
    // a ramp's run: along the line where the cells at its two ends differ (the bigger difference), each cell its share of the rise
    const runs = Array.from({ length: H }, () => new Array(W).fill(null));
    for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
      if (!mk[r][c] || runs[r][c]) continue;
      let best = null;
      for (const [dr, dc] of [[1, 0], [0, 1]]) {
        let r0 = r, c0 = c; while (mk[r0 - dr]?.[c0 - dc] === mk[r][c]) { r0 -= dr; c0 -= dc; }
        let r1 = r, c1 = c; while (mk[r1 + dr]?.[c1 + dc] === mk[r][c]) { r1 += dr; c1 += dc; }
        const a = hv[r0 - dr]?.[c0 - dc], b = hv[r1 + dr]?.[c1 + dc];
        if (a == null || b == null || a === b) continue;
        if (!best || Math.abs(b - a) > Math.abs(best.b - best.a)) best = { dr, dc, r0, c0, len: Math.max(r1 - r0, c1 - c0) + 1, a, b };
      }
      if (!best) { warnings.push(`${l.name}: a "${mk[r][c]}" at row ${r}, column ${c} joins no two heights in a line (read as the pad)`); hv[r][c] = 0; mk[r][c] = null; continue; }
      const sl = Math.abs(best.b - best.a) / (best.len * cell);
      if (mk[r][c] === '/' && sl > Math.tan(31 * Math.PI / 180)) warnings.push(`${l.name}: the ramp at row ${r}, column ${c} rises ${Math.abs(best.b - best.a)} m in ${best.len} cell(s): steeper than 30 deg (make it longer, or steps "=")`);
      for (let k = 0; k < best.len; k++) runs[best.r0 + best.dr * k][best.c0 + best.dc * k] = { ...best, k, mark: mk[r][c] };
    }
    for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) if (runs[r][c]) { const q = runs[r][c]; hv[r][c] = q.a + (q.b - q.a) * (q.k + 0.5) / q.len; }
    let lo = 0; for (const row of hv) for (const v of row) lo = Math.min(lo, v ?? 0);
    return { hv, runs, lo };
  });
  // a cell's ground height (m over its level; a ramp's at its middle), and the lowest of a level's
  const gh = (li, r, c) => TER[li]?.hv[r]?.[c] ?? 0, run = (li, r, c) => TER[li]?.runs[r]?.[c] || null, lowOf = li => TER[li]?.lo ?? 0;

  // ---- stairs written as a foot and its run (U u u), or listed (stairs:), become arrows ----
  for (const s of P.stairs) {
    const li = P.levels.findIndex(l => l.index === s.level), d = DIRS[s.dir];
    if (li < 0 || !d) { warnings.push(`stairs: level ${s.level} or direction ${s.dir} unknown`); continue; }
    for (let i = 0; i < s.len; i++) { const k = at(grids[li], s.r + d[1] * i, s.c + d[0] * i); if (k) k.kind = `up-${s.dir}`; }
  }
  grids.forEach((g, li) => {
    for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
      if (g[r][c].kind !== 'stair-foot') continue;
      let best = null;
      for (const [dn, [dx, dz]] of Object.entries(DIRS)) {
        let n = 0; while (at(g, r + dz * (n + 1), c + dx * (n + 1))?.kind === 'stair') n++;
        if (n && (!best || n > best.n)) best = { dn, dx, dz, n };
      }
      if (!best) { warnings.push(`${P.levels[li].name}: the stair foot at row ${r}, column ${c} has no run ("u") beside it; list it under stairs:`); g[r][c].kind = 'floor'; continue; }
      // U is the flight's first (bottom) step (THE FOREST MANSION's prompt, 12-18); `stairfoot: landing` in the header reads it
      // as the floor you climb from instead
      const from = /^landing$/i.test(P.head.stairfoot || '') ? 1 : 0;
      if (from) g[r][c].kind = 'floor';
      for (let i = from; i <= best.n; i++) g[r + best.dz * i][c + best.dx * i].kind = `up-${best.dn}`;
    }
    for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) if (g[r][c].kind === 'stair') { warnings.push(`${P.levels[li].name}: a stair run "u" at row ${r}, column ${c} with no foot "U" in line with it (read as floor)`); g[r][c].kind = 'floor'; }
  });

  // ---- rooms with no letter of their own (ChatGPT's F): an area's (areas:), else each connected stretch of floor ----
  const areaRoom = P.areas.map((a, i) => { const rm = { ch: `area:${i}`, name: a.name, tint: a.tint, outside: a.outside, i: P.rooms.length }; P.rooms.push(rm); roomByCh.set(rm.ch, rm); return rm; });
  const inArea = (li, r, c, outsideToo) => {
    const lv = P.levels[li].index;
    const i = P.areas.findIndex(a => a.level === lv && (!a.outside || outsideToo) && a.rects.some(([r0, c0, r1, c1]) => r >= Math.min(r0, r1) && r <= Math.max(r0, r1) && c >= Math.min(c0, c1) && c <= Math.max(c0, c1)));
    return i < 0 ? null : areaRoom[i];
  };
  let autoN = 0;
  const loose = grids.map((g, li) => {
    const out = g.map(() => new Array(W).fill(null));
    const free = (r, c) => { const k = at(g, r, c); return !!k && (k.kind === 'floor' && !roomByCh.has(k.ch) || MARK.has(k.kind)) && !out[r][c]; };
    for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
      const k = g[r][c];
      const area = (k.kind === 'floor' && !roomByCh.has(k.ch)) || MARK.has(k.kind) || STAIR[k.kind] ? inArea(li, r, c, false) : (k.kind === 'outside' || GROUNDS.has(k.kind)) ? inArea(li, r, c, true) : null;
      if (area) out[r][c] = area;
    }
    for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
      const k = g[r][c];
      if (out[r][c] || k.kind !== 'floor' || roomByCh.has(k.ch)) continue;
      const rm = { ch: `auto:${autoN}`, name: `${P.levels[li].name} ROOM ${++autoN}`, tint: null, outside: false, i: P.rooms.length };
      P.rooms.push(rm); roomByCh.set(rm.ch, rm);
      const q = [[r, c]]; out[r][c] = rm;
      while (q.length) { const [a, b] = q.pop(); for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (free(a + dr, b + dc) && g[a + dr][b + dc].kind === 'floor') { out[a + dr][b + dc] = rm; q.push([a + dr, b + dc]); } }
    }
    return out;
  });
  if (autoN) warnings.push(`${autoN} stretch(es) of floor with no name: named LEVEL ROOM n (give them areas:)`);

  // ---- what each cell is ----
  // a cell's room (a marker's: the room of the nearest room cell round it on its level, through markers, not walls)
  const roomOf = grids.map(g => {
    const li = grids.indexOf(g);
    const out = g.map((row, r) => row.map((k, c) => loose[li][r][c] || (k.kind === 'floor' ? roomByCh.get(k.ch) || null : null)));
    let front = [];
    for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) if (out[r][c]) front.push([r, c]);
    for (let d = 0; d < 6 && front.length; d++) {
      const next = [];
      for (const [r, c] of front) for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const k = at(g, r + dr, c + dc);
        if (!k || out[r + dr][c + dc] || !(MARK.has(k.kind) || STAIR[k.kind]) || out[r][c].outside) continue;
        out[r + dr][c + dc] = out[r][c]; next.push([r + dr, c + dc]);
      }
      front = next;
    }
    return out;
  });
  const indoor = (li, r, c) => { const k = at(grids[li], r, c); if (!k) return false; if (STAIR[k.kind] || k.kind === 'open' || k.kind === 'well') return true; const rm = roomOf[li][r]?.[c]; return !!rm && !rm.outside; };
  const outdoorCell = (li, r, c) => { const k = at(grids[li], r, c); if (!k) return false; if (k.kind === 'outside' || GROUNDS.has(k.kind)) return true; const rm = roomOf[li][r]?.[c]; return MARK.has(k.kind) ? !rm || rm.outside : !!rm && rm.outside; };
  const floored = (li, r, c) => { const k = at(grids[li], r, c); return !!k && (k.kind === 'floor' || k.kind === 'outside' || GROUNDS.has(k.kind) || MARK.has(k.kind)); };

  // ---- the stairs: runs of one arrow, each a flight up to the next level ----
  const flights = [], inFlight = grids.map(() => new Set());
  grids.forEach((g, li) => {
    for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
      const k = g[r][c], dir = STAIR[k.kind];
      if (!dir || inFlight[li].has(r * W + c)) continue;
      // the run along its direction (both ways), through wall lines written with the same arrow
      const cells = [[r, c]];
      for (const s of [1, -1]) { let rr = r + dir[1] * s, cc = c + dir[0] * s; while (at(g, rr, cc)?.kind === k.kind) { cells.push([rr, cc]); rr += dir[1] * s; cc += dir[0] * s; } }
      // and across it (a flight wider than a cell), the same arrow beside it
      const side = [dir[1] !== 0 ? 1 : 0, dir[0] !== 0 ? 1 : 0];
      const width = [[r, c]];
      for (const s of [1, -1]) { let rr = r + side[1] * s, cc = c + side[0] * s; while (at(g, rr, cc)?.kind === k.kind && !inFlight[li].has(rr * W + cc)) { width.push([rr, cc]); rr += side[1] * s; cc += side[0] * s; } }
      const all = [];
      for (const [wr, wc] of width) for (const [cr, cc] of cells) { const rr = cr + (wr - r), c2 = cc + (wc - c); if (at(g, rr, c2)?.kind === k.kind) { all.push([rr, c2]); inFlight[li].add(rr * W + c2); } }
      const rs = all.map(a => a[0]), cs = all.map(a => a[1]);
      const f = { li, dir, r0: Math.min(...rs), r1: Math.max(...rs), c0: Math.min(...cs), c1: Math.max(...cs), cells: all };
      f.x0 = X[f.c0].lo; f.x1 = X[f.c1].hi; f.z0 = Z[f.r0].lo; f.z1 = Z[f.r1].hi;
      flights.push(f);
    }
  });
  // the stairwell over each flight: on the level above, its cells are open (no floor), as is the ceiling under them
  const well = grids.map(() => new Set());
  for (const f of flights) {
    const up = P.levels.findIndex(l => l.index === P.levels[f.li].index + 1);
    if (up < 0) { warnings.push(`a stair on ${P.levels[f.li].name} rises to no level`); continue; }
    f.up = up;
    for (let r = f.r0; r <= f.r1; r++) for (let c = f.c0; c <= f.c1; c++) {
      well[up].add(r * W + c);
      const k = grids[up][r][c];
      if (k.kind !== 'well' && k.kind !== 'void' && k.kind !== 'open') warnings.push(`${P.levels[up].name}: row ${r}, column ${c} is over a stair (${P.levels[f.li].name}): open it with "_" (read as open)`);
    }
    // the cell it arrives at (beyond its top) and the one it's walked onto from (before its foot)
    const [dx, dz] = f.dir, top = dx > 0 ? [f.r0, f.c1 + 1] : dx < 0 ? [f.r0, f.c0 - 1] : dz > 0 ? [f.r1 + 1, f.c0] : [f.r0 - 1, f.c0];
    const foot = dx > 0 ? [f.r0, f.c0 - 1] : dx < 0 ? [f.r0, f.c1 + 1] : dz > 0 ? [f.r0 - 1, f.c0] : [f.r1 + 1, f.c0];
    const run = dx ? f.x1 - f.x0 : f.z1 - f.z0;
    if (run < (yOf(up) - yOf(f.li)) * 4 / 3) warnings.push(`${P.levels[f.li].name}: the stair at row ${f.r0}, column ${f.c0} climbs ${yOf(up) - yOf(f.li)} m in ${run.toFixed(1)} m: too steep to walk (a body steps 0.4 m and is 0.6 m across; make it two cells, 5 m)`);
    if (!floored(up, ...top)) warnings.push(`${P.levels[f.li].name}: the stair at row ${f.r0}, column ${f.c0} arrives at no floor on ${P.levels[up].name}`);
    if (!floored(f.li, ...foot)) warnings.push(`${P.levels[f.li].name}: the stair at row ${f.r0}, column ${f.c0} starts from no floor`);
    for (let r = f.r0; r <= f.r1; r++) for (let c = f.c0; c <= f.c1; c++) if (WALLISH.has(grids[up][r][c].kind)) warnings.push(`${P.levels[up].name}: a wall over the stair at row ${r}, column ${c}`);
  }
  // open to the level below (a double-height hall, a gallery's drop): no floor, no ceiling under it, rails round it
  grids.forEach((g, li) => { for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) if (g[r][c].kind === 'open') well[li].add(r * W + c); });
  grids.forEach((g, li) => { for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) if (g[r][c].kind === 'well' && !well[li].has(r * W + c)) warnings.push(`${P.levels[li].name}: a stairwell "_" at row ${r}, column ${c} has no stair under it (read as open)`); });

  // ---- the boxes ----
  const boxes = [];   // { x0, x1, y0, y1, z0, z1, cover, tint, name, face?, piece? }
  const add = (b) => { if (b.x1 - b.x0 > 1e-4 && b.y1 - b.y0 > 1e-4 && b.z1 - b.z0 > 1e-4) boxes.push(b); return b; };
  const modules = [];
  const dressing = { pieces: {}, primitive: [] };   // (the grounds' Synty pieces placed, and what stayed a box)
  const tints = new Map(P.rooms.map((r, i) => [r.ch, r.tint ? hex(r.tint) : hex(PALETTE[i % PALETTE.length])]));
  const tintOf = rm => (rm ? tints.get(rm.ch) : COLOR.ground);
  const doors = [];
  let nextDoor = 0;

  grids.forEach((g, li) => {
    const y0 = yOf(li), top = y0 + storey - PLAN.slab;
    for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
      const k = g[r][c], sx = X[c], sz = Z[r], rm = roomOf[li][r][c];
      const cellBox = { x0: sx.lo, x1: sx.hi, z0: sz.lo, z1: sz.hi };
      const gx = sx.thin ? null : sx.index, gz = sz.thin ? null : sz.index;
      const isWell = well[li].has(r * W + c);
      // floors (a wall's line has floor under it where a room is on either side; not over a stair)
      const under = WALLISH.has(k.kind) && [[0, 1], [0, -1], [1, 0], [-1, 0]].some(([dr, dc]) => floored(li, r + dr, c + dc) || STAIR[at(g, r + dr, c + dc)?.kind]);
      if (!isWell && (floored(li, r, c) || STAIR[k.kind] || under)) {
        const out = k.kind === 'outside' || GROUNDS.has(k.kind) || (rm && rm.outside) || (!rm && !STAIR[k.kind] && !under) || (MARK.has(k.kind) && !rm);
        // (on a level with heights the ground reaches down to its lowest, and a house floor beside a sunken cell down to it: no gap)
        const nb = [[0, 1], [0, -1], [1, 0], [-1, 0]].reduce((m, [dr, dc]) => (outdoorCell(li, r + dr, c + dc) ? Math.min(m, gh(li, r + dr, c + dc)) : m), 0);
        const base = y0 + (out ? lowOf(li) : Math.min(0, nb)) - PLAN.slab, tint = k.kind === 'drive' ? COLOR.drive : out ? COLOR.ground : rm ? tintOf(rm) : COLOR.wall;
        if (out && run(li, r, c)) slope(li, r, c, cellBox, y0, base);
        // (a floor over a storey: its edge, where a stairwell or a drop shows it, a trim face: every exposed floor edge gets a slab face)
        else {
          const col = add({ ...cellBox, y0: base, y1: y0 + (out ? gh(li, r, c) : 0), cover: 'SOLID', tint, name: out ? 'ground' : 'floor', floor: true, li, ...(TER[li] && out ? { sides: COLOR.stone } : li > 0 || P.levels[li].index > Math.min(...P.levels.map(l => l.index)) ? { sides: COLOR.trim } : {}) });
          if (out && TER[li]) retainers(li, r, c, col, y0);
        }
        if (!out && gh(li, r, c) !== 0) warnings.push(`${P.levels[li].name}: row ${r}, column ${c} is the house's but its height isn't the pad's (the house stands flat: read as the pad)`);
        if (!sx.thin && !sz.thin) modules.push({ type: out ? 'ground' : 'floor', level: P.levels[li].index, cell: [gx, gz], room: rm?.name || null });
      }
      // ceilings and roofs: over a room (or a wall round one) with no floor above it
      const up = P.levels.findIndex(l => l.index === P.levels[li].index + 1);
      const coveredHere = indoor(li, r, c) || (WALLISH.has(k.kind) && [[0, 1], [0, -1], [1, 0], [-1, 0]].some(([dr, dc]) => indoor(li, r + dr, c + dc)));
      const aboveFloor = up >= 0 && !well[up].has(r * W + c) && (floored(up, r, c) || STAIR[at(grids[up], r, c)?.kind] || (WALLISH.has(at(grids[up], r, c)?.kind) && [[0, 1], [0, -1], [1, 0], [-1, 0]].some(([dr, dc]) => floored(up, r + dr, c + dc))));
      const overWell = up >= 0 && well[up].has(r * W + c);
      if (coveredHere && !aboveFloor && !overWell && !inFlight[li].has(r * W + c)) add({ ...cellBox, y0: top, y1: top + PLAN.slab, cover: 'SOLID', tint: COLOR.roof, sides: COLOR.trim, name: 'roof', roof: true, li });
      // walls
      if (WALLISH.has(k.kind)) wall(li, r, c, k, y0, top);
      // cover
      if (k.kind === 'low' || k.kind === 'tall' || k.kind === 'display') {
        const s = PLAN.cover[k.kind], cx = (sx.lo + sx.hi) / 2, cz = (sz.lo + sz.hi) / 2;
        const gy = y0 + (indoor(li, r, c) ? 0 : gh(li, r, c));   // (outside: on its ground)
        add({ x0: cx - s.w / 2, x1: cx + s.w / 2, z0: cz - s.w / 2, z1: cz + s.w / 2, y0: gy, y1: gy + s.h, cover: 'WOOD', tint: k.kind === 'tall' ? COLOR.tall : COLOR.cover, name: `cover-${k.kind}` });
        modules.push({ type: `cover-${k.kind}`, level: P.levels[li].index, cell: [gx, gz], room: rm?.name || null });
      }
      if (GROUNDS.has(k.kind) && k.kind !== 'drive') { thing(li, r, c, k, y0 + gh(li, r, c)); modules.push({ type: k.kind, level: P.levels[li].index, cell: [gx, gz] }); }
    }
  });

  // the grounds (ChatGPT's landscaping): trees (a trunk and a crown you can't walk into), a tall hedge (blocks sight and bodies,
  // rounds pass weakened: HEDGE), a low hedge or planter (crouch cover, HEDGE) and a garden wall (crouch cover, SOLID), water (a low basin, not walkable), an outbuilding (a block)
  function thing(li, r, c, k, y0) {
    const sx = X[c], sz = Z[r], cx = (sx.lo + sx.hi) / 2, cz = (sz.lo + sz.hi) / 2, sq = (w, y1, cover, tint, name, yy0 = y0) => add({ x0: cx - w / 2, x1: cx + w / 2, z0: cz - w / 2, z1: cz + w / 2, y0: yy0, y1, cover, tint, name });
    const same = (dr, dc) => at(grids[li], r + dr, c + dc)?.kind === k.kind;
    // a row of it joins up: the box reaches the cell's edge toward a neighbour of its kind
    const row = (w, y1, cover, tint, name) => add({ x0: same(0, -1) ? sx.lo : cx - w / 2, x1: same(0, 1) ? sx.hi : cx + w / 2, z0: same(-1, 0) ? sz.lo : cz - w / 2, z1: same(1, 0) ? sz.hi : cz + w / 2, y0, y1, cover, tint, name });
    if (k.kind === 'trees') { sq(0.6, y0 + 5, 'SOLID', COLOR.tree.map(v => v * 0.7), 'tree-trunk'); sq(2.2, y0 + 5.5, 'SOFT', COLOR.tree, 'tree-crown', y0 + 1.2); }
    else if (k.kind === 'hedge') row(1.4, y0 + 2.2, 'HEDGE', COLOR.hedge, 'hedge');
    else if (k.kind === 'planter') row(1.4, y0 + 1.0, 'HEDGE', COLOR.planter, 'planter');
    else if (k.kind === 'garden-wall') row(0.4, y0 + 1.0, 'SOLID', COLOR.fence, 'garden-wall');
    else if (k.kind === 'water') row(2.3, y0 + 0.45, 'SEE-THROUGH', COLOR.water, 'water');
    else if (k.kind === 'outbuilding') row(2.3, y0 + 2.8, 'SOLID', COLOR.shed, 'outbuilding');
  }

  // a ramp or steps cell: its share of its run's rise along the run's line. Steps (=) are drawn and walked; a ramp (/) is a slope
  // drawn (rounds and eyes meet it, its crest too) over fine steps walked and not drawn (each 0.05 m: under the body's step)
  function slope(li, r, c, cellBox, y0, base) {
    const q = run(li, r, c), ea = q.a + (q.b - q.a) * q.k / q.len, eb = q.a + (q.b - q.a) * (q.k + 1) / q.len;
    const alongZ = q.dr === 1, [s0, s1] = alongZ ? [cellBox.z0, cellBox.z1] : [cellBox.x0, cellBox.x1];
    const slice = (t0, t1, top, extra) => add(alongZ ? { ...cellBox, z0: t0, z1: t1, y0: base, y1: y0 + top, ...extra } : { ...cellBox, x0: t0, x1: t1, y0: base, y1: y0 + top, ...extra });
    const hAt = f => ea + (eb - ea) * f;
    if (q.mark === '=' && kit?.pieces?.steps) { dressedSteps(q, ea, eb, alongZ, s0, s1, cellBox, y0, base, li, r, c); return; }
    if (q.mark === '=') {
      const n = Math.max(2, Math.ceil(Math.abs(eb - ea) / 0.2));
      for (let i = 0; i < n; i++) slice(s0 + (s1 - s0) * i / n, s0 + (s1 - s0) * (i + 1) / n, Math.max(hAt(i / n), hAt((i + 1) / n)), { cover: 'SOLID', tint: COLOR.stone, name: 'garden-step' });
      modules.push({ type: 'garden-steps', level: P.levels[li].index, cell: [X[c].index, Z[r].index], from: ea, to: eb, line: alongZ ? 'z' : 'x' });
      return;
    }
    const tops = alongZ ? [ea, ea, eb, eb] : [ea, eb, ea, eb];
    const wedge = slice(s0, s1, Math.max(ea, eb), { cover: 'SOLID', tint: COLOR.ramp, sides: COLOR.stone, name: 'ramp', noCollide: true, floor: true, tops: tops.map(v => y0 + v) });
    // (each fine step's top the slope's highest over it, 0.05 m at most above the drawn surface: a body stands on or over the
    // slope, never in it, and a ray from its eye meets the drawn slope first)
    const n = Math.max(1, Math.ceil(Math.abs(eb - ea) / 0.05));
    for (let i = 0; i < n; i++) slice(s0 + (s1 - s0) * i / n, s0 + (s1 - s0) * (i + 1) / n, Math.max(hAt(i / n), hAt((i + 1) / n)), { cover: 'SOLID', tint: COLOR.ramp, name: 'ramp-step', noDraw: true, itemOf: wedge });   // (one piece with the slope: its item)
    modules.push({ type: 'ramp', level: P.levels[li].index, cell: [X[c].index, Z[r].index], from: ea, to: eb, line: alongZ ? 'z' : 'x' });
    // (no Synty piece fits a cell's ramp: the slope pieces are hillsides, 12.5 x 25 m. A soil lip at its foot and its crest)
    dressing.primitive.push({ what: 'ramp', level: P.levels[li].index, cell: [X[c].index, Z[r].index] });
    if (kit?.pieces?.['ground-edge']) {
      const across = alongZ ? [cellBox.x0, cellBox.x1] : [cellBox.z0, cellBox.z1];
      if (q.k === 0) lip(alongZ, s0, across, y0 + ea, li);
      if (q.k === q.len - 1) lip(alongZ, s1, across, y0 + eb, li);
    }
  }

  // ---- the grounds dressed with Synty's own pieces (a map's heights, with the kit: assets/maps/kit/landscape.json, npm run
  // export:kit). Drawn as meshes, never walked: the boxes stay the walk, each piece flush on its box and its piece (item), so a
  // round, an eye and the colliders audit meet the stone where the box was. What no piece fits stays a box (listed) ----
  // a piece placed: its frame's x along `ex`, y along `ey`, z along `ez` (scaled vectors) from `o`
  function place(id, o, ex, ey, ez, extra) {
    const P = kit.pieces[id], src = P.position, n = src.length / 3, pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const x = src[i * 3], y = src[i * 3 + 1], z = src[i * 3 + 2];
      pos[i * 3] = o.x + x * ex[0] + y * ey[0] + z * ez[0]; pos[i * 3 + 1] = o.y + x * ex[1] + y * ey[1] + z * ez[1]; pos[i * 3 + 2] = o.z + x * ex[2] + y * ey[2] + z * ez[2];
    }
    // (a mirrored frame turns the triangles inside out: their order flipped)
    const det = ex[0] * (ey[1] * ez[2] - ey[2] * ez[1]) - ex[1] * (ey[0] * ez[2] - ey[2] * ez[0]) + ex[2] * (ey[0] * ez[1] - ey[1] * ez[0]);
    if (det < 0) for (let t = 0; t < n; t += 3) for (let k = 0; k < 3; k++) { const a = pos[(t + 1) * 3 + k]; pos[(t + 1) * 3 + k] = pos[(t + 2) * 3 + k]; pos[(t + 2) * 3 + k] = a; }
    let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
    for (let i = 0; i < pos.length; i += 3) { x0 = Math.min(x0, pos[i]); x1 = Math.max(x1, pos[i]); y0 = Math.min(y0, pos[i + 1]); y1 = Math.max(y1, pos[i + 1]); z0 = Math.min(z0, pos[i + 2]); z1 = Math.max(z1, pos[i + 2]); }
    dressing.pieces[id] = (dressing.pieces[id] || 0) + 1;
    return boxes[boxes.push({ x0, y0, z0, x1, y1, z1, mesh: { pos, col: P.color }, cover: 'SOLID', name: id, noCollide: true, ...extra }) - 1];
  }
  // a cell's retained edges: where a lower outside cell (not a ramp's or steps', not the house) meets it, the retainer stands on
  // the edge, its face flush with the column's side (that side not drawn), as tall as the drop; behind its coping a grass edge
  function retainers(li, r, c, col, y0) {
    if (!kit?.pieces?.['retainer-short'] || run(li, r, c)) return;
    const h = gh(li, r, c);
    for (const [dr, dc, face] of [[0, 1, 1], [0, -1, 0], [1, 0, 5], [-1, 0, 4]]) {
      const rr = r + dr, cc = c + dc;
      if (!at(grids[li], rr, cc)) continue;
      const hn = gh(li, rr, cc), drop = h - hn;
      if (drop < 0.25) continue;
      const len = dc ? Z[r].hi - Z[r].lo : X[c].hi - X[c].lo;
      if (run(li, rr, cc) || !outdoorCell(li, rr, cc) || len < 1) { dressing.primitive.push({ what: 'retaining edge', level: P.levels[li].index, cell: [X[c].index ?? null, Z[r].index ?? null], toward: [dc, dr] }); continue; }
      (col.hide ||= new Set()).add(face);
      // its frame: along the edge (x), up (y), into this cell (z: away from the lower one)
      const along = dc ? [0, 0, 1] : [1, 0, 0], start = dc ? { x: dc > 0 ? X[c].hi : X[c].lo, z: Z[r].lo } : { x: X[c].lo, z: dr > 0 ? Z[r].hi : Z[r].lo };
      const id = drop <= 0.75 ? 'retainer-short' : 'retainer-tall', Pc = kit.pieces[id], sx = len / Pc.size[0], sy = drop / Pc.size[1];
      place(id, { x: start.x, y: y0 + hn, z: start.z }, along.map(v => v * sx), [0, sy, 0], [-dc, 0, -dr], { itemOf: col });
      if (kit.pieces['grass-edge']) {
        const G = kit.pieces['grass-edge'], gx = G.size[0], m = Math.max(1, Math.round(len / 1.2));
        for (let k = 0; k < m; k++) {
          const t = (k + 0.5) * len / m - gx * 0.35, back = Pc.size[2] + 0.12;
          place('grass-edge', { x: start.x + along[0] * t - dc * back, y: y0 + h, z: start.z + along[2] * t - dr * back }, along.map(v => v * 0.7), [0, 0.5, 0], [-dc * 0.8, 0, -dr * 0.8], { itemOf: col });
        }
      }
    }
  }
  // a soil lip across a ramp's end (centred on its line, low: walked over, under the step)
  function lip(alongZ, s, across, y, li) {
    const E = kit.pieces['ground-edge'], len = across[1] - across[0], sx = len / E.size[0];
    if (alongZ) place('ground-edge', { x: across[0], y, z: s }, [sx, 0, 0], [0, 0.6, 0], [0, 0, 0.6], { li });
    else place('ground-edge', { x: s, y, z: across[0] }, [0, 0, sx], [0, 0.6, 0], [0.6, 0, 0], { li });
  }
  // steps (=): Town's concrete steps, a piece a 0.5 m of rise down the run, over walked steps cut to its treads (its top tread
  // 56% of its depth, the lower to 94%, then its foot), and a stone filler under each piece down to the ground
  function dressedSteps(q, ea, eb, alongZ, s0, s1, cellBox, y0, base, li, r, c) {
    const S = kit.pieces.steps, rise = Math.abs(eb - ea), k = Math.max(1, Math.ceil(rise / 0.5 - 1e-6));
    const hiAtStart = ea > eb, depth = s1 - s0, across = alongZ ? [cellBox.x0, cellBox.x1] : [cellBox.z0, cellBox.z1], width = across[1] - across[0];
    const slice = (t0, t1, top, extra) => add(alongZ ? { ...cellBox, z0: Math.min(t0, t1), z1: Math.max(t0, t1), y0: base, y1: y0 + top, ...extra } : { ...cellBox, x0: Math.min(t0, t1), x1: Math.max(t0, t1), y0: base, y1: y0 + top, ...extra });
    for (let i = 0; i < k; i++) {
      // piece i from the run's top end: its top end at u0 (m along the run from the top end), its foot at u1
      const hHi = Math.max(ea, eb) - rise * i / k, hLo = Math.max(ea, eb) - rise * (i + 1) / k, u0 = depth * i / k, u1 = depth * (i + 1) / k;
      const sAt = u => (hiAtStart ? s0 + u : s1 - u), dirDown = hiAtStart ? 1 : -1;   // (along the run's axis, toward the foot)
      const ez = (alongZ ? [0, 0, 1] : [1, 0, 0]).map(v => v * dirDown * (u1 - u0) / S.size[2]), ex = (alongZ ? [1, 0, 0] : [0, 0, 1]).map(v => v * width / S.size[0]);
      const o = alongZ ? { x: across[0], y: y0 + hLo, z: sAt(u0) } : { x: sAt(u0), y: y0 + hLo, z: across[0] };
      const mesh = place('steps', o, ex, [0, (hHi - hLo) / S.size[1], 0], ez, { li });
      if (hLo > base - y0 + 1e-3) add(alongZ ? { ...cellBox, z0: Math.min(sAt(u0), sAt(u1)), z1: Math.max(sAt(u0), sAt(u1)), y0: base, y1: y0 + hLo, cover: 'SOLID', tint: COLOR.stone, name: 'step-filler', noCollide: true, itemOf: mesh }
        : { ...cellBox, x0: Math.min(sAt(u0), sAt(u1)), x1: Math.max(sAt(u0), sAt(u1)), y0: base, y1: y0 + hLo, cover: 'SOLID', tint: COLOR.stone, name: 'step-filler', noCollide: true, itemOf: mesh });
      const f1 = 0.5626, f2 = 0.9415, atF = f => u0 + (u1 - u0) * f;
      slice(sAt(atF(0)), sAt(atF(f1)), hHi, { cover: 'SOLID', tint: COLOR.stone, name: 'garden-step', noDraw: true, itemOf: mesh });
      slice(sAt(atF(f1)), sAt(atF(f2)), (hHi + hLo) / 2, { cover: 'SOLID', tint: COLOR.stone, name: 'garden-step', noDraw: true, itemOf: mesh });
      slice(sAt(atF(f2)), sAt(atF(1)), hLo, { cover: 'SOLID', tint: COLOR.stone, name: 'garden-step', noDraw: true, itemOf: mesh });
    }
    modules.push({ type: 'garden-steps', level: P.levels[li].index, cell: [X[c].index, Z[r].index], from: ea, to: eb, line: alongZ ? 'z' : 'x', pieces: k });
  }

  // a wall cell: a solid post, or a wall along its line with its opening (a door, a window, a roll-up)
  function wall(li, r, c, k, y0, top) {
    const g = grids[li], sx = X[c], sz = Z[r];
    let alongZ = sx.thin && !sz.thin, alongX = sz.thin && !sx.thin;
    // walls in cells: a wall runs through its cell's middle, along its wall neighbours (or, with none, between the rooms it parts)
    const arm = { n: wallish(g, r - 1, c), s: wallish(g, r + 1, c), w: wallish(g, r, c - 1), e: wallish(g, r, c + 1) };
    if (CELLS) {
      const ns = arm.n || arm.s, ew = arm.e || arm.w;
      alongZ = ns && !ew; alongX = ew && !ns;
      if (!ns && !ew || (k.kind !== 'wall' && ns && ew)) {
        const lr = floored(li, r, c - 1) || floored(li, r, c + 1) || !!STAIR[at(g, r, c - 1)?.kind] || !!STAIR[at(g, r, c + 1)?.kind];
        const ud = floored(li, r - 1, c) || floored(li, r + 1, c) || !!STAIR[at(g, r - 1, c)?.kind] || !!STAIR[at(g, r + 1, c)?.kind];
        alongZ = lr && !ud; alongX = ud && !lr;
        if (k.kind !== 'wall' && !alongZ && !alongX) { warnings.push(`${P.levels[li].name}: a ${k.kind} at row ${r}, column ${c} with rooms on more than two sides: read as along x`); alongX = true; }
      }
    }
    const xm = CELLS ? (sx.lo + sx.hi) / 2 : sx.line, zm = CELLS ? (sz.lo + sz.hi) / 2 : sz.line;   // the wall's middle line
    const ax = CELLS ? [xm - half, xm + half] : [sx.lo, sx.hi], az = CELLS ? [zm - half, zm + half] : [sz.lo, sz.hi];   // its thickness
    // the rooms either side: outside, inside or none (a garden wall)
    const sides = alongZ ? [[r, c - 1], [r, c + 1]] : alongX ? [[r - 1, c], [r + 1, c]] : [[r, c - 1], [r, c + 1], [r - 1, c], [r + 1, c]];
    const inSide = sides.map(([rr, cc]) => indoor(li, rr, cc)), outSide = sides.map(([rr, cc]) => outdoorCell(li, rr, cc) || at(g, rr, cc)?.kind === 'void' || !at(g, rr, cc));
    const anyIn = inSide.some(Boolean), anyOut = outSide.some(Boolean) && anyIn;
    // posts (both lines cross, or a wall written thick) take the wall's height if a room touches them
    const roomNear = anyIn || [[1, 1], [1, -1], [-1, 1], [-1, -1]].some(([dr, dc]) => indoor(li, r + dr, c + dc));
    if (!roomNear) y0 += gh(li, r, c);   // (a garden wall stands on its cell's ground)
    const h1 = roomNear ? top : y0 + PLAN.fence, cover = roomNear ? (anyOut || !anyIn ? 'SOLID' : 'WALL') : 'SOLID';
    const tint = roomNear ? (anyOut ? COLOR.outerWall : COLOR.wall) : COLOR.fence, name = roomNear ? (anyOut ? 'outer-wall' : 'wall') : 'fence';
    const full = { x0: sx.lo, x1: sx.hi, z0: sz.lo, z1: sz.hi };
    if (!alongZ && !alongX && CELLS && (arm.n || arm.s || arm.e || arm.w)) {   // a corner or a T: a post and an arm to each neighbour
      add({ x0: ax[0], x1: ax[1], z0: az[0], z1: az[1], y0, y1: h1, cover, tint, name: `${name}-post`, wallFaces: true });
      if (arm.n) add({ x0: ax[0], x1: ax[1], z0: sz.lo, z1: az[0], y0, y1: h1, cover, tint, name, wallFaces: true });
      if (arm.s) add({ x0: ax[0], x1: ax[1], z0: az[1], z1: sz.hi, y0, y1: h1, cover, tint, name, wallFaces: true });
      if (arm.w) add({ x0: sx.lo, x1: ax[0], z0: az[0], z1: az[1], y0, y1: h1, cover, tint, name, wallFaces: true });
      if (arm.e) add({ x0: ax[1], x1: sx.hi, z0: az[0], z1: az[1], y0, y1: h1, cover, tint, name, wallFaces: true });
      modules.push({ type: 'wall-corner', level: P.levels[li].index, at: [xm, zm], arms: Object.keys(arm).filter(d => arm[d]).join('') });
      return;
    }
    if (!alongZ && !alongX) {
      if (k.kind !== 'wall') warnings.push(`${P.levels[li].name}: a ${k.kind} at row ${r}, column ${c} sits where no wall line runs (read as wall)`);
      add({ ...full, y0, y1: h1, cover, tint, name: `${name}-post`, wallFaces: true });
      return;
    }
    // along the wall: a = its start, b = its end (m); the opening centred
    const [a, b] = alongZ ? [sz.lo, sz.hi] : [sx.lo, sx.hi];
    const seg = (s0, s1, yy0, yy1, cv = cover, tn = tint, nm = name, extra = {}) => add(alongZ
      ? { x0: ax[0], x1: ax[1], z0: s0, z1: s1, y0: yy0, y1: yy1, cover: cv, tint: tn, name: nm, wallFaces: true, ...extra }
      : { x0: s0, x1: s1, z0: az[0], z1: az[1], y0: yy0, y1: yy1, cover: cv, tint: tn, name: nm, wallFaces: true, ...extra });
    const mod = { level: P.levels[li].index, line: alongZ ? 'x' : 'z', at: alongZ ? xm : zm, from: a, to: b, outside: anyOut, fence: !roomNear };
    if (k.kind === 'wall') { seg(a, b, y0, h1); modules.push({ type: roomNear ? (anyOut ? 'wall-outer' : 'wall-inner') : 'fence', ...mod }); return; }
    const garage = k.kind === 'garage' || k.kind === 'bay', mid = (a + b) / 2, o = k.kind === 'window' ? PLAN.window : garage ? PLAN.garage : PLAN.door;
    const w = Math.min(o.w, b - a - 0.2), o0 = mid - w / 2, o1 = mid + w / 2;
    seg(a, o0, y0, h1); seg(o1, b, y0, h1);
    if (k.kind === 'window') {
      seg(o0, o1, y0, y0 + o.sill); seg(o0, o1, y0 + o.top, h1);
      // the glass: thin, in the middle of the wall (GLASS: rounds pass, bodies don't)
      const t = 0.02, m = alongZ ? xm : zm;
      add(alongZ ? { x0: m - t, x1: m + t, z0: o0, z1: o1, y0: y0 + o.sill, y1: y0 + o.top, cover: 'GLASS', tint: COLOR.glass, name: 'glass', glass: true }
        : { x0: o0, x1: o1, z0: m - t, z1: m + t, y0: y0 + o.sill, y1: y0 + o.top, cover: 'GLASS', tint: COLOR.glass, name: 'glass', glass: true });
      modules.push({ type: anyOut ? 'wall-window' : 'wall-inner-window', ...mod });
      return;
    }
    if (o.h < h1 - y0) seg(o0, o1, y0 + o.h, h1);
    modules.push({ type: garage ? 'wall-garage' : anyOut ? 'wall-door-outer' : 'wall-door', ...mod });
    // an outside door has a leaf (a roll-up a shutter): a piece of its own, moved by src/world/doors.js. In ChatGPT's legend E has
    // one, D (an open frame) and G (a bay, raised) none
    const leafy = k.kind === 'outer-door' || ((k.kind === 'door' || k.kind === 'garage') && anyOut);
    if (k.kind === 'outer-door' && !anyIn) warnings.push(`${P.levels[li].name}: an outside door at row ${r}, column ${c} with no room on either side (no leaf)`);
    if (leafy && anyIn) {
      const inIdx = inSide.indexOf(true), [ir, ic] = sides[inIdx];
      const inward = alongZ ? [Math.sign(ic - c), 0] : [0, Math.sign(ir - r)];
      const m = alongZ ? xm : zm, t = PLAN.leaf / 2, piece = `door-${nextDoor++}`;
      const lb = alongZ ? { x0: m - t, x1: m + t, z0: o0 + 0.01, z1: o1 - 0.01 } : { x0: o0 + 0.01, x1: o1 - 0.01, z0: m - t, z1: m + t };
      const leaf = add({ ...lb, y0: y0 + 0.01, y1: y0 + o.h - 0.01, cover: 'WOOD', tint: k.kind === 'garage' ? COLOR.rollup : COLOR.leaf, name: k.kind === 'garage' ? 'rollup' : 'door-leaf', piece });
      doors.push({ id: piece, box: leaf, kind: k.kind === 'garage' ? 'rollup' : 'swing', inward, level: P.levels[li].index });
    }
  }

  // stair flights: steps (solid to the floor)
  const arrivals = new Set();
  for (const f of flights) {
    if (f.up == null) continue;
    const y0 = yOf(f.li), rise = (yOf(f.up) - y0) / PLAN.steps, [dx, dz] = f.dir;
    const len = dx ? f.x1 - f.x0 : f.z1 - f.z0, go = len / PLAN.steps;
    for (let s = 0; s < PLAN.steps; s++) {
      const t0 = s * go, t1 = (s + 1) * go;   // along the climb from its foot
      const b = dx > 0 ? { x0: f.x0 + t0, x1: f.x0 + t1, z0: f.z0, z1: f.z1 } : dx < 0 ? { x0: f.x1 - t1, x1: f.x1 - t0, z0: f.z0, z1: f.z1 }
        : dz > 0 ? { x0: f.x0, x1: f.x1, z0: f.z0 + t0, z1: f.z0 + t1 } : { x0: f.x0, x1: f.x1, z0: f.z1 - t1, z1: f.z1 - t0 };
      add({ ...b, y0: y0 - PLAN.slab, y1: y0 + rise * (s + 1), cover: 'WOOD', tint: COLOR.stair, name: 'stair' });
    }
    modules.push({ type: 'stair', level: P.levels[f.li].index, dir: dx > 0 ? 'e' : dx < 0 ? 'w' : dz > 0 ? 's' : 'n', from: [f.x0, f.z0], to: [f.x1, f.z1], cells: f.cells.length });
    // (its top edge, on the level above, gets no rail: that's where it's walked off)
    const arrive = dx > 0 ? 'e' : dx < 0 ? 'w' : dz > 0 ? 's' : 'n';
    for (const [r2, c2] of f.cells) arrivals.add(`${f.up}:${r2}:${c2}:${arrive}`);
  }
  // rails round every opening in a floor (a stairwell, a double-height drop): on each edge whose far side is floor to stand on
  grids.forEach((g, li) => {
    const y = yOf(li), t = PLAN.rail.t;
    for (const key of well[li]) {
      const r = Math.floor(key / W), c = key % W, sx = X[c], sz = Z[r];
      for (const [e, dr, dc] of [['n', -1, 0], ['s', 1, 0], ['w', 0, -1], ['e', 0, 1]]) {
        const r2 = r + dr, c2 = c + dc;
        if (arrivals.has(`${li}:${r}:${c}:${e}`) || well[li].has(r2 * W + c2) || !floored(li, r2, c2) || WALLISH.has(at(g, r2, c2)?.kind)) continue;
        const b = e === 'n' ? { x0: sx.lo, x1: sx.hi, z0: sz.lo - t, z1: sz.lo } : e === 's' ? { x0: sx.lo, x1: sx.hi, z0: sz.hi, z1: sz.hi + t }
          : e === 'w' ? { x0: sx.lo - t, x1: sx.lo, z0: sz.lo, z1: sz.hi } : { x0: sx.hi, x1: sx.hi + t, z0: sz.lo, z1: sz.hi };
        add({ ...b, y0: y, y1: y + PLAN.rail.h, cover: 'WOOD', tint: COLOR.rail, name: 'rail' });
        // its kerb: solid at its foot, a little wider (drawn and shot, not walked: the rail stops a body already)
        const k = PLAN.rail.kerb, mx = (b.x0 + b.x1) / 2, mz = (b.z0 + b.z1) / 2, ns = e === 'n' || e === 's';
        add({ x0: ns ? b.x0 : mx - k.t / 2, x1: ns ? b.x1 : mx + k.t / 2, z0: ns ? mz - k.t / 2 : b.z0, z1: ns ? mz + k.t / 2 : b.z1, y0: y, y1: y + k.h, cover: 'SOLID', tint: COLOR.trim, name: 'rail-kerb', noCollide: true });
      }
    }
  });

  // how far to move a thing `half` m across from its cell's middle to stand against the cell's plain wall (a wall, not an opening),
  // if it has one: [dx, dz] (m), or [0, 0]
  function againstWall(li, r, c, half) {
    const g = grids[li];
    for (const [dc, dr] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
      if (at(g, r + dr, c + dc)?.kind !== 'wall') continue;
      const span = dc ? (X[c].hi - X[c].lo) / 2 : (Z[r].hi - Z[r].lo) / 2, k = Math.max(0, span - half - 0.1);
      return [dc * k, dr * k];
    }
    return [0, 0];
  }
  // ---- the markers: vans, loot spots (on a table), THE SAFE's spots, spawns ----
  const houseCells = [];
  grids.forEach((g, li) => { if (P.levels[li].index !== 0) return; for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) if (indoor(li, r, c)) houseCells.push([(X[c].lo + X[c].hi) / 2, (Z[r].lo + Z[r].hi) / 2]); });
  const hb = houseCells.length ? houseCells.reduce((b, [x, z]) => ({ x0: Math.min(b.x0, x), x1: Math.max(b.x1, x), z0: Math.min(b.z0, z), z1: Math.max(b.z1, z) }), { x0: Infinity, x1: -Infinity, z0: Infinity, z1: -Infinity }) : { x0: 0, x1: 0, z0: 0, z1: 0 };
  const hc = { x: (hb.x0 + hb.x1) / 2, z: (hb.z0 + hb.z1) / 2 };
  const vans = [], spawnsIn = [], spawnsOut = [], vanCells = [];
  const safes = [], lootSpots = [];
  grids.forEach((g, li) => {
    const y = yOf(li);
    for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
      const k = g[r][c]; if (!MARK.has(k.kind) || k.kind === 'low' || k.kind === 'tall' || k.kind === 'display') continue;
      const x = (X[c].lo + X[c].hi) / 2, z = (Z[r].lo + Z[r].hi) / 2;
      if (X[c].thin || Z[r].thin) warnings.push(`${P.levels[li].name}: a ${k.kind} on a wall line at row ${r}, column ${c}`);
      if (k.kind === 'van') { vanCells.push({ r, c, ch: k.ch, x, z }); if (gh(li, r, c) !== 0) warnings.push(`${P.levels[li].name}: the van at row ${r}, column ${c} isn't at the pad's height (a van stands at the pad: keep its cells flat)`); }
      else if (k.kind === 'loot') {
        // a loot spot: a table (a box you can't walk through, WOOD) with the spot on its top, against the cell's wall if it has one
        // (so it doesn't close the cell to a body: a doorway beside it stays walkable)
        const t = PLAN.table, [ox, oz] = againstWall(li, r, c, t.w / 2), tx = x + ox, tz = z + oz;
        add({ x0: tx - t.w / 2, x1: tx + t.w / 2, z0: tz - t.w / 2, z1: tz + t.w / 2, y0: y, y1: y + t.h, cover: 'WOOD', tint: COLOR.cover, name: 'loot-table' });
        lootSpots.push({ x: +tx.toFixed(3), y: +(y + t.h).toFixed(3), z: +tz.toFixed(3), room: roomOf[li][r][c]?.name || null, on: 'table' });
        modules.push({ type: 'loot-table', level: P.levels[li].index, cell: [X[c].index, Z[r].index] });
      } else if (k.kind === 'safe' || k.kind === 'jackpot') {
        // THE SAFE's spot (the game stands its body there: src/lick/world.js safePieces); its cracker stands on the side with floor
        // against its cell's wall if it has one, its cracker on the side away from it (else on a side with floor)
        const [ox, oz] = againstWall(li, r, c, 0.4), sx = x + ox, sz = z + oz;
        const dir = ox || oz ? [-Math.sign(ox), -Math.sign(oz)] : [[0, 1], [0, -1], [1, 0], [-1, 0]].find(([dc, dr]) => floored(li, r + dr, c + dc) && !WALLISH.has(at(g, r + dr, c + dc)?.kind)) || [0, 1];
        safes.push({ room: roomOf[li][r][c]?.name || null, x: +sx.toFixed(3), y, z: +sz.toFixed(3), yaw: +Math.atan2(dir[0], dir[1]).toFixed(3), stand: [+(sx + dir[0] * 0.95).toFixed(3), +(sz + dir[1] * 0.95).toFixed(3)] });
      } else if (k.kind === 'spawn' || k.kind === 'van-spawn') (outdoorCell(li, r, c) ? spawnsOut : spawnsIn).push({ x: +x.toFixed(3), y: y + gh(li, r, c), z: +z.toFixed(3) });
    }
  });
  // vans: touching cells of one character are one van (at their middle); named by vans: (its character, or a cell of it)
  const groups = [];
  for (const v of vanCells) {
    const g = groups.find(q => q.ch === v.ch && q.cells.some(o => Math.abs(o.r - v.r) + Math.abs(o.c - v.c) === 1));
    if (g) g.cells.push(v); else groups.push({ ch: v.ch, cells: [v] });
  }
  groups.forEach((g, n) => {
    const x = g.cells.reduce((a, v) => a + v.x, 0) / g.cells.length, z = g.cells.reduce((a, v) => a + v.z, 0) / g.cells.length;
    const side = Math.abs(x - hc.x) - (hb.x1 - hb.x0) / 2 > Math.abs(z - hc.z) - (hb.z1 - hb.z0) / 2 ? (x > hc.x ? 'E' : 'W') : (z > hc.z ? 'S' : 'N');
    const named = P.vanCells.find(q => g.cells.some(v => Math.abs(v.r - q.r) <= 1 && Math.abs(v.c - q.c) <= 1));
    const id = named?.id || (groups.filter(q => q.ch === g.ch).length === 1 && P.vanNames[g.ch]) || `van${groups.filter(q => q.ch === g.ch).length === 1 && /\d/.test(g.ch) ? g.ch : n + 1}`;
    // it faces the house (src/lick/world.js vanFrame): a van north or south of it lies along x, one east or west along z
    const face = side === 'N' ? [0, 1] : side === 'S' ? [0, -1] : side === 'W' ? [1, 0] : [-1, 0];
    const size = side === 'N' || side === 'S' ? { hx: PLAN.van.hx, hz: PLAN.van.hz } : { hx: PLAN.van.hz, hz: PLAN.van.hx };
    vans.push({ id, x: +x.toFixed(3), z: +z.toFixed(3), ...size, h: PLAN.van.h, ...(face[1] ? { house: face[1] } : {}), face, side, key: [side === 'E' || side === 'W' ? 1 : 0, g.ch, g.cells[0].r * W + g.cells[0].c] });
  });
  // THE LICK plays the first two (or map.json's lickVans): the vans north and south of the house first, then by character and place
  vans.sort((a, b) => a.key[0] - b.key[0] || String(a.key[1]).localeCompare(String(b.key[1])) || a.key[2] - b.key[2]);
  for (const v of vans) delete v.key;
  const face = p => ({ ...p, yaw: Math.atan2(-(hc.x - p.x), -(hc.z - p.z)) });   // looking at the house's middle
  if (vans.length < 2) warnings.push(`only ${vans.length} van spot(s): THE LICK needs two ("1" and "2")`);
  if (safes.length !== 4) warnings.push(`${safes.length} safe spot(s) ("*", or J): THE LICK's safe wants four, in rooms even between the vans`);

  // ---- the rooms (by letter and level), the yards round the house ----
  const rooms = [], labels = [], lights = [];
  grids.forEach((g, li) => {
    const y = yOf(li);
    for (const rm of P.rooms) {
      const rects = rectsOf((r, c) => roomOf[li][r][c] === roomByCh.get(rm.ch) && !STAIR[g[r][c].kind] && !well[li].has(r * W + c), true);
      if (!rects.length) continue;
      const name = P.rooms.filter(o => o.name === rm.name).length > 1 || rooms.some(o => o.name === rm.name) ? `${rm.name} ${P.levels[li].name}` : rm.name;
      addRoom(name, y, rects, rm.outside, tintOf(roomByCh.get(rm.ch)), li);
    }
    // the outside with no room of its own: the yards, by side of the house (north is up the plan: -z)
    const yard = (r, c) => outdoorCell(li, r, c) && !roomOf[li][r][c] && !X[c].thin && !Z[r].thin;
    const sideOf = (r, c) => { const x = (X[c].lo + X[c].hi) / 2, z = (Z[r].lo + Z[r].hi) / 2; return z < hb.z0 - 0.1 ? 'NORTH' : z > hb.z1 + 0.1 ? 'SOUTH' : x < hc.x ? 'WEST' : 'EAST'; };
    for (const s of ['NORTH', 'SOUTH', 'WEST', 'EAST']) {
      const rects = rectsOf((r, c) => yard(r, c) && sideOf(r, c) === s, false);
      if (rects.length) addRoom(P.levels[li].index === 0 ? `${s} YARD` : `${s} ${P.levels[li].name} OUTSIDE`, y, rects, true, COLOR.ground, li);
    }
  });
  // rectangles covering the cells that pass (greedy: runs along rows, merged down), in metres to the grid lines
  function rectsOf(pass, toLines) {
    const used = new Set(), out = [];
    for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
      if (used.has(r * W + c) || !pass(r, c)) continue;
      let c1 = c; while (c1 + 1 < W && pass(r, c1 + 1) && !used.has(r * W + c1 + 1)) c1++;
      let r1 = r; for (;;) { const rr = r1 + 1; if (rr >= H) break; let ok = true; for (let cc = c; cc <= c1; cc++) if (!pass(rr, cc) || used.has(rr * W + cc)) { ok = false; break; } if (!ok) break; r1 = rr; }
      for (let rr = r; rr <= r1; rr++) for (let cc = c; cc <= c1; cc++) used.add(rr * W + cc);
      const e = (s, lo) => (toLines ? (s.thin ? s.line : lo ? s.g0 : s.g1) : lo ? s.lo : s.hi);
      out.push([[e(X[c], true), e(Z[r], true)], [e(X[c1], false), e(Z[r1], false)]]);
    }
    return out;
  }
  function addRoom(name, y, rects, outside, tint, li) {
    const box = [[Math.min(...rects.map(b => b[0][0])), Math.min(...rects.map(b => b[0][1]))], [Math.max(...rects.map(b => b[1][0])), Math.max(...rects.map(b => b[1][1]))]];
    const round = v => +v.toFixed(3), rb = b => b.map(p => p.map(round));
    const room = { name, floor: y, box: rb(box), level: P.levels[li].index, tint: tint.map(v => +v.toFixed(3)) };
    if (rects.length > 1) room.boxes = rects.map(rb);
    if (outside) room.outside = true;
    // (an outside room on terraces: the heights its ground spans, for src/bots/rooms.js roomAt)
    let lab = 0;
    if (outside && TER[li]) {
      let lo = Infinity, hi = -Infinity;
      for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
        const x = (X[c].lo + X[c].hi) / 2, z = (Z[r].lo + Z[r].hi) / 2;
        if (!rects.some(b => x >= b[0][0] && x <= b[1][0] && z >= b[0][1] && z <= b[1][1])) continue;
        const v = gh(li, r, c); lo = Math.min(lo, v); hi = Math.max(hi, v);
      }
      if (hi > lo) room.span = [round(y + lo), round(y + hi)];
    }
    rooms.push(room);
    const big = rects.reduce((a, b) => ((b[1][0] - b[0][0]) * (b[1][1] - b[0][1]) > (a[1][0] - a[0][0]) * (a[1][1] - a[0][1]) ? b : a));
    const w = big[1][0] - big[0][0], d = big[1][1] - big[0][1];
    if (outside && TER[li]) {   // (the label on the ground under it)
      const lx = (big[0][0] + big[1][0]) / 2, lz = (big[0][1] + big[1][1]) / 2, c = X.findIndex(q => lx >= q.lo && lx < q.hi), r = Z.findIndex(q => lz >= q.lo && lz < q.hi);
      if (r >= 0 && c >= 0) lab = gh(li, r, c);
    }
    labels.push({ text: name, x: round((big[0][0] + big[1][0]) / 2), y: y + lab + 0.03, z: round((big[0][1] + big[1][1]) / 2), w: round(Math.min(Math.max(w, d) * 0.8, 9)), along: w >= d ? 'x' : 'z', outside: !!outside });
    if (!outside) lights.push({ id: `light-${lights.length + 1}`, at: [round((big[0][0] + big[1][0]) / 2), y + storey - PLAN.slab - 0.3, round((big[0][1] + big[1][1]) / 2)], room: name, kind: 'ceiling' });
  }
  if (rooms.length >= 64) warnings.push(`${rooms.length} rooms: the bots' room graph keys pairs below 64 (src/bots/rooms.js)`);

  // ---- the lot, the levels, the starts ----
  const lot = { x: [X[0].lo, X[W - 1].hi].map(v => +v.toFixed(3)), z: [Z[0].lo, Z[H - 1].hi].map(v => +v.toFixed(3)) };
  const ys = P.levels.map(l => l.index * storey);
  const his = P.levels.map((l, li) => (TER[li] ? Math.max(...TER[li].hv.flat().map(v => v ?? 0)) : 0)), los = P.levels.map((l, li) => lowOf(li));
  lot.top = Math.max(...ys.map((y, i) => y + his[i])) + 1.5; lot.bottom = Math.min(...ys.map((y, i) => y + los[i])) - 1;   // (where a walk map looks for floors: src/bots/navmap.js)
  const edge = { y: [Math.min(...ys) - 0.5, Math.max(...ys) + storey + 0.5], thick: 0.5 };
  const levels = P.levels.map(l => ({ name: l.name.toLowerCase(), y: l.index * storey, below: l.index * storey + 0.7, min: l.index * storey - 0.2 }));
  // the walk map floods from the middle of the biggest room on level 0
  const ground = rooms.filter(r => r.level === 0 && !r.outside).sort((a, b) => area(b) - area(a))[0] || rooms[0];
  function area(r) { return (r.boxes || [r.box]).reduce((s, b) => s + (b[1][0] - b[0][0]) * (b[1][1] - b[0][1]), 0); }
  const seedRect = ground ? (ground.boxes || [ground.box]).reduce((a, b) => ((b[1][0] - b[0][0]) * (b[1][1] - b[0][1]) > (a[1][0] - a[0][0]) * (a[1][1] - a[0][1]) ? b : a)) : [[0, 0], [0, 0]];
  const navSeed = { x: +((seedRect[0][0] + seedRect[1][0]) / 2).toFixed(3), y: ground ? ground.floor : 0, z: +((seedRect[0][1] + seedRect[1][1]) / 2).toFixed(3) };
  const spawn = face(spawnsOut[0] || spawnsIn[0] || (vans[0] ? { x: vans[0].x, y: 0, z: vans[0].z - vans[0].house * 3 } : navSeed));
  // the duel's ends: the spawns inside, split east and west of the house's middle (none on a side: that side's room middles)
  const ends = { east: spawnsIn.filter(p => p.x >= hc.x).map(face), west: spawnsIn.filter(p => p.x < hc.x).map(face) };
  for (const side of ['east', 'west']) if (!ends[side].length) {
    const pick = rooms.filter(r => !r.outside && r.level >= 0).sort((a, b) => (side === 'east' ? -1 : 1) * ((a.box[0][0] + a.box[1][0]) - (b.box[0][0] + b.box[1][0]))).slice(0, 2);
    ends[side] = pick.map(r => face({ x: (r.box[0][0] + r.box[1][0]) / 2, y: r.floor, z: (r.box[0][1] + r.box[1][1]) / 2 }));
  }

  const geo = pack(boxes, doors);
  const data = {
    name, title: P.head.title || name, plan: 'plan.txt', lot, edge, rooms, vans, loot: null, lootSpots: lootSpots.length ? lootSpots : null, safes,
    spawn, dummies: [], duelEnds: ends, navSeed, levels, lights, labels,
    bagRooms: [...new Set(safes.map(s => s.room).filter(Boolean))],
    doors: doors.map(d => ({ id: d.id, item: d.item, kind: d.kind, ...(d.kind === 'swing' ? { inward: d.inward } : {}) })),
    grid: { cell, storey, origin: [ox, oz], cells: [cellsX, cellsZ] },
  };
  return { data, header: geo.header, buffer: geo.buffer, boxes, modules, dressing, warnings, grid: { X, Z, W, H, grids, roomOf, levels: P.levels, thinC, thinR, flights } };
}

// boxes as an export of their own (drawn only: an export's fill, src/world/map.js assembleMap); each { x0..z1, tint, cover, name }
export function packBoxes(boxes) { return pack(boxes.map(b => ({ ...b })), []); }

// ---- the boxes as an export (src/world/map.js readWorld's format): drawn triangles per material, the colliders, the doors'
// leaves as pieces of their own ----
const FACES = [   // per face: the corner indexes (of 8: bit 0 x, bit 1 y, bit 2 z) and its normal's shade
  { v: [0, 4, 6, 2], n: [-1, 0, 0], shade: 0.78 }, { v: [1, 3, 7, 5], n: [1, 0, 0], shade: 0.86 },
  { v: [0, 1, 5, 4], n: [0, -1, 0], shade: 0.62 }, { v: [2, 6, 7, 3], n: [0, 1, 0], shade: 1.0 },
  { v: [0, 2, 3, 1], n: [0, 0, -1], shade: 0.92 }, { v: [4, 5, 7, 6], n: [0, 0, 1], shade: 0.72 },
];
const COVERS = ['SOLID', 'WALL', 'WOOD', 'SOFT', 'SEE-THROUGH', 'GLASS', 'HEDGE'];   // (src/world/cover.js COVERS)
function pack(boxes, doors) {
  const items = [], groups = [], parts = [];
  let offset = 0;
  const put = arr => { const pad = (4 - (offset % 4)) % 4; if (pad) { parts.push(new Uint8Array(pad)); offset += pad; } const at = offset; parts.push(new Uint8Array(arr.buffer, arr.byteOffset, arr.byteLength)); offset += arr.byteLength; return at; };
  boxes.forEach((b, i) => { b.item = i; items.push({ name: b.name, box: [b.x0, b.y0, b.z0, b.x1, b.y1, b.z1].map(v => +v.toFixed(3)), cover: b.cover }); });
  for (const b of boxes) if (b.itemOf) b.item = b.itemOf.item;   // (a ramp's fine steps are its slope's piece: one item, drawn and walked)
  for (const d of doors) d.item = d.box.item;
  // three draws: the opaque boxes, the glass, and one per door leaf
  // (a box can be drawn only, noCollide: a ramp's slope; or walked only, noDraw: the fine steps under it)
  const sets = [{ material: 0, list: boxes.filter(b => !b.glass && !b.piece && !b.noDraw) }, { material: 1, list: boxes.filter(b => b.glass && !b.noDraw) }, ...doors.map(d => ({ material: 0, list: [d.box], piece: d.item }))];
  for (const s of sets) {
    if (!s.list.length) continue;
    // (a box: 6 faces of 4 vertices, but those hidden; a mesh: its triangles)
    const nfaces = b => 6 - (b.hide ? b.hide.size : 0);
    const nv = s.list.reduce((a, b) => a + (b.mesh ? b.mesh.pos.length / 3 : nfaces(b) * 4), 0), nt = s.list.reduce((a, b) => a + (b.mesh ? b.mesh.pos.length / 9 : nfaces(b) * 2), 0);
    const P = new Float32Array(nv * 3), UV = new Float32Array(nv * 2), C = new Uint8Array(nv * 4), I = new Uint32Array(nt * 3), IT = new Uint16Array(nt), CV = new Uint8Array(nt);
    let v = 0, t = 0;
    for (const b of s.list) {
      if (b.mesh) {   // a piece's triangles, its colour a triangle shaded by its facing as a box's faces are
        const M = b.mesh.pos, C3 = b.mesh.col;
        for (let t3 = 0; t3 < M.length / 9; t3++) {
          const o9 = t3 * 9, ax = M[o9 + 3] - M[o9], ay = M[o9 + 4] - M[o9 + 1], az = M[o9 + 5] - M[o9 + 2], bx = M[o9 + 6] - M[o9], by = M[o9 + 7] - M[o9 + 1], bz = M[o9 + 8] - M[o9 + 2];
          let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx; const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
          const sh = nx * nx * (nx < 0 ? 0.78 : 0.86) + ny * ny * (ny < 0 ? 0.62 : 1.0) + nz * nz * (nz < 0 ? 0.92 : 0.72);
          const base = v;
          for (let k = 0; k < 3; k++) { P.set([M[o9 + k * 3], M[o9 + k * 3 + 1], M[o9 + k * 3 + 2]], v * 3); C.set([Math.round(C3[t3 * 3] * sh), Math.round(C3[t3 * 3 + 1] * sh), Math.round(C3[t3 * 3 + 2] * sh), 255], v * 4); v++; }
          I.set([base, base + 1, base + 2], t * 3); IT[t] = b.item; CV[t] = COVERS.indexOf(b.cover); t++;
        }
        continue;
      }
      // (tops: a slope's four top corners' heights, [x0 z0, x1 z0, x0 z1, x1 z1])
      const corner = k => [k & 1 ? b.x1 : b.x0, k & 2 ? (b.tops ? b.tops[(k & 1) + (k & 4 ? 2 : 0)] : b.y1) : b.y0, k & 4 ? b.z1 : b.z0];
      for (const [fi, f] of FACES.entries()) {
        if (b.hide?.has(fi)) continue;   // (a side a piece stands flush on: not drawn)
        // a floor's top in its room's tint; a wall's sides take a little of the room they face (src: the box's own tint)
        const under = f.n[1] < 0 && (b.floor || b.roof), tint = under ? COLOR.ceiling : f.n[1] === 0 && b.sides ? b.sides : b.tint, sh = under ? 1 : f.shade;   // (a slab's underside: the ceiling; a terrace's sides: stone)
        const base = v;
        for (const k of f.v) { P.set(corner(k), v * 3); C.set([Math.round(tint[0] * sh * 255), Math.round(tint[1] * sh * 255), Math.round(tint[2] * sh * 255), 255], v * 4); v++; }
        I.set([base, base + 1, base + 2, base, base + 2, base + 3], t * 3);
        IT[t] = IT[t + 1] = b.item; CV[t] = CV[t + 1] = COVERS.indexOf(b.cover); t += 2;
      }
    }
    groups.push({ material: s.material, piece: s.piece ?? null, vertices: nv, indices: nt * 3, pos: put(P), uv: put(UV), col: put(C), index: put(I), items: put(IT), covers: put(CV) });
  }
  // the colliders: every box but the leaves (doors.js moves those), axis-aligned
  const solid = boxes.filter(b => !b.piece && !b.noCollide);
  const CB = new Float32Array(solid.length * 8), CK = new Uint8Array(solid.length);
  solid.forEach((b, i) => { CB.set([(b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, (b.z0 + b.z1) / 2, (b.x1 - b.x0) / 2, (b.y1 - b.y0) / 2, (b.z1 - b.z0) / 2, 0, b.item], i * 8); CK[i] = COVERS.indexOf(b.cover); });
  const colliders = { count: solid.length, offset: put(CB), cover: put(CK), covers: COVERS };
  const buffer = new ArrayBuffer(offset), view = new Uint8Array(buffer);
  let o = 0; for (const p of parts) { view.set(p, o); o += p.byteLength; }
  const header = {
    materials: [{ name: 'graybox', tex: null, color: [1, 1, 1, 1], transparent: false }, { name: 'graybox_glass', tex: null, color: [0.6, 0.8, 0.9, 0.35], transparent: true }],
    groups, pieces: doors.map(d => ({ item: d.item, name: d.kind === 'rollup' ? 'graybox_rollup' : 'graybox_door' })), colliders, leafColliders: {},
    triangles: groups.reduce((a, g) => a + g.indices / 3, 0), items, failed: [], graybox: true,
  };
  return { header, buffer };
}
