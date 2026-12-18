// THE LOCKER's looks on the tracksuit man, until real art: recolours of his palette sheet (assets/body/tracksuit-blue.png, 16 x 8
// texels, src/body/view.js). The suit and its panels are the slots the export found (body.json palette.suit); the ski mask is
// slots 71 and 2 (the balaclava's colour, measured on the mesh: the head's most used slot, and its neck band). A made look is
// registered under its own name (defineLook), so createMan(..., { look }) and setLook take it like 'blue' or 'red'.
import * as THREE from 'three';
import { defineLook } from '../body/view.js';
import { item } from './cosmetics.js';

export const MASK_SLOTS = [71, 2];
const W = 16, H = 8;
let blue = null;
const image = base => (blue ??= new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = no; im.src = `${base}tracksuit-blue.png`; }));

// make (once) and register a look: { suit, panel, mask } as [r, g, b] (a missing one keeps the blue sheet's); returns its name
const made = new Map();
export async function makeLook(base, palette, name, { suit, panel, mask }) {
  if (made.has(name)) return made.get(name);
  const p = (async () => {
    const im = await image(base);
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d');
    g.drawImage(im, 0, 0);
    const put = (slot, rgb) => { if (rgb) { g.fillStyle = `rgb(${rgb[0]},${rgb[1]},${rgb[2]})`; g.fillRect(slot % W, Math.floor(slot / W), 1, 1); } };
    put(palette.suit[0], suit); put(palette.suit[1], panel ?? suit);
    for (const s of MASK_SLOTS) put(s, mask);
    const t = new THREE.CanvasTexture(c);
    t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.encoding = THREE.sRGBEncoding;
    defineLook(name, t);
    return name;
  })();
  made.set(name, p);
  return p;
}
// your look from the locker's picks (tracksuit and mask), and your wheelman's (null: the crew's own blue)
export const playerLook = (base, palette, locker) => {
  const s = item('suit', locker.suit), m = item('mask', locker.mask);
  return makeLook(base, palette, `me-${s.id}-${m.id}`, { suit: s.suit, panel: s.panel, mask: m.rgb });
};
export const wheelmanLook = (base, palette, locker) => {
  const w = item('wheelman', locker.wheelman);
  return w.suit ? makeLook(base, palette, `wheel-${w.id}`, { suit: w.suit, panel: w.panel, mask: w.mask }) : Promise.resolve(null);
};
