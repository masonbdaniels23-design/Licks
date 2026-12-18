// THE PLAN IMPORTER (docs/LICKS_MAPS.md): a text plan (a grid per level, one character a 2.5 m cell, levels 3 m apart, a legend)
// becomes a GRAYBOX map: plain boxes for walls (with their door and window openings), floors, ceilings and roofs, stair flights,
// rails round stairwells and low and tall cover, in the same geometry format House 1's exporter writes (header + buffer:
// src/world/map.js readWorld), so it goes through the same walking colliders, cover classes, rounds' BVH and walk map. Each box is
// drawn flat-shaded in its room's tint, and its room's name lies on the floor. Pure, no three.js, no I/O.
//
//   importPlan(text, { name }) -> { data, header, buffer, boxes, modules, warnings, grid }
//     data      the map's description (src/world/active.js useMap): lot, rooms, vans, loot zones, jackpot, spawns, doors ...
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
  slab: 0.2,          // m a floor's thickness (its top is the level's floor)
  fence: 1.1,         // m an outside wall's height (a wall with no room on either side: a garden wall)
  door: { w: 1.1, h: 2.2 },         // m a doorway
  garage: { w: 2.3, h: 2.4 },       // m a roll-up's opening
  window: { w: 1.5, sill: 0.9, top: 2.1 },   // m a window's opening (glass in it)
  rail: { h: 1.0, t: 0.06 },        // m round a stairwell
  cover: { low: { h: 1.0, w: 1.4 }, tall: { h: 1.9, w: 1.2 } },   // m: crouch cover, standing cover (a square in the cell)
  steps: 12,          // a flight's steps (a 3 m storey: 0.25 m each, under the body's 0.4 m step)
  leaf: 0.06,         // m an outside door's leaf
  van: { hx: 2.3, hz: 0.95, h: 2.1 },   // THE LICK's van (src/lick/world.js)
};

// the legend: a character's meaning (a plan's own `legend:` section adds or changes these). Room letters come from `rooms:`.
export const LEGEND = {
  '#': 'wall', '+': 'door', '!': 'window', '=': 'garage',
  '^': 'up-n', 'v': 'up-s', '<': 'up-w', '>': 'up-e', '_': 'well',
  '.': 'outside', ' ': 'void',
  '1': 'van', '2': 'van', '3': 'van', '4': 'van',
  '$': 'loot', '*': 'jackpot', '@': 'spawn', '%': 'low', '&': 'tall',
};
const KINDS = new Set(['wall', 'door', 'window', 'garage', 'up-n', 'up-s', 'up-w', 'up-e', 'well', 'outside', 'void', 'van', 'loot', 'jackpot', 'spawn', 'low', 'tall', 'floor']);
const WALLISH = new Set(['wall', 'door', 'window', 'garage']);
const STAIR = { 'up-n': [0, -1], 'up-s': [0, 1], 'up-w': [-1, 0], 'up-e': [1, 0] };
const MARK = new Set(['loot', 'jackpot', 'spawn', 'low', 'tall', 'van']);   // stand in a cell of the room round them

// tints (0..1): a room's own (rooms: section, #rgb) or the next of these
const PALETTE = ['#d9c7a0', '#a9c4d9', '#c9a9c9', '#a9d1a9', '#d9a9a0', '#c4c4a0', '#a0c9c4', '#d1b48c', '#b4a9d9', '#d9d1a0',
  '#a0b4c9', '#c9b4a9', '#b9d9c0', '#d9b9c9', '#c0c0d9', '#b0c890'];
const COLOR = { wall: [0.80, 0.80, 0.78], outerWall: [0.70, 0.69, 0.66], fence: [0.55, 0.52, 0.47], ground: [0.42, 0.50, 0.38],
  roof: [0.45, 0.33, 0.30], ceiling: [0.62, 0.62, 0.62], stair: [0.80, 0.66, 0.40], rail: [0.55, 0.40, 0.25], cover: [0.58, 0.42, 0.26],
  tall: [0.45, 0.33, 0.22], leaf: [0.42, 0.26, 0.16], rollup: [0.60, 0.60, 0.64], glass: [0.6, 0.8, 0.9] };
const hex = h => { const s = h.replace('#', ''), f = s.length === 3 ? s.split('').map(c => c + c).join('') : s; return [0, 2, 4].map(i => parseInt(f.slice(i, i + 2), 16) / 255); };

