// node tools/maps/from-chatgpt.mjs <answer.md> <map name> [title]: ChatGPT's answer to THE FOREST MANSION's follow-up
// (docs/maps/forest-mansion/CHATGPT_FOLLOWUP.md: an ASCII grid per level in its legend, then a JSON block) becomes a map folder,
// assets/maps/<name>/plan.txt + map.json, in the importer's ChatGPT format (src/maps/plan.js, `format: chatgpt`). Then:
//   node tools/maps/report.mjs <name>        the fairness, dead ends, sightlines, coverage and plans
//   npm run dev, ?map=<name>&lick             play it
// Tolerant on purpose (the answer's shape isn't fixed): a grid is a fenced block (or a run of lines) of equal-width rows in the
// legend's characters; its level comes from the nearest heading or line before it (ground / upper / basement, y 0 / +3 / -3), else
// the order ground, upper, basement. The JSON block's rooms (cells or bounds) become areas, its vans names by cell, its stairs a
// stairs: list. Everything it couldn't read is printed, and kept as // comments in the plan.
import fs from 'node:fs';
import { CHATGPT_LEGEND, importPlan } from '../../src/maps/plan.js';
import { prettyJSON } from './json.mjs';

const [file, name, title] = process.argv.slice(2);
if (!file || !name || !/^[\w-]+$/.test(name)) { console.log('usage: node tools/maps/from-chatgpt.mjs <answer.md> <map name> [title]'); process.exit(1); }
const text = fs.readFileSync(file, 'utf8').replace(/\r/g, '');
const lines = text.split('\n');
const legal = new Set(Object.keys(CHATGPT_LEGEND));
const notes = [];

