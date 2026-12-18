// node tools/maps/synty-measure.mjs <list.json> <out.json> [drill-city]: each listed Synty mesh's bounds where House 1's exporter
// draws it (tools/house1/export-page.js measure: the Unity placement fix, metres), and its materials. A list entry: { fbx, name }
// with fbx relative to the Town pack, or under ../heist/, ../shops/, ../construction/ (as a layout's meshes). For building a
// layout by measure (tools/maps/ref-foyer.mjs).
import fs from 'node:fs';
import path from 'node:path';
import { createServer } from 'vite';
import { chromium } from 'playwright';

const [listFile, outFile, dc] = process.argv.slice(2);
const drill = path.resolve(dc || '../drill-city'), inc = path.join(drill, 'assets/incoming');
const links = { town: 'Synty-town-pack', shops: 'Humble Bundle/Synty Shops Pack/POLYGON_Shops_SourceFiles_v5/SourceFiles/Shops', heist: 'hiest/POLYGON_Heist_SourceFiles_v5', construction: 'Construction-pack-synty/POLYGON_Construction_SourceFiles_v5' };
fs.mkdirSync('.verify', { recursive: true });
for (const [k, to] of Object.entries(links)) { const l = `.verify/${k}`; try { fs.unlinkSync(l); } catch { /* none */ } if (fs.existsSync(path.join(inc, to))) fs.symlinkSync(path.join(inc, to), l); }
fs.writeFileSync('.verify/blank.html', '<!doctype html><title>measure</title>');
const list = JSON.parse(fs.readFileSync(listFile, 'utf8'));
const server = await createServer({ logLevel: 'silent', configFile: false, server: { host: '127.0.0.1', port: 0, hmr: false, fs: { strict: false } } });
await server.listen();
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--use-angle=swiftshader'] });
const page = await browser.newPage();
await page.goto(server.resolvedUrls.local[0] + '.verify/blank.html');
const res = await page.evaluate(l => import('/tools/house1/export-page.js').then(m => m.measure(l, '/.verify/town/')), list);
await browser.close(); await server.close();
const out = {};
list.forEach((m, i) => { out[m.name] = res[i] && { fbx: m.fbx, ...res[i], size: res[i].max.map((v, k) => +(v - res[i].min[k]).toFixed(4)) }; });
fs.writeFileSync(outFile, JSON.stringify(out, null, 1));
for (const [k, v] of Object.entries(out)) console.log(k.padEnd(48), v ? `${v.size.join(' x ')}  min ${v.min.join(',')}  ${v.tris} tris  ${v.mats.join('|')}` : 'MISSING');
