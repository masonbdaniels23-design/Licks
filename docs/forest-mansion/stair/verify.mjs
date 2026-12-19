// Run from the project root against one generated export at a time.
import assert from 'node:assert/strict';
import {foyerKit} from './kit.mjs';
import fs from 'node:fs';
import {game} from '../audit/pairs.mjs';
const {loadMapNode}=await game('world/mapNode.js');
const {openDoor}=await game('core/duel.js');
const {buildNavMap}=await game('bots/navmap.js');
const {buildRoomGraph,buildPosts}=await game('bots/rooms.js');
const {vanPieces,vansFor,buildLickMap}=await game('lick/world.js');
const {createPlayer,stepPlayer,emptyCommand,bodyHeight}=await game('player/player.js');
const name=process.argv[2]||'fm03-stair-eastwest';
const w=loadMapNode(name,m=>vanPieces(m.vans));
const header=JSON.parse(fs.readFileSync('assets/maps/'+name+'/geometry.json'));
const items=n=>header.items.filter(t=>t.name===n).map(t=>t.box);
assert.equal(w.doors.list.length,8);
for(const d of w.doors.list)openDoor(w.doors,d);
const nav=buildNavMap(w.colliders);
const graph=buildRoomGraph(nav,buildPosts(nav,w));
const arena=buildLickMap(nav,graph,w,vansFor('2v2'));
assert.equal(arena.spots.length,45);
assert.equal(arena.safes.length,4);
assert.equal(graph.rooms.length,w.map.rooms.some(r=>r.name==='SALON')?26:25);
assert(graph.rooms.every(r=>r.post));
assert(arena.spawns.every(s=>s.length===4));
assert.deepEqual(arena.vans.map(v=>v.id),w.map.lickVans);
assert.equal(items('sash').length,5*items('glass').length);
const near=(a,b,where)=>assert(Math.abs(a-b)<.002,where+' expected '+b+', found '+a);
for(const type of ['service-step','grand-step']){
  const steps=items(type);
  assert.equal(steps.length,26);
  steps.forEach((b,i)=>near(b[4],(i+1)*.175,type));
}
for(const b of items('gallery-slab')){
  near(b[1],4,'soffit');near(b[4],4.55,'gallery');
}
for(const [x,z,y,clear] of [[26,29.7,0,4],[26,29.7,4.55,4],[33.25,30.5,0,8.55],[40,31,0,8.55]]){
  near(w.colliders.ceilingAt(x,z,.14,y+.2)-y,clear,'clear height at '+x+','+z);
}
// Test the actual drawn faces. A reversed bust has nearly identical bounds.
const target=(a,b)=>{
  const [x,y,z]=a,d=b.map((v,i)=>v-a[i]),len=Math.hypot(...d);
  return w.shots.first({x,y,z},{x:d[0]/len,y:d[1]/len,z:d[2]/len},len+.01);
};
const surface=(a,b,expected)=>{
  const hit=target(a,b);
  assert.equal(header.items[hit?.item]?.name,expected,'surface from '+a+' toward '+b);
  return hit;
};
if(['access','offset','clerestory'].includes(w.map.title.split(' · ').at(-1))){
  // Probe the actual slab from below and above. A dark patch in the render
  // can otherwise hide a fall from the upper room into the room below.
  const fills=items('post-slab');
  assert.equal(fills.length,30);
  const tiles=new Set();
  for(const [x,y,z,X,Y,Z] of fills){
    tiles.add([y,Math.floor((x+X)/5),Math.floor((z+Z)/5)].join('/'));
    near(Y-y,.55,'corner thickness');
    assert(y===4||Math.abs(y-8.55)<.001);
    for(const px of [x+.32,X-.32])for(const pz of [z+.32,Z-.32]){
      near(surface([px,y-.04,pz],[px,y+.04,pz],'post-slab').y,y,'corner ceiling');
      near(surface([px,Y+.04,pz],[px,Y-.04,pz],'post-slab').y,Y,'corner top');
    }
  }
  assert.equal(tiles.size,28);
  console.log(tiles.size,'corner tiles,',fills.length,'infill pieces');
}
if(w.map.title.endsWith(' · clerestory')){
  for(const z of [28,33]){
    const inside=b=>b[0]>=16.14&&b[3]<=16.36&&b[2]>=z&&b[5]<=z+1.5&&b[4]<4;
    const panes=items('glass').filter(inside),frames=items('sash').filter(inside);
    assert.equal(panes.length,1);assert.equal(frames.length,5);
    near(panes[0][1],2,'west sill');near(panes[0][4],3.2,'west head');
    for(const b of frames)assert(b[1]>=2&&b[4]<=3.201);
    for(const y of [1.08,1.62,2.55]){
      const a=[17,y,z+.36],b=[15.5,y,z+.36];
      surface(a,b,y<2?'outer-wall':'glass');
      surface(b,a,y<2?'outer-wall':'glass');
    }
  }
  for(const y of [1.08,1.62]){
    assert(!target([23.2,y,30.1],[24.3,y,30.1]),'stair approach closed');
    surface([23.2,y,31.25],[24.3,y,31.25],'wall');
  }
}
// Use the exported extents of both fixture parts, including the wide brass
// bracket. A center ray alone can miss a shade embedded in the gallery edge.
const fascia=['gallery-edge','upper-cornice','lower-cornice','edge-gilt','stringer',
  'Town-newel','post-foot','post-base','post-shaft','post-neck','post-shoulder',
  'post-ring','post-cap','gallery-spindle','flight-spindle','gallery-slab'].flatMap(items);