// ---- the text ----
export function parsePlan(text) {
  const lines = text.replace(/\r/g, '').split('\n');
  const head = {}, levels = [], rooms = [], legend = { ...LEGEND }, vanNames = {}, warnings = [];
  let section = 'head', level = null;
  for (const raw of lines) {
    const line = raw.replace(/\s+$/, '');
    const lv = /^level\s+(-?\d+)\s*(.*)$/i.exec(line);
    if (lv) { level = { index: Number(lv[1]), name: (lv[2] || `LEVEL ${lv[1]}`).trim(), rows: [] }; levels.push(level); section = 'grid'; continue; }
    if (/^(rooms|legend|vans|notes):\s*$/i.test(line)) { section = line.replace(':', '').trim().toLowerCase(); continue; }
    if (section === 'grid') { level.rows.push(line); continue; }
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
      else legend[m[1]] = m[2];
      continue;
    }
    if (section === 'vans') { const m = /^\s*(\S)\s+(\S+)/.exec(line); if (m) vanNames[m[1]] = m[2]; continue; }
  }
  for (const l of levels) { while (l.rows.length && !l.rows[l.rows.length - 1].trim()) l.rows.pop(); }
  for (const r of rooms) { if (legend[r.ch] && legend[r.ch] !== 'floor') warnings.push(`rooms: "${r.ch}" is the legend's ${legend[r.ch]}; the room wins`); legend[r.ch] = 'floor'; }
  return { head, levels: levels.sort((a, b) => a.index - b.index), rooms, legend, vanNames, warnings };
}

