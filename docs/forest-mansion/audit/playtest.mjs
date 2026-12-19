// Assemble one local, switchable greybox for the stock Licks loader.
// No code in src/ or existing map is rewritten. Run this from the game root.
import fs from 'node:fs';
import { join } from 'node:path';
import { eachPair, game } from './pairs.mjs';
import { withCars } from '../rotation.mjs';
import { withPiers } from './vestibule.mjs';

const { loadMapData, loadMapNode } = await game('world/mapNode.js');
const { assembleMap } = await game('world/map.js');
const { vanPieces, vansFor, buildLickMap } = await game('lick/world.js');
const { buildNavMap } = await game('bots/navmap.js');
const { buildRoomGraph,buildPosts } = await game('bots/rooms.js');
const { openDoor } = await game('core/duel.js');
const [key='eastWest',trial='original',name='fm03-'+key.toLowerCase()+'-'+trial] = process.argv.slice(2);
if (!['eastWest','northSouth','diagonal'].includes(key) || !/^fm03-[a-z0-9-]+$/.test(name)) {
  throw Error('playtest.mjs eastWest|northSouth|diagonal [original|paired|piers|plinth|south|screen] [fm03-name]');
}
process.env.HALL_TRIAL=trial;
const dir=join('assets/maps',name);
if (fs.existsSync(dir)) throw Error('Map exists. Supply a new fm03- name.');

// The native fill path gives the extra boxes drawn faces and shot surfaces.
// Append matching walk colliders, preserving the existing moving door pieces.
function bake(source,items) {
  const fill=items.map((b,i)=>({name:b.id,cover:b.cover,
    box:[b.x0,b.y0,b.z0,b.x1,b.y1,b.z1],tint:['#bac2c9','#7d3040'][i] || (trial==='paired'?'#eadbc3':'#b69163')}));
  const {header,buffer}=assembleMap({fill},{header:source.header,buffer:source.buffer});
  const c=header.colliders, count=c.count+items.length, offset=Math.ceil(buffer.byteLength/4)*4;
  const out=new ArrayBuffer(offset+count*33);
  new Uint8Array(out).set(new Uint8Array(buffer));
  const xyz=new Float32Array(out,offset,count*8), types=new Uint8Array(out,offset+count*32,count);
  xyz.set(new Float32Array(buffer,c.offset,c.count*8));
  types.set(new Uint8Array(buffer,c.cover,c.count));
  items.forEach((b,i)=>{
    const k=c.covers.indexOf(b.cover);
    if(k<0) throw Error('Invalid cover');
    xyz.set([(b.x0+b.x1)/2,(b.y0+b.y1)/2,(b.z0+b.z1)/2,
      (b.x1-b.x0)/2,(b.y1-b.y0)/2,(b.z1-b.z0)/2,0,source.header.items.length+i],(c.count+i)*8);
    types[c.count+i]=k;
  });
  header.colliders={...c,count,offset,cover:types.byteOffset};
  return {header,buffer:out};
}

await eachPair((temp,pair)=>{
  if (pair.key!==key) return;
  const src=loadMapData(temp);
  const {plan,kind,parkedCars,...data}=src.data;
  const extras=withPiers(withCars({walk:[],shots:[]},parkedCars),trial);
  const {header,buffer}=bake(src,extras.walk);
  const map={...data,name,title:'Forest Mansion 03 · '+key+' · '+trial,geometry:'geometry',
    note:'Local greybox. Stock van shape and starts. Visitor car boxes are baked into the export.'};
  fs.mkdirSync(dir);
  try {
    fs.writeFileSync(join(dir,'geometry.json'),JSON.stringify(header));
    fs.writeFileSync(join(dir,'geometry.bin'),new Uint8Array(buffer));
    fs.writeFileSync(join(dir,'map.json'),JSON.stringify(map,null,2)+'\n');
    const world=loadMapNode(name,()=>vanPieces(vansFor('2v2')));
    if(world.doors.list.length!==src.data.doors.length) throw Error('Missing doors');
    for(const d of world.doors.list) openDoor(world.doors,d);
    const nav=buildNavMap(world.colliders), graph=buildRoomGraph(nav,buildPosts(nav,world));
    const arena=buildLickMap(nav,graph,world,vansFor('2v2'));
    if(arena.spots.length!==45 || arena.safes.length!==4 ||
       arena.vans.map(v=>v.id).join()!==pair.lickVans.join() ||
       graph.rooms.some(r=>!r.post) || arena.spawns.some(s=>s.length!==4)) throw Error('Incomplete import');
    for(const b of extras.walk) {
      const x=(b.x0+b.x1)/2,z=(b.z0+b.z1)/2;
      const hit=world.shots.first({x:b.x0-0.25,y:b.y1-0.2,z},{x:1,y:0,z:0},0.5);
      if(!hit || header.items[hit.item]?.name!==b.id || nav.nearest(x,0,z,0.2)>=0)
        throw Error('Check walk and shot geometry at '+b.id);
    }
    console.log({name,doors:world.doors.list.length,nav:nav.count,triangles:header.triangles,
      loot:arena.spots.length,mean:arena.meanTrip,boxes:extras.walk.map(b=>b.id)});
    console.log('?map='+name+'&lick&mode=2v2&tier=broke&level=regular');
  } catch(e) {
    fs.rmSync(dir,{recursive:true,force:true});
    throw e;
  }
});
