// node tools/maps/from-package.mjs <package dir> <map name> [vanA,vanB] [--heights <file>]: a map package (THE FOREST MANSION 02.2's shape: plan.json
// with its levels' grid files, rooms by cells, vans, spawns, 40 furniture loot candidates, 4 safes J1-J4, stairs; cells as
// [column east, row south, level] per its "order") becomes a map folder, assets/maps/<name>/plan.txt + map.json, in the importer's
// ChatGPT format (src/maps/plan.js). The grids are kept as written except:
//   - an upper level's '.' (no floor there) is void, its 'u' (the cut over a flight) open (O);
//   - L (a pickup approach) and J (a safe's crack cell) are floor: the loot lies on its host furniture, the safe stands in its H cell;
//   - a safe's H body cell is floor (THE LICK stands its own safe there: src/lick/world.js safePieces);
//   - an H that hosts loot is a display cabinet (K: 1.2 m, the package's display surface), so its items lie on top.
// map.json carries the loot spots (on the host's top, just inside the face towards the pickup cell), the safes (against the edge
// shared with the crack cell, the cracker on that side), the two vans a match plays and what couldn't be carried over.
import fs from 'node:fs';
import path from 'node:path';
import { importPlan, PLAN } from '../../src/maps/plan.js';
import { prettyJSON } from './json.mjs';

const argv = process.argv.slice(2), hi = argv.indexOf('--heights'), heightsFile = hi >= 0 ? argv.splice(hi, 2)[1] : null;   // (--heights <file>: the ground's heights, a trial terrace)
const [dir, name, vansArg] = argv;
if (!dir || !name || !/^[\w-]+$/.test(name)) { console.log('usage: node tools/maps/from-package.mjs <package dir> <map name> [vanA,vanB]'); process.exit(1); }
const pkg = JSON.parse(fs.readFileSync(path.join(dir, 'plan.json'), 'utf8'));
const notes = [];
// cells: [col, row, level] (order "columnEast"), or [row, col, level]
const colFirst = !pkg.order || /col/i.test(Array.isArray(pkg.order) ? pkg.order[0] : String(pkg.order));
const C = a => (colFirst ? { c: a[0], r: a[1], l: a[2] ?? 0 } : { r: a[0], c: a[1], l: a[2] ?? 0 });

// ---- the grids ----
const levels = pkg.levels.map((lv, i) => {
  const rows = fs.readFileSync(path.join(dir, lv.file), 'utf8').replace(/\r/g, '').split('\n').filter((l, k, a) => l.length || k < a.length - 1);
  while (rows.length && !rows[rows.length - 1].trim()) rows.pop();
  return { index: i, y: lv.y, file: lv.file, rows: rows.map(r => [...r]) };
});
const set = (p, ch) => { levels[p.l].rows[p.r][p.c] = ch; };
const get = p => levels[p.l]?.rows[p.r]?.[p.c];
// (an upper level's "u" is the cut over a flight below: open)
for (const lv of levels) if (lv.index > 0) for (const row of lv.rows) for (let c = 0; c < row.length; c++) { if (row[c] === '.') row[c] = ' '; else if (row[c] === 'u') row[c] = 'O'; }
for (const s of pkg.safes || []) { const b = C(s.cell); if (get(b) !== 'H') notes.push(`safe ${s.id}: its body cell is "${get(b)}", not H`); set(b, 'F'); }
const hosts = new Set();
for (const l of pkg.loot || []) { const h = C(l.surfaceCell); if (get(h) === 'H') { set(h, 'K'); hosts.add(`${h.l} ${h.r} ${h.c}`); } }

