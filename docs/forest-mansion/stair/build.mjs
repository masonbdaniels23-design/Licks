// Optional design export. Run from the Licks root. No changes to the game importer.
import fs from 'node:fs';
import { join } from 'node:path';
import { eachPair,game } from '../audit/pairs.mjs';
import { withCars } from '../rotation.mjs';
import { stairHall } from './hall.mjs';
const { importPlan,PLAN,packBoxes }=await game('maps/plan.js');
const [key='eastWest',name='fm03-stair-'+key.toLowerCase(),trial]=process.argv.slice(2);
if(!['eastWest','diagonal','northSouth'].includes(key)||!/^fm03-[a-z0-9-]+$/.test(name))throw Error('Use eastWest|northSouth|diagonal [fm03-name]');
const routes=trial ? await import('../routes/options.mjs') : null;
const dir=join('assets/maps',name);
if(fs.existsSync(dir))throw Error('Choose a new fm03- name. This map already exists.');
const clearHeight=4, slab=0.55, level=clearHeight+slab;
process.env.HALL_TRIAL='original';
await eachPair((temp,pair)=>{
  if(key!==pair.key)return;
  const path=join('assets/maps',temp);
  const read=f=>JSON.parse(fs.readFileSync(join(path,f),'utf8'));
  const src=read('map.json');
  const txt=fs.readFileSync(join(path,'plan.txt'),'utf8').replace(/^storey: .+$/m,'storey: '+level);
  // Generate the shell with an actual 550 mm slab. Restore importer defaults immediately.
  const prev=PLAN.slab;
  let imp;
  try {
    PLAN.slab=slab;
    imp=importPlan(routes ? routes.openings(txt,trial) : txt,{name,kit:JSON.parse(fs.readFileSync('assets/maps/kit/landscape.json'))});
  } finally { PLAN.slab=prev; }
  if(imp.data.levels[1].y!==level)throw Error('Unexpected floor datum');
  const {plan,...data}=imp.data;
  const lift=s=>({...s,y:+(s.y+(s.y>=3.5?level-3.5:0)).toFixed(3)});
  Object.assign(data,{name,title:'Portrait stair · '+key,geometry:'geometry',vans:pair.vans,lickVans:pair.lickVans,
    safes:src.safes.map(lift),lootSpots:src.lootSpots.map(lift),note:'Design study. Visitor cars baked. Stock vans.'});
  data.bagRooms=data.safes.map(s=>s.room);
  const boxes=imp.boxes;
  for(const [i,b] of withCars({walk:[],shots:[]},pair.parkedCars).walk.entries())
    boxes.push({...b,name:b.id,tint:i?[.48,.19,.23]:[.74,.78,.81]});
  const finishHall=stairHall(boxes,level);
  if(routes)routes.place(data,boxes,trial);
  finishHall();
  // packBoxes retains the original item indices. Reattach moving leaf groups
  // from the door-aware import so they still open, block shots and reset.
  const {header,buffer}=packBoxes(boxes);
  const offset=Math.ceil(buffer.byteLength/4)*4;
  const leaves=imp.header.groups.filter(g=>g.piece!=null);
  const begin=Math.min(...leaves.map(g=>g.pos));
  const end=Math.max(...leaves.map(g=>g.covers+g.indices/3));
  if(leaves.length!==8||begin%4!==0||end>imp.buffer.byteLength)throw Error('Check moving leaf layout');
  const bytes=new Uint8Array(offset+end-begin);
  bytes.set(new Uint8Array(buffer));
  bytes.set(new Uint8Array(imp.buffer,begin,end-begin),offset);
  for(const g of leaves){
    const copy={...g};
    for(const k of ['pos','uv','col','index','items','covers'])copy[k]+=offset-begin;
    header.groups.push(copy);header.triangles+=g.indices/3;
  }
  header.pieces=imp.header.pieces;
  fs.mkdirSync(dir);
  try{
    fs.writeFileSync(join(dir,'geometry.json'),JSON.stringify(header));
    fs.writeFileSync(join(dir,'geometry.bin'),bytes);
    fs.writeFileSync(join(dir,'map.json'),JSON.stringify(data,null,2)+'\n');
    console.log({name,clearHeight,slab,level,triangles:header.triangles,groups:header.groups.length});
  }catch(e){fs.rmSync(dir,{recursive:true,force:true});throw e}
});
