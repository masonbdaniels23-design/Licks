import fs from 'node:fs';
import { resolve } from 'node:path';
import { PNG } from 'pngjs';
import pixelmatch from 'pixelmatch';

const [before, after, target] = process.argv.slice(2);
if (!target || [before,after].some(p => resolve(p) === resolve(target)))
  throw Error('Use compare.mjs before.png after.png new-diff.png');
const [a,b] = [before,after].map(p => PNG.sync.read(fs.readFileSync(p)));
const {width,height} = a;
if (width !== b.width || height !== b.height) throw Error('Frame sizes differ');
const d = new PNG({width,height});
const pixels = pixelmatch(a.data,b.data,d.data,width,height,{threshold:0.08,includeAA:true});
fs.writeFileSync(target,PNG.sync.write(d),{flag:'wx'});
console.log(JSON.stringify({width,height,pixels,percent:+(pixels*100/(width*height)).toFixed(3)}));
