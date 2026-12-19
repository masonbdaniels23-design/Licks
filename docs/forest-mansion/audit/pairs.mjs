import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { forMatch, withCars } from '../rotation.mjs';
import { withCargoPanels } from '../perimeter/cover.mjs';

export const game = path => import(pathToFileURL(resolve('src',path)));
export const folder = fileURLToPath(new URL('../perimeter/',import.meta.url));
const json = p => JSON.parse(fs.readFileSync(p,'utf8'));
export const plan = json(join(folder,'plan.json'));
export function run(args) {
  const r = spawnSync(process.execPath,args,{encoding:'utf8',maxBuffer:8*1024*1024});
  if (r.status !== 0) throw r.error || Error(r.stderr || r.signal || 'Command failed');
  return r.stdout;
}

// The engine has a global active map. Consume one pair fully before loading the next.
export async function eachPair(visit) {
  const tmp = fs.mkdtempSync('assets/maps/mansion03-');
  try {
    const name = basename(tmp);
    run(['tools/maps/from-package.mjs',folder,name,'motor,fountain','--heights',join(folder,'heights.txt')]);
    // Isolate a one-bay south shift of the Hall door on the temporary grid.
    if (process.env.HALL_TRIAL==='south') {
      const path=join(tmp,'plan.txt');
      const lines=fs.readFileSync(path,'utf8').split('\n');
      const y=lines.findIndex(line=>line.startsWith('level 0 '))+13;
      if(lines[y][9]!=='D' || lines[y+1][9]!=='#') throw Error('Check hall door');
      lines[y]=lines[y].slice(0,9)+'#'+lines[y].slice(10);
      lines[y+1]=lines[y+1].slice(0,9)+'D'+lines[y+1].slice(10);
      fs.writeFileSync(path,lines.join('\n'));
    }
    const file = join(tmp,'map.json'), map = json(file);
    for (let i=0;i<3;i++) {
      const pair = forMatch(plan,0,i);
      fs.writeFileSync(file, JSON.stringify({...map,...pair}));
      await visit(name,pair);
    }
  } finally { fs.rmSync(tmp,{recursive:true,force:true}); }
}

export async function scene(name,pair,panel=false) {
  const {loadMapNode} = await game('world/mapNode.js');
  const {openDoor} = await game('core/duel.js');
  const {vanPieces} = await game('lick/world.js');
  const world = loadMapNode(name,m => {
    const vehicles = withCars(vanPieces(m.vans),pair.parkedCars);
    return panel ? withCargoPanels(vehicles,m.vans) : vehicles;
  });
  for (const d of world.doors.list) openDoor(world.doors,d);
  return world;
}
