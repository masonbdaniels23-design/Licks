// Confirm the saved greybox and the quick, in-memory version agree.
import { strict as assert } from 'node:assert';
import { eachPair, scene, game } from './pairs.mjs';
const {loadMapNode}=await game('world/mapNode.js');
const {openDoor}=await game('core/duel.js');
const {vanPieces,vansFor,buildLickMap}=await game('lick/world.js');
const {buildNavMap}=await game('bots/navmap.js');
const {buildRoomGraph,buildPosts}=await game('bots/rooms.js');
function check(w) {
  const nav=buildNavMap(w.colliders);
  const graph=buildRoomGraph(nav,buildPosts(nav,w));
  const arena=buildLickMap(nav,graph,w,vansFor('2v2'));
  // Origins on both sides of the threshold, at standing and crouching height.
  const hits=[];
  for(const x of [16.875,19.875,24.875,26.125,37.875]) for(const z of [30.125,31.375,32.875])
    for(const y of [1.08,1.62]) for(let k=0;k<96;k++){
      const a=k*Math.PI/48;
      const h=w.shots.first({x,y,z},{x:Math.cos(a),y:0,z:Math.sin(a)},50);
      hits.push(h?[h.cover,h.t]:null);
    }
  return {nav,spawns:arena.spawns,spots:arena.spots,safes:arena.safes,hits};
}
for(const trial of ['original','paired','piers','plinth','screen']){
  process.env.HALL_TRIAL=trial;
  await eachPair(async(temp,pair)=>{
    if(pair.key!=='eastWest')return;
    const a=check(await scene(temp,pair));
    const w=loadMapNode('fm03-eastwest-'+trial,()=>vanPieces(vansFor('2v2')));
    for(const d of w.doors.list) openDoor(w.doors,d);
    const b=check(w);
    for(const k of ['X','Y','Z']) assert.deepEqual(a.nav[k],b.nav[k],trial+' walk '+k);
    for(const k of ['spawns','spots','safes']) assert.deepEqual(a[k],b[k],trial+' '+k);
    for(const [i,h] of a.hits.entries()) {
      const q=b.hits[i];
      assert.ok(h===q || (q && h && q[0]===h[0] && Math.abs(h[1]-q[1])<0.001),trial+' ray '+i);
    }
    console.log(trial,a.nav.count,'walk points,',a.hits.length,'rays and all spawns, loot and safes match');
  });
}
