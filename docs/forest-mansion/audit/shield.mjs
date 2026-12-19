// Compare eye-to-eye exposure from real interior walk points, with glass open.
// An "opportunity" reaches the target if its own van is ignored.
import fs from 'node:fs';
import { eachPair, scene, game } from './pairs.mjs';
import { openingPair, checkStarts } from '../perimeter/cover.mjs';
const { buildNavMap } = await game('bots/navmap.js');
const { roomAt } = await game('bots/rooms.js');
const { VAN_ITEM } = await game('lick/world.js');
const { FOOT } = await game('player/tuning.js');
const summary = [];
await eachPair(async (name,pair)=>{
  // Reverse nose and tail only. This copy is removed by eachPair.
  const tight=process.argv.includes('--tight');
  const flip=process.argv.includes('--reverse');
  if(flip && tight) throw Error('Choose one trial');
  if(flip || tight) {
    for(const v of pair.vans)
      if(flip || ['garden','fountain','orchard','gatehouse'].includes(v.id)) v.back*=-1;
    const path='assets/maps/'+name+'/map.json';
    fs.writeFileSync(path,JSON.stringify({...JSON.parse(fs.readFileSync(path,'utf8')),vans:pair.vans}));
  }
  const stock=await scene(name,pair), panel=await scene(name,pair,true);
  const nav=buildNavMap(stock.colliders);
  const origins=[];
  for(let s=0;s<nav.count;s++) {
    const {x,y,z}=nav.pos(s);
    const room=roomAt(x,y,z);
    if(!room || room.outside || Math.abs(room.floor-y)>0.05) continue;
    origins.push({x,y:y+FOOT.eye,z,room:room.name,level:y>2?'upper':'ground'});
  }
  const markers=[];
  for (const [i,v] of pair.vans.entries()) {
    const skip=(item,cover)=>item===VAN_ITEM(i) || cover==='GLASS' || cover==='SEE-THROUGH';
    const onlyOther=item=>item!==VAN_ITEM(i);
    const starts=openingPair(nav,v).map(p=>{
      if(!tight) return p;
      const [dx,dz]=v.face;
      const q=nav.nearest(p.x+dx*0.25,0,p.z+dz*0.25,0.1);
      if(q<0) throw Error(v.id+' blocked');
      const a=nav.pos(q);
      if(Math.abs(dx*(v.x-a.x)+dz*(v.z-a.z)) < 0.95+FOOT.radius) throw Error('Clearance');
      return a;
    });
    if (tight && Math.hypot(starts[0].x-starts[1].x,starts[0].z-starts[1].z)>2.49) {
      const [dx,dz]=v.face, p=starts[1];
      const q=nav.nearest(p.x-Math.abs(dz)*v.back*0.25,0,p.z-Math.abs(dx)*v.back*0.25,0.1);
      if(q<0) throw Error(v.id+' blocked');
      starts[1]=nav.pos(q);
    }
    if(Math.hypot(starts[0].x-starts[1].x,starts[0].z-starts[1].z)<2.2) throw Error('Spacing');
    markers.push(starts);
    for (const [seat,p] of starts.entries()) {
      const record={van:v.id,back:v.back,seat,at:[p.x,p.z]};
      for(const [posture,height] of [['standing',FOOT.eye],['crouched',FOOT.crouch.eye]]) {
        const stats=record[posture]={};
        for (const eye of origins) {
          const x=p.x-eye.x,y=p.y+height-eye.y,z=p.z-eye.z,dist=Math.hypot(x,y,z);
          const d={x:x/dist,y:y/dist,z:z/dist};
          if (stock.shots.first(eye,d,dist,skip)) continue;
          const row=stats[eye.level]??={opportunities:0,stockBlocked:0,panelBlocked:0,openFrom:{}};
          row.opportunities++;
          if (stock.shots.first(eye,d,dist,onlyOther)) row.stockBlocked++;
          if (panel.shots.first(eye,d,dist,onlyOther)) row.panelBlocked++;
          else row.openFrom[eye.room]=(row.openFrom[eye.room]||0)+1;
        }
      }
      summary.push(record);
    }
  }
  checkStarts(panel,pair.vans,nav,FOOT,markers);
});
console.log(JSON.stringify(summary,null,2));
