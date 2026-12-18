// npm run export:props [../drill-city]: THE LICK's loot and the safe as Synty's own props (the owner, 12-18: "actual props", cash and
// jewelry and laptops "that could fit in a bag"), from a drill-city checkout (a sparse one does: only these files):
//   cash stacks, a watch, a chain, a necklace, rings   POLYGON Heist   (assets/incoming/hiest/POLYGON_Heist_SourceFiles_v5/FBX)
//   the laptop                                         POLYGON Shops   (assets/incoming/Humble Bundle/Synty Shops Pack/...)
//   the safe                                           POLYGON Town    (assets/incoming/Synty-town-pack/PolygonTown/Models/Props)
// Each loaded with three's FBXLoader in Node (a stub document, as tools/body/export.mjs), its colours baked from its palette
// texture into the vertices (Synty's textures are colour swatches: a vertex's UV picks one), scaled to a real size and stood on
// its base at the origin. Writes assets/lick/props.json (positions, normals, colours per prop): no textures at runtime.
import fs from 'node:fs';
import { readPng } from '../body/png.mjs';

globalThis.document = { createElementNS: () => ({ style: {}, addEventListener() {}, removeEventListener() {} }) };
globalThis.self = globalThis;
const THREE = await import('three');
const { FBXLoader } = await import('three/examples/jsm/loaders/FBXLoader.js');

const DC = `${process.argv[2] || '../drill-city'}/assets/incoming`;
const HEIST = `${DC}/hiest/POLYGON_Heist_SourceFiles_v5`, SHOPS = `${DC}/Humble Bundle/Synty Shops Pack/POLYGON_Shops_SourceFiles_v5/SourceFiles/Shops`;
const TOWN = `${DC}/Synty-town-pack/PolygonTown`;
const TEX = {
  heist: `${HEIST}/Textures/PolygonHeist_Texture_01_A.png`,
  shops: `${SHOPS}/Textures/PolygonShops_Texture_01_A.png`,
  town: `${TOWN}/Models/Environment/SM_Env_Fence_Wood_Gate_01.fbm/PolygonTown_Texture_01_A.png`,
};
// id: the model, its texture, and its size: its longest side on the flat (m), or the box it fills (the safe: src/lick/world.js SAFE_BOX)
// the money's banknote art averages to a pale grey-green; a tint makes a stack read as money across a room (a judgement call)
const MONEY = [0.5, 0.92, 0.42];
const PROPS = [
  { id: 'cash-s', tint: MONEY, file: `${HEIST}/FBX/SM_Prop_Money_Stack_01.fbx`, tex: 'heist', long: 0.17 },
  { id: 'cash-m', tint: MONEY, file: `${HEIST}/FBX/SM_Prop_Money_Stack_02.fbx`, tex: 'heist', long: 0.22 },
  { id: 'cash-l', tint: MONEY, file: `${HEIST}/FBX/SM_Prop_Money_Stack_03.fbx`, tex: 'heist', long: 0.28 },
  { id: 'watch', file: `${HEIST}/FBX/SM_Prop_Jewellery_04.fbx`, tex: 'heist', long: 0.16 },
  { id: 'chain', file: `${HEIST}/FBX/SM_Prop_Jewellery_Necklace_01.fbx`, tex: 'heist', long: 0.22 },
  { id: 'necklace', file: `${HEIST}/FBX/SM_Prop_Jewellery_Necklace_02.fbx`, tex: 'heist', long: 0.24 },
  { id: 'rings', file: `${HEIST}/FBX/SM_Prop_Jewellery_Rings_01.fbx`, tex: 'heist', long: 0.14 },
  { id: 'laptop', file: `${SHOPS}/FBX/SM_Prop_Computer_Laptop_01.fbx`, tex: 'shops', long: 0.36 },
  { id: 'safe', file: `${TOWN}/Models/Props/SM_Prop_Safe_01.fbx`, tex: 'town', box: [0.8, 1.0, 0.8] },
];

