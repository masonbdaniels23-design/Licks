// npm run export:arms [../drill-city]: the first-person arms and the two guns, taken from a SLIDE CITY '04 checkout (by need,
// never wholesale). Writes assets/arms/arms.json + arms.bin (the rig's skeleton, its two meshes, and only the clip sets the C9
// and the Draco play: `pistol` and `rifle`), assets/arms/arms.png (the sleeves' colour sheet), and assets/guns/ (the Hi-Point C9
// and the AK the Draco is cut from, as baked there). Credits copied beside them. Run only when the source changes.
import fs from 'node:fs';
import path from 'node:path';

const src = path.resolve(process.argv[2] || '../drill-city');
const out = path.resolve('assets');
const SETS = ['pistol', 'rifle', 'shotgun'];   // the C9, the Glock and the .357 play the pistol clips, the Draco the rifle's, the 870 the shotgun's (pump, shells)
const GUNS = ['HiPoint', 'AK47', 'Glock', 'RevolverClassic', 'Remington870'];

const A = p => path.join(src, 'assets/models', p);
const header = JSON.parse(fs.readFileSync(A('arms/playerArms.json'), 'utf8'));
const bin = fs.readFileSync(A('arms/playerArms.bin'));

// every [byteOffset, count] view into the bin, re-laid into a new bin of only what's kept
const chunks = [];
let size = 0;
const BYTES = { f32: 4, u16: 2 };
function take([at, n], kind = 'f32') {
  const bytes = n * BYTES[kind];
  const off = size;
  chunks.push(bin.subarray(at, at + bytes));
  size += bytes;
  const pad = (4 - (size % 4)) % 4;
  if (pad) { chunks.push(Buffer.alloc(pad)); size += pad; }
  return [off, n];
}

const meshes = {};
for (const X of ['L', 'R']) {
  const M = header.meshes[X];
  meshes[X] = {
    cut: M.cut, count: M.count, tris: M.tris,
    position: take(M.position), normal: take(M.normal), uv: take(M.uv), color: take(M.color),
    skinIndex: take(M.skinIndex, 'u16'), skinWeight: take(M.skinWeight), index: take(M.index, 'u16'),
  };
}
const sets = {};
for (const key of SETS) {
  const s = header.sets[key];
  const clips = {};
  for (const [name, c] of Object.entries(s.clips)) {
    clips[name] = { duration: c.duration, times: take(c.times), tracks: c.tracks.map(t => ({ name: t.name, values: take(t.values) })) };
  }
  const { clips: _c, ...rest } = s;
  sets[key] = { ...rest, clips };
}
fs.mkdirSync(path.join(out, 'arms'), { recursive: true });
fs.mkdirSync(path.join(out, 'guns'), { recursive: true });
fs.writeFileSync(path.join(out, 'arms/arms.json'), JSON.stringify({
  note: 'tools/arms/extract.mjs: SLIDE CITY \'04\'s first-person arms (tools/bake-player-arms.mjs there), the pistol, rifle and shotgun clip sets',
  skeleton: header.skeleton, meshes, sets,
}));
fs.writeFileSync(path.join(out, 'arms/arms.bin'), Buffer.concat(chunks));
fs.copyFileSync(A('textures/PolygonGangWarfare_Texture_01_C.png'), path.join(out, 'arms/arms.png'));
fs.copyFileSync(A('arms/CREDITS.md'), path.join(out, 'arms/CREDITS.md'));
for (const g of GUNS) for (const ext of ['json', 'bin']) fs.copyFileSync(A(`guns/castlebravo/${g}.${ext}`), path.join(out, `guns/${g}.${ext}`));
fs.copyFileSync(A('guns/CREDITS.md'), path.join(out, 'guns/CREDITS.md'));
console.log(`arms.bin ${(size / 1024).toFixed(0)} KB (from ${(bin.length / 1024).toFixed(0)} KB); sets ${SETS.join(', ')}; guns ${GUNS.join(', ')}`);
