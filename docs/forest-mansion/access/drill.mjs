// Quiet, scripted interaction check. Force one announced objective at a time.
// All four colliders, the normal loot and both vans stay in the world.
import assert from 'node:assert/strict';
import {game} from '../audit/pairs.mjs';
const {loadMapNode}=await game('world/mapNode.js');
const {openDoor}=await game('core/duel.js');
const {buildNavMap}=await game('bots/navmap.js');
const {buildRoomGraph,buildPosts,roomAt}=await game('bots/rooms.js');
const {vanPieces,buildLickMap}=await game('lick/world.js');
const {createSim}=await game('core/sim.js');
const {createLick}=await game('lick/game.js');
const {SAFE}=await game('lick/tuning.js');
const {emptyCommand}=await game('player/player.js');
const {clearLine}=await game('bots/senses.js');
for(const name of process.argv.slice(2)){
 const w=loadMapNode(name,m=>vanPieces(m.vans));
 const open=()=>w.doors.list.forEach(d=>openDoor(w.doors,d));
 open();
 const nav=buildNavMap(w.colliders),graph=buildRoomGraph(nav,buildPosts(nav,w));
 const map=buildLickMap(nav,graph,w);
 assert.equal(new Set(map.safes.map(s=>s.room)).size,4);
 assert.equal(map.safes.filter(s=>s.y>2).length,1);
 for(const s of map.safes){
   const a=s.stand;
   assert.equal(roomAt(s.x,s.y,s.z)?.name,s.room);
   assert.equal(roomAt(a.x,a.y,a.z)?.name,s.room);
   assert(Math.abs(Math.hypot(a.x-s.x,a.z-s.z)-1)<.001);
   for(const box of w.colliders.boxes){
     if(box.item===-20-s.i||box.cy+box.hy<=s.y+.001||box.cy-box.hy>=s.y+1)continue;
     assert(Math.abs(box.cx-s.x)>=box.hx+.4||Math.abs(box.cz-s.z)>=box.hz+.4,'body at '+s.room);
   }
   const R=graph.rooms[graph.roomOf(a.x,a.y,a.z)];
   const seen=(p,q,y,h)=>clearLine(w,{x:p.x,y:p.y+y,z:p.z},{x:q.x,y:q.y+h,z:q.z});
   // One partner position must overlook a way in and be screened from a
   // different approach. This is a visibility test, not penetration resistance.
   const options=[];
   for(const i of nav.around(a.x,a.y,a.z,5)){
     const p=nav.pos(i);
     if(Math.hypot(p.x-a.x,p.z-a.z)<2.5||Math.abs(p.y-a.y)>.01||roomAt(p.x,p.y,p.z)?.name!==s.room)continue;
     const watch=R.exits.filter(e=>seen(p,e.at,1.62,1.62));
     const hidden=R.exits.filter(e=>!seen(p,e.at,1.08,1.62)&&!seen(p,e.at,1.08,1.08));
     if(watch.some(e=>hidden.some(h=>h!==e))&&seen(p,a,1.62,1.3))options.push([p.x,p.z]);
   }
   const ticks=[];
   for(let side=0;side<2;side++){
     const sim=createSim(w),ids=['a','b'],id=ids[side];
     for(const id of ids)sim.addPlayer({id});
     const L=createLick(sim,{...map,safes:[s]},nav,{crews:ids.map(k=>[k]),seed:116037});
     L.start();open();
     const p=sim.player(id);
     sim.spawn(p,a);
     assert.equal(L.safe?.state,'due');
     L.t=SAFE.at;
     sim.command(id,emptyCommand());sim.step(1/60);
     assert.equal(L.safe.state,'live');
     for(let k=0;k<60*(SAFE.crack+1)&&L.safe.state==='live';k++){
       const dx=p.x-L.safe.front.x,dz=p.z-L.safe.front.z;
       sim.command(id,{...emptyCommand(),use:true,yaw:Math.atan2(dx,dz),pitch:Math.atan2(s.y+.6-p.y-1.62,Math.hypot(dx,dz))});
       sim.step(1/60);
     }
     assert.equal(L.safe.openedBy,side,'failed to crack '+s.room);
     assert(L.loot.filter(t=>t.safe).reduce((v,t)=>v+t.value,0)>=SAFE.value);
     ticks.push(sim.tick-1);
   }
   console.log(JSON.stringify({name,room:s.room,exits:R.exits.length,partnerSamples:options.length,example:options[0],ticks}));
 }
}