// ---- the grids ----
const strip = l => l.replace(/^\s*\d+\s*[|:]\s?/, '').replace(/^\s*\d+ (?=\S)/, '').replace(/\s*\|\s*$/, '').replace(/\s+$/, '');
const isRow = l => { const t = strip(l).replace(/ /g, ''); return t.length >= 8 && [...t].every(ch => legal.has(ch)); };
const levelOf = s => { s = s.toLowerCase(); if (/base|cellar|-\s*3|level\s*-1/.test(s)) return -1; if (/upper|first floor|second|\+\s*3|y\s*=?\s*3|level\s*1\b/.test(s)) return 1; if (/ground|y\s*=?\s*0|level\s*0/.test(s)) return 0; return null; };
// a grid's rows: written with a space between the characters, every row has spaces at the odd places
const unspace = rows => (rows.filter(r => r.trim()).every(r => r.length > 2 && [...r].every((ch, i) => i % 2 === 0 || ch === ' ')) ? rows.map(r => [...r].filter((_, i) => i % 2 === 0).join('')) : rows);
const grids = [], used = new Set();
const levelBefore = i => { for (let k = i - 1; k >= Math.max(0, i - 8); k--) { const v = levelOf(lines[k]); if (v != null) return v; } return null; };
// fenced blocks first: all their lines (blank ones too: a row of void keeps the rows below in place)
for (let i = 0; i < lines.length; i++) {
  if (!/^\s*```/.test(lines[i]) || /json/i.test(lines[i])) continue;
  let j = i + 1; while (j < lines.length && !/^\s*```/.test(lines[j])) j++;
  const body = lines.slice(i + 1, j), rows = body.filter(l => l.trim());
  if (rows.length >= 6 && rows.filter(isRow).length >= rows.length * 0.9 && rows.some(l => /[#F]/.test(strip(l)))) {
    grids.push({ level: levelBefore(i), rows: unspace(body.map(strip)), at: i + 2 });
    for (let k = i; k <= j; k++) used.add(k);
  }
  i = j;
}
// then runs of rows outside fences
for (let i = 0; i < lines.length; i++) {
  if (used.has(i) || !isRow(lines[i])) continue;
  const rows = []; let j = i;
  while (j < lines.length && !used.has(j) && isRow(lines[j])) rows.push(strip(lines[j++]));
  if (rows.length >= 6 && rows.some(l => /[#F]/.test(l))) grids.push({ level: levelBefore(i), rows: unspace(rows), at: i + 1 });
  i = j;
}
grids.sort((a, b) => a.at - b.at);
const order = [0, 1, -1];
grids.forEach((g, k) => { if (g.level == null || grids.some((o, m) => m < k && o.level === g.level)) { const free = order.find(l => !grids.some(o => o !== g && o.level === l)); notes.push(`the grid at line ${g.at} (${g.rows.length} rows): no level found, read as ${free}`); g.level = free; } });
if (!grids.length) { console.log('no grid found (rows of the legend\'s characters)'); process.exit(1); }

// ---- the JSON block ----
let data = {};
const blocks = [...text.matchAll(/```(?:json)?\s*\n([\s\S]*?)```/g)].map(m => m[1]).filter(b => /^\s*[{[]/.test(b));
for (const b of blocks) { try { const d = JSON.parse(b); if (d && typeof d === 'object') data = { ...data, ...(Array.isArray(d) ? { rooms: d } : d) }; } catch (e) { notes.push(`a JSON block didn't parse (${e.message.slice(0, 60)})`); } }
const lvl = v => (typeof v === 'number' ? (Math.abs(v) >= 3 ? Math.sign(v) : v) : levelOf(String(v ?? '')) ?? 0);
const cellOf = v => (Array.isArray(v) ? v.map(Number) : v && typeof v === 'object' ? [Number(v.row ?? v.r ?? v.y), Number(v.col ?? v.c ?? v.x)] : null);
const areas = [];
for (const r of data.rooms || []) {
  const nm = String(r.callout && r.name ? `${r.name}` : r.name || r.callout || 'ROOM').toUpperCase().replace(/[:;]/g, ' ');
  const rects = [];
  const b = r.bounds || r.bounding_cells || r.boundingCells || r.rect;
  if (b) { const [p, q] = Array.isArray(b) && b.length === 2 ? b.map(cellOf) : Array.isArray(b) && b.length === 4 ? [[b[0], b[1]], [b[2], b[3]]] : [cellOf(b.from || b.min), cellOf(b.to || b.max)]; if (p && q) rects.push([p[0], p[1], q[0], q[1]]); }
  // cells: runs along each row merged
  const cells = (r.cells || []).map(cellOf).filter(Boolean).sort((p, q) => p[0] - q[0] || p[1] - q[1]);
  for (const p of cells) { const last = rects[rects.length - 1]; if (last && last[2] === p[0] && last[0] === p[0] && last[3] === p[1] - 1) last[3] = p[1]; else rects.push([p[0], p[1], p[0], p[1]]); }
  if (!rects.length) { notes.push(`room ${nm}: no cells or bounds`); continue; }
  areas.push(`${nm}: ${lvl(r.level)} ${rects.map(q => q.join(' ')).join('; ')}${r.outside ? ' outside' : ''}`);
}
const vans = (data.vans || []).map(v => { const p = cellOf(v.cell || v.cells?.[0] || v.at); return p ? `${p[0]} ${p[1]} ${String(v.id || v.name || 'van').replace(/\s+/g, '-')}` : null; }).filter(Boolean);
// a stair the grid draws (a U or u at its start) is read from the grid; the list only adds the ones it doesn't
const gridAt = (lv, r, c) => grids.find(g => g.level === lv)?.rows[r]?.[c];
const stairs = (data.stairs || []).filter(s => { const p = cellOf(s.start || s.foot || s.cell); return !p || !/[Uu]/.test(gridAt(lvl(s.level), p[0], p[1]) || ''); }).map(s => { const p = cellOf(s.start || s.foot || s.cell); const d = String(s.direction || s.dir || '').toLowerCase()[0]; const n = Number(s.length || s.cells || s.len); return p && 'nsew'.includes(d) && n ? `${lvl(s.level)} ${p[0]} ${p[1]} ${d} ${n}` : null; }).filter(Boolean);


// ---- the plan ----
const levelName = l => (l === 0 ? 'GROUND' : l === 1 ? 'UPPER' : l === -1 ? 'BASEMENT' : `LEVEL ${l}`);
const out = [
  `// THE map ${name}, converted from ${file.split('/').pop()} by tools/maps/from-chatgpt.mjs (${new Date().toISOString().slice(0, 10)}).`,
  ...notes.map(n => `// note: ${n}`),
  'format: chatgpt', `title: ${title || data.title || name}`, '',
  ...grids.sort((a, b) => a.level - b.level).flatMap(g => [`level ${g.level} ${levelName(g.level)}`, ...g.rows, '']),
  ...(areas.length ? ['areas:', ...areas, ''] : []), ...(vans.length ? ['vans:', ...vans, ''] : []), ...(stairs.length ? ['stairs:', ...stairs, ''] : []),
];
const dir = `assets/maps/${name}`;
fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(`${dir}/plan.txt`, out.join('\n'));
const manifest = { name, title: title || data.title || name, note: `Converted from ChatGPT's answer (${file.split('/').pop()}); the plan is the source: edit plan.txt.`, plan: 'plan.txt' };
if (data.lights) manifest.lightsFromDesign = data.lights;
fs.writeFileSync(`${dir}/map.json`, prettyJSON(manifest) + '\n');
const imp = importPlan(out.join('\n'), { name });
console.log(`${dir}/plan.txt: ${grids.length} level(s) (${grids.map(g => `${levelName(g.level)} ${g.rows.length}x${Math.max(...g.rows.map(r => r.length))}`).join(', ')}), ${areas.length} rooms, ${vans.length} named vans, ${stairs.length} listed stairs`);
console.log(`imported: ${imp.data.rooms.length} rooms, ${imp.data.vans.length} vans, ${imp.data.loot?.length || 0} loot cells, jackpot ${imp.data.jackpot ? 'yes' : 'no'}, ${imp.boxes.length} boxes`);
for (const n of [...notes, ...imp.warnings]) console.log(`  ! ${n}`);
console.log(`next: node tools/maps/report.mjs ${name}; npm run dev and open ?map=${name}&lick`);
