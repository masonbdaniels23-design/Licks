// House 1 read from disk, for Node (the headless checks and tools); the browser fetches the same files (src/main.js).
import fs from 'node:fs';
import { readHouse1 } from './house1Data.js';

export function loadHouse1Node(dir = 'assets/house1', extra = null) {
  const header = JSON.parse(fs.readFileSync(`${dir}/house1.json`, 'utf8'));
  const b = fs.readFileSync(`${dir}/house1.bin`);
  return readHouse1(header, b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength), extra);
}