const gap=(a,b)=>Math.hypot(...[0,1,2].map(i=>Math.max(0,a[i]-b[i+3],b[i]-a[i+3])));
for(const part of ['pendant','sconce']){
  const lamps=items(part).filter(([x,y,z])=>x>29&&x<32.6&&y>4&&y<4.9&&z>26.4&&z<27);
  assert.equal(lamps.length,2,part+' pair on landing');
  for(const lamp of lamps){
    const clearance=Math.min(...fascia.map(b=>gap(lamp,b)));
    assert(clearance>=.10,part+' at '+lamp+' too close to gallery: '+clearance.toFixed(3)+' m');
    const center=lamp.slice(0,3).map((v,i)=>(v+lamp[i+3])/2);
    surface([30.9,6.17,33.55],center,part);
  }
}
const bust=items('statue')[0],base=items('plinth-cap')[0];
near(bust[1],base[4],'seated sculpture');
assert(bust[2]>26.44,'bust intersects alcove');
for(const eye of [[24.53,1.62,31.25],[30.9,6.17,33.55],[35.85,6.17,34.29]]){
  surface(eye,[30.94,4.45,26.955],'statue');
}
for(const z of [26.93,35.6]){
  const hit=surface([24.5,7.25,z],[24.5,8.6,z],'corner-lid');
  near(hit.y,8.55,'west ceiling');
}
for(const [i,r] of items('runner').entries()){
  if(i<12)near((r[2]+r[5])/2,27.60,'lower runner axis');
  else near((r[0]+r[3])/2,30.94,'upper runner axis');
}
assert.equal(items('runner').length,26);
for(const {room,x,y,z} of arena.spots){
  if(room!=='HALL'&&room!=='BRIDGE')continue;
  const hit=surface([x,y+.12,z],[x,y-.03,z],'case-top');
  near(hit.y,y,'cabinet pickup');
}
// Locate the original paired brows in the transformed mesh. Their midpoint
// should sit toward both flights, on the west and south side of the head.
const bin=fs.readFileSync('assets/maps/'+name+'/geometry.bin');
const brows=[];
const source=foyerKit()(152,'Prop_Statue_01');
const g=header.groups[0];
let vertex=0;
for(let i=0;i<g.indices/3;i++){
  if(header.items[bin.readUInt16LE(g.items+2*i)].name!=='statue')continue;
  for(let j=0;j<3;j++){
    const [,v,t]=source[vertex++];
    if(v<.728||v>.77||t>.1)continue;
    const p=g.pos+12*bin.readUInt32LE(g.index+4*(i*3+j));
    brows.push([bin.readFloatLE(p),bin.readFloatLE(p+8)]);
  }
}
assert.equal(vertex,source.length);
const avg=i=>brows.reduce((sum,p)=>sum+p[i],0)/brows.length;
assert(avg(0)<30.83&&avg(1)>27.13,'check statue yaw');