// ---- the plan in metres ----
export function importPlan(text, { name = 'plan' } = {}) {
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
        if (!kind) { warnings.push(`${l.name}: "${ch}" at row ${r + 1}, column ${c + 1} isn't in the legend or the rooms; read as void`); kind = 'void'; }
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
  const thinC = new Array(W).fill(false), thinR = new Array(H).fill(false);
  for (const g of grids) for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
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

  // ---- what each cell is ----
  // a cell's room (a marker's: the room of the nearest room cell round it on its level, through markers, not walls)
  const roomOf = grids.map(g => {
    const out = g.map(row => row.map(k => (k.kind === 'floor' ? roomByCh.get(k.ch) : null)));
    let front = [];
    for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) if (out[r][c]) front.push([r, c]);
    for (let d = 0; d < 6 && front.length; d++) {
      const next = [];
      for (const [r, c] of front) for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const k = at(g, r + dr, c + dc);
        if (!k || out[r + dr][c + dc] || !(MARK.has(k.kind) || STAIR[k.kind])) continue;
        out[r + dr][c + dc] = out[r][c]; next.push([r + dr, c + dc]);
      }
      front = next;
    }
    return out;
  });
  const indoor = (li, r, c) => { const k = at(grids[li], r, c); if (!k) return false; if (STAIR[k.kind]) return true; const rm = roomOf[li][r]?.[c]; return !!rm && !rm.outside; };
  const outdoorCell = (li, r, c) => { const k = at(grids[li], r, c); if (!k) return false; if (k.kind === 'outside') return true; const rm = roomOf[li][r]?.[c]; return MARK.has(k.kind) ? !rm || rm.outside : !!rm && rm.outside; };
  const floored = (li, r, c) => { const k = at(grids[li], r, c); return !!k && (k.kind === 'floor' || k.kind === 'outside' || MARK.has(k.kind)); };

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
      if (k.kind !== 'well' && k.kind !== 'void') warnings.push(`${P.levels[up].name}: row ${r + 1}, column ${c + 1} is over a stair (${P.levels[f.li].name}): open it with "_" (read as open)`);
    }
    // the cell it arrives at (beyond its top) and the one it's walked onto from (before its foot)
    const [dx, dz] = f.dir, top = dx > 0 ? [f.r0, f.c1 + 1] : dx < 0 ? [f.r0, f.c0 - 1] : dz > 0 ? [f.r1 + 1, f.c0] : [f.r0 - 1, f.c0];
    const foot = dx > 0 ? [f.r0, f.c0 - 1] : dx < 0 ? [f.r0, f.c1 + 1] : dz > 0 ? [f.r0 - 1, f.c0] : [f.r1 + 1, f.c0];
    const run = dx ? f.x1 - f.x0 : f.z1 - f.z0;
    if (run < (yOf(up) - yOf(f.li)) * 4 / 3) warnings.push(`${P.levels[f.li].name}: the stair at row ${f.r0 + 1}, column ${f.c0 + 1} climbs ${yOf(up) - yOf(f.li)} m in ${run.toFixed(1)} m: too steep to walk (a body steps 0.4 m and is 0.6 m across; make it two cells, 5 m)`);
    if (!floored(up, ...top)) warnings.push(`${P.levels[f.li].name}: the stair at row ${f.r0 + 1}, column ${f.c0 + 1} arrives at no floor on ${P.levels[up].name}`);
    if (!floored(f.li, ...foot)) warnings.push(`${P.levels[f.li].name}: the stair at row ${f.r0 + 1}, column ${f.c0 + 1} starts from no floor`);
    for (let r = f.r0; r <= f.r1; r++) for (let c = f.c0; c <= f.c1; c++) if (WALLISH.has(grids[up][r][c].kind)) warnings.push(`${P.levels[up].name}: a wall over the stair at row ${r + 1}, column ${c + 1}`);
  }
  grids.forEach((g, li) => { for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) if (g[r][c].kind === 'well' && !well[li].has(r * W + c)) warnings.push(`${P.levels[li].name}: a stairwell "_" at row ${r + 1}, column ${c + 1} has no stair under it (read as open)`); });

  // ---- the boxes ----
  const boxes = [];   // { x0, x1, y0, y1, z0, z1, cover, tint, name, face?, piece? }
  const add = (b) => { if (b.x1 - b.x0 > 1e-4 && b.y1 - b.y0 > 1e-4 && b.z1 - b.z0 > 1e-4) boxes.push(b); return b; };
  const modules = [];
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
        const out = k.kind === 'outside' || (rm && rm.outside) || (!rm && !STAIR[k.kind] && !under) || (MARK.has(k.kind) && !rm);
        add({ ...cellBox, y0: y0 - PLAN.slab, y1: y0, cover: 'SOLID', tint: out ? COLOR.ground : rm ? tintOf(rm) : COLOR.wall, name: out ? 'ground' : 'floor', floor: true, li });
        if (!sx.thin && !sz.thin) modules.push({ type: out ? 'ground' : 'floor', level: P.levels[li].index, cell: [gx, gz], room: rm?.name || null });
      }
      // ceilings and roofs: over a room (or a wall round one) with no floor above it
      const up = P.levels.findIndex(l => l.index === P.levels[li].index + 1);
      const coveredHere = indoor(li, r, c) || (WALLISH.has(k.kind) && [[0, 1], [0, -1], [1, 0], [-1, 0]].some(([dr, dc]) => indoor(li, r + dr, c + dc)));
      const aboveFloor = up >= 0 && !well[up].has(r * W + c) && (floored(up, r, c) || STAIR[at(grids[up], r, c)?.kind] || (WALLISH.has(at(grids[up], r, c)?.kind) && [[0, 1], [0, -1], [1, 0], [-1, 0]].some(([dr, dc]) => floored(up, r + dr, c + dc))));
      const overWell = up >= 0 && well[up].has(r * W + c);
      if (coveredHere && !aboveFloor && !overWell && !inFlight[li].has(r * W + c)) add({ ...cellBox, y0: top, y1: top + PLAN.slab, cover: 'SOLID', tint: COLOR.roof, name: 'roof', roof: true, li });
      // walls
      if (WALLISH.has(k.kind)) wall(li, r, c, k, y0, top);
      // cover
      if (k.kind === 'low' || k.kind === 'tall') {
        const s = PLAN.cover[k.kind], cx = (sx.lo + sx.hi) / 2, cz = (sz.lo + sz.hi) / 2;
        add({ x0: cx - s.w / 2, x1: cx + s.w / 2, z0: cz - s.w / 2, z1: cz + s.w / 2, y0, y1: y0 + s.h, cover: 'WOOD', tint: k.kind === 'low' ? COLOR.cover : COLOR.tall, name: `cover-${k.kind}` });
        modules.push({ type: `cover-${k.kind}`, level: P.levels[li].index, cell: [gx, gz], room: rm?.name || null });
      }
    }
  });

  // a wall cell: a solid post, or a wall along its line with its opening (a door, a window, a roll-up)
  function wall(li, r, c, k, y0, top) {
    const g = grids[li], sx = X[c], sz = Z[r];
    const alongZ = sx.thin && !sz.thin, alongX = sz.thin && !sx.thin;
    // the rooms either side: outside, inside or none (a garden wall)
    const sides = alongZ ? [[r, c - 1], [r, c + 1]] : alongX ? [[r - 1, c], [r + 1, c]] : [[r, c - 1], [r, c + 1], [r - 1, c], [r + 1, c]];
    const inSide = sides.map(([rr, cc]) => indoor(li, rr, cc)), outSide = sides.map(([rr, cc]) => outdoorCell(li, rr, cc) || at(g, rr, cc)?.kind === 'void' || !at(g, rr, cc));
    const anyIn = inSide.some(Boolean), anyOut = outSide.some(Boolean) && anyIn;
    // posts (both lines cross, or a wall written thick) take the wall's height if a room touches them
    const roomNear = anyIn || [[1, 1], [1, -1], [-1, 1], [-1, -1]].some(([dr, dc]) => indoor(li, r + dr, c + dc));
    const h1 = roomNear ? top : y0 + PLAN.fence, cover = roomNear ? (anyOut || !anyIn ? 'SOLID' : 'WALL') : 'SOLID';
    const tint = roomNear ? (anyOut ? COLOR.outerWall : COLOR.wall) : COLOR.fence, name = roomNear ? (anyOut ? 'outer-wall' : 'wall') : 'fence';
    const full = { x0: sx.lo, x1: sx.hi, z0: sz.lo, z1: sz.hi };
    if (!alongZ && !alongX) {
      if (k.kind !== 'wall') warnings.push(`${P.levels[li].name}: a ${k.kind} at row ${r + 1}, column ${c + 1} sits where no wall line runs (read as wall)`);
      add({ ...full, y0, y1: h1, cover, tint, name: `${name}-post`, wallFaces: true });
      return;
    }
    // along the wall: a = its start, b = its end (m); the opening centred
    const [a, b] = alongZ ? [sz.lo, sz.hi] : [sx.lo, sx.hi];
    const seg = (s0, s1, yy0, yy1, cv = cover, tn = tint, nm = name, extra = {}) => add(alongZ
      ? { x0: sx.lo, x1: sx.hi, z0: s0, z1: s1, y0: yy0, y1: yy1, cover: cv, tint: tn, name: nm, wallFaces: true, ...extra }
      : { x0: s0, x1: s1, z0: sz.lo, z1: sz.hi, y0: yy0, y1: yy1, cover: cv, tint: tn, name: nm, wallFaces: true, ...extra });
    const mod = { level: P.levels[li].index, line: alongZ ? 'x' : 'z', at: alongZ ? sx.line : sz.line, from: a, to: b, outside: anyOut, fence: !roomNear };
    if (k.kind === 'wall') { seg(a, b, y0, h1); modules.push({ type: roomNear ? (anyOut ? 'wall-outer' : 'wall-inner') : 'fence', ...mod }); return; }
    const mid = (a + b) / 2, o = k.kind === 'door' ? PLAN.door : k.kind === 'garage' ? PLAN.garage : PLAN.window;
    const w = Math.min(o.w, b - a - 0.2), o0 = mid - w / 2, o1 = mid + w / 2;
    seg(a, o0, y0, h1); seg(o1, b, y0, h1);
    if (k.kind === 'window') {
      seg(o0, o1, y0, y0 + o.sill); seg(o0, o1, y0 + o.top, h1);
      // the glass: thin, in the middle of the wall (GLASS: rounds pass, bodies don't)
      const t = 0.02, m = alongZ ? sx.line : sz.line;
      add(alongZ ? { x0: m - t, x1: m + t, z0: o0, z1: o1, y0: y0 + o.sill, y1: y0 + o.top, cover: 'GLASS', tint: COLOR.glass, name: 'glass', glass: true }
        : { x0: o0, x1: o1, z0: m - t, z1: m + t, y0: y0 + o.sill, y1: y0 + o.top, cover: 'GLASS', tint: COLOR.glass, name: 'glass', glass: true });
      modules.push({ type: anyOut ? 'wall-window' : 'wall-inner-window', ...mod });
      return;
    }
    if (o.h < h1 - y0) seg(o0, o1, y0 + o.h, h1);
    modules.push({ type: k.kind === 'garage' ? 'wall-garage' : anyOut ? 'wall-door-outer' : 'wall-door', ...mod });
    // an outside door has a leaf (a roll-up a shutter): a piece of its own, moved by src/world/doors.js
    if (anyOut) {
      const inIdx = inSide.indexOf(true), [ir, ic] = sides[inIdx];
      const inward = alongZ ? [Math.sign(ic - c), 0] : [0, Math.sign(ir - r)];
      const m = alongZ ? sx.line : sz.line, t = PLAN.leaf / 2, piece = `door-${nextDoor++}`;
      const lb = alongZ ? { x0: m - t, x1: m + t, z0: o0 + 0.01, z1: o1 - 0.01 } : { x0: o0 + 0.01, x1: o1 - 0.01, z0: m - t, z1: m + t };
      const leaf = add({ ...lb, y0: y0 + 0.01, y1: y0 + o.h - 0.01, cover: 'WOOD', tint: k.kind === 'garage' ? COLOR.rollup : COLOR.leaf, name: k.kind === 'garage' ? 'rollup' : 'door-leaf', piece });
      doors.push({ id: piece, box: leaf, kind: k.kind === 'garage' ? 'rollup' : 'swing', inward, level: P.levels[li].index });
    }
  }

  // stair flights: steps (solid to the floor), and rails round the well above where the floor goes on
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
    // rails on the level above: each edge of the well whose far side is floor, except the edge it arrives over
    const yU = yOf(f.up), g = grids[f.up];
    const edges = [['n', f.r0 - 1, null], ['s', f.r1 + 1, null], ['w', null, f.c0 - 1], ['e', null, f.c1 + 1]];
    const arrive = dx > 0 ? 'e' : dx < 0 ? 'w' : dz > 0 ? 's' : 'n';
    for (const [e, rr, cc] of edges) {
      if (e === arrive) continue;
      const cellsAlong = rr != null ? Array.from({ length: f.c1 - f.c0 + 1 }, (_, i) => [rr, f.c0 + i]) : Array.from({ length: f.r1 - f.r0 + 1 }, (_, i) => [f.r0 + i, cc]);
      for (const [r2, c2] of cellsAlong) {
        if (!floored(f.up, r2, c2) || well[f.up].has(r2 * W + c2) || WALLISH.has(at(g, r2, c2)?.kind)) continue;
        const t = PLAN.rail.t, sx = X[c2], sz = Z[r2];
        const b = e === 'n' ? { x0: sx.lo, x1: sx.hi, z0: f.z0 - t, z1: f.z0 } : e === 's' ? { x0: sx.lo, x1: sx.hi, z0: f.z1, z1: f.z1 + t }
          : e === 'w' ? { x0: f.x0 - t, x1: f.x0, z0: sz.lo, z1: sz.hi } : { x0: f.x1, x1: f.x1 + t, z0: sz.lo, z1: sz.hi };
        add({ ...b, y0: yU, y1: yU + PLAN.rail.h, cover: 'WOOD', tint: COLOR.rail, name: 'rail' });
      }
    }
  }

  // ---- the markers: vans, loot zones, the jackpot, spawns ----
  const houseCells = [];
  grids.forEach((g, li) => { if (P.levels[li].index !== 0) return; for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) if (indoor(li, r, c)) houseCells.push([(X[c].lo + X[c].hi) / 2, (Z[r].lo + Z[r].hi) / 2]); });
  const hb = houseCells.length ? houseCells.reduce((b, [x, z]) => ({ x0: Math.min(b.x0, x), x1: Math.max(b.x1, x), z0: Math.min(b.z0, z), z1: Math.max(b.z1, z) }), { x0: Infinity, x1: -Infinity, z0: Infinity, z1: -Infinity }) : { x0: 0, x1: 0, z0: 0, z1: 0 };
  const hc = { x: (hb.x0 + hb.x1) / 2, z: (hb.z0 + hb.z1) / 2 };
  const vans = [], loot = [], spawnsIn = [], spawnsOut = [];
  let jackpot = null;
  grids.forEach((g, li) => {
    const y = yOf(li);
    for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
      const k = g[r][c]; if (!MARK.has(k.kind) || k.kind === 'low' || k.kind === 'tall') continue;
      const x = (X[c].lo + X[c].hi) / 2, z = (Z[r].lo + Z[r].hi) / 2;
      if (X[c].thin || Z[r].thin) warnings.push(`${P.levels[li].name}: a ${k.kind} on a wall line at row ${r + 1}, column ${c + 1}`);
      if (k.kind === 'van') {
        const side = Math.abs(x - hc.x) - (hb.x1 - hb.x0) / 2 > Math.abs(z - hc.z) - (hb.z1 - hb.z0) / 2 ? (x > hc.x ? 'E' : 'W') : (z > hc.z ? 'S' : 'N');
        const v = { id: P.vanNames[k.ch] || `van${k.ch}`, x: +x.toFixed(3), z: +z.toFixed(3), ...PLAN.van, house: z > hc.z ? -1 : 1, side, n: k.ch };
        if (side === 'E' || side === 'W') warnings.push(`van ${k.ch} (${v.id}) stands ${side === 'E' ? 'east' : 'west'} of the house: THE LICK's vans face the house along z for now (src/lick/world.js), so it can't be one of the two a match uses; the map tools measure it all the same`);
        vans.push(v);
      } else if (k.kind === 'loot' || k.kind === 'jackpot') {
        loot.push({ x: +x.toFixed(3), y, z: +z.toFixed(3), hx: (X[c].hi - X[c].lo) / 2, hz: (Z[r].hi - Z[r].lo) / 2, room: roomOf[li][r][c]?.name || null });
        if (k.kind === 'jackpot') { if (jackpot) warnings.push('more than one jackpot "*": the first counts'); else jackpot = { x: +x.toFixed(3), y, z: +z.toFixed(3) }; }
      } else if (k.kind === 'spawn') (outdoorCell(li, r, c) ? spawnsOut : spawnsIn).push({ x: +x.toFixed(3), y, z: +z.toFixed(3) });
    }
  });
  vans.sort((a, b) => String(a.n).localeCompare(String(b.n)));
  for (const v of vans) delete v.n;
  const face = p => ({ ...p, yaw: Math.atan2(-(hc.x - p.x), -(hc.z - p.z)) });   // looking at the house's middle
  if (vans.length < 2) warnings.push(`only ${vans.length} van spot(s): THE LICK needs two ("1" and "2")`);
  if (!jackpot) warnings.push('no jackpot "*": the game takes the loot spot deepest from both vans');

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
    rooms.push(room);
    const big = rects.reduce((a, b) => ((b[1][0] - b[0][0]) * (b[1][1] - b[0][1]) > (a[1][0] - a[0][0]) * (a[1][1] - a[0][1]) ? b : a));
    const w = big[1][0] - big[0][0], d = big[1][1] - big[0][1];
    labels.push({ text: name, x: round((big[0][0] + big[1][0]) / 2), y: y + 0.03, z: round((big[0][1] + big[1][1]) / 2), w: round(Math.min(Math.max(w, d) * 0.8, 9)), along: w >= d ? 'x' : 'z', outside: !!outside });
    if (!outside) lights.push({ id: `light-${lights.length + 1}`, at: [round((big[0][0] + big[1][0]) / 2), y + storey - PLAN.slab - 0.3, round((big[0][1] + big[1][1]) / 2)], room: name, kind: 'ceiling' });
  }
  if (rooms.length >= 64) warnings.push(`${rooms.length} rooms: the bots' room graph keys pairs below 64 (src/bots/rooms.js)`);

  // ---- the lot, the levels, the starts ----
  const lot = { x: [X[0].lo, X[W - 1].hi].map(v => +v.toFixed(3)), z: [Z[0].lo, Z[H - 1].hi].map(v => +v.toFixed(3)) };
  const ys = P.levels.map(l => l.index * storey);
  lot.top = Math.max(...ys) + 1.5; lot.bottom = Math.min(...ys) - 1;   // (where a walk map looks for floors: src/bots/navmap.js)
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
    name, title: P.head.title || name, plan: 'plan.txt', lot, edge, rooms, vans, loot: loot.length ? loot : null, jackpot,
    spawn, dummies: [], duelEnds: ends, navSeed, levels, lights, labels,
    bagRooms: jackpot ? rooms.filter(r => !r.outside && Math.abs(r.floor - jackpot.y) < 0.5 && (r.boxes || [r.box]).some(b => jackpot.x >= b[0][0] && jackpot.x <= b[1][0] && jackpot.z >= b[0][1] && jackpot.z <= b[1][1])).map(r => r.name) : [],
    doors: doors.map(d => ({ id: d.id, item: d.item, kind: d.kind, ...(d.kind === 'swing' ? { inward: d.inward } : {}) })),
    grid: { cell, storey, origin: [ox, oz], cells: [cellsX, cellsZ] },
  };
  return { data, header: geo.header, buffer: geo.buffer, boxes, modules, warnings, grid: { X, Z, W, H, grids, roomOf, levels: P.levels, thinC, thinR, flights } };
}

