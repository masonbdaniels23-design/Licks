// Diagnostic perspectives through the imported shot geometry. No rendering assets.
import { render } from './perspective.mjs';
import { PNG } from 'pngjs';
import fs from 'node:fs';
import { join } from 'node:path';
import { eachPair, scene, game } from './pairs.mjs';

const {buildNavMap} = await game('bots/navmap.js');
const {FOOT} = await game('player/tuning.js');
const W = 432, H = 243, margin = 6;
const shots = [
  [[23.875,0,31.375],[31,2.6,30]],
  [[25.875,0,32.125],[30,2.6,29]],
  [[33.875,3.5,28.875],[27,1.9,31.5]],
];
const out=process.argv[2];
if (!out) throw Error('Supply a new output directory');
fs.mkdirSync(out);
const board = new PNG({width:3*W+2*margin,height:3*H+2*margin});
for(let k=0;k<board.data.length;k+=4) board.data.set([22,34,41,255],k);
await eachPair(async (name,pair)=>{
  if (pair.key!=='northSouth') return;
  const file=join('assets/maps',name,'plan.txt');
  const original=fs.readFileSync(file,'utf8');
  const variants=['current','pocket','low'];
  for(const variant of variants) {
    if(variant==='pocket') {
      const lines=original.split('\n');
      const y=lines.findIndex(line=>line.startsWith('level 1 '))+13;
      if(lines[y].slice(11,18)!=='OOOOOOO'||lines[y+1].slice(11,14)!=='FFF') throw Error('Check upper grid');
      lines[y]=lines[y].slice(0,11)+'OOOFFFF'+lines[y].slice(18);
      lines[y+1]=lines[y+1].slice(0,11)+'OOO'+lines[y+1].slice(14);
      fs.writeFileSync(file,lines.join('\n'));
    }
    if (variant==='low') {
      const lines=original.split('\n');
      const y=lines.findIndex(line=>line.startsWith('level 0 '))+13;
      if(lines[y][12]!=='H') throw Error('Check hall cover');
      lines[y]=lines[y].slice(0,12)+'C'+lines[y].slice(13);
      fs.writeFileSync(file,lines.join('\n'));
    }
    const world=await scene(name,pair), nav=buildNavMap(world.colliders);
    const strip=new PNG({width:W,height:board.height});
    for(let i=0;i<shots.length;i++) {
      const [[x,y,z],aim]=shots[i];
      const slot=nav.nearest(x,y,z,0.1);
      if(slot<0 || Math.hypot(nav.X[slot]-x,nav.Y[slot]-y,nav.Z[slot]-z)>0.05) throw Error('Eye outside navigation');
      const view=render(world,{x,y:y+FOOT.eye,z},aim,W,H);
      PNG.bitblt(view,strip,0,0,W,H,0,i*(H+margin));
      PNG.bitblt(view,board,0,0,W,H,variants.indexOf(variant)*(W+margin),i*(H+margin));
    }
    fs.writeFileSync(join(out,variant+'.png'),PNG.sync.write(strip));
  }
});
fs.writeFileSync(join(out,'views.png'),PNG.sync.write(board));