// Check the exported joints. The handrail must end on the shoulder, leaving
// a strip of bare wood between the rail and brass, also on the uphill end.
const rings=items('post-ring'),caps=items('post-cap'),shoulders=items('post-shoulder');
const mid=(b,i)=>(b[i]+b[i+3])/2;
const centred=(a,b)=>[0,2].every(i=>Math.abs(mid(a,i)-mid(b,i))<.001);
assert.equal(rings.length,30);
assert.equal(caps.length,rings.length);
assert.equal(shoulders.length,rings.length);
for(const ring of rings){
  const cap=caps.find(c=>centred(c,ring)&&Math.abs(c[1]-ring[4])<.001);
  const seat=shoulders.find(c=>centred(c,ring)&&Math.abs(c[4]-ring[1])<.001);
  assert(cap&&seat,'unseated or off-centre brass ring at '+ring);
  assert(cap[0]<ring[0]&&ring[0]<seat[0],'cap overhang');
}
const rails=items('handrail'),bases=items('handrail-base');
assert.equal(rails.length,27);
assert.equal(bases.length,rails.length);
let ends=0;
for(const [i,r] of rails.entries()){
  // The base is wider across the run, even on the short gallery return.
  const axis=Math.abs(r[0]-bases[i][0])<.001?0:2,cross=2-axis;
  const level=Math.abs(r[4]-r[1]-.044)<.001;
  for(const end of [0,3]){
    const top=end?r[4]:r[1]+.044;
    const seat=shoulders.find(b=>Math.abs(r[axis+end]-b[axis+3-end])<.001&&
      b[cross]<=r[cross]&&b[cross+3]>=r[cross+3]&&b[1]<top&&top<=b[4]-.015);
    assert(seat,'rail misses shoulder or crowds ring at '+r+' end '+end);
    ends++;
  }
  if(!level)continue;
  const spindles=items('gallery-spindle').filter(b=>Math.abs(mid(b,cross)-mid(r,cross))<.001&&
    b[axis]>=r[axis]&&b[axis+3]<=r[axis+3]&&Math.abs(b[4]-(r[4]-.106))<.001);
  const space=r[axis+3]-r[axis];
  if(space<.2)continue;
  assert(spindles.length>0,'empty rail bay');
  const gap=(space-.046*spindles.length)/(spindles.length+1);
  for(const [j,b] of spindles.entries()){
    near(b[axis],r[axis]+gap+j*(gap+.046),'spindle pitch');
    near(b[axis+3]-b[axis],.046,'spindle width');
  }
}
console.log(rings.length,'seated rings,',ends,'rail joints');

