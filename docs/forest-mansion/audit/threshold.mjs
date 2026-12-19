// Use the actual exported maps, including door leaves and driveway collision.
import { PNG } from 'pngjs';
import fs from 'node:fs';
import { game } from './pairs.mjs';
import { render } from './perspective.mjs';
const { loadMapNode }=await game('world/mapNode.js');
const { vanPieces, vansFor }=await game('lick/world.js');
const { buildNavMap }=await game('bots/navmap.js');
const { openDoor }=await game('core/duel.js');
const { FOOT }=await game('player/tuning.js');
const w=392,h=220,g=6;
const cameras=[
  [[16.875,31.375],[23.75,1.64,31.25]],
  [[20.625,33.125],[23.75,1.55,31.25]],
  [[24.875,31.125],[31.25,2,30.5]],
  [[37.875,32.875],[24,1.55,31.25]]
];
const trials=['original','paired','piers','plinth','screen'];
const sheet=new PNG({width:w*trials.length+(trials.length-1)*g,height:h*4+3*g});
for(let i=0;i<sheet.data.length;i+=4) sheet.data.set([19,32,38,255],i);
for(const [col,trial] of trials.entries()) {
  const world=loadMapNode('fm03-eastwest-'+trial,()=>vanPieces(vansFor('2v2')));
  if (trial==='paired') {
    for (const item of world.header.items) if (item.name.startsWith('pier-')) item.name='pale-pier';
  }
  for(const d of world.doors.list) openDoor(world.doors,d);
  const nav=buildNavMap(world.colliders);
  for(const [row,[[x,z],aim]] of cameras.entries()) {
    const slot=nav.nearest(x,0,z,0.1);
    if(slot<0 || Math.hypot(nav.X[slot]-x,nav.Y[slot],nav.Z[slot]-z)>0.05) throw Error('Check camera '+row);
    const v=render(world,{x,y:FOOT.eye,z},aim,w,h);
    PNG.bitblt(v,sheet,0,0,w,h,col*(w+g),row*(h+g));
  }
}
fs.writeFileSync(process.argv[2] || 'threshold.png',PNG.sync.write(sheet),{flag:'wx'});
