// npm run export:kit [../drill-city]: the grounds' Synty pieces for the plan importer's elevation (src/maps/plan.js, a map's
// `heights`), baked into assets/maps/kit/landscape.json: triangles in metres, a colour per triangle (Synty's atlas averaged over
// the triangle's UV patch, as tools/lick/props.mjs does), each piece in a frame of its own:
//   retainer-short, retainer-tall (POLYGON Construction's SM_Bld_Retainer_Wall_01): along +x from 0 to its length, the ground at
//     y 0 (its footing below), its stone face at z 0 and its back at +z;
//   steps (POLYGON Town's SM_Bld_House_Concrete_Steps_01: two treads): across +x, y from 0, its top end at z 0, its foot at +z;
//   ground-edge (POLYGON Generic's SM_Gen_Env_Ground_Edge_02), grass-edge (Town's SM_Env_Grass_Edge_03): lips, along +x from 0,
//     the ground at y 0, centred on z 0.
import fs from 'node:fs';
import { readPng } from '../body/png.mjs';

globalThis.document = { createElementNS: () => ({ style: {}, addEventListener() {}, removeEventListener() {} }) };
globalThis.self = globalThis;
await import('three');
const { FBXLoader } = await import('three/examples/jsm/loaders/FBXLoader.js');
console.warn = () => {};   // (the FBX loader's PSD-texture notes)

const DC = `${process.argv[2] || '../drill-city'}/assets/incoming`;
const CON = `${DC}/Construction-pack-synty/POLYGON_Construction_SourceFiles_v5`, TOWN = `${DC}/Synty-town-pack`;
const TEX = {
  construction: `${CON}/Textures/PolygonConstruction_Texture_01_A.png`,
  town: `${TOWN}/PolygonTown/Models/Environment/SM_Env_Fence_Wood_Gate_01.fbm/PolygonTown_Texture_01_A.png`,
  generic: `${TOWN}/PolygonGeneric/Textures/Alts/Generic_01_A.png`,
};
// frame: 'wall' (x from 0, z front 0), 'steps' (everything from 0), 'lip' (x from 0, z centred); the ground stays at y 0 but for steps
const PIECES = [
  { id: 'retainer-short', file: `${CON}/FBX/SM_Bld_Retainer_Wall_01_Short.fbx`, tex: 'construction', frame: 'wall' },
  { id: 'retainer-tall', file: `${CON}/FBX/SM_Bld_Retainer_Wall_01_Tall.fbx`, tex: 'construction', frame: 'wall' },
  { id: 'steps', file: `${TOWN}/PolygonTown/Models/Buildings/SM_Bld_House_Concrete_Steps_01.fbx`, tex: 'town', frame: 'steps' },
  { id: 'ground-edge', file: `${TOWN}/PolygonGeneric/Models/SM_Gen_Env_Ground_Edge_02.fbx`, tex: 'generic', frame: 'lip' },
  { id: 'grass-edge', file: `${TOWN}/PolygonTown/Models/Environment/SM_Env_Grass_Edge_03.fbx`, tex: 'town', frame: 'lip' },
];
const textures = {};
const texOf = k => (textures[k] ||= readPng(fs.readFileSync(TEX[k])));
const r4 = v => Math.round(v * 1e4) / 1e4;
const out = { note: 'npm run export:kit: the grounds\' Synty pieces (tools/maps/kit.mjs); positions in metres, a colour per triangle', pieces: {} };
for (const P of PIECES) {
  const b = fs.readFileSync(P.file);
  const root = new FBXLoader().parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength), '');
  root.updateMatrixWorld(true);
  const T = texOf(P.tex), pos = [], col = [];
  const at = (u, v) => {
    const x = Math.min(T.width - 1, Math.max(0, Math.floor(((u % 1) + 1) % 1 * T.width))), y = Math.min(T.height - 1, Math.max(0, Math.floor((1 - (((v % 1) + 1) % 1)) * T.height)));
    const o = (y * T.width + x) * T.channels;
    return [T.data[o], T.data[o + 1], T.data[o + 2]];
  };
  root.traverse(o => {
    if (!o.isMesh) return;
    const g = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(o.matrixWorld);
    const p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i += 3) {
      let c = [200, 200, 200];
      if (uv) {
        c = [0, 0, 0]; let k = 0;
        for (let a = 0; a <= 6; a++) for (let bb = 0; a + bb <= 6; bb++) {
          const w0 = a / 6, w1 = bb / 6, w2 = 1 - w0 - w1;
          const s = at(w0 * uv.getX(i) + w1 * uv.getX(i + 1) + w2 * uv.getX(i + 2), w0 * uv.getY(i) + w1 * uv.getY(i + 1) + w2 * uv.getY(i + 2));
          c[0] += s[0]; c[1] += s[1]; c[2] += s[2]; k++;
        }
        c = c.map(v => Math.round(v / k));
      }
      for (let j = i; j < i + 3; j++) pos.push(p.getX(j) / 100, p.getY(j) / 100, p.getZ(j) / 100);   // (cm to m)
      col.push(...c);
    }
  });
  let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
  for (let i = 0; i < pos.length; i += 3) { x0 = Math.min(x0, pos[i]); x1 = Math.max(x1, pos[i]); y0 = Math.min(y0, pos[i + 1]); y1 = Math.max(y1, pos[i + 1]); z0 = Math.min(z0, pos[i + 2]); z1 = Math.max(z1, pos[i + 2]); }
  const dz = P.frame === 'lip' ? (z0 + z1) / 2 : z0, dy = P.frame === 'steps' ? y0 : 0;
  for (let i = 0; i < pos.length; i += 3) { pos[i] = r4(pos[i] - x0); pos[i + 1] = r4(pos[i + 1] - dy); pos[i + 2] = r4(pos[i + 2] - dz); }
  out.pieces[P.id] = { from: P.file.split('/').pop(), triangles: pos.length / 9, size: [r4(x1 - x0), r4(y1 - dy), r4(z1 - z0)], base: r4(y0 - dy), position: pos, color: col };
  console.log(`${P.id.padEnd(15)} ${out.pieces[P.id].from.padEnd(42)} ${String(pos.length / 9).padStart(4)} tris, ${out.pieces[P.id].size.map(v => v.toFixed(2)).join(' x ')} m, base ${out.pieces[P.id].base}`);
}
fs.mkdirSync('assets/maps/kit', { recursive: true });
fs.writeFileSync('assets/maps/kit/landscape.json', JSON.stringify(out));
console.log(`assets/maps/kit/landscape.json: ${(fs.statSync('assets/maps/kit/landscape.json').size / 1024).toFixed(0)} KB`);
