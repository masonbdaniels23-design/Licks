// A map read from disk, for Node (the headless checks and tools); the browser fetches the same files (src/main.js).
//   loadMapNode(name, extra)   the world of assets/maps/<name>/ (installed as the map in play: src/world/active.js)
//   mapNames()                 every map folder
import fs from 'node:fs';
import { loadMapFiles, readMap, DEFAULT_MAP } from './map.js';

export const MAPS_ROOT = 'assets/maps';
const io = {
  text: p => fs.readFileSync(`${MAPS_ROOT}/${p}`, 'utf8'),
  buffer: p => { const b = fs.readFileSync(`${MAPS_ROOT}/${p}`); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength); },
};

export const loadMapData = (name = DEFAULT_MAP) => loadMapFiles(name, io);
export function loadMapNode(name = DEFAULT_MAP, extra = null) { return readMap(loadMapData(name), extra); }
export const mapNames = () => fs.readdirSync(MAPS_ROOT).filter(n => fs.existsSync(`${MAPS_ROOT}/${n}/map.json`));