// ---- the rooms: each room's cells as rectangles (rows first: "NAME: level r0 c0 r1 c1; ...") ----
const rects = cells => {
  const left = new Set(cells.map(p => `${p.r},${p.c}`)), out = [];
  for (const p of [...cells].sort((a, b) => a.r - b.r || a.c - b.c)) {
    if (!left.has(`${p.r},${p.c}`)) continue;
    let c1 = p.c; while (left.has(`${p.r},${c1 + 1}`)) c1++;
    let r1 = p.r; const rowFull = r => { for (let c = p.c; c <= c1; c++) if (!left.has(`${r},${c}`)) return false; return true; };
    while (rowFull(r1 + 1)) r1++;
    for (let r = p.r; r <= r1; r++) for (let c = p.c; c <= c1; c++) left.delete(`${r},${c}`);
    out.push([p.r, p.c, r1, c1]);
  }
  return out;
};
const areaLines = [];
for (const room of pkg.rooms || []) {
  const byLevel = new Map();
  for (const a of room.cells) { const p = C(a); if (!byLevel.has(p.l)) byLevel.set(p.l, []); byLevel.get(p.l).push(p); }
  for (const [l, cells] of byLevel) areaLines.push(`${room.name.toUpperCase()}: ${l} ${rects(cells).map(q => q.join(' ')).join('; ')}`);
}
const vanLines = (pkg.vans || []).map(v => { const p = C(v.cell); if (get(p) !== 'V') notes.push(`van ${v.id}: its cell is "${get(p)}", not V`); return `${p.r} ${p.c} ${v.id.toLowerCase()}`; });
const stairLines = (pkg.stairs || []).map(s => { const p = C(s.start); return `${p.l} ${p.r} ${p.c} ${String(s.direction).toLowerCase()} ${s.lengthCells}`; });
const levelName = i => (i === 0 ? 'GROUND' : i === 1 ? 'UPPER' : `LEVEL ${i}`);
const plan = [
  `// ${pkg.title || 'THE FOREST MANSION'} ${pkg.version || ''}: converted from its package by tools/maps/from-package.mjs (${path.basename(path.resolve(dir))}).`,
  '// The grids are its own, except: an upper level\'s "." is void; L and J are floor (the loot lies on its host furniture, the safe',
  '// stands in its H cell, made floor here); an H that hosts loot is K, a display cabinet 1.2 m tall (the package\'s display surface).',
  'format: chatgpt',
  ...(heightsFile ? ['heightbase: 2'] : []),
  `title: ${pkg.title || 'THE FOREST MANSION'}`,
  `storey: ${levels[1] ? levels[1].y - levels[0].y : PLAN.storey}`,
  '',
  'legend:',
  'L = floor',
  'J = floor',
  'K = display',
  '',
  ...levels.flatMap(lv => [`level ${lv.index} ${levelName(lv.index)}`, ...lv.rows.map(r => r.join('')), '']),
  ...(heightsFile ? [`// the ground's heights (${path.basename(heightsFile)}: docs/LICKS_MAPS.md, elevation)`, 'heights 0', ...fs.readFileSync(heightsFile, 'utf8').replace(/\r/g, '').split('\n').filter(l => l.trim() && !/^\s*\/\//.test(l)), ''] : []),
  'areas:', ...areaLines, '',
  'vans:', ...vanLines, '',
  'stairs:', ...stairLines, '',
].join('\n');

// ---- in metres, by the importer's own grid ----
const imp = importPlan(plan, { name });
const { X, Z } = imp.grid;
const centre = p => ({ x: (X[p.c].lo + X[p.c].hi) / 2, z: (Z[p.r].lo + Z[p.r].hi) / 2, y: levels[p.l].y });
const r3 = v => Math.round(v * 1000) / 1000;
// a cell's room (the package's rooms by their cells: its own names, as the areas give them)
const roomAtCell = p => (pkg.rooms || []).find(rm => rm.cells.some(a => { const q = C(a); return q.c === p.c && q.r === p.r && q.l === p.l; }))?.name?.toUpperCase() || null;
const lootSpots = (pkg.loot || []).map(l => {
  const h = C(l.surfaceCell), q = centre(h), k = get(h), box = k === 'K' ? PLAN.cover.display : k === 'C' ? PLAN.cover.low : null;
  const f = Array.isArray(l.face) ? l.face : [0, 0], fx = colFirst ? f[0] : f[1], fz = colFirst ? f[1] : f[0];
  if (!box) notes.push(`loot at ${l.surfaceCell}: its host is "${k}", not C or H (left at its stated height)`);
  const inset = box ? box.w / 2 - 0.15 : 0;
  return { x: r3(q.x + fx * inset), y: r3(q.y + (box ? box.h : l.height)), z: r3(q.z + fz * inset), room: roomAtCell(C(l.cell)) || (l.room || '').toUpperCase() || null, on: l.surface || null };
});
const safes = (pkg.safes || []).map(s => {
  const b = centre(C(s.cell)), i = centre(C(s.interactionCell)), L = Math.hypot(i.x - b.x, i.z - b.z) || 1, ux = (i.x - b.x) / L, uz = (i.z - b.z) / L;
  const edge = { x: b.x + ux * L / 2, z: b.z + uz * L / 2 };
  return { id: s.id, room: roomAtCell(C(s.interactionCell)) || roomAtCell(C(s.cell)) || (s.room || '').toUpperCase(), x: r3(edge.x - ux * 0.42), y: b.y, z: r3(edge.z - uz * 0.42), yaw: r3(Math.atan2(ux, uz)), stand: [r3(edge.x + ux * 0.6), r3(edge.z + uz * 0.6)] };
});
const ids = imp.data.vans.map(v => v.id);
const pick = (vansArg ? vansArg.split(',') : ['garden', 'fountain']).map(s => s.trim().toLowerCase()).filter(id => ids.includes(id));
if (pick.length !== 2) notes.push(`the match's two vans: wanted ${vansArg || 'garden,fountain'}, the plan has ${ids.join(', ')}`);

const out = `assets/maps/${name}`;
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(`${out}/plan.txt`, plan + '\n');
const manifest = {
  name, title: pkg.title || 'THE FOREST MANSION',
  note: `Converted from ChatGPT's package ${pkg.version || ''} by tools/maps/from-package.mjs (its grids, rooms, vans, stairs, ${lootSpots.length} loot spots on furniture and ${safes.length} safes). ${pkg.vans?.length > 2 ? `Its other van (${ids.filter(i => !pick.includes(i)).join(', ')}) stands for a third crew later.` : ''}`.trim(),
  plan: 'plan.txt',
  ...(pick.length === 2 ? { lickVans: pick } : {}),
  lootSpots, safes,
  ...(notes.length ? { importNotes: notes } : {}),
};
// (tuning made here after the import, measured by the bots, carried over a re-import: the vans' moves per mode)
const prev = fs.existsSync(`${out}/map.json`) ? JSON.parse(fs.readFileSync(`${out}/map.json`, 'utf8')) : {};
for (const k of ['vansByMode', 'vansByModeNote', 'balanceTrials']) if (prev[k] != null) manifest[k] = prev[k];
fs.writeFileSync(`${out}/map.json`, prettyJSON(manifest) + '\n');
console.log(`${out}: ${levels.length} levels, ${areaLines.length} areas, vans ${ids.join(' / ')} (a match: ${pick.join(' v ')}), ${lootSpots.length} loot spots (${hosts.size} display cabinets), ${safes.length} safes`);
for (const w of imp.warnings) if (!/safe spot\(s\)/.test(w)) console.log(`  importer: ${w}`);   // (the safes are map.json's)
for (const n of notes) console.log(`  note: ${n}`);