// Check both ends of every diagonal cut in the exported mesh. Overlapping
// square-ended boxes can have the right bounds but leave a notch outside.
const turns=[
  [27.5,32.5,-1],[32.5,32.5,-1],[32.5,33.75,-1],[37.5,33.75,1],[37.5,32.5,1],
  [32.5,28.5,-1],[42.5,28.5,-1],[42.5,30,-1],[45,30,-1],[45,32.5,1]
];
const trim=[
  ['stringer',4.525,4.715,.105],['upper-cornice',4.43,4.525,.102],
  ['gallery-edge',4.16,4.43,.06],['edge-gilt',4.13,4.16,.086],
  ['gallery-edge',4.07,4.13,.06],['lower-cornice',3.98,4.07,.108]
];
const atVertex=new Map(),trimNames=new Set(trim.map(t=>t[0]));
const key=(part,x,y,z)=>[part,Math.fround(x),Math.fround(y),Math.fround(z)].join('/');
for(let i=0;i<g.indices/3;i++){
  const id=bin.readUInt16LE(g.items+2*i),part=header.items[id].name;
  if(!trimNames.has(part))continue;
  for(let j=0;j<3;j++){
    const p=g.pos+12*bin.readUInt32LE(g.index+4*(i*3+j));
    const k=key(part,bin.readFloatLE(p),bin.readFloatLE(p+4),bin.readFloatLE(p+8));
    if(!atVertex.has(k))atVertex.set(k,new Set());
    atVertex.get(k).add(id);
  }
}
for(const [part,lo,hi,width] of trim){
  for(const [x,z,slope] of turns){
    let pair;
    for(const y of [lo,hi])for(const d of [-width,width]){
      const k=key(part,x+d,y,z+slope*d),ids=atVertex.get(k);
      assert.equal(ids?.size,2,'expected two runs at '+k);
      pair??=ids;
      assert.deepEqual(ids,pair,'mismatched miter at '+k);
    }
  }
  // Probe either side of the exposed turn beside the statue.
  const y=(lo+hi)/2,to=[32.5,y,28.5];
  near(surface([32.12,y,28.86],to,part).x,32.5-width,part+' return');
  near(surface([32.14,y,28.88],to,part).z,28.5+width,part+' front');
}
console.log(turns.length,'gallery turns,',trim.length,'layers per corner');
// At a free end the timber must support the outboard half of the post too.
for(const [x,z,dx,dz] of [[29.74,32.5,1,0],[32.14,32.5,-1,0],[27.5,26.35,0,-1],[32.5,26.35,0,-1]]){
  for(const side of [-1,1]){
    const k=key('stringer',x+.105*(dx+side*dz),4.715,z+.105*(dz+side*dx));
    assert.equal(atVertex.get(k)?.size,1,'unsupported gallery post at '+k);
  }
}

// A filled wedge also passes the walking tests. Sample the open space
// between the cap and the stringer, using actual shot triangles.
for(const flight of ['lower','upper']){
  let open=0,spindles=0;
  for(let i=0;i<100;i++){
    const t=(i+.5)/100,lower=flight==='lower';
    const origin=lower?{x:26.5+t*3.24,y:.175+t*1.925+.54,z:29.1}
                      :{x:29.44,y:2.1+t*2.45+.54,z:28.8+t*3.7};
    const hit=w.shots.first(origin,lower?{x:0,y:0,z:-1}:{x:1,y:0,z:0},.6);
    if(!hit)open++;
    else if(header.items[hit.item]?.name==='flight-spindle')spindles++;
  }
  console.log(flight,{open,spindles});
  assert(open>=30&&spindles>=5,'Check '+flight+' balusters');
}
const point=([x,y,z])=>({x,y,z});
const routes={
  grand:[[25.55,0,27.68],[30.95,2.1,27.68],[30.95,4.55,33.64]],
  service:[[35.32,0,21.25],[26.74,4.55,21.25]],
  passage:[[28,0,30.22],[34,0,30.22]]
};
for(const [id,points] of Object.entries(routes)){
  for(const dir of [1,-1]){
    const path=points.map(point);
    if(dir<0)path.reverse();
    for(let i=1;i<path.length;i++)assert(nav.straight(path[i-1],path[i]),id+' nav '+dir+' leg '+i);
    for(const sprint of [false,true]){
      const p=createPlayer(path[0]);
      let ticks=0;
      for(const t of path.slice(1)){
        const remaining=()=>Math.hypot(t.x-p.x,t.z-p.z);
        while(remaining()>.095 && ticks<750){
          const cmd={...emptyCommand(),f:1,yaw:Math.atan2(p.x-t.x,p.z-t.z),sprint};
          stepPlayer(p,cmd,w.colliders,1/60);
          const ceiling=w.colliders.ceilingAt(p.x,p.z,.27,p.y+.05);
          assert(ceiling>p.y+bodyHeight(p)-.001,id+' headroom '+p.x+','+p.z);
          ticks++;
        }
        assert(remaining()<.1,id+' stalled at '+[p.x,p.y,p.z]);
        near(p.y,t.y,id+' elevation');
      }
      console.log(id,dir>0?'forward':'return',sprint?'sprint':'walk',ticks+' ticks');
    }
  }
}
console.log(name,'OK',header.triangles,'triangles');
