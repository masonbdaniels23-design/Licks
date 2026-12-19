// Drill the interaction loop on an exported map in a quiet open-door round.
// Start at an item with $500, take $250 by looking and holding, then walk
// a nav route through each staircase. The simulation alone moves and credits the player.
import assert from 'node:assert/strict';
import {game} from '../audit/pairs.mjs';
const {loadMapNode}=await game('world/mapNode.js');
const {openDoor}=await game('core/duel.js');
const {buildNavMap}=await game('bots/navmap.js');
const {buildRoomGraph,buildPosts}=await game('bots/rooms.js');
const {vanPieces,buildLickMap}=await game('lick/world.js');
const {LOOT}=await game('lick/tuning.js');
const {createSim}=await game('core/sim.js');
const {createLick}=await game('lick/game.js');
const {emptyCommand}=await game('player/player.js');
const {clearLine}=await game('bots/senses.js');
const name=process.argv[2];
const w=loadMapNode(name,m=>vanPieces(m.vans));
const open=()=>w.doors.list.forEach(d=>openDoor(w.doors,d));
open();
const nav=buildNavMap(w.colliders), graph=buildRoomGraph(nav,buildPosts(nav,w));
const map=buildLickMap(nav,graph,w);
assert.equal(map.spots.length,45);
const moved=map.spots.filter(s=>s.room==='BRIDGE'&&s.on==='table');
assert.equal(moved.length,2);
const target=LOOT.find(l=>l.kind==='cash'&&l.value===250),prior=LOOT.find(l=>l.value===500);
assert(target&&prior);
const commands=[];
function drill(s,side,via){
  const sim=createSim(w);
  const ids=['a','b'];
  for(const id of ids)sim.addPlayer({id});
  const L=createLick(sim,map,nav,{crews:ids.map(id=>[id]),seed:116037});
  L.start();open();
  const id=ids[side],p=sim.player(id),P=L.players.get(id);
  const foot=nav.pos(s.id);
  sim.spawn(p,foot);
  P.bag={items:[prior],value:prior.value};
  L.loot.splice(0,L.loot.length,{...target,id:1,x:s.x,y:s.y,z:s.z,foot});
  const act=cmd=>{sim.command(id,{...emptyCommand(),...cmd});sim.step(1/60)};
  const yaw=(x,z)=>Math.atan2(p.x-x,p.z-z);
  const pitch=Math.atan2(s.y+.15-p.y-1.62,Math.hypot(p.x-s.x,p.z-s.z));
  for(let i=0;i<60&&L.loot.length;i++)act({use:true,yaw:yaw(s.x,s.z),pitch});
  assert.equal(P.bag.value,750,'cannot collect '+s.x);
  const start=sim.tick,goal=map.fields[side];
  let q=s.id,stair;
  const waypoint=via==='grand'? nav.nearest(30.95,2.1,27.65):nav.nearest(31,2.28,21.25);
  const approach=nav.search(q,waypoint).slice(1);
  while(goal[q]>.001&&P.bag.value){
    const ns=nav.adj.subarray(nav.start[q],nav.start[q+1]);
    const score=b=>goal[b]+Math.hypot(nav.X[b]-nav.X[q],nav.Z[b]-nav.Z[q])+Math.abs(nav.Y[b]-nav.Y[q]);
    const b=approach.length?approach.shift():ns.reduce((a,b)=>score(b)<score(a)?b:a);
    if(!approach.length&&q!==waypoint&&b!==waypoint)assert(goal[b]<goal[q]);
    const t=nav.pos(b);
    let n=0;
    while(Math.hypot(t.x-p.x,t.z-p.z)>.08&&P.bag.value){
      if(++n>65)throw Error(JSON.stringify({id,q,p:[p.x,p.y,p.z],t}));
      act({f:1,yaw:yaw(t.x,t.z)});
      if(p.y>1&&p.y<3)stair=p.z<24?'service':'grand';
    }
    q=b;
  }
  for(let i=0;i<60&&P.bag.value;i++)act({});
  assert.equal(stair,via);
  assert.equal(L.crews[side].banked,750);
  assert.equal(sim.events.filter(e=>e.type==='lick-bank'&&e.id===id).length,1);
  commands.push({van:map.vans[side].id,x:s.x,stair,bankAfter:+((sim.tick-start)/60).toFixed(2)});
}
for(const s of moved){
  const h=w.shots.first({x:s.x,y:s.y+.1,z:s.z},{x:0,y:-1,z:0},.2);
  assert(h&&Math.abs(h.y-s.y)<.005,'check table surface');
  for(const y of [1.08,1.62]){
    const p=nav.pos(s.id);
    assert(clearLine(w,{...p,y:p.y+y},{...s,y:s.y+.15}));
  }
  for(const i of [0,1])for(const via of ['grand','service'])drill(s,i,via);
}
console.log(JSON.stringify({name,commands}));
