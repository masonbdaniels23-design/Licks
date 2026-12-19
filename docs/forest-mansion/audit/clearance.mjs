// One laden carrier and one opposing traveller, using the same player radius.
// No crowd physics. A door is a separate choke even if two paths exist inside.
import { game } from './pairs.mjs';
const { loadMapNode }=await game('world/mapNode.js');
const { openDoor }=await game('core/duel.js');
const { buildNavMap }=await game('bots/navmap.js');
const { FOOT }=await game('player/tuning.js');
const world=loadMapNode('fm03-eastwest-plinth');
for(const d of world.doors.list) openDoor(world.doors,d);
const nav=buildNavMap(world.colliders);
const point=(x,z)=>({x,y:0,z});
const a=point(16.875,31.375),b=point(23.125,31.375);
const dist=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z);
const crossings=[30.125,32.375].map(z=>{
  // Walk past the open leaf before turning. The north turn is tight.
  const way=[a,point(17.70,a.z),point(17.70,z),point(20.125,z),b];
  let length=0;
  for(let i=1;i<way.length;i++){
    if(!nav.straight(way[i-1],way[i]) || !nav.straight(way[i],way[i-1])) throw Error('Obstructed leg '+z+' '+i);
    const p=way[i-1],q=way[i],steps=Math.ceil(dist(p,q)/0.025);
    for(let j=0;j<=steps;j++){
      const pos={x:p.x+(q.x-p.x)*j/steps,z:p.z+(q.z-p.z)*j/steps};
      if(world.colliders.pushOut(pos,FOOT.radius,FOOT.step,FOOT.height,1)!==0) throw Error('Collision '+z+' '+i);
    }
    length+=dist(p,q);
  }
  return {z,metres:+length.toFixed(2)};
});
const gap=crossings[1].z-crossings[0].z-2*FOOT.radius;
if(gap<=0) throw Error('Insufficient passing room');
console.log({crossings,centerSeparation:crossings[1].z-crossings[0].z,bodyDiameter:2*FOOT.radius});
