// Comparison figure. Run from project root and pipe stdout to routes.svg.
import {game} from '../audit/pairs.mjs';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const {loadMapNode}=await game('world/mapNode.js');
const {openDoor}=await game('core/duel.js');
const {buildNavMap}=await game('bots/navmap.js');
const {buildRoomGraph,buildPosts}=await game('bots/rooms.js');
const {vanPieces,buildLickMap}=await game('lick/world.js');
const out=console.log,ink='#172a32',paper='#faf7f0',teal='#00736e',rust='#bd4b24';
const label=(x,y,s,size=16,c=ink,weight=600,anchor='start')=>out(`<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${c}" text-anchor="${anchor}">${s}</text>`);
out(`<svg xmlns="http://www.w3.org/2000/svg" width="1120" height="830" font-family="DejaVu Sans">
<rect width="1120" height="830" fill="${paper}"/>`);
label(36,37,'FOREST MANSION    /    03      +      NORTH–SOUTH',14,teal);
label(36,80,'How the crews reach the safe',34);
label(36,112,'Shortest walks from the banking zones to the drill position with doors open.',18,ink,400);
for(const [j,name] of process.argv.slice(2).entries()){
 const world=loadMapNode(name,m=>vanPieces(m.vans));
 for(const d of world.doors.list)openDoor(world.doors,d);
 const n=buildNavMap(world.colliders),g=buildRoomGraph(n,buildPosts(n,world)),m=buildLickMap(n,g,world);
 const {items}=JSON.parse(fs.readFileSync('assets/maps/'+name+'/geometry.json'));
 const s=m.safes[0],gap=200*Math.abs(s.d[0]-s.d[1])/(s.d[0]+s.d[1]);
 out(`<g transform="translate(${34+540*j} 139)"><rect width="510" height="641" rx="14" fill="#eeeae1"/>`);
 label(21,40,j?'Vestibule trial':'Ledger baseline',24);
 label(487,39,gap.toFixed(1)+'% gap',19,j?teal:rust,700,'end');
 const X=x=>255+10*(x-30),Z=z=>28+10*z;
 function rect(a,c,A,C,fill,stroke='none',width=0){
   out(`<rect x="${X(a)}" y="${Z(c)}" width="${10*(A-a)}" height="${10*(C-c)}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`);
 }
 for(const {name:k,box:[x,y,z,X1,Y,Z1]} of items)if(k==='floor'&&Y===0)rect(x,z,X1,Z1,'#fffefa');
 for(const {name:k,box:[x,y,z,X1,Y,Z1]} of items){
   if(y>1.25||Y<.1)continue;
   if(['wall','outer-wall','wall-post','stair-enclosure','stair-end'].includes(k))rect(x,z,X1,Z1,ink);
   if(k==='glass')rect(x,z,X1,Z1,'#9db1bb');
   if(k.startsWith('cover-')||['turn-pier','key-cabinet'].includes(k))rect(x,z,X1,Z1,'#bcb5a5');
   if(k==='grand-step'||k==='service-step')rect(x,z,X1,Z1,'#ded5c3','#bcb5a5',.6);
 }
 if(j)out(`<circle cx="${X(18.75)}" cy="${Z(26.25)}" r="12" fill="none" stroke="#bc8617" stroke-width="3"/>`);
 for(const [i,F] of m.fields.entries()){
   const v=m.vans[i],c=i?rust:teal,points=[];
   let q=s.id,dist=0;
   while(F[q]>0){
     points.push([X(n.X[q]),Z(n.Z[q])]);
     const cost=b=>Math.hypot(n.X[b]-n.X[q],n.Z[b]-n.Z[q])+Math.abs(n.Y[b]-n.Y[q]);
     const b=n.adj.subarray(n.start[q],n.start[q+1]).reduce((a,b)=>F[a]+cost(a)<=F[b]+cost(b)?a:b);
     assert(F[b]<F[q]);dist+=cost(b);q=b;
   }
   assert(Math.abs(dist-s.d[i])<.001);
   points.push([X(n.X[q]),Z(n.Z[q])]);
   const path=points.map(p=>p.join(',')).join(' ');
   out(`<polyline points="${path}" fill="none" stroke="white" stroke-width="8"/><polyline points="${path}" fill="none" stroke="${c}" stroke-width="4.5" stroke-linejoin="round"/><circle cx="${X(n.X[q])}" cy="${Z(n.Z[q])}" r="5" fill="${c}"/>`);
   rect(v.x-v.hx,v.z-v.hz,v.x+v.hx,v.z+v.hz,c);
   label(X(v.x),Z(v.z)+4,i?'F':'M',12,'white',700,'middle');
   label(22+240*i,617,(i?'Fountain   ':'Motor   ')+s.d[i].toFixed(2)+' m',19,c);
 }
 out(`<circle cx="${X(s.stand.x)}" cy="${Z(s.stand.z)}" r="8" fill="${ink}" stroke="white" stroke-width="2"/>`);
 label(X(34.3),Z(31.55),'HALL',12,'#827965',600,'middle');
 label(58,Z(s.stand.z)+5,j?'VESTIBULE':'LEDGER',13,ink,700,'middle');
 out('</g>');
}
out('<circle cx="45" cy="805" r="7" fill="#172a32"/><circle cx="236" cy="805" r="7" fill="none" stroke="#bc8617" stroke-width="3"/>');
label(63,810,'Drill position',15);label(253,810,'New doorway',15);
label(1080,810,'Ground floor   /   North up   /   10 px per metre',14,ink,400,'end');
out('</svg>');