const textures = {};
const texOf = k => (textures[k] ||= readPng(fs.readFileSync(TEX[k])));
const out = { note: 'npm run export:props: Synty props, colours baked per vertex (tools/lick/props.mjs)', props: {} };
const r4 = v => Math.round(v * 1e4) / 1e4;
for (const P of PROPS) {
  const b = fs.readFileSync(P.file);
  const root = new FBXLoader().parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength), '');
  root.updateMatrixWorld(true);
  const pos = [], nor = [], col = [];
  const T = texOf(P.tex);
  const at = (u, v) => {   // the swatch under a UV (wrapped; v up)
    const x = Math.min(T.width - 1, Math.max(0, Math.floor(((u % 1) + 1) % 1 * T.width))), y = Math.min(T.height - 1, Math.max(0, Math.floor((1 - (((v % 1) + 1) % 1)) * T.height)));
    const o = (y * T.width + x) * T.channels;
    return [T.data[o] / 255, T.data[o + 1] / 255, T.data[o + 2] / 255];
  };
  root.traverse(o => {
    if (!o.isMesh) return;
    const g = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(o.matrixWorld);
    g.computeVertexNormals();
    const p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i += 3) {
      // a triangle's colour: the texture averaged over its UV patch (a swatch gives its colour; a patch of art, like the money's
      // banknote, gives its mean: green on the note's face, pale on the paper's edges)
      let c = [0.8, 0.8, 0.8];
      if (uv) {
        c = [0, 0, 0]; let k = 0;
        for (let a = 0; a <= 8; a++) for (let b = 0; a + b <= 8; b++) {
          const w0 = a / 8, w1 = b / 8, w2 = 1 - w0 - w1;
          const s = at(w0 * uv.getX(i) + w1 * uv.getX(i + 1) + w2 * uv.getX(i + 2), w0 * uv.getY(i) + w1 * uv.getY(i + 1) + w2 * uv.getY(i + 2));
          c[0] += s[0]; c[1] += s[1]; c[2] += s[2]; k++;
        }
        c = c.map(v => v / k);
      }
      for (let j = i; j < i + 3; j++) { pos.push(p.getX(j), p.getY(j), p.getZ(j)); nor.push(n.getX(j), n.getY(j), n.getZ(j)); col.push(...c); }
    }
  });
  // stand it on its base, centred, at its size
  let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
  for (let i = 0; i < pos.length; i += 3) { x0 = Math.min(x0, pos[i]); x1 = Math.max(x1, pos[i]); y0 = Math.min(y0, pos[i + 1]); y1 = Math.max(y1, pos[i + 1]); z0 = Math.min(z0, pos[i + 2]); z1 = Math.max(z1, pos[i + 2]); }
  const sx = P.box ? P.box[0] / (x1 - x0) : P.long / Math.max(x1 - x0, z1 - z0), sy = P.box ? P.box[1] / (y1 - y0) : sx, sz = P.box ? P.box[2] / (z1 - z0) : sx;
  for (let i = 0; i < pos.length; i += 3) { pos[i] = r4((pos[i] - (x0 + x1) / 2) * sx); pos[i + 1] = r4((pos[i + 1] - y0) * sy); pos[i + 2] = r4((pos[i + 2] - (z0 + z1) / 2) * sz); }
  out.props[P.id] = { from: P.file.split('/').pop(), triangles: pos.length / 9, size: [r4((x1 - x0) * sx), r4((y1 - y0) * sy), r4((z1 - z0) * sz)], position: pos, normal: nor.map(v => Math.round(v * 1000) / 1000), color: col.map((v, i) => Math.min(255, Math.round(v * (P.tint ? P.tint[i % 3] : 1) * 255))) };
  console.log(`${P.id.padEnd(9)} ${out.props[P.id].from.padEnd(36)} ${String(out.props[P.id].triangles).padStart(4)} tris, ${out.props[P.id].size.map(v => v.toFixed(2)).join(' x ')} m`);
}
fs.mkdirSync('assets/lick', { recursive: true });
fs.writeFileSync('assets/lick/props.json', JSON.stringify(out));
console.log(`assets/lick/props.json: ${(fs.statSync('assets/lick/props.json').size / 1024).toFixed(0)} KB`);
