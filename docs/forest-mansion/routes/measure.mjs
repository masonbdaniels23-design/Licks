// Measure actual exports, with stock game bodies. One map is active at a time.
import assert from 'node:assert/strict';
import {game} from '../audit/pairs.mjs';
const {loadMapNode}=await game('world/mapNode.js');
const {openDoor}=await game('core/duel.js');
const {buildNavMap}=await game('bots/navmap.js');
const {buildRoomGraph,buildPosts,roomAt}=await game('bots/rooms.js');
const {vanPieces,buildLickMap}=await game('lick/world.js');
const {clearLine}=await game('bots/senses.js');
const pairs=['northsouth','diagonal','eastwest'];
const rnd=n=>+n.toFixed(3);
const gap=([a,b])=>200*Math.abs(a-b)/(a+b);
function measure(name,common,held=false){
  const world=loadMapNode(name,m=>vanPieces(m.vans));
  for(const d of world.doors.list)openDoor(world.doors,d);
  const nav=buildNavMap(world.colliders),graph=buildRoomGraph(nav,buildPosts(nav,world));
  const m=buildLickMap(nav,graph,world);
  assert.equal(m.safes.length,4);
  assert.equal(m.spots.length,45);
  assert(graph.rooms.every(r=>r.post));
  function walks(arr){
    const d=[0,1].map(i=>arr.reduce((s,a)=>s+a.d[i],0)/arr.length);
    assert(d.every(Number.isFinite));
    return {n:arr.length,metres:d.map(rnd),pct:rnd(gap(d))};
  }
  const all=walks(m.spots),ground=walks(m.spots.filter(t=>!t.upstairs)),upper=walks(m.spots.filter(t=>t.upstairs));
  const safes=m.safes.map(s=>{
    const length=Math.hypot(s.x-s.stand.x,s.z-s.stand.z);
    const front={x:s.x+.45*(s.stand.x-s.x)/length,y:s.y+.6,z:s.z+.45*(s.stand.z-s.z)/length};
    const views=[1.08,1.62].map(y=>clearLine(world,{...s.stand,y:s.stand.y+y},front));
    return {room:s.room,walk:s.d.map(rnd),pct:rnd(gap(s.d)),views};
  });
  if(common)for(let q=0;q<nav.count;q++){
    const p=nav.pos(q),r=roomAt(p.x,p.y,p.z);
    if(!r||r.outside||Math.abs(r.floor-p.y)>.01)continue;
    const key=[p.x,p.y,p.z].join('/');
    const t=common.get(key)??{room:r.name,p:[p.x,p.y,p.z].map(rnd),gaps:[]};
    t.gaps.push(gap(m.fields.map(f=>f[q])));common.set(key,t);
  }
  const G5=all.metres.every(m=>m>=25&&m<=35)&&all.pct<=10&&ground.pct<=15&&upper.pct<=15;
  const output={name,vans:m.vans.map(v=>v.id),all,ground,upper,G5,safes};
  if(held){
    // Bar both existing approaches to the Lounge at x 23.75. The third
    // approach in the B variant crosses z 26.25. No teleport edges.
    const seen=new Set(),queue=[m.safes[3].id];
    seen.add(queue[0]);
    for(let i=0;i<queue.length;i++){
      const q=queue[i];
      for(let k=nav.start[q];k<nav.start[q+1];k++){
        const v=nav.adj[k];if(seen.has(v))continue;
        if(nav.Y[v]>4.5&&Math.abs(nav.X[v]-23.75)<.26&&
           [28.75,33.75].some(z=>Math.abs(nav.Z[v]-z)<.76))continue;
        seen.add(v);queue.push(v);
      }
    }
    const points=[[23.75,28.75],[23.75,33.75],[21.25,26.25]];
    const door=nav.nearest(21.25,4.55,26.25,.25);
    const connections=m.zones.map(z=>z.some(q=>seen.has(q)));
    const pickupViews=m.spots.filter(s=>s.upstairs&&s.x===19.3&&[23.75,28.75].includes(s.z)).map(s=>{
      const p=nav.pos(s.id);
      return {room:s.room,views:[1.08,1.62].map(h=>clearLine(world,{...p,y:p.y+h},{...s,y:s.y+.15}))};
    });
    assert.equal(pickupViews.length,2);
    const samples=[];
    for(const watch of [1.62,1.08])for(const cross of [1.62,1.08]){
      const record={watch,cross,spots:0,both:0,all:0};
      for(let j=0;j<nav.count;j++){
        const p=nav.pos(j);
        if(Math.abs(p.y-4.55)>.001||p.x<24.25||p.x>27.1||p.z<27.5||p.z>35)continue;
        record.spots++;
        const visible=points.map(([x,z])=>clearLine(world,{...p,y:p.y+watch},{x,y:4.55+cross,z}));
        if(visible[0]&&visible[1]){
          record.both++;
          if(door>=0&&visible[2])record.all++;
        }
      }
      samples.push(record);
    }
    output.held={connections,pickupViews,samples};
  }
  return output;
}
const common=new Map();
const data={};
for(const study of ['stair','gallery','inset']){
  data[study]=pairs.map(k=>measure('fm03-'+study+'-'+k,study==='gallery'?common:null,study==='stair'&&k==='northsouth'));
}
for(const k of ['west','east','keys','bunk'])data[k]=measure('fm03-r-'+k,null,k==='bunk');
data.cabinet=measure('fm03-cabinet-eastwest');
const points=[...common.values()].filter(p=>p.gaps.length===3);
const worst=p=>Math.max(...p.gaps);
const rooms={};
for(const p of points.sort((a,b)=>worst(a)-worst(b))){
  const r=rooms[p.room]??={point:p.p,worst:rnd(worst(p)),pct:p.gaps.map(rnd),passes:0,byPair:[0,0,0]};
  if(worst(p)<=10)r.passes++;
  p.gaps.forEach((v,i)=>{if(v<=10)r.byPair[i]++});
}
data.screen={points:points.length,passing:points.filter(p=>worst(p)<=10).length,rooms};
console.log(JSON.stringify(data,null,2));
