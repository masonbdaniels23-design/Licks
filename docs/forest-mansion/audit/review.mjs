// Run at the Licks root. JSON to stdout. Geometry and walk screening only.
import { game, plan, eachPair, scene } from './pairs.mjs';
import { checkStarts } from '../perimeter/cover.mjs';
const {buildNavMap} = await game('bots/navmap.js');
const {buildPosts, buildRoomGraph, roomAt} = await game('bots/rooms.js');
const {buildLickMap} = await game('lick/world.js');
const {FOOT} = await game('player/tuning.js');
const round = n => +n.toFixed(2);
const gap = ([a,b]) => 200*Math.abs(a-b)/(a+b);
const result = {pairs:[],flags:[]};
const points = new Map();

function transfer(world) {
  const stairs = plan.stairs.map(s=>{
    const [c,r,l] = s.start;
    // This package uses a regular 2.5 m grid with origin 0,0.
    const flight = world.plan.modules.find(m=>m.type==='stair' && m.level===l &&
      m.from[0]===c*2.5 && m.from[1]===r*2.5);
    if (!flight) throw Error('Missing flight '+s.name);
    const {from,to} = flight;
    const risers = world.plan.boxes.filter(b=>b.name==='stair' && b.x0>=from[0] &&
      b.x1<=to[0] && b.z0>=from[1] && b.z1<=to[1]).length;
    const width = Math.min(...to.map((v,i)=>v-from[i]));
    if (width!==s.width || risers!==s.risers) result.flags.push(s.name+' import differs');
    return {name:s.name,width:[s.width,width],risers:[s.risers,risers]};
  });
  const changedHeights = {};
  plan.loot.forEach(({surfaceCell,height},i)=>{
    const actual = round(world.map.lootSpots[i].y-world.map.levels[surfaceCell[2]].y);
    if (actual!==height) (changedHeights[height+' to '+actual]??=[]).push(i);
  });
  if (Object.keys(changedHeights).length) result.flags.push('Check imported loot heights');
  return {stairs,changedHeights};
}

function walks(spots,label) {
  const d = [0,1].map(i=>spots.reduce((sum,s)=>sum+s.d[i],0)/spots.length);
  if (!d.every(Number.isFinite)) throw Error('Missing walk for '+label);
  const pass = label==='all' ? gap(d)<10 && d.every(v=>v>=25 && v<=35) : gap(d)<15;
  return {m:d.map(round),gap:round(gap(d)),pass};
}

await eachPair(async (name,pair)=>{
  const world = await scene(name,pair);
  result.transfer ??= transfer(world);
  const nav = buildNavMap(world.colliders);
  const graph = buildRoomGraph(nav,buildPosts(nav,world));
  const lick = buildLickMap(nav,graph,world,world.map.vans);
  if (lick.safes.length!==4 || lick.spots.length!==plan.loot.length) throw Error('Import count mismatch');
  const loot = {all:walks(lick.spots,'all'),ground:walks(lick.spots.filter(s=>!s.upstairs),'ground'),
    upper:walks(lick.spots.filter(s=>s.upstairs),'upper')};
  if (Object.values(loot).some(t=>!t.pass)) result.flags.push(pair.key+' G5');
  const safes = lick.safes.map(({room,d})=>{
    if (!d.every(Number.isFinite)) throw Error('Unreachable safe '+room);
    if (!(gap(d)<10)) result.flags.push(pair.key+' G6 '+room);
    return {room,m:d.map(round),gap:round(gap(d)),pass:gap(d)<10};
  });
  let eligible = 0;
  for (let s=0;s<nav.count;s++) {
    const {x,y,z} = nav.pos(s), room = roomAt(x,y,z);
    if (!room || room.outside || Math.abs(room.floor-y)>0.05) continue;
    const d = lick.fields.map(f=>f[s]);
    if (!d.every(Number.isFinite)) continue;
    const key = [x,y,z].join('/');
    if (!points.has(key)) points.set(key,{room:room.name,xyz:[x,y,z].map(round),gaps:[]});
    points.get(key).gaps.push(gap(d));
    if (gap(d)<10) eligible++;
  }
  const trial = await scene(name,pair,true);
  checkStarts(trial,pair.vans,nav,FOOT);
  result.pairs.push({key:pair.key,vans:pair.lickVans,loot,safes,eligible});
});
const common = [...points.values()].filter(p=>p.gaps.length===3);
if (!common.length) throw Error('No common stand samples');
const worst = p => Math.max(...p.gaps);
const rooms = {};
for (const p of common.sort((a,b)=>worst(a)-worst(b))) {
  const row = rooms[p.room] ??= {best:p.xyz,gaps:p.gaps.map(round),eligible:0};
  if (worst(p)<10) row.eligible++;
}
result.screen = {sampled:common.length,eligible:common.filter(p=>worst(p)<10).length,rooms};
console.log(JSON.stringify(result,null,2));
if (process.argv.includes('--strict') && result.flags.length) process.exitCode=2;