// ---- the boxes as an export (src/world/map.js readWorld's format): drawn triangles per material, the colliders, the doors'
// leaves as pieces of their own ----
const FACES = [   // per face: the corner indexes (of 8: bit 0 x, bit 1 y, bit 2 z) and its normal's shade
  { v: [0, 4, 6, 2], n: [-1, 0, 0], shade: 0.78 }, { v: [1, 3, 7, 5], n: [1, 0, 0], shade: 0.86 },
  { v: [0, 1, 5, 4], n: [0, -1, 0], shade: 0.62 }, { v: [2, 6, 7, 3], n: [0, 1, 0], shade: 1.0 },
  { v: [0, 2, 3, 1], n: [0, 0, -1], shade: 0.92 }, { v: [4, 5, 7, 6], n: [0, 0, 1], shade: 0.72 },
];
const COVERS = ['SOLID', 'WALL', 'WOOD', 'SOFT', 'SEE-THROUGH', 'GLASS'];
function pack(boxes, doors) {
  const items = [], groups = [], parts = [];
  let offset = 0;
  const put = arr => { const pad = (4 - (offset % 4)) % 4; if (pad) { parts.push(new Uint8Array(pad)); offset += pad; } const at = offset; parts.push(new Uint8Array(arr.buffer, arr.byteOffset, arr.byteLength)); offset += arr.byteLength; return at; };
  boxes.forEach((b, i) => { b.item = i; items.push({ name: b.name, box: [b.x0, b.y0, b.z0, b.x1, b.y1, b.z1].map(v => +v.toFixed(3)), cover: b.cover }); });
  for (const d of doors) d.item = d.box.item;
  // three draws: the opaque boxes, the glass, and one per door leaf
  const sets = [{ material: 0, list: boxes.filter(b => !b.glass && !b.piece) }, { material: 1, list: boxes.filter(b => b.glass) }, ...doors.map(d => ({ material: 0, list: [d.box], piece: d.item }))];
  for (const s of sets) {
    if (!s.list.length) continue;
    const nv = s.list.length * 24, nt = s.list.length * 12;
    const P = new Float32Array(nv * 3), UV = new Float32Array(nv * 2), C = new Uint8Array(nv * 4), I = new Uint32Array(nt * 3), IT = new Uint16Array(nt), CV = new Uint8Array(nt);
    let v = 0, t = 0;
    for (const b of s.list) {
      const corner = k => [k & 1 ? b.x1 : b.x0, k & 2 ? b.y1 : b.y0, k & 4 ? b.z1 : b.z0];
      for (const f of FACES) {
        // a floor's top in its room's tint; a wall's sides take a little of the room they face (src: the box's own tint)
        const under = f.n[1] < 0 && (b.floor || b.roof), tint = under ? COLOR.ceiling : b.tint, sh = under ? 1 : f.shade;   // (a slab's underside: the ceiling)
        const base = v;
        for (const k of f.v) { P.set(corner(k), v * 3); C.set([Math.round(tint[0] * sh * 255), Math.round(tint[1] * sh * 255), Math.round(tint[2] * sh * 255), 255], v * 4); v++; }
        I.set([base, base + 1, base + 2, base, base + 2, base + 3], t * 3);
        IT[t] = IT[t + 1] = b.item; CV[t] = CV[t + 1] = COVERS.indexOf(b.cover); t += 2;
      }
    }
    groups.push({ material: s.material, piece: s.piece ?? null, vertices: nv, indices: nt * 3, pos: put(P), uv: put(UV), col: put(C), index: put(I), items: put(IT), covers: put(CV) });
  }
  // the colliders: every box but the leaves (doors.js moves those), axis-aligned
  const solid = boxes.filter(b => !b.piece);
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
