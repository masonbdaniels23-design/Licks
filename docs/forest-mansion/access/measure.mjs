// Inspect the exported map, after the engine has placed door leaves, van and safe bodies.
import {game} from '../audit/pairs.mjs';
import assert from 'node:assert/strict';
const {loadMapNode}=await game('world/mapNode.js');
const {openDoor}=await game('core/duel.js');
const {buildNavMap}=await game('bots/navmap.js');
const {buildRoomGraph,buildPosts,roomAt}=await game('bots/rooms.js');
const {vanPieces,buildLickMap}=await game('lick/world.js');
const {clearLine}=await game('bots/senses.js');
const round=n=>+n.toFixed(3),gap=([a,b])=>200*Math.abs(a-b)/(a+b);
for(const name of process.argv.slice(2)){
 const w=loadMapNode(name,m=>vanPieces(m.vans));
 for(const d of w.doors.list)openDoor(w.doors,d);
 const n=buildNavMap(w.colliders),g=buildRoomGraph(n,buildPosts(n,w)),m=buildLickMap(n,g,w);
 assert.equal(m.safes.length,4);assert.equal(m.spots.length,45);assert.equal(g.rooms.length,w.map.rooms.some(r=>r.name==='SALON')?26:25);
 assert(g.rooms.every(r=>r.post));
 const walk=spots=>[0,1].map(i=>spots.reduce((s,t)=>s+t.d[i],0)/spots.length);
 const all=walk(m.spots),ground=walk(m.spots.filter(s=>!s.upstairs)),upper=walk(m.spots.filter(s=>s.upstairs));
 const loot=[all,ground,upper].map(d=>({walk:d.map(round),pct:round(gap(d))}));
 const G5=all.every(v=>v>=25&&v<=35)&&gap(all)<=10&&gap(ground)<=15&&gap(upper)<=15;
 const safes=m.safes.map(s=>{
   const a=s.stand,dist=Math.hypot(a.x-s.x,a.z-s.z),f={x:s.x+.45*(a.x-s.x)/dist,y:s.y+.6,z:s.z+.45*(a.z-s.z)/dist};
   const views=[1.08,1.62].map(h=>clearLine(w,{...a,y:a.y+h},f));
   const direct=m.zones.map(zone=>Math.min(...zone.map(q=>Math.hypot(n.X[q]-a.x,n.Z[q]-a.z))));
   return {room:s.room,stand:[a.x,a.y,a.z],walk:s.d.map(round),pct:round(gap(s.d)),direct:direct.map(round),views};
 });
 console.log(JSON.stringify({name,vans:m.vans.map(v=>v.id),loot,G5,safes}));
}
