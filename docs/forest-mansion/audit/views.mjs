// Diagnostic perspectives through the imported shot geometry. No rendering assets.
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
const colors = {
  'rail':'744d39','rail-kerb':'a48366','cover-low':'52857e','cover-display':'346467',
  'cover-tall':'3c6466',stair:'dc8550',floor:'d9d4c8',wall:'cec2ac','wall-post':'c0b499',
  'outer-wall':'b6c1c5',roof:'e9e4d9','door-leaf':'87604c',glass:'98deef',ground:'c9d3be'
};
function render(world, eye, aim) {
  const img = new PNG({width:W,height:H});
  const angle = Math.atan2(aim[2]-eye.z,aim[0]-eye.x);
  const pitch = Math.atan2(aim[1]-eye.y,Math.hypot(aim[0]-eye.x,aim[2]-eye.z));
  const c = Math.cos(angle),s = Math.sin(angle),cp = Math.cos(pitch),sp = Math.sin(pitch);
  const f = W/2/Math.tan(42*Math.PI/180);
  const range = new Float32Array(W*H);
  for (let j=0;j<H;j++) for (let i=0;i<W;i++) {
    const u=(i+0.5-W/2)/f,v=(H/2-j-0.5)/f,len=Math.hypot(u,v,1);
    const dir={x:(c*(cp-v*sp)-s*u)/len,y:(sp+v*cp)/len,z:(s*(cp-v*sp)+c*u)/len};
    const h = world.shots.first(eye,dir,65);
    const name = h ? world.header.items[h.item]?.name : 'sky';
    const col = parseInt(colors[name] || (h?'586472':'a6d8ef'),16);
    const k = j*W+i;
    range[k]=h?.t??65;
    const edge = (i && Math.abs(range[k-1]-range[k])>0.35) || (j && Math.abs(range[k-W]-range[k])>0.35);
    let light = h ? 0.8+0.19*h.ny-0.08*h.nx+0.07*h.nz : 1;
    if (name==='glass') light=1.04;
    if (name==='floor' && h.ny>0 && (Math.abs(h.x/2.5-Math.round(h.x/2.5))<0.006 ||
      Math.abs(h.z/2.5-Math.round(h.z/2.5))<0.006)) light*=0.91;
    if (edge) light*=0.68;
    const fog=Math.min(0.55,range[k]/55);
    for (let a=0;a<3;a++) img.data[k*4+a]=Math.min(255,Math.round(((col>>(16-a*8))&255)*light*(1-fog)+[197,211,224][a]*fog));
    img.data[4*k+3]=255;
  }
  return img;
}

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
      const view=render(world,{x,y:y+FOOT.eye,z},aim);
      PNG.bitblt(view,strip,0,0,W,H,0,i*(H+margin));
      PNG.bitblt(view,board,0,0,W,H,variants.indexOf(variant)*(W+margin),i*(H+margin));
    }
    fs.writeFileSync(join(out,variant+'.png'),PNG.sync.write(strip));
  }
});
fs.writeFileSync(join(out,'views.png'),PNG.sync.write(board));
